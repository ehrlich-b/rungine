<script lang="ts">
  import type { parseGame } from './pgn';
  let { scores, ply, total, onSeek }: { scores: ReturnType<typeof parseGame>['scores']; ply:number; total:number; onSeek:(ply:number)=>void } = $props();
  let hasScores = $derived(scores.some(Boolean));
  function y(point: NonNullable<typeof scores[number]>) {
    const cp = point.mate !== null ? ((point.mateWinner ? point.mateWinner === 'b' : point.mate < 0) ? -1000 : 1000) : point.cp!;
    return 50 - Math.tanh(cp / 400) * 42;
  }
  let trackWidth = $state(1000), trackHeight = $state(48);
  let segments = $derived.by(() => {
    const paths: {trace:string;area:string}[] = [];
    let points: {x:number;y:number}[] = [];
    const flush=()=>{
      if(!points.length) return;
      let trace=`M${points[0].x},${points[0].y}`;
      for(let i=1;i<points.length;i++) {
        const a=points[i-1],b=points[i],mid=(a.x+b.x)/2;
        trace+=` C${mid},${a.y} ${mid},${b.y} ${b.x},${b.y}`;
      }
      paths.push({trace,area:trace+` L${points.at(-1)!.x},50 L${points[0].x},50 Z`});points=[];
    };
    scores.forEach((point,i)=>{if(point)points.push({x:i/Math.max(1,total)*1000,y:y(point)});else flush()});flush();return paths;
  });
  function label(point:NonNullable<typeof scores[number]>) { return point.mate!==null ? `${(point.mateWinner ? point.mateWinner==='b' : point.mate<0)?'-':''}M${Math.abs(point.mate)}` : `${point.cp!>=0?'+':''}${(point.cp!/100).toFixed(2)}`; }
  function swing(i:number) { const a=scores[i-1], b=scores[i]; return !!a && !!b && Math.abs(y(a)-y(b)) >= 15; }
</script>

<div class="timeline" class:scored={hasScores}>
  <label for="seek">{hasScores ? 'Evaluation' : 'Position'}{#if scores[ply]} <strong data-eval>{label(scores[ply]!)}</strong>{/if}</label>
  <div class="track" class:graph={hasScores} bind:clientWidth={trackWidth} bind:clientHeight={trackHeight}>
    {#if hasScores}
      <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
        <defs><linearGradient id="river-fill" x1="0%" x2="0%" y1="0%" y2="100%"><stop offset="0" stop-color="currentColor" stop-opacity=".5"/><stop offset="1" stop-color="currentColor" stop-opacity=".12"/></linearGradient></defs>
        <line x1="0" x2="1000" y1="50" y2="50" class="zero"/>
        {#each segments as path}<path d={path.area} fill="url(#river-fill)"/><path d={path.trace} class="trace"/>{/each}
        {#each scores as point,i}{#if point}
          <ellipse class:swing={swing(i)} class:isolated={!scores[i-1] && !scores[i+1]} class="point" cx={i/Math.max(1,total)*1000} cy={y(point)} rx={(swing(i)?3:2)*1000/Math.max(1,trackWidth)} ry={(swing(i)?3:2)*100/Math.max(1,trackHeight)}><title>Move {i}{swing(i)?' · large swing':''}</title></ellipse>
        {/if}{/each}
        <line class="cursor" x1={ply/Math.max(1,total)*1000} x2={ply/Math.max(1,total)*1000} y1="0" y2="100"/>
        {#if scores[ply]}<ellipse class="head" cx={ply/Math.max(1,total)*1000} cy={y(scores[ply]!)} rx={4*1000/Math.max(1,trackWidth)} ry={4*100/Math.max(1,trackHeight)}/>{/if}
      </svg>
    {/if}
    <input id="seek" type="range" min="0" max={total} value={ply} aria-label={hasScores?'Scrub evaluation':'Seek position'} aria-valuetext={`Move ${ply} of ${total}`} oninput={e=>onSeek(Number(e.currentTarget.value))}/>
  </div>
  <output>{ply} / {total}</output>
</div>

<style>
  .timeline{display:flex;align-items:center;gap:12px;height:100%;min-height:20px;border-top:1px solid var(--border);color:var(--text-muted);font:10px ui-monospace,monospace;text-transform:uppercase}
  label,output{white-space:nowrap} .track{flex:1;min-width:0;height:100%;position:relative}
  input{width:100%;height:100%;margin:0;accent-color:var(--signal,var(--accent));cursor:ew-resize;touch-action:none}
  .graph{color:var(--accent);background:linear-gradient(180deg,var(--surface-2),transparent);overflow:hidden}
  svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
  .graph input{position:absolute;inset:0;opacity:0}
  .graph:focus-within{outline:2px solid var(--accent);outline-offset:-2px}
  .zero{stroke:var(--border);stroke-dasharray:3 5;vector-effect:non-scaling-stroke}
  .trace{stroke:currentColor;stroke-width:2;fill:none;stroke-linejoin:round;stroke-linecap:round;vector-effect:non-scaling-stroke}
  .point{fill:currentColor;opacity:0}.point.swing,.point.isolated{opacity:1}.swing{fill:var(--signal,var(--accent));stroke:var(--surface-1);stroke-width:1;vector-effect:non-scaling-stroke}
  .cursor{stroke:var(--text-primary);stroke-width:1;vector-effect:non-scaling-stroke}.head{fill:var(--surface-1);stroke:currentColor;stroke-width:2;vector-effect:non-scaling-stroke}
  @media(max-height:400px){label{font-size:8px}.timeline{gap:6px}}
</style>
