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
let generation = 0, displayedPly = 0, playingSnapshot = false, openAtEnd = false;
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
    button.onclick = () => { selected = game.id; generation++; lastPGN = ''; displayedPly = 0; playingSnapshot = false; rows(); void loadGame().catch(() => { status.textContent = 'Reconnecting…'; }); };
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
  if (selected === undefined || playingSnapshot) return;
  const token = ++generation;
  const game = await json(`game-${selected}.json`);
  if (token !== generation || game.id !== selected) return;
  await customElements.whenDefined('rungine-viewer');
  if (token !== generation) return;
  current = game;
  document.querySelector('#selection').textContent = `Game ${game.id} · ${game.state === 'running' ? 'Playing' : game.state === 'error' ? 'Interrupted' : game.result}`;
  viewer.hidden = false;
  if (game.pgn !== lastPGN) {
    // Opening a completed game should show its final position promptly.
    openAtEnd = !lastPGN && game.state !== 'running';
    lastPGN = game.pgn;
    playingSnapshot = true;
    viewer.pgn = game.pgn;
  } else if (!game.pgn) viewer.hidden = true;
}
viewer.addEventListener('rungine-position', () => {
  if (!current || !playingSnapshot) return;
  const game = current;
  const token = generation;
  requestAnimationFrame(() => requestAnimationFrame(frameTime => {
    if (token !== generation || current !== game || !playingSnapshot) return;
    const root = viewer.shadowRoot;
    const rendered = Number(root.querySelector('[data-ply]')?.dataset.ply);
    if (!Number.isInteger(rendered)) return;
    const moves = root.querySelectorAll('.moves button:not(.root)');
    if (openAtEnd) {
      displayedPly = Math.max(0, moves.length - 1);
      openAtEnd = false;
    }
    // A replacement PGN starts at zero. Restore the last displayed position
    // in one step, then give each new position its own painted frame.
    if (rendered < displayedPly) {
      moves[displayedPly - 1]?.click();
      return;
    }
    if (rendered > displayedPly) {
      displayedPly = rendered;
      const board = root.querySelector('[data-fen]');
      document.dispatchEvent(new CustomEvent('rungine-live-display', { detail: {
        id: game.id, ply: rendered, displayedAt: Date.now(), frameTime, state: game.state,
        fen: board.dataset.fen,
        pieces: [...root.querySelectorAll('.square')].map(s => s.querySelector('.piece')?.getAttribute('aria-label') || null)
      } }));
    }
    if (rendered < moves.length) root.querySelector('button[aria-label="Next move"]')?.click();
    else {
      viewer.dataset.game = String(game.id);
      viewer.dataset.plies = String(rendered);
      playingSnapshot = false;
      document.dispatchEvent(new CustomEvent('rungine-live-ready', { detail: { id: game.id, state: game.state } }));
    }
  }));
});
async function poll() {
  if (loading) return;
  loading = true;
  try {
    const index = await json('index.json');
    games = index.games;
    if (!games.some(g => g.id === selected)) {
      selected = (games.find(g => g.state === 'running') || games.at(-1))?.id;
      lastPGN = ''; displayedPly = 0; playingSnapshot = false;
    }
    status.textContent = games.length ? `${games.filter(g => g.state === 'running').length} playing · ${games.filter(g => g.state !== 'running').length} finished` : 'Waiting for games…';
    rows(); await loadGame();
  } catch { status.textContent = 'Reconnecting…'; }
  finally { loading = false; }
}
void poll(); setInterval(poll, POLL_MS);
