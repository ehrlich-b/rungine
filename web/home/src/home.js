const viewer = document.querySelector('rungine-viewer');
const selector = document.querySelector('#game');
const destination = document.querySelector('#destination');
let selected = games[0], currentPly = 0;
function updateLinks() {
  const fragment = new URLSearchParams({game:selected.id, ply:String(currentPly)});
  if (destination) destination.hash = fragment.toString();
  if (location.hash.slice(1) !== fragment.toString()) location.replace('#' + fragment);
}
function choose(id, ply=0) {
  selected = games.find(game => game.id === id) || games[0];
  selector.value = selected.id;
  document.querySelector('#player').textContent = selected.white || 'NGN';
  document.querySelector('#rival').textContent = selected.black || selected.label;
  viewer.pgn = selected.pgn;
  viewer.ply = Number.isFinite(ply) ? Math.max(0, Math.floor(ply)) : 0;
}
viewer.addEventListener('rungine-position', ({detail}) => {
  currentPly = detail.ply;
  updateLinks();
});
selector.addEventListener('change', () => choose(selector.value));
function fromFragment() {
  const params = new URLSearchParams(location.hash.slice(1));
  const id = params.get('game') || games[0].id;
  const ply = Number(params.get('ply') || 0);
  if (id !== selected.id) choose(id, ply);
  else if (ply !== currentPly) viewer.ply = Number.isFinite(ply) ? Math.max(0, Math.floor(ply)) : 0;
}
const initial = new URLSearchParams(location.hash.slice(1));
choose(initial.get('game'), Number(initial.get('ply') || 0));
addEventListener('hashchange', fromFragment);
