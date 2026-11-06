import { test, expect } from '@playwright/test';
import { Chess } from 'chess.js';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';

const evidence = process.env.RUNGINE_EVIDENCE ?? path.resolve('../../evidence');
const data = (name: string) => path.resolve('tests/e2e/data', name);
function save(name: string, value: unknown) { mkdirSync(evidence, { recursive: true }); writeFileSync(path.join(evidence, name), JSON.stringify(value, null, 2)); }

// A deterministic legal mate keeps fault and layout tests small. Real ngn is
// used independently below; these workers also expose lifecycle and UCI inputs.
async function scripted(page: import('@playwright/test').Page, mode = 'mate') {
  await page.addInitScript(mode => {
    (window as any).workerStats = { created: 0, live: 0, peak: 0, terminated: 0, commands: [] };
    window.Worker = class extends EventTarget {
      fen = ''; id: number;
      constructor() { super(); const s = (window as any).workerStats; this.id = ++s.created; s.live++; s.peak = Math.max(s.peak, s.live); }
      postMessage(command: string) {
        const stats = (window as any).workerStats; stats.commands.push(command);
        if (command.startsWith('position fen ')) this.fen = command.slice(13);
        let result = command === 'uci' ? 'uciok' : command === 'isready' ? 'readyok' : '';
        if (command.startsWith('go ')) {
          // Stop at the first search so upload tests can inspect the book alone.
          if (mode === 'book-stop') { setTimeout(() => this.dispatchEvent(new MessageEvent('message', { data: 'bestmove 0000' })), 2); return; }
          if (mode === 'hang' && !this.fen.includes(' moves ')) return;
          if (mode === 'crash' && !this.fen.includes(' moves ')) { setTimeout(() => this.dispatchEvent(new Event('error')), 0); return; }
          if (mode === 'message-failure' && !this.fen.includes(' moves ')) result = 'info string Engine failed to load';
          else if (mode === 'illegal' && !this.fen.includes(' moves ')) result = 'bestmove e2e5';
          else {
            const history = this.fen.split(' moves ')[1]?.split(' ') ?? [];
            const moves = ['f2f3', 'e7e5', 'g2g4', 'd8h4'];
            result = `${mode === 'draw' ? 'info depth 1 score cp 0\n' : mode === 'resign' ? 'info depth 1 score cp -600\n' : ''}bestmove ${moves[history.length]}`;
          }
        }
        if (result) setTimeout(() => this.dispatchEvent(new MessageEvent('message', { data: result })), 2);
      }
      terminate() { const s = (window as any).workerStats; s.live--; s.terminated++; }
    } as unknown as typeof Worker;
  }, mode);
}

test('fragments: schedules, openings, adjudication and natural endings', async ({ page }) => {
  await page.goto('/#/tournaments');
  const result = await page.evaluate(async ({ epd, pgn }) => {
    const m = await import('/src/lib/browserTournament.ts');
    const { Chess } = await import('/node_modules/chess.js/dist/esm/chess.js');
    const players = ['A','B','C'].map((name, id) => ({ name, id }));
    const openings = m.parseOpenings(epd, 'epd'), book = m.parseOpenings(pgn, 'pgn');
    const cfg = { ...m.defaultConfig(), openings, gamesPerPair: 10 };
    const gauntlet = m.schedule(players, { ...cfg, format: 'gauntlet' });
    const rr = m.schedule(players, { ...cfg, gamesPerPair: 2 });
    const match = m.schedule(players.slice(0,2), { ...cfg, format: 'match', gamesPerPair: 2 });
    const a = new m.Adjudicator({ ...cfg, resignMoves: 2, resignScore: 100, drawMoves: 2, drawScore: 10, drawMinPly: 5 });
    const observations = [a.observe('w',{cp:-100},1),a.observe('b',{cp:50},2),a.observe('w',undefined,3),a.observe('b',{cp:0},4),a.observe('w',{mate:-2},5)];
    const d = new m.Adjudicator({ ...cfg, resignMoves:0, drawMoves:2, drawScore:0, drawMinPly:4 });
    const draws = [d.observe('w',{cp:0},1), d.observe('b',{cp:0},2),d.observe('w',undefined,3),d.observe('b',{cp:0},4),d.observe('w',{cp:0},5)];
    const mate = new Chess(); for (const san of ['f3','e5','g4','Qh4#']) mate.move(san);
    const rep = new Chess(); for (const san of ['Nf3','Nf6','Ng1','Ng8','Nf3','Nf6','Ng1','Ng8']) rep.move(san);
    let invalid = 0;
    for (const config of [{...cfg,gamesPerPair:3},{...cfg,initial:0},{...cfg,parallel:0}]) try { m.schedule(players,config); } catch { invalid++; }
    return { gauntlet, rr, match, book, observations, draws, invalid, parallel:m.defaultParallel(), hardware:navigator.hardwareConcurrency,
      endings:[mate,new Chess('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1'),rep,new Chess('7k/8/8/8/8/8/R7/K7 w - - 100 51')].map(m.gameReason) };
  }, { epd:readFileSync(data('openings.epd'),'utf8'), pgn:readFileSync(data('openings.pgn'),'utf8') });
  expect(result.gauntlet).toHaveLength(20); expect(result.rr).toHaveLength(6); expect(result.match).toHaveLength(2);
  for (const pairs of [result.gauntlet,result.rr,result.match]) for (let i=0;i<pairs.length;i+=2) {
    expect(pairs[i].white.id).toBe(pairs[i+1].black.id); expect(pairs[i].black.id).toBe(pairs[i+1].white.id); expect(pairs[i].opening).toEqual(pairs[i+1].opening);
  }
  expect(result.book.map(o=>o.moves.length)).toEqual([4,3]);
  expect(result.observations).toEqual([undefined,undefined,undefined,undefined,'Resignation']); expect(result.draws).toEqual([undefined,undefined,undefined,undefined,'Draw adjudication']);
  expect(result.invalid).toBe(3); expect(result.parallel).toBe(Math.max(1,result.hardware-1));
  expect(result.endings).toEqual(['Checkmate','Stalemate','Repetition','Fifty-move rule']); save('fragments.json',result);
  for(const name of ['openings.epd','openings.pgn']){
    await page.getByLabel('Openings (EPD or PGN)',{exact:true}).setInputFiles(data(name));
    await expect(page.getByText(new RegExp(name.replace('.', '\\.')+' · \\d+ openings'))).toBeVisible();
  }
  await page.getByRole('button',{name:'Clear openings',exact:true}).click();
});

for (const [mode, reason] of [['illegal','Illegal move'],['crash','Engine failure'],['message-failure','Engine failure'],['hang','Time forfeit'],['mate','Checkmate'],['draw','Draw adjudication'],['resign','Resignation']]) test(`fragments: ${reason} (${mode}) is a game result`, async ({ page }) => {
  await scripted(page,mode); await page.goto('/#/tournaments');
  const result = await page.evaluate(async mode => {
    const m = await import('/src/lib/browserTournament.ts');
    const games = await m.runTournament([{id:1,name:'A'},{id:2,name:'B'}],{...m.defaultConfig(),initial:100,increment:10,parallel:2,drawMoves:mode==='draw'?2:0,drawMinPly:2,resignMoves:mode==='resign'?2:0},()=>{});
    return {games,stats:(window as any).workerStats};
  }, mode);
  expect(result.games.map(g=>g.reason)).toEqual([reason,reason]); expect(result.games.map(g=>g.result)).toEqual(mode==='draw'?['1/2-1/2','1/2-1/2']:['0-1','0-1']);
  expect(result.stats.live).toBe(0); expect(result.stats.peak).toBe(4); expect(result.stats.created).toBe(4); expect(result.stats.terminated).toBe(4);
  expect(result.stats.commands.filter((c:string)=>c.startsWith('go ')).every((c:string)=>/^go wtime \d+ btime \d+ winc 10 binc 10$/.test(c))).toBe(true);
  for (const game of result.games) for (const move of game.moves) expect(move.clockAfter).toBeGreaterThan(0);
  save(`fault-${mode}.json`,result);
});

test('fragments: decimal clocks use integer UCI milliseconds and matching accounting', async ({ page }) => {
  await scripted(page); await page.goto('/#/tournaments');
  const result = await page.evaluate(async () => {
    const m = await import('/src/lib/browserTournament.ts');
    const games = await m.runTournament([{id:1,name:'A'},{id:2,name:'B'}], {...m.defaultConfig(),initial:1000.6,increment:2.01*1000,parallel:2}, () => {});
    return {games,commands:(window as any).workerStats.commands.filter((c:string) => c.startsWith('go '))};
  });
  expect(result.commands).toHaveLength(8);
  expect(result.commands.every((c:string) => /^go wtime \d+ btime \d+ winc 2010 binc 2010$/.test(c))).toBe(true);
  for (const g of result.games) {
    expect(g.reason).toBe('Checkmate'); expect(g.pgn).toContain('[TimeControl "1.001+2.01"]');
    const clocks = {w:1001,b:1001};
    for (const move of g.moves) { clocks[move.side] += 2010-move.elapsed; expect(Math.abs(clocks[move.side]-move.clockAfter)).toBeLessThan(0.001); }
  }
  save('decimal-clocks.json',result);
});

test('fragments: real ngn accepts a 2.01 second increment from the form', async ({ page }) => {
  await page.goto('/#/tournaments');
  await page.getByLabel('Clock (seconds)',{exact:true}).fill('1');
  await page.getByLabel('Increment (seconds)',{exact:true}).fill('2.01');
  await page.getByLabel('Parallel games',{exact:true}).fill('1');
  await page.getByLabel('Openings (EPD or PGN)',{exact:true}).setInputFiles({name:'mate.epd',mimeType:'text/plain',buffer:Buffer.from('6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - id "Mate in one";')});
  await page.getByRole('button',{name:'Start tournament',exact:true}).click();
  await expect(page.getByText('2 games completed',{exact:true})).toBeVisible({timeout:20000});
  const rows = await page.locator('.game').allTextContents();
  expect(rows).toHaveLength(2); for (const row of rows) expect(row).toContain('1-0 · Checkmate');
  save('decimal-clocks-real.json',{incrementSeconds:2.01,rows});
});

test('fragments: replay stays on the selected game as earlier parallel games finish', async ({ page }) => {
  const errors:string[]=[]; page.on('pageerror',e => errors.push(e.message));
  await page.addInitScript(() => {
    let next=0;
    window.Worker=class extends EventTarget {
      id=++next; position='';
      postMessage(command:string) {
        if(command.startsWith('position ')) this.position=command;
        const send=(data:string) => setTimeout(() => this.dispatchEvent(new MessageEvent('message',{data})),1);
        if(command==='uci') send('uciok'); else if(command==='isready') send('readyok');
        else if(command.startsWith('go ')) {
          if(this.id===1) { (window as any).releaseSlow=() => send('bestmove e2e5'); return; }
          const ply=this.position.split(' moves ')[1]?.split(' ').length ?? 0;
          send('bestmove '+['f2f3','e7e5','g2g4','d8h4'][ply]);
        }
      }
      terminate() {}
    } as unknown as typeof Worker;
  });
  await page.goto('/#/tournaments');
  await page.getByLabel('Parallel games',{exact:true}).fill('2');
  await page.getByRole('button',{name:'Start tournament',exact:true}).click();
  await expect(page.locator('.game')).toHaveCount(1);
  await page.locator('.game button').first().click();
  await page.getByRole('button',{name:'Next',exact:true}).click();
  await page.getByRole('button',{name:'Next',exact:true}).click();
  const before=await page.locator('.replay').innerHTML();
  await page.evaluate(() => (window as any).releaseSlow());
  await expect(page.getByText('2 games completed',{exact:true})).toBeVisible();
  await expect(page.locator('.replay h2')).toHaveText('Game 2');
  expect(await page.locator('.replay').innerHTML()).toBe(before);
  await page.getByRole('button',{name:'Next',exact:true}).click();
  await expect(page.getByText('Move 3 / 4',{exact:true})).toBeVisible();
  await page.locator('.game button').first().click();
  await expect(page.locator('.replay h2')).toHaveText('Game 1');
  await expect(page.getByText('Move 0 / 0',{exact:true})).toBeVisible();
  await expect(page.getByRole('button',{name:'Next',exact:true})).toBeDisabled();
  expect(errors).toEqual([]); save('parallel-replay.json',{selectedGame:2,preservedPly:2,errors});
});

test('fragments: quoted and backslash names replay in the shipping viewer with setup and comments', async ({ page }) => {
  await scripted(page); await page.goto('/#/tournaments');
  const names=['ngn "Reference" \\ local','ngn \\ "Challenger"'];
  const games=await page.evaluate(async names => {
    const m=await import('/src/lib/browserTournament.ts');
    return m.runTournament(names.map((name,id) => ({id,name})),{...m.defaultConfig(),initial:1000,parallel:2},()=>{});
  },names);
  const setup=readFileSync(path.resolve('../web/viewer/tests/fixtures/promotion.pgn'),'utf8');
  const setupGame=new Chess(); setupGame.loadPgn(setup);
  const escaped=(s:string) => s.replace(/\\/g,'\\\\').replace(/"/g,'\\"');
  const inputs=[...games.map(g => ({pgn:g.pgn,white:g.white,black:g.black,result:g.result})),
    {pgn:setup.replace(/^\[White .*$/m,`[White "${escaped(names[0])}"]`).replace(/^\[Black .*$/m,`[Black "${escaped(names[1])}"]`),white:names[0],black:names[1],result:'*'}];
  const parsed=await page.evaluate(async inputs => {
    const {Chess}=await import('/node_modules/chess.js/dist/esm/chess.js');
    const {loadGamePgn,parseOpenings}=await import('/src/lib/browserTournament.ts');
    return inputs.map(input => { const c=new Chess(); loadGamePgn(c,input.pgn); return {headers:c.getHeaders(),fen:c.fen(),plies:c.history().length,comments:c.getComments(),book:parseOpenings(input.pgn,'pgn')}; });
  },inputs);
  await page.addScriptTag({content:readFileSync(path.resolve('../web/viewer/rungine-viewer.js'),'utf8')});
  await page.evaluate(() => document.querySelector('main')!.appendChild(document.createElement('rungine-viewer')));
  const viewer=page.locator('rungine-viewer');
  for(const [i,input] of inputs.entries()) {
    expect(parsed[i].headers.White).toBe(input.white); expect(parsed[i].headers.Black).toBe(input.black);
    expect(parsed[i].headers.Result).toBe(input.result); expect(parsed[i].book[0].moves).toHaveLength(parsed[i].plies);
    expect(parsed[i].comments.length).toBeGreaterThan(0);
    await viewer.evaluate((el,pgn) => { (el as any).pgn=pgn; },input.pgn);
    await expect(viewer.locator('header strong').nth(0)).toHaveText(input.white);
    await expect(viewer.locator('header strong').nth(1)).toHaveText(input.black);
    await expect(viewer.locator('[role="alert"]')).toHaveCount(0);
    await viewer.getByRole('button',{name:'Last move',exact:true}).click();
    await expect(viewer.locator('.viewer')).toHaveAttribute('data-fen',parsed[i].fen);
    if (i < games.length) {
      const elapsed = parsed[i].comments.find((comment: { fen: string }) => comment.fen === parsed[i].fen)?.comment.match(/\[%emt\s+([^\]]+)\]/)?.[1];
      expect(elapsed).toBeTruthy();
      await expect(viewer.locator('[data-emt]')).toHaveText(elapsed!);
    }
  }
  expect(parsed[2].fen).toBe(setupGame.fen()); expect(parsed[2].headers.SetUp).toBe('1');
  await expect(viewer.getByLabel('Evaluation',{exact:true})).toBeVisible();
  save('quoted-export.json',{names,parsed,viewerReplayed:inputs.length});
});

test('regression: whitespace in uploaded PGN tags preserves one paired opening', async ({ page }) => {
  await scripted(page, 'book-stop'); await page.goto('/#/tournaments');
  const pgn = readFileSync(data('whitespace-opening.pgn'), 'utf8');
  await page.getByLabel('Openings (EPD or PGN)', { exact: true }).setInputFiles(data('whitespace-opening.pgn'));
  await expect(page.getByText('whitespace-opening.pgn · 1 openings · paired colors', { exact: true })).toBeVisible();
  const parsed = await page.evaluate(async pgn => {
    const { Chess } = await import('/node_modules/chess.js/dist/esm/chess.js');
    const { parseOpenings, loadGamePgn } = await import('/src/lib/browserTournament.ts');
    const chess = new Chess(); loadGamePgn(chess, pgn);
    const setup = '[\nEvent\t"Second opening"\n]\n[ SetUp\n"1" ]\n[ FEN\t"rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1"\n]\n[Result "*"]\n\n1... e5 *';
    return { single: parseOpenings(pgn, 'pgn'), multiple: parseOpenings(pgn + '\n\n' + setup, 'pgn'), headers: chess.getHeaders(), fen: chess.fen() };
  }, pgn);
  const bookMoves = ['e2e4', 'e7e5', 'g1f3', 'b8c6'];
  expect(parsed.single.map(o => o.moves)).toEqual([bookMoves]);
  expect(parsed.multiple.map(o => o.moves)).toEqual([bookMoves, ['e7e5']]);
  expect(parsed.multiple[1].fen).toContain(' b KQkq ');
  expect(parsed.headers).toMatchObject({ Event: 'Single legal opening', White: 'Book White', Black: 'Book Black' });
  await page.getByLabel('Format', { exact: true }).selectOption('match');
  await page.getByLabel('Parallel games', { exact: true }).fill('2');
  await page.getByRole('button', { name: 'Start tournament', exact: true }).click();
  await expect(page.getByText('2 games completed', { exact: true })).toBeVisible();
  const positions = await page.evaluate(() => (window as any).workerStats.commands.filter((c: string) => c.startsWith('position ')));
  expect(positions).toHaveLength(2);
  for (const position of positions) expect(position).toContain(' moves ' + bookMoves.join(' '));
  for (let i = 0; i < 2; i++) {
    await page.locator('.game button:first-child').nth(i).click();
    await expect(page.getByText('Move 0 / 4', { exact: true })).toBeVisible();
    for (let ply = 0; ply < 4; ply++) await page.getByRole('button', { name: 'Next', exact: true }).click();
    await expect(page.getByText('Move 4 / 4', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Next', exact: true })).toBeDisabled();
  }
  await page.addScriptTag({ content: readFileSync(path.resolve('../web/viewer/rungine-viewer.js'), 'utf8') });
  await page.evaluate(pgn => {
    const viewer = document.createElement('rungine-viewer'); (viewer as any).pgn = pgn;
    document.querySelector('main')!.appendChild(viewer);
  }, pgn);
  const viewer = page.locator('rungine-viewer');
  await expect(viewer.locator('header strong').first()).toHaveText('Book White');
  await expect(viewer.locator('header strong').nth(1)).toHaveText('Book Black');
  await expect(viewer.locator('.meta')).toContainText('Single legal opening');
  await viewer.getByRole('button', { name: 'Last move', exact: true }).click();
  await expect(viewer.locator('.viewer')).toHaveAttribute('data-fen', parsed.fen);
  save('tag-whitespace.json', { ...parsed, positions, pairedGamesReplayed: 2, shippingViewerReplayed: true });
});

test('regression: PGN comments cannot split games or replace viewer headers', async ({ page }) => {
  await page.goto('/#/tournaments');
  const pgn = readFileSync(data('commented-openings.pgn'), 'utf8');
  await page.getByLabel('Openings (EPD or PGN)', { exact: true }).setInputFiles(data('commented-openings.pgn'));
  await expect(page.getByText('commented-openings.pgn · 2 openings · paired colors', { exact: true })).toBeVisible();
  const parsed = await page.evaluate(async pgn => {
    const { Chess } = await import('/node_modules/chess.js/dist/esm/chess.js');
    const { parseOpenings, loadGamePgn } = await import('/src/lib/browserTournament.ts');
    const first = pgn.slice(0, pgn.indexOf('; [Event "Between games comment"]'));
    const chess = new Chess(); loadGamePgn(chess, first);
    return { openings: parseOpenings(pgn, 'pgn'), headers: chess.getHeaders(), comments: chess.getComments(), fen: chess.fen(), first };
  }, pgn);
  expect(parsed.openings.map(o => o.moves)).toEqual([['e2e4', 'e7e5', 'g1f3', 'b8c6'], ['d2d4', 'd7d5', 'c2c4']]);
  expect(parsed.headers).toMatchObject({ White: 'Actual White', Black: 'Actual Black', Event: 'First opening' });
  expect(parsed.comments.map(c => c.comment).join(' ')).toContain('[White "Comment text"]');
  await page.addScriptTag({ content: readFileSync(path.resolve('../web/viewer/rungine-viewer.js'), 'utf8') });
  await page.evaluate(pgn => {
    const viewer = document.createElement('rungine-viewer');
    (viewer as any).pgn = pgn; document.querySelector('main')!.appendChild(viewer);
  }, parsed.first);
  const viewer = page.locator('rungine-viewer');
  await expect(viewer.locator('header strong').first()).toHaveText('Actual White');
  await expect(viewer.locator('header strong').nth(1)).toHaveText('Actual Black');
  await expect(viewer.locator('.meta')).toContainText('First opening');
  await expect(viewer.locator('[role="alert"]')).toHaveCount(0);
  await viewer.getByRole('button', { name: 'Last move', exact: true }).click();
  await expect(viewer.locator('.viewer')).toHaveAttribute('data-fen', parsed.fen);
  save('comment-boundaries.json', { ...parsed, shippingViewerReplayed: true });
});

test('regression: early fractional timers reschedule and only expired clocks forfeit', async ({ page }) => {
  await page.goto('/#/tournaments');
  const result = await page.evaluate(async () => {
    const m = await import('/src/lib/browserTournament.ts');
    const original = { Worker: window.Worker, setTimeout: window.setTimeout, clearTimeout: window.clearTimeout };
    // Drive actual command timers deterministically at a fractional millisecond.
    // Every search gets an early wakeup, then either a move or its true deadline.
    let now = 0, id = 0;
    const pending = new Map<number, () => void>();
    const early: number[] = [], rearmed: number[] = [];
    let searching = false, phase: 'move' | 'expired' | 'late' = 'move';
    Object.defineProperty(performance, 'now', { configurable: true, value: () => now });
    window.setTimeout = ((callback: () => void, delay: number) => {
      const timer = ++id; pending.set(timer, callback);
      if (searching) rearmed.push(delay);
      return timer;
    }) as typeof setTimeout;
    window.clearTimeout = (timer: number | undefined) => { if (timer !== undefined) pending.delete(timer); };
    window.Worker = class extends EventTarget {
      position = '';
      postMessage(command: string) {
        const send = (data: string) => this.dispatchEvent(new MessageEvent('message', { data }));
        if (command === 'uci' || command === 'isready') { send(command === 'uci' ? 'uciok' : 'readyok'); return; }
        if (command.startsWith('position ')) this.position = command;
        if (!command.startsWith('go ')) return;
        const ply = this.position.split(' moves ')[1]?.split(' ').length ?? 0;
        if (ply < 2) {
          now += 0.25; send('bestmove ' + ['e2e4', 'e7e5'][ply]); return;
        }
        const [timer, callback] = [...pending.entries()].at(-1)!;
        // Each side used 0.25 ms, so White now has a fractional 999.75 ms.
        // Wake its next timer at 999.25 ms, with 0.5 ms still remaining.
        now += 999.25; searching = true; early.push(0.5);
        pending.delete(timer); callback(); searching = false;
        queueMicrotask(() => {
          if (phase === 'expired') {
            now += 0.5;
            const [next, expire] = [...pending.entries()].at(-1) ?? [];
            if (next !== undefined) { pending.delete(next); expire!(); }
          } else {
            if (phase === 'late') now += 0.75;
            // Resign on this valid move so the tiny clock needs no next turn.
            send('info depth 1 score cp -600\nbestmove g1f3');
          }
        });
      }
      terminate() {}
    } as unknown as typeof Worker;
    try {
      const players = [{ id: 1, name: 'A' }, { id: 2, name: 'B' }];
      const config = { ...m.defaultConfig(), initial: 1000, increment: 0, parallel: 1, resignMoves: 1, drawMoves: 0 };
      const run = () => m.runTournament(players, config, () => {});
      const moved = await run(); phase = 'expired'; const expired = await run();
      phase = 'late'; const late = await run();
      return { moved, expired, late, early, rearmed, timersLeft: pending.size };
    } finally {
      window.Worker = original.Worker; window.setTimeout = original.setTimeout; window.clearTimeout = original.clearTimeout;
      delete (performance as any).now;
    }
  });
  expect(result.moved.map(g => g.reason)).toEqual(['Resignation', 'Resignation']);
  expect(result.moved.map(g => g.moves[2].clockAfter)).toEqual([0.5, 0.5]);
  for (const games of [result.expired, result.late]) {
    expect(games.map(g => g.reason)).toEqual(['Time forfeit', 'Time forfeit']);
    expect(games.map(g => g.clocks.w)).toEqual([0, 0]);
    expect(games.every(g => g.moves.length === 2)).toBe(true);
  }
  expect(result.early).toHaveLength(6); expect(result.rearmed).toHaveLength(6);
  expect(result.rearmed.every(delay => delay >= 0.5)).toBe(true); expect(result.timersLeft).toBe(0);
  save('fractional-deadlines.json', result);
});

test('scoring: identical results agree with a compiled Go test binary', async ({ page }) => {
  test.setTimeout(60000); mkdirSync(evidence,{recursive:true});
  const input=readFileSync(data('scoring.json'),'utf8');
  const binary=path.join(evidence,'scoring.test');
  execFileSync('nice',['-n','10','go','test','-c','-p','2','-ldflags=-s -w','-o',binary,'./internal/tournament'],{cwd:path.resolve('..')});
  const output=execFileSync(binary,['-test.run','^TestBrowserScoringReference$'],{input,env:{...process.env,RUNGINE_SCORING_ORACLE:'1'}}).toString();
  const go=JSON.parse(output.match(/BROWSER_SCORING=(.+)/)![1]);
  await page.goto('/#/tournaments');
  const browser=await page.evaluate(async input=>{
    const {buildStandings}=await import('/src/lib/tournamentScoring.ts');
    const names=[...new Set(input.flatMap((g:any)=>[g.white,g.black]))];
    const players=names.map((name,id)=>({name,id}));
    return buildStandings(players,input.map((g:any)=>({...g,whiteId:names.indexOf(g.white),blackId:names.indexOf(g.black)})));
  },JSON.parse(input));
  let maxError=0;
  for(const row of go){const b=browser.find(p=>p.name===row.Name)!;expect([b.wins,b.draws,b.losses,b.played,b.points,b.score]).toEqual([row.Wins,row.Draws,row.Losses,row.Games,row.Points,row.Score]);for(let i=0;i<3;i++){const error=Math.abs(b.elo[i]-row.Elo[i]);maxError=Math.max(maxError,error);expect(error).toBeLessThan(0.1);}}
  save('scoring.json',{go,browser,maxError,output});
});

test('real ngn: 20 paired gauntlet games, clocks, exports and viewer', async ({ page }) => {
  test.setTimeout(180000); let wasmLoads=0;
  page.on('request',r=>{if(r.url().endsWith('/engine/ngn.wasm'))wasmLoads++;});
  await page.addInitScript(()=>{
    const Original=window.Worker; (window as any).workerStats={created:0,live:0,peak:0,terminated:0,go:[]};
    window.Worker=class extends Original{
      constructor(url:string|URL,opts?:WorkerOptions){super(url,opts);const s=(window as any).workerStats;s.created++;s.live++;s.peak=Math.max(s.peak,s.live);}
      postMessage(command:any){if(typeof command==='string'&&command.startsWith('go '))(window as any).workerStats.go.push(command);super.postMessage(command);}
      terminate(){const s=(window as any).workerStats;s.live--;s.terminated++;super.terminate();}
    };
  });
  await page.goto('/#/tournaments');
  const result=await page.evaluate(async epd=>{
    const m=await import('/src/lib/browserTournament.ts');
    const players=['ngn · Challenger','ngn · Reference with a long name','ngn · Clock pressure'].map((name,id)=>({id,name,options:{'Hash':2,'Move Overhead':0}}));
    const config={...m.defaultConfig(),format:'gauntlet' as const,gamesPerPair:10,initial:1000,increment:10,parallel:4,openings:m.parseOpenings(epd,'epd')};
    const games=await m.runTournament(players,config,()=>{});
    return {players,config,games,stats:(window as any).workerStats};
  },readFileSync(data('openings.epd'),'utf8'));
  save('tournament-attempt.json',{...result,wasmLoads});
  expect(result.games).toHaveLength(20);expect(result.stats.peak).toBe(8);expect(result.stats.created).toBe(40);expect(result.stats.live).toBe(0);expect(wasmLoads).toBe(40);
  let legalPlies=0,annotatedPlies=0;
  for(let i=0;i<20;i++){
    const g=result.games[i],chess=new Chess();chess.loadPgn(g.pgn);expect(chess.getHeaders().Result).toBe(g.result);
    const replay=new Chess(g.opening.fen);for(const move of g.opening.moves)replay.move(move);
    const clocks={w:1000,b:1000};
    const annotations=[...g.pgn.matchAll(/\[%clk (\d+):(\d+):(\d+\.\d+)\]/g)].map(m=>Number(m[1])*3600000+Number(m[2])*60000+Number(m[3])*1000);
    expect(annotations).toHaveLength(g.moves.length);
    for(const [idx,m]of g.moves.entries()){
      expect(replay.turn()).toBe(m.side);replay.move(m.uci);legalPlies++;
      clocks[m.side]=clocks[m.side]-m.elapsed+10;expect(Math.abs(clocks[m.side]-m.clockAfter)).toBeLessThan(0.001);
      expect(Math.abs(annotations[idx]-m.clockAfter)).toBeLessThanOrEqual(0.501);annotatedPlies++;
    }
    expect(replay.fen()).toBe(chess.fen());
    if(i%2===0){const b=result.games[i+1];expect(g.whiteId).toBe(b.blackId);expect(g.blackId).toBe(b.whiteId);expect(g.opening).toEqual(b.opening);}
  }
  const timeLosses=result.games.filter(g=>g.reason==='Time forfeit').length;
  expect(timeLosses).toBeGreaterThan(0);
  // Load every export into the shipping custom element, then advance to its end.
  await page.addScriptTag({content:readFileSync(path.resolve('../web/viewer/rungine-viewer.js'),'utf8')});
  const viewer=page.locator('rungine-viewer');
  await page.evaluate(()=>document.querySelector('main')!.appendChild(document.createElement('rungine-viewer')));
  for(const g of result.games){
    await viewer.evaluate((el,pgn)=>{(el as any).pgn=pgn;},g.pgn);
    await expect(viewer.locator('[role="alert"]')).toHaveCount(0);
    await expect(viewer.getByRole('button',{name:'Last move',exact:true})).toBeVisible();
    await viewer.getByRole('button',{name:'Last move',exact:true}).click();
    const c=new Chess();c.loadPgn(g.pgn);await expect(viewer.locator('.viewer')).toHaveAttribute('data-fen',c.fen());
  }
  save('tournament.json',{...result,wasmLoads,legalPlies,annotatedPlies,timeLosses,viewerReplayed:20});
});

test('layout: 390 and 1440, empty, one and eight players with 20 games', async ({ browser }) => {
  test.setTimeout(60000);mkdirSync(evidence,{recursive:true});
  const context=await browser.newContext({viewport:{width:390,height:844},recordVideo:{dir:path.join(evidence,'video'),size:{width:390,height:844}}});
  const page=await context.newPage();await scripted(page);await page.goto('/#/tournaments');
  let dialogs=0;page.on('dialog',async dialog=>{dialogs++;await dialog.dismiss();});
  // Capture the same states at each width; results are deterministic legal mates.
  const shots:string[]=[];
  for(const width of [390,1440]){
    await page.setViewportSize({width,height:width===390?844:1000});await page.goto('/#/tournaments');await page.reload();
    await page.getByRole('button',{name:'Remove player 2',exact:true}).click();await page.getByRole('button',{name:'Remove player 1',exact:true}).click();
    await expect(page.getByRole('button',{name:/^Start (new )?tournament$/})).toBeDisabled();
    await page.screenshot({path:path.join(evidence,`tournament-${width}-0.png`),fullPage:true});shots.push(`tournament-${width}-0.png`);
    await page.getByRole('button',{name:'Add player',exact:true}).click();
    await page.getByLabel('Name',{exact:true}).fill('ngn · A very long challenger name for the tournament');
    await page.screenshot({path:path.join(evidence,`tournament-${width}-1.png`),fullPage:true});shots.push(`tournament-${width}-1.png`);
    for(let i=1;i<8;i++)await page.getByRole('button',{name:'Add player',exact:true}).click();
    for(let i=0;i<8;i++)await page.getByLabel('Name',{exact:true}).nth(i).fill(`ngn · Player ${i+1} with a long tournament name`);
    await page.getByLabel('Format',{exact:true}).selectOption('match');await expect(page.getByRole('button',{name:/^Start (new )?tournament$/})).toBeDisabled();
    // A 20-game match, followed by eight-player roster editing to verify retained standings.
    for(let i=8;i>2;i--)await page.getByRole('button',{name:`Remove player ${i}`,exact:true}).click();
    await page.getByLabel('Games per pair').fill('20');await page.getByLabel('Parallel games').fill('4');await page.getByRole('button',{name:/^Start (new )?tournament$/}).click();
    await expect(page.getByText('20 games completed',{exact:true})).toBeVisible();
    await expect(page.locator('.game')).toHaveCount(8);await expect(page.getByRole('button',{name:'+12 more',exact:true})).toBeVisible();
    // Keep the 20 results while showing eight long player rows.
    for(let i=2;i<8;i++)await page.getByRole('button',{name:'Add player',exact:true}).click();
    for(let i=0;i<8;i++)await page.getByLabel('Name',{exact:true}).nth(i).fill(`ngn · Player ${i+1} with a long tournament name`);
    await page.getByLabel('Format',{exact:true}).selectOption('gauntlet');
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);expect(overflow).toBe(false);
    await page.screenshot({path:path.join(evidence,`tournament-${width}-8.png`),fullPage:true});shots.push(`tournament-${width}-8.png`);
    await expect(page.locator('tbody tr')).toHaveCount(8);
    await page.locator('.results').evaluate(el=>el.scrollIntoView({block:'start'}));
    await page.screenshot({path:path.join(evidence,`tournament-${width}-8-results.png`),fullPage:true});shots.push(`tournament-${width}-8-results.png`);
    await page.getByRole('button',{name:'+12 more',exact:true}).scrollIntoViewIfNeeded();
    await page.screenshot({path:path.join(evidence,`tournament-${width}-limit.png`),fullPage:true});shots.push(`tournament-${width}-limit.png`);
    await page.getByRole('button',{name:'+12 more',exact:true}).click();await expect(page.locator('.game')).toHaveCount(20);
    await page.getByRole('button',{name:'Show fewer',exact:true}).click();await page.locator('.game button:first-child').first().click();
    await page.getByRole('button',{name:'Next',exact:true}).click();await expect(page.getByText('Move 1 / 4',{exact:true})).toBeVisible();
    await page.goto('/#/engines');await page.goto('/#/tournaments');await expect(page.locator('.game')).toHaveCount(8);
  }
  expect(dialogs).toBe(0);const video=page.video()!;await context.close();await video.saveAs(path.join(evidence,'tournament.webm'));
  save('layout.json',{widths:[390,1440],players:[0,1,8],games:20,inlineLimit:8,shots,dialogs,video:'tournament.webm'});
});
