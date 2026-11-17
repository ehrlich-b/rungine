<script lang="ts">
  import { onMount } from 'svelte';
  import BrowserAnalysis from '../components/analysis/BrowserAnalysis.svelte';
  import type { EngineLine } from '../lib/browserEngine';
  import Board from '../components/Board.svelte';
  import EvalBar from '../components/EvalBar.svelte';
  import AnalysisMoves from '../components/AnalysisMoves.svelte';
  import AnalysisEngines from '../components/analysis/AnalysisEngines.svelte';
  import { STARTING_FEN, parseFEN, uciToArrow, type Arrow } from '../lib/chess';
  import { analysisTabs, activeAnalysisTab, applyAnalysisMove, closeAnalysis, exportPGN, getAnalysisPosition, openAnalysis, pathTo, type AnalysisNode, type AnalysisTab } from '../lib/analysis';
  import { savePGN } from '../lib/files';
  import { returnToGame } from '../lib/gameSource';

  const desktop = Boolean((window as any).go?.main?.App);
  let browserLines = $state<EngineLine[]>([]);
  let selected = $state<string | null>(null), legalMoves = $state<string[]>([]), error = $state('');
  let fenDraft = $state(STARTING_FEN), pgnDraft = $state(''), importOpen = $state(false);
  let previewLine = $state<string[] | null>(null);
  let previewFens = $state<string[]>([]), previewIndex = $state(0), previewGeneration = 0;
  let evaluation = $state<{ cp: number | null; mate: number | null } | null>(null);
  let promotion = $state<{ base: string; moves: string[] } | null>(null);
  let boardSize = $state(48), legalRequest = 0;
  let lastPositionKey = '';
  let moveQueue: Promise<void> = Promise.resolve();
  let showAllTabs = $state(false);
  let visibleTabs = $derived.by(() => {
    const tabs = $analysisTabs.tabs;
    if (showAllTabs || tabs.length <= 8) return tabs;
    const first = tabs.slice(0, 8);
    const active = tabs.find(item => item.id === $analysisTabs.activeId);
    return active && !first.includes(active) ? [...first.slice(0, 7), active] : first;
  });
  let tab = $derived(activeAnalysisTab($analysisTabs));
  let node = $derived(tab?.nodes[tab.currentId]);
  let path = $derived(tab ? pathTo(tab) : []);
  let moves = $derived(path.map((item) => item.uci));
  let previewArrows = $derived.by<Arrow[]>(() => { const candidates = previewLine ? [previewLine[0]] : browserLines.map(line => line.pv[0]); return candidates.flatMap((move, i) => { const arrow = uciToArrow(move, 'var(--accent)', i === 0 ? 1 : 0.65); return arrow ? [arrow] : []; }); });
  let shownFen = $derived(previewIndex > 0 ? previewFens[previewIndex] ?? node?.fen : node?.fen);
  let shownMove = $derived(previewIndex > 0 ? previewLine?.[previewIndex - 1] ?? null : node?.uci || null);

  function updateTab(change: (tab: AnalysisTab) => AnalysisTab) {
    if (!tab) return;
    analysisTabs.update((ws) => ({ ...ws, tabs: ws.tabs.map((item) => item.id === tab!.id ? change(item) : item) }));
  }
  async function refreshLegal() {
    if (!tab) return;
    const request = ++legalRequest, tabId = tab.id, nodeId = tab.currentId, rootFen = tab.rootFen, pathMoves = [...moves];
    try { const result = await getAnalysisPosition(rootFen, pathMoves); if (request === legalRequest && tab?.id === tabId && tab.currentId === nodeId) { legalMoves = result.legalMoves ?? []; error = ''; } }
    catch (e) { legalMoves = []; if ((window as any).go?.main?.App?.GetAnalysisPosition) error = String(e); }
  }
  $effect(() => { const key=`${tab?.id ?? ''}/${tab?.currentId ?? ''}`; if(lastPositionKey&&key!==lastPositionKey)clearPreview(); lastPositionKey=key; void refreshLegal(); selected=null; });

  async function setPreview(line: string[] | null) {
    if (!line?.length || !tab) return;
    const generation = ++previewGeneration, rootFen = tab.rootFen, baseMoves = [...moves];
    previewLine = [...line]; previewFens = [node?.fen ?? rootFen]; previewIndex = 1;
    const built = [node?.fen ?? rootFen];
    for (let i=0;i<line.length;i++) {
      try { const result = await applyAnalysisMove(rootFen,[...baseMoves,...line.slice(0,i)],line[i]); if(generation!==previewGeneration)return; built.push(result.fen); previewFens=[...built]; }
      catch { if(generation===previewGeneration) { previewLine=line.slice(0,i); previewIndex=Math.min(previewIndex,i); } return; }
    }
  }
  function clearPreview() { ++previewGeneration; previewLine=null; previewFens=[]; previewIndex=0; }

  function currentPiece(square: string): string | null {
    try { const p = parseFEN(node?.fen ?? tab?.rootFen ?? STARTING_FEN); return p.board[8 - Number(square[1])][square.charCodeAt(0) - 97]; }
    catch { return null; }
  }
  function clickSquare(square: string) {
    if (!tab) return;
    if (selected) {
      const candidates = legalMoves.filter((move) => move.startsWith(selected!) && move.slice(2, 4) === square);
      if (candidates.length > 1 && candidates.some((item) => item.length === 5)) { promotion={base:`${selected}${square}`,moves:candidates}; return; }
      const move = candidates[0]; if (move) { queueMove(move); return; }
    }
    const piece = currentPiece(square), turn = (node?.fen ?? tab.rootFen).split(/\s+/)[1];
    selected = piece && ((turn === 'w') === (piece === piece.toUpperCase())) ? square : null;
  }
  type MoveTarget = { tabId: string; parentId: string; rootFen: string; pathMoves: string[] };
  function target(): MoveTarget | null {
    return tab ? { tabId: tab.id, parentId: tab.currentId, rootFen: tab.rootFen, pathMoves: [...moves] } : null;
  }
  function queueMove(uci: string) {
    const origin = target();
    if (!origin) return;
    const promotionMoves = legalMoves.filter(move => move.startsWith(uci) && move.length === 5);
    if (uci.length === 4 && promotionMoves.length > 1) { promotion={base:uci,moves:promotionMoves}; return; }
    moveQueue = moveQueue.then(async () => { await insertMove(origin, uci); }).catch(e => { error=String(e); });
  }
  async function insertMove(origin: MoveTarget, uci: string): Promise<string | undefined> {
    const { tabId, parentId, rootFen, pathMoves } = origin;
    const result = await applyAnalysisMove(rootFen, pathMoves, uci);
    const liveTab = $analysisTabs.tabs.find(item => item.id === tabId);
    if (!liveTab?.nodes[parentId]) return;
    const existing = liveTab.nodes[parentId].children.find(id => liveTab.nodes[id]?.uci === uci);
    const id = existing ?? `m-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const newNode: AnalysisNode = { id, parentId, uci, san: result.san?.at(-1) ?? uci, fen: result.fen, children: [] };
    analysisTabs.update(ws => ({ ...ws, tabs: ws.tabs.map(t => {
      if (t.id !== tabId) return t;
      const parent = t.nodes[parentId];
      const currentId = t.currentId === parentId ? id : t.currentId;
      if (existing) return { ...t, currentId };
      let mainEnd = 'root';
      while (t.mainline[mainEnd]) mainEnd = t.mainline[mainEnd];
      return { ...t, result: mainEnd === parentId ? result.outcome ?? t.result : t.result, currentId,
        nodes: { ...t.nodes, [parentId]: { ...parent, children: [...parent.children, id] }, [id]: newNode },
        mainline: t.mainline[parentId] ? t.mainline : { ...t.mainline, [parentId]: id } };
    }) }));
    if (tab?.id === tabId && tab.currentId === id) legalMoves = result.legalMoves ?? [];
    return id;
  }
  function keepLine(line: string[]) {
    const origin = target();
    if (!origin) return;
    const variation = [...line];
    moveQueue = moveQueue.then(async () => {
      for (const move of variation) {
        const next = await insertMove(origin, move);
        if (!next) break;
        origin.parentId = next; origin.pathMoves = [...origin.pathMoves, move];
      }
    }).catch(e => { error=String(e); });
  }
  function navigate(direction: -1 | 1) {
    if (!tab) return;
    if (direction < 0) { const parent = tab.nodes[tab.currentId]?.parentId; if (parent) updateTab((t) => ({...t,currentId:parent})); }
    else { const child = tab.mainline[tab.currentId] ?? tab.nodes[tab.currentId]?.children[0]; if (child) updateTab((t) => ({...t,currentId:child})); }
  }
  async function loadFen() { try { await openAnalysis({title:`Position ${$analysisTabs.tabs.length + 1}`,fen:fenDraft}); importOpen=false; error=''; } catch(e) { error=String(e); } }
  async function loadPgn() { try { await openAnalysis({title:'',fen:STARTING_FEN,pgn:pgnDraft}); importOpen=false; pgnDraft=''; error=''; } catch(e) { error=String(e); } }
  async function exportCurrent() {
    if (!tab) return;
    try { await savePGN(exportPGN(tab), `${tab.title.replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'') || 'analysis'}.pgn`); }
    catch(e) { error=String(e); }
  }
  function keydown(event: KeyboardEvent) { if ((event.target as HTMLElement)?.matches('input, textarea, select')) return; if(event.key==='ArrowLeft'){event.preventDefault();navigate(-1)} if(event.key==='ArrowRight'){event.preventDefault();navigate(1)} if(event.key==='Home'&&tab){event.preventDefault();updateTab((t)=>({...t,currentId:'root'}))} if(event.key==='End'&&tab){event.preventDefault();let id=tab.currentId;while(tab.mainline[id]??tab.nodes[id]?.children[0])id=tab.mainline[id]??tab.nodes[id].children[0];updateTab((t)=>({...t,currentId:id}))} if(event.key.toLowerCase()==='f'){event.preventDefault();updateTab((t)=>({...t,flipped:!t.flipped}))} }
  function measureBoard(element: HTMLElement) { const update=()=>{ const byWidth=Math.floor((element.clientWidth-46)/8), byHeight=Math.floor((window.innerHeight-190)/8); boardSize=Math.max(34,Math.min(64,byWidth,byHeight)); }; const observer=new ResizeObserver(update); observer.observe(element); window.addEventListener('resize',update); update(); return {destroy(){observer.disconnect();window.removeEventListener('resize',update)}}; }
  onMount(() => { window.addEventListener('keydown',keydown); return () => window.removeEventListener('keydown',keydown); });
</script>

<section class="analysis-page">
  <div class="tabbar">
    {#each visibleTabs as item (item.id)}
      <button class="tab-title" title={item.title} class:active={item.id === $analysisTabs.activeId} onclick={() => analysisTabs.update((ws) => ({...ws,activeId:item.id}))}>{item.title}</button>
      {#if $analysisTabs.tabs.length > 1}<button class="close" aria-label="Close {item.title}" onclick={() => closeAnalysis(item.id)}>×</button>{/if}
    {/each}
    {#if visibleTabs.length < $analysisTabs.tabs.length}<button class="more-tabs" onclick={() => showAllTabs=true}>+{$analysisTabs.tabs.length-visibleTabs.length} more</button>{:else if showAllTabs}<button class="more-tabs" onclick={() => showAllTabs=false}>Less</button>{/if}
    <button class="new" aria-label="New analysis" onclick={() => openAnalysis({title:`Analysis ${$analysisTabs.tabs.length + 1}`,fen:STARTING_FEN})}>+</button>
  </div>
  {#if tab && node}
    <div class="toolbar">
      <button onclick={() => importOpen=!importOpen}>Import</button><button onclick={exportCurrent}>Export PGN</button><button onclick={() => updateTab((t)=>({...t,flipped:!t.flipped}))}>Flip</button>
      <button onclick={() => navigate(-1)} aria-label="Previous move">←</button><button onclick={() => navigate(1)} aria-label="Next move">→</button>
      {#if tab.source}<button onclick={() => returnToGame(tab!.source!)}>Source game</button>{/if}<span class="spacer"></span><span class="turn">{node.fen.split(/\s+/)[1] === 'w' ? 'White' : 'Black'}</span>
    </div>
    {#if importOpen}<div class="importer"><label>FEN <input aria-label="FEN" bind:value={fenDraft} spellcheck="false" /></label><button onclick={loadFen}>Load FEN</button><label>PGN <textarea aria-label="PGN" bind:value={pgnDraft} rows="3"></textarea></label><button onclick={loadPgn} disabled={!pgnDraft.trim()}>Load PGN</button></div>{/if}
    {#if error}<div class="error">{error}</div>{/if}
    <div class="workspace">
      <div class="board-column" use:measureBoard>
        <div class="board-row"><EvalBar cp={evaluation?.cp} mate={evaluation?.mate} flipped={tab.flipped} /><Board fen={shownFen} size={boardSize} flipped={tab.flipped} lastMove={shownMove} arrows={previewIndex ? [] : previewArrows} legalMoves={previewIndex ? [] : legalMoves} selectedSquare={previewIndex ? null : selected} onSquareClick={previewIndex ? undefined : clickSquare} onMove={previewIndex ? undefined : queueMove} /></div>
        {#if previewLine}<div class="preview"><button aria-label="Previous preview move" onclick={() => previewIndex=Math.max(0,previewIndex-1)}>←</button><span>{previewIndex}/{previewLine.length}</span><button aria-label="Next preview move" onclick={() => previewIndex=Math.min(previewFens.length-1,previewIndex+1)}>→</button><button onclick={clearPreview}>Back</button></div>{/if}
        <div class="under-board"><button onclick={() => updateTab((t)=>({...t,currentId:'root'}))}>Start</button><code>{node.fen}</code></div>
      </div>
      <div class="side-column"><div class="move-card"><AnalysisMoves {tab} onSelect={(id) => updateTab((t)=>({...t,currentId:id}))} /></div>{#if !desktop}<BrowserAnalysis fen={shownFen ?? node.fen} onLines={(value) => { browserLines=value; evaluation=value[0] ?? null; }} />{:else}{#key tab.id}<AnalysisEngines fen={node.fen} rootFen={tab.rootFen} {moves} analysisKey={tab.id} onKeepLine={keepLine} onPreviewLine={setPreview} onEvaluation={(value) => evaluation=value} />{/key}{/if}</div>
    </div>
  {/if}
  {#if promotion}<div class="promotion" role="group" aria-label="Promote"><div>{#each promotion.moves as move}<button onclick={() => { const chosen=move; promotion=null; queueMove(chosen); }}>{({q:'Queen',r:'Rook',b:'Bishop',n:'Knight'} as Record<string,string>)[move[4]]}</button>{/each}<button onclick={() => promotion=null}>Cancel</button></div></div>{/if}
</section>

<style>
  .analysis-page{container-type:inline-size;display:flex;flex-direction:column;gap:10px;min-height:100%}.tabbar{display:flex;align-items:stretch;overflow-x:auto;border-bottom:1px solid var(--border)}.tabbar button{border:0;border-radius:0;background:transparent;white-space:nowrap}.tabbar button.active{color:var(--accent);box-shadow:inset 0 -2px var(--accent)}.tabbar .tab-title{max-width:200px;overflow:hidden;text-overflow:ellipsis;flex-shrink:0}.tabbar .more-tabs{position:sticky;right:30px;background:var(--surface-1);flex-shrink:0}.tabbar .close{flex-shrink:0;margin-left:-9px;padding-inline:7px;color:var(--text-muted)}.tabbar .new{font-size:1.15rem}.toolbar{display:flex;gap:6px;align-items:center}.spacer{flex:1}.turn{font-weight:700;color:var(--text-secondary)}
  .importer{display:grid;grid-template-columns:minmax(280px,1fr) auto;gap:7px;padding:10px;background:var(--surface-1);border:1px solid var(--border);border-radius:var(--radius-sm)}.importer label{display:grid;grid-template-columns:34px 1fr;gap:7px;align-items:center}.importer textarea{resize:vertical}.error{color:var(--danger);padding:5px 8px;border-left:3px solid var(--danger)}
  .workspace{display:grid;grid-template-columns:minmax(300px,530px) minmax(280px,1fr);gap:14px;align-items:start;min-width:0}.board-column{min-width:0;width:100%}.board-row{display:flex;gap:6px;justify-content:center}.preview{display:flex;align-items:center;justify-content:center;gap:7px;margin-top:6px}.preview span{min-width:34px;text-align:center;color:var(--text-muted)}.under-board{display:flex;width:100%;gap:8px;align-items:center;margin-top:7px}.under-board code{color:var(--text-muted);font-size:.7rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.side-column{display:flex;flex-direction:column;gap:10px;min-width:0}.move-card{border:1px solid var(--border);border-radius:var(--radius-sm);background:var(--surface-1)}
  .promotion{display:flex;justify-content:center}.promotion>div{display:flex;gap:6px;padding:12px;background:var(--surface-1);border:1px solid var(--border);border-radius:var(--radius-md)}
  @container(max-width:820px){.workspace{grid-template-columns:minmax(0,1fr)}.board-column{max-width:548px;margin-inline:auto}}
  @media(max-width:520px){.toolbar{overflow-x:auto}.importer{grid-template-columns:minmax(0,1fr)}.importer label{grid-template-columns:1fr}.analysis-page{min-width:0}}
</style>
