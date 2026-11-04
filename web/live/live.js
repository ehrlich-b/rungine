// Whole-PGN reloads intentionally use the existing standalone viewer API.
export const POLL_MS = 200;
const LIMIT = 8;
const params = new URLSearchParams(location.search);
const directory = new URL(params.get('feed') || './feed/', location.href);
if (!directory.pathname.endsWith('/')) directory.pathname += '/';
const viewer = document.querySelector('rungine-viewer');
const status = document.querySelector('#status');
const list = document.querySelector('#games');
const more = document.querySelector('#more');
let games = [], selected, expanded = false, lastPGN = '', current, loading = false;
let generation = 0;
function rows() {
  document.querySelector('#count').textContent = String(games.length);
  const visible = games.slice(0, expanded ? games.length : LIMIT);
  const retained = new Set(visible.map(game => String(game.id)));
  for (const button of [...list.children]) if (!retained.has(button.dataset.game)) button.remove();
  for (const game of visible) {
    const button = list.querySelector(`[data-game="${game.id}"]`) || document.createElement('button');
    button.className = 'game';
    button.dataset.game = game.id;
    button.setAttribute('aria-pressed', String(game.id === selected));
    const names = button.querySelector('.names') || document.createElement('span'); names.className = 'names';
    names.textContent = `${game.white} · ${game.black}`;
    const details = button.querySelector('.details') || document.createElement('span'); details.className = 'details';
    details.replaceChildren();
    const label = document.createElement('span'); label.textContent = `Game ${game.id} · ${game.state === 'running' ? 'Playing' : game.state === 'error' ? 'Interrupted' : game.result}`;
    const clocks = document.createElement('span');
    const clock = ms => `${Math.max(0, ms / 1000).toFixed(1)}s`;
    clocks.textContent = `${clock(game.whiteClock)} / ${clock(game.blackClock)}`;
    details.append(label, clocks); button.append(names, details);
    button.onclick = () => { selected = game.id; generation++; lastPGN = ''; rows(); void loadGame().catch(() => { status.textContent = 'Reconnecting…'; }); };
    if (!button.isConnected) list.append(button);
  }
  more.hidden = games.length <= LIMIT;
  more.textContent = expanded ? 'Show fewer' : `+${games.length - LIMIT} more`;
}
more.onclick = () => { expanded = !expanded; rows(); };
async function json(name) {
  const response = await fetch(new URL(name, directory), { cache: 'no-store', signal: AbortSignal.timeout(2000) });
  if (!response.ok) throw Error(String(response.status));
  return response.json();
}
async function loadGame() {
  if (selected === undefined) return;
  const token = ++generation;
  const game = await json(`game-${selected}.json`);
  if (token !== generation || game.id !== selected) return;
  await customElements.whenDefined('rungine-viewer');
  if (token !== generation) return;
  current = game;
  document.querySelector('#selection').textContent = `Game ${game.id} · ${game.state === 'running' ? 'Playing' : game.state === 'error' ? 'Interrupted' : game.result}`;
  viewer.hidden = false;
  if (game.pgn !== lastPGN) {
    lastPGN = game.pgn;
    viewer.pgn = game.pgn;
    // The viewer resets on each PGN. Follow its public position event to
    // advance to the new end using its existing playback control.
  } else if (!game.pgn) viewer.hidden = true;
}
viewer.addEventListener('rungine-position', event => {
  if (!current) return;
  // Observe the rendered DOM on the next frame, including Svelte's update.
  const game = current;
  requestAnimationFrame(() => {
    if (current !== game) return;
    const last = viewer.shadowRoot.querySelector('button[aria-label="Last move"]');
    if (last && !last.disabled) { last.click(); return; }
    const rendered = Number(viewer.shadowRoot.querySelector('[data-ply]')?.dataset.ply);
    if (rendered !== game.moves.length) return;
    viewer.dataset.game = String(game.id);
    viewer.dataset.plies = String(rendered);
    document.dispatchEvent(new CustomEvent('rungine-live-display', { detail: { id: game.id, plies: rendered, bestMoveAt: game.moves.at(-1)?.BestMoveAt, displayedAt: Date.now(), state: game.state, moveTimes: game.moves.map(m => ({ ply: m.Ply, at: m.BestMoveAt })), fen: game.fen } }));
  });
});
async function poll() {
  if (loading) return;
  loading = true;
  try {
    const index = await json('index.json');
    games = index.games;
    if (!games.some(g => g.id === selected)) {
      selected = (games.find(g => g.state === 'running') || games.at(-1))?.id;
      lastPGN = '';
    }
    status.textContent = games.length ? `${games.filter(g => g.state === 'running').length} playing · ${games.filter(g => g.state !== 'running').length} finished` : 'Waiting for games…';
    rows(); await loadGame();
  } catch { status.textContent = 'Reconnecting…'; }
  finally { loading = false; }
}
void poll(); setInterval(poll, POLL_MS);
