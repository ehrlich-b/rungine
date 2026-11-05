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
    await expect(page.getByRole('button',{name:'Start tournament'})).toBeDisabled();
    await page.screenshot({path:path.join(evidence,`tournament-${width}-0.png`),fullPage:true});shots.push(`tournament-${width}-0.png`);
    await page.getByRole('button',{name:'Add player',exact:true}).click();
    await page.getByLabel('Name',{exact:true}).fill('ngn · A very long challenger name for the tournament');
    await page.screenshot({path:path.join(evidence,`tournament-${width}-1.png`),fullPage:true});shots.push(`tournament-${width}-1.png`);
    for(let i=1;i<8;i++)await page.getByRole('button',{name:'Add player',exact:true}).click();
    for(let i=0;i<8;i++)await page.getByLabel('Name',{exact:true}).nth(i).fill(`ngn · Player ${i+1} with a long tournament name`);
    await page.getByLabel('Format',{exact:true}).selectOption('match');await expect(page.getByRole('button',{name:'Start tournament'})).toBeDisabled();
    // A 20-game match, followed by eight-player roster editing to verify retained standings.
    for(let i=8;i>2;i--)await page.getByRole('button',{name:`Remove player ${i}`,exact:true}).click();
    await page.getByLabel('Games per pair').fill('20');await page.getByLabel('Parallel games').fill('4');await page.getByRole('button',{name:'Start tournament'}).click();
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
