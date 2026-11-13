(async () => {
const bytes = Uint8Array.from(atob(document.querySelector('#gallery-data').textContent.trim()), c => c.charCodeAt(0));
const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
const {games: gallery, aliases} = JSON.parse(await new Response(stream).text());
const games = [...aliases, ...gallery];
const viewer = document.querySelector('rungine-viewer');
const selector = document.querySelector('#game');
const destination = document.querySelector('#destination');
let selected = games[0], currentPly = 0;
for (const game of gallery) selector.add(new Option(`${game.label} · ${game.color} · ${game.outcome} · ${game.id.match(/-(\d+)-/)[1]}`, game.id));
const totals = {};
for (const game of gallery) { totals[game.label] ??= {Win:0, Draw:0, Loss:0}; totals[game.label][game.outcome]++; }
const opponent = document.querySelector('#opponent'), result = document.querySelector('#result'), color = document.querySelector('#color');
for (const [name, total] of Object.entries(totals)) {
  const row = document.createElement('tr');
  for (const value of [name, total.Win, total.Draw, total.Loss]) { const cell = document.createElement('td'); cell.textContent = value; row.append(cell); }
  document.querySelector('#summary').append(row); opponent.add(new Option(name, name));
}
let limit = 8;
function renderGallery() {
  const filtered = gallery.filter(g => (!opponent.value || g.label === opponent.value) && (!result.value || g.outcome === result.value) && (!color.value || g.color === color.value));
  const list = document.querySelector('#list'); list.replaceChildren();
  for (const game of filtered.slice(0, limit)) {
    const button = document.createElement('button'); button.className = 'game'; button.dataset.gameId = game.id;
    button.setAttribute('aria-current', String(game.id === selected.id));
    const name = document.createElement('span'), detail = document.createElement('span');
    name.textContent = game.label; detail.textContent = `${Number(game.id.match(/-(\d+)-/)[1])+1} · ${game.color} · ${game.outcome}`;
    button.append(name, detail); button.onclick = () => choose(game.id); list.append(button);
  }
  document.querySelector('#count').textContent = String(filtered.length);
  const more = document.querySelector('#more'); more.hidden = filtered.length <= limit; more.textContent = `+${filtered.length-limit} more`;
  more.onclick = () => { limit += 8; renderGallery(); };
}
for (const filter of [opponent, result, color]) filter.onchange = () => { limit = 8; renderGallery(); };
const browse = document.querySelector('#browse'), panel = document.querySelector('#gallery');
browse.onclick = () => {
  panel.hidden = !panel.hidden; browse.setAttribute('aria-expanded', String(!panel.hidden));
  document.querySelector('main').classList.toggle('gallery-open', !panel.hidden);
  document.body.classList.toggle('gallery-open', !panel.hidden);
};
window.gallery = {games:gallery, totals};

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
  renderGallery();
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

renderGallery();
})();
