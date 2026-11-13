import { parseInfo, type EngineLine } from '../../../frontend/src/lib/engineInfo';

declare const ngnWorkerSource: string;
declare const ngnSIMD: string;
type Viewer = HTMLElement & { previewing:boolean; analysis: (EngineLine & { fen: string }) | null };
const viewer = document.querySelector<Viewer>('rungine-viewer')!;
const button = document.querySelector<HTMLButtonElement>('#analyze')!;
const score = document.querySelector<HTMLElement>('#score')!;
const depth = document.querySelector<HTMLElement>('#depth')!;
const status = document.querySelector<HTMLElement>('#status')!;
const pv = document.querySelector<HTMLElement>('#pv')!;
const panel = document.querySelector<HTMLElement>('#engine')!;
const workerURL = URL.createObjectURL(new Blob([ngnWorkerSource], {type:'text/javascript'}));
let modulePromise: Promise<WebAssembly.Module> | undefined;
const simdModule = WebAssembly.compile(Uint8Array.from(atob(ngnSIMD), c => c.charCodeAt(0)));
let worker: Worker | undefined;
let generation = 0, active = true, visibleMoves = 8;
let fen = viewer.shadowRoot?.querySelector<HTMLElement>('[data-fen]')?.dataset.fen || '';
let line: EngineLine | null = null;
let scoreFrame = 0, shownCp = 0, shownDepth = 0;
function easeMetrics(result: EngineLine) {
  cancelAnimationFrame(scoreFrame);
  const start=performance.now(), fromCp=shownCp, fromDepth=shownDepth, job=generation;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const draw=(now:number) => {
    if(job!==generation || !line) return;
    const t=reduced?1:Math.min(1,(now-start)/260), eased=1-Math.pow(1-t,3);
    shownCp=fromCp+((result.cp??0)-fromCp)*eased;
    shownDepth=fromDepth+(result.depth-fromDepth)*eased;
    score.textContent=result.mate!==null?`${result.mate<0?'−':''}M${Math.abs(result.mate)}`:`${shownCp>=0?'+':'−'}${(Math.abs(shownCp)/100).toFixed(2)}`;
    depth.textContent=`Depth ${Math.round(shownDepth)}`;
    if(t<1) scoreFrame=requestAnimationFrame(draw);
  };
  scoreFrame=requestAnimationFrame(draw);
}

function module() {
  // Compile once; a stopped synchronous search loses its worker, not this
  // compiled module. No URL fetch or worker import is needed after navigation.
  return modulePromise ??= (async () => {
    const encoded = document.querySelector('#ngn-wasm')!.textContent!.trim();
    const bytes = Uint8Array.from(atob(encoded), char => char.charCodeAt(0));
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    return WebAssembly.compile(await new Response(stream).arrayBuffer());
  })().catch(error => { modulePromise = undefined; throw error; });
}
function clear() {
  cancelAnimationFrame(scoreFrame); shownCp=0; shownDepth=0;
  line = null; visibleMoves = 8; viewer.analysis = null;
  score.textContent = '—'; depth.textContent = 'Depth —'; pv.replaceChildren(); delete panel.dataset.fen;
}
function cancel() {
  ++generation;
  worker?.terminate(); worker = undefined;
}
function render() {
  if (!line) return;
  viewer.analysis = {...line, fen};
  panel.dataset.fen = fen;
  easeMetrics(line);
  status.textContent = '';
  pv.replaceChildren();
  const moves = document.createElement('span');
  moves.textContent = line.san.slice(0, visibleMoves).join(' ');
  pv.append(moves);
  if (line.san.length > visibleMoves) {
    const more = document.createElement('button');
    more.textContent = `+${line.san.length - visibleMoves} more`;
    more.onclick = () => { visibleMoves += 8; render(); };
    pv.append(more);
  }
}
async function search() {
  cancel(); clear();
  if (!active || !fen) return;
  const job = generation, position = fen;
  status.textContent = 'Starting…';
  try {
    const [compiled, simd] = await Promise.all([module(), simdModule]);
    if (job !== generation || !active) return;
    const current = worker = new Worker(workerURL);
    const fail = () => {
      if (job !== generation) return;
      cancel(); clear(); active = false; button.textContent = 'Analyze';
      button.setAttribute('aria-pressed','false'); status.textContent = 'Engine unavailable. Try again.';
    };
    current.onerror = fail;
    current.onmessage = ({data}) => {
      if (job !== generation || current !== worker || !active || position !== fen) return;
      if (data.ready) {
        current.postMessage(`position fen ${position}`);
        current.postMessage('go infinite');
      } else if (data.error) fail();
      else if (typeof data === 'string') {
        const parsed = parseInfo(data, position);
        if (parsed) { line = parsed; render(); }
        if (data === 'bestmove 0000') status.textContent = 'Game over';
      }
    };
    current.postMessage({module:compiled, simd});
  } catch {
    if (job !== generation) return;
    cancel(); clear(); active = false; button.textContent = 'Analyze';
    button.setAttribute('aria-pressed','false'); status.textContent = 'Engine unavailable. Try again.';
  }
}
viewer.addEventListener('rungine-position', ((event: CustomEvent<{fen:string}>) => {
  if (event.detail.fen === fen) return;
  fen = event.detail.fen;
  cancel(); clear();
  if (active) void search();
  else status.textContent = 'Ready';
}) as EventListener);
button.onclick = () => {
  active = !active; viewer.previewing=active;
  button.setAttribute('aria-pressed',String(active));
  button.textContent = active ? 'Stop' : 'Analyze';
  if (active) void search();
  else {
    cancel(); cancelAnimationFrame(scoreFrame);
    if (line) {
      shownCp = line.cp ?? 0; shownDepth = line.depth;
      depth.textContent = `Depth ${line.depth}`;
      score.textContent = line.mate !== null ? `${line.mate < 0 ? '−' : ''}M${Math.abs(line.mate)}` : `${shownCp >= 0 ? '+' : '−'}${(Math.abs(shownCp) / 100).toFixed(2)}`;
    }
    status.textContent = 'Stopped';
  }
};
pv.onpointerenter=()=>{viewer.previewing=true;};
pv.onpointerleave=()=>{viewer.previewing=active;};
pv.onfocusin=()=>{viewer.previewing=true;};
pv.onfocusout=()=>{viewer.previewing=active;};
addEventListener('pagehide', () => { active = false; cancel(); URL.revokeObjectURL(workerURL); });

// Opening Analyze is the user action that starts the shown position.
button.textContent = 'Stop';
button.setAttribute('aria-pressed','true');
if (fen) void search();
