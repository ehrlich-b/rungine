import { test, expect, type Page, type Frame } from '@playwright/test';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';

const evidence = process.env.RUNGINE_EVIDENCE ?? path.resolve('../../evidence');
function save(name: string, value: unknown) {
  mkdirSync(evidence, { recursive: true });
  writeFileSync(path.join(evidence, name), JSON.stringify(value, null, 2));
}

// Legal, deterministic Fool's Mate; interruption holds a real search mid-game.
async function engine(page: Page, blockGame = 0, blockPly = 2) {
  await page.addInitScript(({ blockGame, blockPly }) => {
    const control = { created: 0, live: 0, held: false, blocking: true, searches: [] as { game: number; ply: number; position: string }[] };
    (window as any).resumeEngine = control;
    window.Worker = class extends EventTarget {
      id = ++control.created; position = ''; closed = false;
      constructor() { super(); control.live++; }
      postMessage(command: string) {
        if (command.startsWith('position fen ')) this.position = command;
        let data = command === 'uci' ? 'uciok' : command === 'isready' ? 'readyok' : '';
        if (command.startsWith('go ')) {
          const ply = this.position.split(' moves ')[1]?.split(' ').length ?? 0;
          const game = Math.ceil(this.id / 2);
          control.searches.push({ game, ply, position: this.position });
          if (control.blocking && this.id === blockGame * 2 - 1 && ply === blockPly) { control.held = true; return; }
          data = 'bestmove ' + ['f2f3', 'e7e5', 'g2g4', 'd8h4'][ply];
        }
        if (data) setTimeout(() => { if (!this.closed) this.dispatchEvent(new MessageEvent('message', { data })); }, 1);
      }
      terminate() { if (!this.closed) control.live--; this.closed = true; }
    } as unknown as typeof Worker;
  }, { blockGame, blockPly });
}

async function record(target: Page | Frame): Promise<any> {
  return target.evaluate(() => new Promise((resolve, reject) => {
    const request = indexedDB.open('rungine-tournament', 1);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction('checkpoints');
      const get = tx.objectStore('checkpoints').get('current');
      tx.oncomplete = () => { resolve(get.result); db.close(); };
      tx.onabort = () => { reject(tx.error); db.close(); };
    };
  }));
}
async function writeRecord(page: Page, value: any) {
  await page.evaluate(value => new Promise<void>((resolve, reject) => {
    const request = indexedDB.open('rungine-tournament', 1);
    request.onsuccess = () => {
      const db = request.result, tx = db.transaction('checkpoints', 'readwrite');
      tx.objectStore('checkpoints').put(value, 'current');
      tx.oncomplete = () => { db.close(); resolve(); };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
    request.onerror = () => reject(request.error);
  }), value);
}
async function setup(target: Page | Frame, games = 2) {
  await target.getByLabel('Parallel games', { exact: true }).fill('1');
  await target.getByLabel('Games per pair', { exact: true }).fill(String(games));
}
async function held(page: Page, completed: number) {
  await expect.poll(() => page.evaluate(() => (window as any).resumeEngine.held)).toBe(true);
  await expect.poll(async () => (await record(page)).state.completed.length).toBe(completed);
}
function guard(page: Page) {
  page.on('dialog', () => { throw new Error('Unexpected dialog'); });
  page.on('popup', () => { throw new Error('Unexpected popup'); });
  page.on('request', r => { if (/^https?:/.test(r.url())) expect(new URL(r.url()).hostname).toBe('localhost'); });
}

test('resume: completed games survive reload exactly once and the unfinished pairing restarts', async ({ page, context }) => {
  guard(page); await engine(page, 2); await page.goto('/#/tournaments'); await setup(page);
  await page.getByRole('button', { name: 'Start tournament', exact: true }).click(); await held(page, 1);
  const before = await record(page);
  expect(before.version).toBe(1); expect(Object.keys(before.engines).sort()).toEqual(['chess-rules.js', 'ngn-worker.js', 'ngn.wasm', 'wasm_exec.js']);
  for (const hash of Object.values(before.engines)) expect(hash).toMatch(/^[a-f0-9]{64}$/);
  expect(before.state.unfinished).toEqual([2]); expect(before.state.pairings).toHaveLength(2);
  expect((await page.evaluate(() => (window as any).resumeEngine.searches)).slice(-1)[0].ply).toBe(2);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Resume tournament', exact: true })).toBeVisible();
  await expect(page.getByText('1 games completed', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => (window as any).resumeEngine.created)).toBe(0);
  const partialStandings = await page.locator('tbody tr').allTextContents();
  expect(await page.locator('tbody tr td:nth-child(2)').allTextContents()).toEqual(['1/0/0', '0/0/1']);
  // A second reload before consenting must neither launch workers nor add results.
  await page.reload(); await expect(page.getByRole('button', { name: 'Resume tournament', exact: true })).toBeVisible();
  expect((await record(page)).state.completed).toEqual(before.state.completed);
  await page.getByRole('button', { name: 'Resume tournament', exact: true }).click();
  await expect(page.getByText('2 games completed', { exact: true })).toBeVisible();
  const after = await record(page), resumedStandings = await page.locator('tbody tr').allTextContents();
  expect(after.state.completed[0]).toEqual(before.state.completed[0]);
  expect(after.state.completed.map((g: any) => g.number)).toEqual([1, 2]); expect(after.state.unfinished).toEqual([]);
  const searches = await page.evaluate(() => (window as any).resumeEngine.searches);
  expect(searches[0].ply).toBe(0); expect(searches[0].position).not.toContain(' moves ');
  const exported = page.waitForEvent('download'); await page.getByRole('button', { name: 'Export all', exact: true }).click();
  const download = await exported;
  const pgn = readFileSync((await download.path())!, 'utf8');
  expect([...pgn.matchAll(/\[Round "(\d+)"\]/g)].map(m => m[1])).toEqual(['1', '2']);
  expect(pgn).toBe(after.state.completed.map((g: any) => g.pgn).join('\n\n'));
  const reference = await context.newPage(); await engine(reference); await reference.goto('/#/tournaments'); await setup(reference);
  await reference.getByRole('button', { name: 'Start new tournament', exact: true }).click();
  await expect(reference.getByText('2 games completed', { exact: true })).toBeVisible();
  expect(await reference.locator('tbody tr').allTextContents()).toEqual(resumedStandings);
  await page.reload(); await expect(page.getByRole('heading', { name: 'Saved results', exact: true })).toBeVisible();
  expect(await page.locator('tbody tr').allTextContents()).toEqual(resumedStandings);
  expect(await page.evaluate(() => (window as any).resumeEngine.created)).toBe(0);
  save('resume-reload.json', { before, after, partialStandings, resumedStandings, uninterruptedStandings: await reference.locator('tbody tr').allTextContents(), searches, exportedRounds: [1, 2] });
});

test('resume: parallel completions never overwrite each other or count an active game', async ({ page }) => {
  guard(page); await engine(page, 1); await page.goto('/#/tournaments'); await setup(page, 4);
  await page.getByLabel('Parallel games', { exact: true }).fill('2');
  await page.getByRole('button', { name: 'Start tournament', exact: true }).click(); await held(page, 3);
  const before = await record(page);
  expect(before.state.completed.map((g: any) => g.number)).toEqual([2, 3, 4]);
  expect(before.state.unfinished).toEqual([1]);
  await page.reload(); await expect(page.getByRole('button', { name: 'Resume tournament', exact: true })).toBeVisible();
  await expect(page.getByText('3 games completed', { exact: true })).toBeVisible();
  await page.evaluate(() => { (window as any).resumeEngine.blocking = false; });
  await page.getByRole('button', { name: 'Resume tournament', exact: true }).click();
  await expect(page.getByText('4 games completed', { exact: true })).toBeVisible();
  const after = await record(page);
  expect(after.state.completed.map((g: any) => g.number)).toEqual([1, 2, 3, 4]);
  expect(after.state.completed.slice(1)).toEqual(before.state.completed);
  expect(after.state.unfinished).toEqual([]);
  expect(await page.evaluate(() => (window as any).resumeEngine.created)).toBe(2);
  save('resume-parallel.json', { before, after });
});

for (const corruption of ['checksum', 'version', 'duplicate', 'unfinished', 'pairing']) test(`resume refuses corrupt ${corruption} inline`, async ({ page }) => {
  guard(page); await engine(page, 2); await page.goto('/#/tournaments'); await setup(page);
  await page.getByRole('button', { name: 'Start tournament', exact: true }).click(); await held(page, 1);
  const saved = await record(page);
  if (corruption === 'checksum') saved.state.completed[0].pgn += ' broken';
  else if (corruption === 'version') saved.version = 99;
  else if (corruption === 'duplicate') saved.state.completed.push(saved.state.completed[0]);
  else if (corruption === 'unfinished') saved.state.unfinished = [1];
  else saved.state.pairings[1].white.name = 'Changed pairing';
  if (corruption !== 'checksum') saved.checksum = await page.evaluate(async saved => {
    const bytes = new TextEncoder().encode(JSON.stringify({ version: saved.version, engines: saved.engines, state: saved.state }));
    return [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map(n => n.toString(16).padStart(2, '0')).join('');
  }, saved);
  await writeRecord(page, saved); await page.reload();
  await expect(page.getByRole('alert')).toHaveText('Cannot resume: saved tournament is corrupt. Start a new tournament.');
  expect(await page.evaluate(() => (window as any).resumeEngine.created)).toBe(0);
  await expect(page.getByText('0 games completed', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Resume tournament', exact: true })).toHaveCount(0);
  save(`resume-corrupt-${corruption}.json`, { refused: await page.getByRole('alert').innerText(), workers: 0 });
});

for (const asset of ['ngn.wasm', 'ngn-worker.js']) test(`resume refuses changed engine ${asset} inline`, async ({ page }) => {
  guard(page); await engine(page, 2); await page.goto('/#/tournaments'); await setup(page);
  await page.getByRole('button', { name: 'Start tournament', exact: true }).click(); await held(page, 1);
  await page.route('**/engine/' + asset, route => route.fulfill({ body: 'different engine bytes' }));
  await page.reload();
  await expect(page.getByRole('alert')).toHaveText('Cannot resume: engine changed. Start a new tournament.');
  await expect(page.getByRole('button', { name: 'Resume tournament', exact: true })).toHaveCount(0);
  expect(await page.evaluate(() => (window as any).resumeEngine.created)).toBe(0);
  save(`resume-mismatch-${asset}.json`, { refused: await page.getByRole('alert').innerText(), workers: 0 });
});

for (const failAt of [1, 4]) test(`resume: quota abort at write ${failAt} keeps play running without a partially saved game`, async ({ page }) => {
  guard(page); await engine(page);
  await page.addInitScript(failAt => {
    const put = IDBObjectStore.prototype.put; let writes = 0;
    IDBObjectStore.prototype.put = function(...args: Parameters<typeof put>) {
      if (++writes === failAt) { this.transaction.abort(); throw new DOMException('Full', 'QuotaExceededError'); }
      return put.apply(this, args);
    };
  }, failAt);
  await page.goto('/#/tournaments'); await setup(page);
  await page.getByRole('button', { name: 'Start tournament', exact: true }).click();
  await expect(page.getByText('2 games completed', { exact: true })).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('Saving unavailable. Play can continue; reload may lose progress.');
  const stored = await record(page);
  if (failAt === 4) {
    expect(stored.state.completed.map((g: any) => g.number)).toEqual([1]);
    expect(stored.state.unfinished).toEqual([]);
  } else expect(stored).toBeUndefined();
  const rows = await page.locator('tbody tr').allTextContents();
  expect(await page.evaluate(() => (window as any).resumeEngine.live)).toBe(0);
  save(`resume-quota-${failAt}.json`, { stored: stored ?? null, rows, notice: await page.getByRole('status').innerText() });
  await page.reload();
  await expect(page.getByText(`${failAt === 4 ? 1 : 0} games completed`, { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Resume tournament', exact: true })).toHaveCount(failAt === 4 ? 1 : 0);
});

test('resume: throwing storage getters do not prevent a tournament', async ({ page }) => {
  guard(page); await engine(page);
  await page.addInitScript(() => {
    for (const name of ['indexedDB', 'localStorage', 'sessionStorage']) Object.defineProperty(window, name, { get() { throw new DOMException('Blocked', 'SecurityError'); } });
  });
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto('/#/tournaments'); await setup(page);
  await page.getByRole('button', { name: 'Start tournament', exact: true }).click();
  await expect(page.getByText('2 games completed', { exact: true })).toBeVisible();
  await expect(page.getByRole('status')).toContainText('Saving unavailable.');
  expect(errors).toEqual([]); expect(await page.locator('.game').allTextContents()).toEqual(expect.arrayContaining([expect.stringContaining('Checkmate')]));
  save('resume-storage-blocked.json', { errors, games: await page.locator('.game').allTextContents() });
});

test('resume: opaque desk sandbox runs real engines without storage', async ({ page }) => {
  guard(page);
  // The desk serves plain assets with CORS to its opaque allow-scripts frame.
  await page.route('**/*', async route => {
    const response = await route.fetch();
    await route.fulfill({ response, headers: { ...response.headers(), 'access-control-allow-origin': '*' } });
  });
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto('/');
  await page.evaluate(() => {
    const frame = document.createElement('iframe'); frame.id = 'desk'; frame.setAttribute('sandbox', 'allow-scripts allow-downloads'); frame.src = '/#/tournaments'; document.body.replaceChildren(frame);
  });
  const frame = page.frame({ url: /#\/tournaments/ })!;
  await expect.poll(() => !!page.frame({ url: /#\/tournaments/ })).toBe(true);
  const target = frame ?? page.frame({ url: /#\/tournaments/ })!;
  await setup(target);
  const storageThrows = await target.evaluate(() => {
    const result: string[] = [];
    try { indexedDB.open('sandbox-probe'); } catch (e) { result.push((e as DOMException).name); }
    try { localStorage.getItem('sandbox-probe'); } catch (e) { result.push((e as DOMException).name); }
    return result;
  });
  expect(storageThrows).toEqual(['SecurityError', 'SecurityError']);
  await target.getByLabel('Openings (EPD or PGN)', { exact: true }).setInputFiles({ name: 'mate.epd', mimeType: 'text/plain', buffer: Buffer.from('6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - id "Mate in one";') });
  await target.getByRole('button', { name: 'Start tournament', exact: true }).click();
  await expect(target.getByText('2 games completed', { exact: true })).toBeVisible({ timeout: 20000 });
  const rows = await target.locator('.game').allTextContents();
  for (const row of rows) expect(row).toContain('1-0 · Checkmate');
  await expect(target.getByRole('status')).toContainText('Saving unavailable.');
  expect(errors).toEqual([]); save('resume-desk-sandbox.json', { storageThrows, rows, errors, sandbox: 'allow-scripts allow-downloads' });
});

for (const width of [390, 1440]) for (const count of [0, 1, 8, 20]) test(`resume layout ${width}px ${count} games`, async ({ page }) => {
  guard(page); await engine(page, count + 1, 0); await page.setViewportSize({ width, height: 1000 });
  await page.goto('/#/tournaments'); await setup(page, 20);
  for (let i = 0; i < 2; i++) await page.getByLabel('Name', { exact: true }).nth(i).fill(`ngn · ${i ? 'Reference' : 'Challenger'} with a long tournament name`);
  await page.getByRole('button', { name: 'Start tournament', exact: true }).click();
  if (count < 20) await held(page, count);
  else await expect(page.getByText('20 games completed', { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText(`${count} games completed`, { exact: true })).toBeVisible();
  await expect(page.locator('.recovery')).toBeVisible();
  expect(await page.evaluate(() => (window as any).resumeEngine.created)).toBe(0);
  await expect(page.locator('.game')).toHaveCount(Math.min(count, 8));
  if (count > 8) await expect(page.getByRole('button', { name: '+12 more', exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.querySelector('main')!.scrollWidth <= document.querySelector('main')!.clientWidth)).toBe(true);
  const height = await page.locator('main').evaluate(el => el.scrollHeight + 100);
  await page.setViewportSize({ width, height: Math.max(1000, height) });
  mkdirSync(evidence, { recursive: true });
  await page.screenshot({ path: path.join(evidence, `resume-${width}-${count}.png`), fullPage: true });
  save(`resume-layout-${width}-${count}.json`, { width, count, visibleGames: Math.min(count, 8), overflow: false, workers: 0 });
  if (count === 20) {
    await page.getByRole('button', { name: '+12 more', exact: true }).click(); await expect(page.locator('.game')).toHaveCount(20);
  }
});
