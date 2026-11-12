<script lang="ts">
  import { tick, untrack } from 'svelte';
  import { Chess } from 'chess.js';
  import River from './River.svelte';
  import type { Writable } from 'svelte/store';
  import Board from '../../../frontend/src/components/Board.svelte';
  import AnalysisMoves from '../../../frontend/src/components/AnalysisMoves.svelte';
  import EvalBar from '../../../frontend/src/components/EvalBar.svelte';
  import { parseGame } from './pgn';
  import type { EngineLine } from '../../../frontend/src/lib/engineInfo';
  import type { ViewerSeek, ViewerSource } from './index';
  import type { GameEnvelope } from '../../embed/protocol';
  let { source, host, seekRequest, line, changed, preview }: { source: Writable<ViewerSource>; host: HTMLElement; seekRequest: Writable<ViewerSeek>; line: Writable<(EngineLine & { fen: string }) | null>; changed: () => void; preview: Writable<boolean> } = $props();
  let game = $state<ReturnType<typeof parseGame> | null>(null);
  let error = $state('');
  let loading = $state(false);
  let ply = $state(0);
  let playing = $state(false);
  let width = $state(400);
  let height = $state(400);
  let compact = $state(false);
  $effect(() => {
    compact = host.hasAttribute('compact');
    const observer = new MutationObserver(() => { compact = host.hasAttribute('compact'); });
    observer.observe(host, { attributes: true, attributeFilter: ['compact'] });
    return () => observer.disconnect();
  });
  let list = $state<HTMLDivElement>();
  let fen = $derived(game ? (ply ? game.history[ply - 1].after : game.start) : '');
  let live = $derived($line?.fen === fen ? $line : null);
  let engineScores = $state<ReturnType<typeof parseGame>['scores']>([]);
  let riverScores = $derived(game?.scores ?? []);
  let score = $derived(live ? { ...live, mateWinner: null } : (engineScores[ply] ?? riverScores[ply]));
  let hasEval = $derived(!!live || engineScores.some(Boolean) || riverScores.some(Boolean));
  let motionFrom = $state('');
  let previousFen = '', previousPly = -10;
  let previousGame: typeof game = null;
  $effect.pre(() => {
    const nextFen = fen, nextPly = ply, nextGame = game;
    untrack(() => {
      motionFrom = nextGame === previousGame && Math.abs(nextPly-previousPly) === 1 ? previousFen : '';
      previousFen = nextFen; previousPly = nextPly; previousGame = nextGame;
    });
  });
  $effect(() => { void game; untrack(() => { engineScores = []; }); });
  $effect(() => {
    if (live) { const result = live.mate !== null ? {cp:null,mate:live.mate,mateWinner:null} : {cp:live.cp ?? 0,mate:null,mateWinner:null}; untrack(() => { engineScores[ply] = result; }); }
  });
  let reducedMotion = $state(false);
  $effect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => { reducedMotion = media.matches; };
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  });
  let previewAvailable = $derived(!!live && $preview && !reducedMotion);
  let ghost = $state<{piece:string;from:string;to:string;key:string;root:string;before:string} | null>(null);
  let boardFen = $derived(previewAvailable && ghost?.root === fen ? ghost.before : fen);
  let checkSquare = $derived.by(() => {
    if (!boardFen) return null;
    const chess = new Chess(boardFen);
    return chess.isCheck() ? chess.board().flat().find(p => p?.type === 'k' && p.color === chess.turn())?.square ?? null : null;
  });
  $effect(() => {
    // Deeper results for the same root do not restart the preview. Every cycle
    // takes the newest PV at its start so all moves share a legal prefix.
    // A root change immediately cancels the timer and restores the game board.
    const root = fen, available = previewAvailable;
    ghost = null;
    if (!available || !root) return;
    let step = 0, preview = new Chess(root), moves: string[] = [];
    const advance = () => {
      if (step >= Math.min(6,moves.length)) {
        step=0; preview = new Chess(root);
        moves = untrack(() => [...(live?.pv ?? [])]);
      }
      if (!moves.length) { ghost=null; return; }
      try {
        const uci=moves[step], before=preview.fen();
        const move=preview.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]});
        ghost={piece:move.color === 'w' ? move.piece.toUpperCase() : move.piece,from:move.from,to:move.to,key:root+step+uci,root,before}; step++;
      } catch { step=0; preview=new Chess(root); ghost=null; }
    };
    advance(); const timer=setInterval(advance,850);
    return () => clearInterval(timer);
  });
  let clock = $derived(game?.clocks[ply]);
  let elapsed = $derived(game?.times[ply]);
  let consumedSeek: ViewerSeek | undefined;
  let tab = $derived(game ? { ...game.tab, currentId: ply ? String(ply) : 'root' } : null);
  function measureWidth(node: HTMLElement) {
    let frame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      // Board sizing changes the observed element's height. Defer that write
      // until the next frame to avoid a ResizeObserver delivery loop in WebKit.
      frame = requestAnimationFrame(() => { width = node.clientWidth; height = node.clientHeight; });
    });
    observer.observe(node);
    return { destroy() { observer.disconnect(); cancelAnimationFrame(frame); } };
  }
  $effect(() => {
    const { pgn, src, admitted, controlled } = $source;
    const abort = new AbortController();
    untrack(() => { playing = false; game = null; error = ''; ply = 0; loading = !!src; });
    const load = (text: string) => {
      if (abort.signal.aborted) return;
      try { if (text.trim()) game = parseGame(text); }
      catch { error = 'Unable to read this PGN. Check the moves and try again.'; }
      loading = false;
    };
    if (controlled) { game = controlled.game; loading = false; }
    else if (admitted) { game = admitted.game; loading = false; }
    else if (src) fetch(src, { signal: abort.signal }).then(response => {
      if (!response.ok) throw new Error(String(response.status));
      return response.text();
    }).then(load).catch(() => { if (!abort.signal.aborted) { error = 'Unable to load this game.'; loading = false; } });
    else load(pgn);
    return () => abort.abort();
  });
  $effect(() => {
    const request = $seekRequest;
    const currentSource = $source;
    if (game && request !== consumedSeek) untrack(() => {
      if (request.source === currentSource) go(request.ply);
      consumedSeek = request;
    });
  });
  $effect(() => {
    void ply; void fen; void playing; void $source;
    untrack(changed);
  });
  // The controller operates on these same reactive values as the UI controls.
  export function position() { return { ply, fen, playing }; }
  export function loadEnvelope(envelope: GameEnvelope, loadId: number) {
    const parsed = parseGame(envelope.pgn);
    source.set({ pgn: envelope.pgn, src: '', controlled: { envelope, loadId, game: parsed } });
  }
  export function seek(next: number) {
    if (!game) throw new TypeError('No game loaded');
    if (!Number.isSafeInteger(next) || next < 0 || next > game.history.length) throw new RangeError('Ply is outside the main line');
    go(next);
  }
  export function play() {
    if (!game) throw new TypeError('No game loaded');
    if (ply === game.history.length) ply = 0;
    playing = game.history.length > 0;
  }
  export function pause() { playing = false; }
  $effect(() => {
    if (!playing || !game) return;
    const timer = setInterval(() => {
      if (game && ply < game.history.length) ply++;
      if (!game || ply >= game.history.length) playing = false;
    }, 700);
    return () => clearInterval(timer);
  });
  $effect(() => {
    if (!game) return;
    void width; // Recenter the selection when responsive move rows reflow.
    host.dispatchEvent(new CustomEvent('rungine-position', { detail: { ply, fen }, bubbles: true, composed: true }));
    let cancelled = false;
    // Selection classes update with the DOM; scroll the shared component's
    // overflow container after that update without moving the surrounding page.
    tick().then(() => {
      if (cancelled || !list) return;
      const moves = list.querySelector<HTMLElement>('.moves');
      const current = moves?.querySelector<HTMLElement>('.current');
      if (!moves) return;
      if (!current) { if (ply === 0) moves.scrollTop = 0; return; }
      const selected = current.getBoundingClientRect();
      const viewport = moves.getBoundingClientRect();
      moves.scrollTop += selected.top - viewport.top - moves.clientTop - (moves.clientHeight - selected.height) / 2;
    });
    return () => { cancelled = true; };
  });
  function go(next: number) { playing = false; ply = Math.max(0, Math.min(game?.history.length ?? 0, next)); }
  function key(event: KeyboardEvent) {
    const keys: Record<string, number> = { ArrowLeft: ply - 1, ArrowRight: ply + 1, Home: 0, End: game?.history.length ?? 0 };
    if (event.key in keys) { event.preventDefault(); go(keys[event.key]); }
  }
</script>

<div class="viewer" class:annotated={!!game?.scores.some(Boolean) || !!game?.clocks.some(c => c.w || c.b)} data-fen={fen} data-ply={ply} data-analysis-fen={live ? fen : undefined} data-game-id={($source.controlled?.envelope ?? $source.admitted?.selected)?.gameId} data-run-id={($source.controlled?.envelope ?? $source.admitted?.selected)?.runId} role="group" aria-label="Chess game viewer">
  {#if loading}<p role="status">Loading game…</p>
  {:else if error}<p role="alert">{error}</p>
  {:else if game && tab}
    <header><div title={`${game.headers.White ?? 'White'} vs ${game.headers.Black ?? 'Black'}`}><strong>{game.headers.White ?? 'White'}</strong><span class="versus"> vs </span><strong>{game.headers.Black ?? 'Black'}</strong></div><span class="result" aria-label="Result">{game.headers.Result ?? '*'}</span></header>
    <div class="meta">{[game.headers.Event, game.headers.Date?.includes('?') ? '' : game.headers.Date?.replaceAll('.', '·')].filter(Boolean).join(' · ')}</div>
    <div class="board-area" use:measureWidth>
      <div class="board-row">
        {#if hasEval}<div class="evaluation" aria-label="Evaluation" title="White's advantage"><EvalBar cp={score?.cp ?? null} mate={score?.mate ?? null} mateWinner={score?.mateWinner ?? null} /></div>{/if}
        <Board fen={boardFen} motionFrom={ghost ? '' : motionFrom} animateMove={!ghost && !!motionFrom} {checkSquare} {ghost} lastMove={ply ? tab.nodes[String(ply)].uci : null} size={Math.max(compact ? 4 : 12, Math.min(compact ? 80 : 44, (width - (hasEval ? (compact ? 12 : 32) : 0) - 20) / 8, compact ? (height - 2) / 8 : 80))} />
      </div>
    </div>
    {#if clock?.w || clock?.b || elapsed}
      <div class="annotations" aria-label="Move annotations">
        {#if clock?.w}<span>White <strong data-clock="w">{clock.w}</strong></span>{/if}
        {#if clock?.b}<span>Black <strong data-clock="b">{clock.b}</strong></span>{/if}
        {#if elapsed}<span>Move time <strong data-emt>{elapsed}</strong></span>{/if}
      </div>
    {/if}
    <nav aria-label="Playback">
      <button onkeydown={key} aria-label="First move" disabled={ply === 0} onclick={() => go(0)}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 4v12M15 4l-7 6 7 6"/></svg></button>
      <button onkeydown={key} aria-label="Previous move" disabled={ply === 0} onclick={() => go(ply - 1)}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12 4l-6 6 6 6"/></svg></button>
      <button onkeydown={key} class="play" aria-label={playing ? 'Pause' : 'Play'} onclick={() => { if (ply === game!.history.length) ply = 0; playing = !playing; }}><svg viewBox="0 0 20 20" aria-hidden="true">{#if playing}<path d="M7 4v12M13 4v12"/>{:else}<path d="M6 3l10 7-10 7Z"/>{/if}</svg>{playing ? 'Pause' : 'Play'}</button>
      <button onkeydown={key} aria-label="Next move" disabled={ply === game.history.length} onclick={() => go(ply + 1)}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8 4l6 6-6 6"/></svg></button>
      <button onkeydown={key} aria-label="Last move" disabled={ply === game.history.length} onclick={() => go(game!.history.length)}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 4l7 6-7 6M15 4v12"/></svg></button>
      <span class="count" aria-live="off">{ply} / {game.history.length}</span>
    </nav>
    <div class="river"><River scores={riverScores} {ply} total={game.history.length} onSeek={go}/></div>
    <div class="move-list" bind:this={list}><AnalysisMoves {tab} limit={compact ? 24 : undefined} onSelect={(id) => go(id === 'root' ? 0 : Number(id))} /></div>
  {:else}<p role="status">No game loaded.</p>{/if}
</div>

<style>
  :global(:host) { display:block; min-width:0; contain:inline-size; color-scheme:light dark; }
  .viewer { --viewer-surface-1:#fffdf8; --surface-1:var(--viewer-surface-1); --viewer-surface-2:#eeeae1; --surface-2:var(--viewer-surface-2); --viewer-text-primary:#202e2c; --text-primary:var(--viewer-text-primary); --viewer-text-muted:#62726c; --text-muted:var(--viewer-text-muted); --viewer-border:#d6dcd2; --border:var(--viewer-border); --viewer-border-strong:#a6b5a9; --border-strong:var(--viewer-border-strong); --viewer-accent:#176b51; --accent:var(--viewer-accent); --radius-sm:4px; color:var(--text-primary); background:var(--surface-1); border:1px solid var(--border); border-radius:12px; padding:16px; font:14px/1.5 system-ui,sans-serif; box-sizing:border-box; }
  .viewer:focus-visible { outline:2px solid var(--accent); outline-offset:3px; }
  header { display:flex; gap:12px; align-items:start; justify-content:space-between; font-size:16px; line-height:1.4; }
  header div { min-width:0; overflow-wrap:anywhere; }
  .versus { margin:0 .35em; }
  .versus,.meta,.count { color:var(--text-muted); }
  .result { white-space:nowrap; font:600 13px/1.5 ui-monospace,monospace; background:var(--surface-2); border-radius:5px; padding:3px 8px; }
  .meta { font-size:12px; margin:6px 0 14px; min-height:18px; }
  .board-row { display:flex; gap:10px; align-items:stretch; justify-content:center; }
  .evaluation { display:flex; }
  .annotations { display:flex; flex-wrap:wrap; gap:4px 16px; margin-top:10px; color:var(--text-muted); font-size:12px; }
  .annotations strong { color:var(--text-primary); font-variant-numeric:tabular-nums; }
  nav { display:flex; gap:4px; align-items:center; margin:12px 0; }
  nav button { display:inline-flex; align-items:center; justify-content:center; gap:6px; }
  nav svg { width:16px; height:16px; fill:none; stroke:currentColor; stroke-width:1.6; stroke-linecap:round; stroke-linejoin:round; }
  button { font:inherit; color:var(--text-primary); background:var(--surface-2); border:1px solid var(--border); border-radius:5px; min-height:36px; min-width:36px; cursor:pointer; }
  button:hover { border-color:var(--accent); } button:disabled { opacity:.35; cursor:default; } button:focus-visible { outline:2px solid var(--accent); }
  .play { padding:0 12px; min-width:64px; } .count { margin-left:auto; font-size:12px; font-variant-numeric:tabular-nums; white-space:nowrap; }
  .move-list { position:relative; border-top:1px solid var(--border); }
  .move-list :global(button) { color:var(--text-primary); font:inherit; cursor:pointer; border-radius:4px; min-height:30px; }
  :global(:host([compact])) .viewer { display:grid; grid-template-columns:minmax(80px, min(48vw, 640px)) minmax(0,1fr); grid-template-rows:auto minmax(0,1fr) auto; gap:4px 10px; height:100%; padding:6px; overflow:hidden; }
  :global(:host([compact])) header { grid-column:1 / -1; font-size:13px; line-height:20px; }
  :global(:host([compact])) header div { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  :global(:host([compact])) .meta, :global(:host([compact])) .annotations { display:none; }
  :global(:host([compact])) .board-area { grid-column:1; min-width:0; min-height:0; height:100%; display:grid; align-items:center; }
  :global(:host([compact])) .board-row { gap:4px; --eval-bar-width:6px; --eval-label-size:0; }
  :global(:host([compact])) .move-list { grid-column:2; grid-row:2; min-height:0; overflow:hidden; border:0; }
  :global(:host([compact])) .move-list :global(.moves) { box-sizing:border-box; height:100%; max-height:none; min-height:0; padding:2px; }
  :global(:host([compact])) .move-list :global(button) { min-height:24px; padding:1px 4px; font-size:12px; }
  :global(:host([compact])) nav { grid-column:1 / -1; grid-row:3; margin:0; }
  :global(:host([compact])) nav button { min-width:30px; min-height:28px; }
  :global(:host([compact])) nav .play { min-width:52px; }
  @media(max-height:350px) {
    :global(:host([compact])) header { grid-column:2; grid-row:1; font-size:11px; gap:4px; }
    :global(:host([compact])) .board-area { grid-row:1 / 3; }
    :global(:host([compact])) .result { padding:1px 4px; font-size:11px; }
  }
  @media(prefers-color-scheme:dark) { .viewer { --viewer-surface-1:#182521; --viewer-surface-2:#24372f; --viewer-text-primary:#e8eee3; --viewer-text-muted:#a4b5aa; --viewer-border:#374c41; --viewer-border-strong:#577361; --viewer-accent:#9bd4ae; } }
  @media(max-width:420px) { .viewer { padding:12px; } header { font-size:14px; } }
  /* Home colors are optional; standalone compact embeds keep the system palette. */
  :global(:host([compact])) .viewer { --surface-1:var(--page,var(--viewer-surface-1)); --surface-2:var(--panel,var(--viewer-surface-2)); --text-primary:var(--ink,var(--viewer-text-primary)); --text-muted:var(--muted,var(--viewer-text-muted)); --border:var(--line,var(--viewer-border)); --border-strong:var(--line,var(--viewer-border-strong)); --accent:var(--blue,var(--viewer-accent)); --radius-sm:0px; --board-light:var(--board-light-home,#e6dfcf); --board-dark:var(--board-dark-home,#77908a); --board-highlight:rgba(76,106,255,.32); background:var(--surface-1); border:0; border-radius:0; padding:0; grid-template-columns:minmax(0,1.5fr) minmax(200px,1fr); grid-template-rows:34px minmax(0,1fr) 40px 32px; gap:0 24px; }
  :global(:host([compact])) .board-area { grid-column:1; grid-row:1 / 3; justify-items:center; background:var(--surface-2); border-block:1px solid var(--border); }
  :global(:host([compact])) header { grid-column:2; grid-row:1; align-items:center; border-top:2px solid var(--accent); }
  :global(:host([compact])) .result { background:var(--signal,var(--accent)); color:var(--surface-1); border-radius:0; }
  :global(:host([compact])) .move-list { grid-column:2; grid-row:2; }
  :global(:host([compact])) .move-list :global(.moves) { display:grid; grid-template-columns:1fr 1fr; grid-auto-rows:36px; align-content:start; gap:0; padding:0; }
  :global(:host([compact])) .move-list :global(button) { text-align:left; border-radius:0; border-bottom:1px solid var(--border); margin:0; padding:0 10px; font:13px ui-monospace,monospace; }
  :global(:host([compact])) .move-list :global(button.more) { grid-column:1 / -1; }
  :global(:host([compact])) .move-list :global(button.current) { background:var(--blue-bg,var(--surface-2)); color:var(--accent); box-shadow:inset 2px 0 var(--accent); }
  :global(:host([compact])) nav { grid-column:1 / -1; grid-row:3; justify-content:center; position:relative; }
  :global(:host([compact])) nav .count { position:absolute; right:0; }
  :global(:host([compact])) nav button { border:0; border-radius:0; background:var(--surface-2); }
  :global(:host([compact])) nav .play { background:var(--text-primary); color:var(--surface-1); }
  @media(max-width:700px) and (min-height:401px) {
    :global(:host([compact])) .viewer { grid-template-columns:minmax(0,1fr); grid-template-rows:minmax(0,1fr) 26px 106px 44px 44px; gap:4px; }
    :global(:host([compact])) .board-area { grid-column:1; grid-row:1; }
    :global(:host([compact])) .river { grid-row:5; }
    :global(:host([compact])) header { grid-column:1; grid-row:2; }
    :global(:host([compact])) .move-list { grid-column:1; grid-row:3; }
    :global(:host([compact])) .move-list :global(.moves) { grid-auto-rows:32px; }
    :global(:host([compact])) nav { grid-row:4; }
    :global(:host([compact])) nav button { min-height:44px; min-width:44px; }
  }
  @media(max-height:400px) {
    :global(:host([compact])) .viewer { grid-template-columns:minmax(0,1.1fr) minmax(0,1fr); grid-template-rows:20px minmax(0,1fr) 27px 20px; gap:0 10px; }
    :global(:host([compact])) .board-area { grid-column:1; grid-row:1 / 3; }
    :global(:host([compact])) header { grid-column:2; grid-row:1; font-size:10px; }
    :global(:host([compact])) .move-list { grid-column:2; grid-row:2; }
    :global(:host([compact])) .move-list :global(.moves) { grid-auto-rows:25px; }
    :global(:host([compact])) .move-list :global(button) { min-height:24px; padding:0 4px; font-size:11px; }
    :global(:host([compact])) nav { grid-row:3; }
    :global(:host([compact])) nav button { min-height:24px; }
  }
  @media(prefers-reduced-motion:reduce) { :global(*) { animation:none!important; transition:none!important; } }

  .river { height:60px; min-width:0; }
  :global(:host([compact])) .river { grid-column:1 / -1; grid-row:4; height:100%; }
  @media(min-width:701px) and (min-height:401px) {
    :global(:host([compact])) .viewer.annotated { grid-template-rows:34px minmax(0,1fr) 40px 48px; }
    :global(:host([compact])) .annotated .board-area { grid-row:1 / 3; }
    :global(:host([compact])) .annotated nav { grid-row:3; }
  }
  @media(max-width:700px) and (min-height:401px) { :global(:host([compact])) .river { grid-row:5; } }
</style>
