import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { once } from 'node:events';

export const sandbox = 'allow-scripts allow-popups';

export async function serveHome(parentPath, parent) {
  const assets = new Map(await Promise.all(
    ['index.html', 'analyze.html', 'gallery.js'].map(async name =>
      ['/' + name, await readFile('web/home/dist/' + name)]),
  ));
  assets.set(parentPath, parent);
  const server = createServer((request, response) => {
    const path = request.url.split('?')[0];
    const asset = assets.get(path);
    response.writeHead(asset ? 200 : 404, {
      'Content-Type': path === '/gallery.js' ? 'text/javascript' : 'text/html',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    response.end(asset ?? 'Missing');
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  return { server, origin: `http://127.0.0.1:${server.address().port}` };
}

export function watchPage(page, report) {
  page.on('pageerror', error => report.errors.push(String(error)));
  page.on('console', message => {
    if (message.type() === 'error') report.consoleErrors.push(message.text());
  });
  page.on('dialog', dialog => {
    report.dialogs.push(dialog.type());
    void dialog.dismiss();
  });
  page.on('request', request => {
    if (/^https?:/.test(request.url())) report.requests.push(request.url());
  });
  page.on('response', response => {
    if (response.status() === 404) report.http404s.push(response.url());
  });
}

export async function observeAnalysis(context) {
  await context.addInitScript(() => {
    window.staleAnalysis = [];
    const options = { subtree: true, childList: true, attributes: true, characterData: true };
    let watched;
    const observer = new MutationObserver(() => {
      const shadow = document.querySelector('rungine-viewer')?.shadowRoot;
      if (!shadow) return;
      if (shadow !== watched) {
        observer.observe(shadow, options);
        watched = shadow;
      }
      const board = shadow.querySelector('[data-fen]');
      const shown = document.querySelector('#engine')?.dataset.fen;
      if (shown && (shown !== board?.dataset.fen || shown !== board?.dataset.analysisFen)) {
        window.staleAnalysis.push({ shown, board: board?.dataset.fen, analysis: board?.dataset.analysisFen });
      }
      const preview = shadow.querySelector('[data-ghost]')?.dataset.ghost;
      if (preview && (!board || !preview.startsWith(board.dataset.fen))) {
        window.staleAnalysis.push({ preview, board: board?.dataset.fen });
      }
    });
    observer.observe(document, options);
  });
}

export async function assertGalleryResponse(responsePromise) {
  const response = await responsePromise;
  assert.equal(response.status(), 200);
  assert.deepEqual(
    await Promise.all(['content-type', 'cache-control', 'x-content-type-options']
      .map(name => response.headerValue(name))),
    ['text/javascript', 'no-store', 'nosniff'],
  );
}
