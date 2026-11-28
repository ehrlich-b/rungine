import { test, expect, type Page, type Frame } from '@playwright/test';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';

const assets = ['chess-rules.js', 'ngn-simd.js', 'ngn-simd.wasm', 'ngn-worker.js', 'ngn.wasm', 'wasm_exec.js'];
const evidence = process.env.RUNGINE_EVIDENCE ?? path.resolve('../../evidence');
function save(name: string, value: unknown) {
  mkdirSync(evidence, { recursive: true });
  writeFileSync(path.join(evidence, name), JSON.stringify(value, null, 2));
}

// Legal, deterministic Fool's Mate with a controllable UCI worker.
async function engine(page: Page, blockGame = 0, blockPly = 2, holdAfter: number | null = null) {
  await page.addInitScript(({ blockGame, blockPly, holdAfter }) => {
    const control = { created: 0, live: 0, held: false, heldCount: 0, holdAfter, holdHandshake: false, blocking: true, commands: [] as string[][], searches: [] as { game: number; ply: number; position: string }[] };
    (window as any).resumeEngine = control;
    let gamesStarted = 0;
    window.Worker = class extends EventTarget {
      id = ++control.created; position = ''; closed = false;
      commands: string[] = [];
      constructor() { super(); control.live++; control.commands.push(this.commands); }
      postMessage(command: string) {
        this.commands.push(command);
        if (command === 'uci' && control.holdHandshake) return;
        if (command.startsWith('position fen ')) this.position = command;
        let data = command === 'uci' ? 'uciok' : command === 'isready' ? 'readyok' : '';
        if (command.startsWith('go ')) {
          const ply = this.position.split(' moves ')[1]?.split(' ').length ?? 0;
          const game = Math.ceil(this.id / 2);
          control.searches.push({ game, ply, position: this.position });
          if (ply === 0 && ++gamesStarted > (control.holdAfter ?? Infinity)) { control.heldCount++; return; }
          if (control.blocking && this.id === blockGame * 2 - 1 && ply === blockPly) { control.held = true; return; }
          data = 'bestmove ' + ['f2f3', 'e7e5', 'g2g4', 'd8h4'][ply];
        }
        if (data) setTimeout(() => { if (!this.closed) this.dispatchEvent(new MessageEvent('message', { data })); }, 1);
      }
      terminate() {
        if (this.closed) throw new Error('Worker terminated twice');
        this.closed = true;
        control.live--;
      }
    } as unknown as typeof Worker;
  }, { blockGame, blockPly, holdAfter });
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
  await expect(target.getByRole('button', { name: /^Start (new )?tournament$/ })).toBeEnabled();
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
  expect(before.version).toBe(1); expect(Object.keys(before.engines).sort()).toEqual(assets);
  for (const hash of Object.values(before.engines)) expect(hash).toMatch(/^[a-f0-9]{64}$/);
  expect(before.state.unfinished).toEqual([2]); expect(before.state.pairings).toHaveLength(2);
  expect((await page.evaluate(() => (window as any).resumeEngine.searches)).slice(-1)[0].ply).toBe(2);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Resume tournament', exact: true })).toBeVisible();
  await expect(page.getByText('1 game completed', { exact: true })).toBeVisible();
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
  await expect(page.getByText(`${failAt === 4 ? '1 game' : '0 games'} completed`, { exact: true })).toBeVisible();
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

for (const width of [390, 1440]) for (const count of [0, 1, 8, 10]) test(`tournament controls layout ${width}px ${count} games`, async ({ page }) => {
  guard(page); await engine(page, count + 1, 0); await page.setViewportSize({ width, height: 1000 });
  await page.goto('/#/tournaments'); await setup(page, 10);
  for (let i = 0; i < 2; i++) await page.getByLabel('Name', { exact: true }).nth(i).fill(`ngn · ${i ? 'Reference' : 'Challenger'} with a long tournament name`);
  await page.getByRole('button', { name: 'Start tournament', exact: true }).click();
  if (count < 10) {
    await held(page, count);
    if (count === 1) {
      await expect(stopButton(page)).toBeVisible();
      await capture(page, width, 'running');
    }
  } else await expect(finished(page, 10)).toBeVisible();
  await page.reload();
  await expect(page.getByText(`${count} ${count === 1 ? 'game' : 'games'} completed`, { exact: true })).toBeVisible();
  await expect(page.locator('.recovery')).toBeVisible();
  expect(await page.evaluate(() => (window as any).resumeEngine.created)).toBe(0);
  await expect(page.locator('.game')).toHaveCount(Math.min(count, 8));
  if (count === 0) await page.locator('.player-options summary').first().click();
  if (count === 1) {
    await page.locator('.game button').first().click();
    await expect(page.getByRole('button', { name: 'Analyze position' })).toBeEnabled();
  }
  if (count > 8) await expect(page.getByRole('button', { name: '+2 more', exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.querySelector('main')!.scrollWidth <= document.querySelector('main')!.clientWidth)).toBe(true);
  await capture(page, width, String(count));
  save(`resume-layout-${width}-${count}.json`, { width, count, visibleGames: Math.min(count, 8), overflow: false, workers: 0 });
  if (count === 10) {
    await page.getByRole('button', { name: '+2 more', exact: true }).click(); await expect(page.locator('.game')).toHaveCount(10);
  }
});

const startButton = (page: Page) => page.getByRole('button', { name: /^Start (new )?tournament$/ });
const stopButton = (page: Page) => page.getByRole('button', { name: 'Stop tournament', exact: true });
const resumeButton = (page: Page) => page.getByRole('button', { name: 'Resume tournament', exact: true });
const finished = (page: Page, count: number) => page.getByText(`${count} ${count === 1 ? 'game' : 'games'} completed`, { exact: true });
const workerStats = (page: Page) => page.evaluate(() => (window as any).resumeEngine);

async function capture(page: Page, width: number, state: string) {
  const height = await page.locator('main').evaluate(el => innerHeight + el.scrollHeight - el.clientHeight);
  const viewport = page.viewportSize()!;
  await page.setViewportSize({ width, height: Math.max(1000, height + 16) });
  await page.locator('main').evaluate(el => { el.scrollTop = 0; });
  mkdirSync(evidence, { recursive: true });
  await page.screenshot({ path: path.join(evidence, `tournament-${width}-${state}.png`), fullPage: true });
  await page.setViewportSize(viewport);
}

async function startWithOneResult(page: Page) {
  guard(page);
  await engine(page, 2);
  await page.goto('/#/tournaments');
  await setup(page);
  await startButton(page).click();
  await held(page, 1);
  await stopButton(page).click();
  await expect(resumeButton(page)).toBeEnabled();
  expect(await workerStats(page)).toMatchObject({ created: 4, live: 0 });
}

test('engine identity refuses a legacy checkpoint with four hashes', async ({ page }) => {
  await startWithOneResult(page);
  const { version, engines, state } = await record(page);
  delete engines['ngn-simd.js'];
  delete engines['ngn-simd.wasm'];
  const data = { version, engines, state };
  await writeRecord(page, { ...data, checksum: createHash('sha256').update(JSON.stringify(data)).digest('hex') });
  await page.reload();
  await expect(page.getByRole('alert')).toHaveText('Cannot resume: engine changed. Start a new tournament.');
  await expect(resumeButton(page)).toHaveCount(0);
  expect(await workerStats(page)).toMatchObject({ created: 0, live: 0 });
});

for (const asset of ['ngn-simd.wasm', 'ngn-simd.js']) {
  test(`engine identity hashes all six runtime assets and refuses changed ${asset}`, async ({ page }) => {
    await startWithOneResult(page);
    const expected = await Promise.all(assets.map(async name => {
      const response = await page.request.get(`/engine/${name}`);
      expect(response.ok()).toBe(true);
      return [name, createHash('sha256').update(await response.body()).digest('hex')];
    }));
    expect((await record(page)).engines).toEqual(Object.fromEntries(expected));
    await page.reload();
    await expect(resumeButton(page)).toBeEnabled();
    await page.route(`**/engine/${asset}`, async route => {
      const response = await route.fetch();
      const bytes = await response.body();
      bytes[bytes.length - 1] ^= 1;
      await route.fulfill({ response, body: bytes });
    });
    await resumeButton(page).click();
    await expect(page.getByRole('alert')).toHaveText('Cannot resume: engine changed. Start a new tournament.');
    expect(await workerStats(page)).toMatchObject({ created: 0, live: 0 });
    await page.reload();
    await expect(page.getByRole('alert')).toHaveText('Cannot resume: engine changed. Start a new tournament.');
    await expect(resumeButton(page)).toHaveCount(0);
    expect(await workerStats(page)).toMatchObject({ created: 0, live: 0 });
    save(`identity-${asset}.json`, { hashes: Object.fromEntries(expected), workers: 0 });
  });
}

test('engine identity must be available again when Resume is clicked', async ({ page }) => {
  await startWithOneResult(page);
  await page.reload();
  await expect(resumeButton(page)).toBeEnabled();
  const asset = '**/engine/ngn-simd.js';
  await page.route(asset, route => route.fulfill({ status: 503 }));
  await resumeButton(page).click();
  await expect(page.getByRole('alert')).toHaveText('Cannot resume: engine identity unavailable. Try again.');
  expect(await workerStats(page)).toMatchObject({ created: 0, live: 0 });
  await page.unroute(asset);
  await resumeButton(page).click();
  await expect(finished(page, 2)).toBeVisible();
  expect(await workerStats(page)).toMatchObject({ created: 2, live: 0 });
});

for (const failClear of [false, true]) {
  test(`replacement checkpoint with missing identity ${failClear ? 'blocks play if removal fails' : 'discards the previous run'}`, async ({ page }) => {
    await startWithOneResult(page);
    const previous = await record(page);
    await page.getByLabel('Name', { exact: true }).first().fill('Replacement challenger');
    await page.route('**/engine/ngn-simd.wasm', route => route.fulfill({ status: 503 }));
    if (failClear) await page.evaluate(() => {
      const remove = IDBObjectStore.prototype.delete;
      IDBObjectStore.prototype.delete = function (key) {
        const request = remove.call(this, key);
        if (this.name === 'checkpoints' && key === 'current') this.transaction.abort();
        return request;
      };
    });
    await startButton(page).click();
    if (failClear) {
      await expect(page.getByRole('alert')).toHaveText('Could not replace the saved tournament. Reload to try again.');
      await expect(resumeButton(page)).toBeEnabled();
      expect(await record(page)).toEqual(previous);
      expect(await workerStats(page)).toMatchObject({ created: 4, live: 0 });
    } else {
      await expect(page.getByRole('status')).toHaveText('Engine identity unavailable. This tournament cannot be resumed.');
      await expect(finished(page, 2)).toBeVisible();
      expect(await record(page)).toBeUndefined();
      await page.reload();
      await expect(startButton(page)).toBeEnabled();
      await expect(finished(page, 0)).toBeVisible();
      await expect(resumeButton(page)).toHaveCount(0);
    }
  });
}

test('startup cancellation preserves the replacement checkpoint while deletion waits for a write lock', async ({ page }) => {
  await startWithOneResult(page);
  const previous = await record(page);
  await page.getByLabel('Name', { exact: true }).first().fill('Replacement challenger');
  await page.evaluate(() => new Promise<void>((resolve, reject) => {
    const open = indexedDB.open('rungine-tournament', 1);
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const lock = db.transaction('checkpoints', 'readwrite');
      const store = lock.objectStore('checkpoints');
      let held = true;
      const released = new Promise<void>((resolve, reject) => {
        lock.oncomplete = () => { db.close(); resolve(); };
        lock.onabort = () => { db.close(); reject(lock.error); };
      });
      const control = { deletionQueued: false, release: () => { held = false; return released; } };
      (window as any).replacementLock = control;
      const remove = IDBObjectStore.prototype.delete;
      IDBObjectStore.prototype.delete = function (key) {
        const request = remove.call(this, key);
        if (this.name === 'checkpoints' && key === 'current') control.deletionQueued = true;
        return request;
      };
      // Keep the write transaction open by enqueueing a read in each success event.
      const keepAlive = () => {
        store.get('current').onsuccess = () => {
          if (held) keepAlive();
          resolve();
        };
      };
      keepAlive();
    };
  }));
  try {
    await startButton(page).click();
    await expect.poll(() => page.evaluate(() => (window as any).replacementLock.deletionQueued)).toBe(true);
    await stopButton(page).click();
  } finally {
    await page.evaluate(() => (window as any).replacementLock.release());
  }

  await expect(resumeButton(page)).toBeEnabled();
  const after = await record(page);
  expect(after.state.completed).toHaveLength(1);
  expect(after).toEqual(previous);
  await expect(finished(page, 1)).toBeVisible();
  await expect(page.getByRole('status')).toHaveCount(0);
  expect(await workerStats(page)).toMatchObject({ created: 4, live: 0 });
  await page.reload();
  await expect(resumeButton(page)).toBeEnabled();
  await expect(finished(page, 1)).toBeVisible();
  expect(await workerStats(page)).toMatchObject({ created: 0, live: 0 });
  save('replacement-write-lock.json', { previous, after, workersAfterReload: await workerStats(page) });
});

for (const replacement of [false, true]) {
  test(`startup cancellation preserves the checkpoint before ${replacement ? 'replacement' : 'resume'}`, async ({ page }) => {
    await startWithOneResult(page);
    const previous = await record(page);
    let release!: () => void;
    const pending = new Promise<void>(resolve => { release = resolve; });
    const asset = '**/engine/ngn-simd.wasm';
    await page.route(asset, async route => {
      await pending;
      await route.fulfill({ status: 503 });
    });
    try {
      const requested = page.waitForRequest(request => request.url().endsWith('/ngn-simd.wasm'));
      await (replacement ? startButton(page) : resumeButton(page)).click();
      await requested;
      await stopButton(page).click();
      await expect(resumeButton(page)).toBeEnabled();
      await expect(page.getByText('Tournament stopped', { exact: true })).toBeVisible();
      await expect(finished(page, 1)).toBeVisible();
      expect(await record(page)).toEqual(previous);
      expect(await workerStats(page)).toMatchObject({ created: 4, live: 0 });
      await expect(page.getByRole('alert')).toHaveCount(0);
    } finally {
      release();
      await page.unrouteAll({ behavior: 'ignoreErrors' });
    }
  });
}

test('startup cancellation terminates workers still waiting for UCI handshake', async ({ page }) => {
  guard(page);
  await engine(page);
  await page.goto('/#/tournaments');
  await setup(page, 4);
  await page.getByLabel('Parallel games', { exact: true }).fill('2');
  await page.evaluate(() => { (window as any).resumeEngine.holdHandshake = true; });
  await startButton(page).click();
  await expect.poll(async () => (await workerStats(page)).commands).toEqual([['uci'], ['uci']]);
  await stopButton(page).click();
  await expect(resumeButton(page)).toBeEnabled();
  await expect(finished(page, 0)).toBeVisible();
  expect(await workerStats(page)).toMatchObject({ created: 2, live: 0 });
  expect((await record(page)).state).toMatchObject({ completed: [], unfinished: [] });
});

test('stop terminates all active workers and explicitly resumes only unfinished pairings', async ({ page }) => {
  guard(page);
  await engine(page, 0, 0, 1);
  await page.goto('/#/tournaments');
  await setup(page, 4);
  await page.getByLabel('Parallel games', { exact: true }).fill('2');
  await startButton(page).click();
  await expect.poll(async () => (await workerStats(page)).heldCount).toBe(2);
  const { created, live } = await workerStats(page);
  expect({ created, live }).toEqual({ created: 6, live: 4 });

  await stopButton(page).click();
  await expect(resumeButton(page)).toBeEnabled();
  await expect(finished(page, 1)).toBeVisible();
  await expect(page.locator('.game')).toHaveCount(1);
  const standings = await page.locator('tbody tr td:nth-child(2)').allTextContents();
  expect(standings).toEqual(['1/0/0', '0/0/1']);
  expect(await workerStats(page)).toMatchObject({ created: 6, live: 0 });
  const stopped = await record(page);
  expect(stopped.state.completed).toHaveLength(1);
  expect(stopped.state.unfinished).toEqual([]);

  await page.evaluate(() => { (window as any).resumeEngine.holdAfter = null; });
  await resumeButton(page).click();
  await expect(finished(page, 4)).toBeVisible();
  expect(await workerStats(page)).toMatchObject({ created: 12, live: 0 });
  const completed = (await record(page)).state.completed;
  expect(completed.map((game: { number: number }) => game.number)).toEqual([1, 2, 3, 4]);
  expect(completed[stopped.state.completed[0].number - 1]).toEqual(stopped.state.completed[0]);
  save('tournament-stop.json', { liveBefore: live, liveAfter: 0, standings, stopped: stopped.state, completed });
});

test('player options persist through reload and Analyze opens the selected replay ply', async ({ page }) => {
  guard(page);
  await engine(page, 2);
  await page.goto('/#/tournaments');
  await setup(page);
  await page.getByLabel('Name', { exact: true }).first().fill('Reference "A" \\ local');
  const first = page.locator('.player-options').nth(0);
  const second = page.locator('.player-options').nth(1);
  await first.locator('summary').click();
  await second.locator('summary').click();
  await first.getByLabel('Hash (MB)').fill('32');
  await first.getByLabel('Move Overhead (ms)').fill('45');
  await first.getByLabel('UseNNUE').uncheck();
  await second.getByLabel('Hash (MB)').fill('64');
  await second.getByLabel('Move Overhead (ms)').fill('75');
  await second.getByLabel('UseNNUE').check();

  await startButton(page).click();
  await held(page, 1);
  await stopButton(page).click();
  await expect(resumeButton(page)).toBeEnabled();
  const a = ['setoption name Hash value 32', 'setoption name UseNNUE value false', 'setoption name Move Overhead value 45'];
  const b = ['setoption name Hash value 64', 'setoption name UseNNUE value true', 'setoption name Move Overhead value 75'];
  const sentOptions = async () => (await workerStats(page)).commands.map((commands: string[]) => commands.filter(command => command.startsWith('setoption ')));
  expect(await sentOptions()).toEqual([a, b, b, a]);
  await page.reload();
  await expect(resumeButton(page)).toBeEnabled();
  expect(await workerStats(page)).toMatchObject({ created: 0, live: 0 });
  await first.locator('summary').click();
  await second.locator('summary').click();
  await expect(first.getByLabel('Hash (MB)')).toHaveValue('32');
  await expect(first.getByLabel('Move Overhead (ms)')).toHaveValue('45');
  await expect(first.getByLabel('UseNNUE')).not.toBeChecked();
  await expect(second.getByLabel('Hash (MB)')).toHaveValue('64');
  await expect(second.getByLabel('Move Overhead (ms)')).toHaveValue('75');
  await expect(second.getByLabel('UseNNUE')).toBeChecked();
  await resumeButton(page).click();
  await expect(finished(page, 2)).toBeVisible();
  const restored = await sentOptions();
  expect(restored).toEqual([b, a]);

  await page.locator('.game button').first().click();
  const viewer = page.locator('.replay rungine-viewer');
  expect(await viewer.evaluate(element => !!element.shadowRoot)).toBe(true);
  const next = viewer.getByRole('button', { name: 'Next move', exact: true });
  await next.click();
  await next.click();
  await expect(viewer.locator('.count')).toHaveText('2 / 4');
  await page.getByRole('button', { name: 'Analyze position' }).click();
  await expect(page).toHaveURL(/#\/analyze$/);
  const fen = 'rnbqkbnr/pppp1ppp/8/4p3/8/5P2/PPPPP1PP/RNBQKBNR w KQkq - 0 2';
  await expect(page.locator('.under-board code')).toHaveText(fen);
  await page.getByRole('button', { name: 'Next move', exact: true }).click();
  await expect(page.locator('.under-board code')).not.toHaveText(fen);
  save('tournament-options-replay.json', { restored, ply: 2, fen });
});
