<script lang="ts">
  import Piece from './Piece.svelte';
  import {
    STARTING_FEN,
    parseFEN,
    coordsToSquare,
    type Position,
    type Arrow,
  } from '../lib/chess';

  type Props = {
    fen?: string;
    /** Previous adjacent position; absent on a seek across multiple moves. */
    motionFrom?: string;
    animateMove?: boolean;
    ghost?: {piece:string;from:string;to:string;key:string} | null;
    flipped?: boolean;
    showCoords?: boolean;
    /** Last move in UCI notation, e.g. "e2e4". Highlights from + to squares. */
    lastMove?: string | null;
    /** Square size in pixels. */
    size?: number;
    /** Arrow overlays (engine PV, user annotations). */
    arrows?: Arrow[];
    /** Square holding the king of the side currently in check, e.g. "e1". */
    checkSquare?: string | null;
    onSquareClick?: (square: string) => void;
    /** Legal UCI moves for the current position. Used for targets and drag/drop. */
    legalMoves?: string[];
    selectedSquare?: string | null;
    onMove?: (uci: string) => void;
  };

  let {
    fen = STARTING_FEN,
    motionFrom = '',
    animateMove = true,
    ghost = null,
    flipped = false,
    showCoords = true,
    lastMove = null,
    size = 56,
    arrows = [],
    checkSquare = null,
    onSquareClick,
    legalMoves = [],
    selectedSquare = null,
    onMove,
  }: Props = $props();

  let dragFrom = $state<string | null>(null);
  let annotationStart = $state<string | null>(null);
  let userArrows = $state<Arrow[]>([]);
  let userCircles = $state<string[]>([]);
  let annotationFen = '';

  $effect(() => {
    if (annotationFen && annotationFen !== fen) { userArrows = []; userCircles = []; }
    annotationFen = fen;
  });

  function targetMove(from: string, to: string): string | null {
    const candidates = legalMoves.filter((m) => m.slice(0, 2) === from && m.slice(2, 4) === to);
    if (candidates.length === 0) return null;
    return candidates.length > 1 && candidates.some((m) => m.length === 5) ? `${from}${to}` : candidates[0];
  }

  function dropOn(event: DragEvent, square: string) {
    event.preventDefault();
    const from = dragFrom ?? event.dataTransfer?.getData('text/plain') ?? '';
    const move = targetMove(from, square);
    dragFrom = null;
    if (move) onMove?.(move);
  }

  function legalTarget(square: string): boolean {
    return !!selectedSquare && legalMoves.some((m) => m.slice(0, 2) === selectedSquare && m.slice(2, 4) === square);
  }

  function pointerSquare(event: PointerEvent): string | null {
    const grid = event.currentTarget as HTMLElement;
    const rect = grid.getBoundingClientRect();
    const col = Math.floor((event.clientX - rect.left) / size), row = Math.floor((event.clientY - rect.top) / size);
    if (col < 0 || col > 7 || row < 0 || row > 7) return null;
    const file = flipped ? 7-col : col, boardRank = flipped ? 7-row : row;
    return coordsToSquare(file, boardRank);
  }

  function annotationDown(event: PointerEvent) {
    if (event.button !== 2) return;
    event.preventDefault(); annotationStart = pointerSquare(event);
  }

  function annotationUp(event: PointerEvent) {
    if (event.button !== 2 || !annotationStart) return;
    event.preventDefault();
    const from = annotationStart, to = pointerSquare(event); annotationStart = null;
    if (!to) return;
    if (from === to) userCircles = userCircles.includes(to) ? userCircles.filter((sq)=>sq!==to) : [...userCircles,to];
    else {
      const exists = userArrows.some((arrow)=>arrow.from===from&&arrow.to===to);
      userArrows = exists ? userArrows.filter((arrow)=>arrow.from!==from||arrow.to!==to) : [...userArrows,{from,to,color:'rgba(245,158,11,.82)',weight:.85}];
    }
  }

  let position = $derived<Position | null>(safeParse(fen));
  let parseError = $derived<string | null>(parseErr(fen));

  function safeParse(f: string): Position | null {
    try {
      return parseFEN(f);
    } catch {
      return null;
    }
  }

  function parseErr(f: string): string | null {
    try {
      parseFEN(f);
      return null;
    } catch (e) {
      return String(e);
    }
  }

  function highlightSet(): Set<string> {
    if (!lastMove || lastMove.length < 4) return new Set();
    return new Set([lastMove.slice(0, 2), lastMove.slice(2, 4)]);
  }

  let highlights = $derived(highlightSet());

  /** Iteration order of board ranks (top-to-bottom in render). */
  let rankOrder = $derived(flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7]);
  let fileOrder = $derived(flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7]);

  function isLight(file: number, rank: number): boolean {
    return (file + rank) % 2 === 0;
  }

  /** Returns the pixel center of square `sq` inside the 8*size grid, accounting for flip. */
  function squareCenter(sq: string): { x: number; y: number } | null {
    if (!sq || sq.length < 2) return null;
    const f = sq.charCodeAt(0) - 97;
    const rankNum = parseInt(sq[1], 10);
    if (f < 0 || f > 7 || isNaN(rankNum) || rankNum < 1 || rankNum > 8) return null;
    // board[r][f] where r=0 means rank 8 (FEN order).
    const boardR = 8 - rankNum;
    const renderRow = flipped ? 7 - boardR : boardR;
    const renderCol = flipped ? 7 - f : f;
    return {
      x: renderCol * size + size / 2,
      y: renderRow * size + size / 2,
    };
  }

  type Geom = { x1: number; y1: number; x2: number; y2: number; color: string; weight: number };

  function arrowGeometry(input: Arrow[] = arrows): Geom[] {
    const out: Geom[] = [];
    for (const a of input ?? []) {
      const from = squareCenter(a.from);
      const to = squareCenter(a.to);
      if (!from || !to) continue;
      // Shorten destination so the arrowhead lands inside the square, not on its edge.
      const dx = to.x - from.x;
      const dy = to.y - from.y;
      const dist = Math.hypot(dx, dy) || 1;
      const shrink = size * 0.25;
      const tx = to.x - (dx / dist) * shrink;
      const ty = to.y - (dy / dist) * shrink;
      out.push({
        x1: from.x, y1: from.y, x2: tx, y2: ty,
        color: a.color ?? 'var(--accent)',
        weight: a.weight ?? 1,
      });
    }
    return out;
  }

  let arrowGeom = $derived(arrowGeometry([...arrows,...userArrows]));
  let circleGeom = $derived(userCircles.map((sq)=>squareCenter(sq)).filter((center): center is {x:number;y:number}=>!!center));
  let overlaySize = $derived(size * 8);
  let arrowStroke = $derived(Math.max(3, size * 0.12));
  let arrowHead = $derived(arrowStroke * 2.6);

  type SlideOffset = { dx: number; dy: number; key:string } | null;
  let motion = $derived.by(() => {
    const offsets = new Map<string,SlideOffset>();
    const captures: {square:string;piece:string}[] = [];
    if (!motionFrom || !position || !animateMove) return {offsets,captures};
    const before = safeParse(motionFrom);
    if (!before) return {offsets,captures};
    const removed: {square:string;piece:string}[] = [], added: {square:string;piece:string}[] = [];
    for (let r=0;r<8;r++) for(let f=0;f<8;f++) {
      const a=before.board[r][f], b=position.board[r][f], square=coordsToSquare(f,r);
      if(a !== b) { if(a) removed.push({square,piece:a}); if(b) added.push({square,piece:b}); }
    }
    for(const target of added) {
      let index=removed.findIndex(p=>p.piece === target.piece);
      // Across promotion the type changes, but the pawn and promoted piece
      // share a color and adjacent ranks/files. Match the pair in either
      // direction, including capture promotions and underpromotions.
      if(index<0) index=removed.findIndex(origin=>{
        if((origin.piece===origin.piece.toUpperCase()) !== (target.piece===target.piece.toUpperCase())) return false;
        const pawn=origin.piece.toUpperCase()==='P' ? origin : target.piece.toUpperCase()==='P' ? target : null;
        if(!pawn) return false;
        const promoted=pawn===origin ? target : origin;
        const white=pawn.piece==='P';
        return 'QRBN'.includes(promoted.piece.toUpperCase()) &&
          pawn.square[1]===(white?'7':'2') && promoted.square[1]===(white?'8':'1') &&
          Math.abs(pawn.square.charCodeAt(0)-promoted.square.charCodeAt(0))<=1;
      });
      if(index<0) continue;
      const origin=removed.splice(index,1)[0], a=squareCenter(origin.square)!, b=squareCenter(target.square)!;
      offsets.set(target.square,{dx:a.x-b.x,dy:a.y-b.y,key:fen});
    }
    captures.push(...removed);
    return {offsets,captures};
  });
  function moveOffset(sq: string): SlideOffset {
    if (!animateMove) return null;
    if (motionFrom) return motion.offsets.get(sq) ?? null;
    if (!lastMove || sq !== lastMove.slice(2,4)) return null;
    const a=squareCenter(lastMove.slice(0,2)), b=squareCenter(sq);
    return a && b ? {dx:a.x-b.x,dy:a.y-b.y,key:fen} : null;
  }
  function slideIn(node:HTMLElement, offset:SlideOffset) {
    let animation:Animation | undefined, current='';
    const play=(off:SlideOffset) => {
      animation?.cancel();
      node.style.zIndex=off?'3':'';
      // A restored capture can reuse this span without an offset. Clear its
      // remembered move so replaying the same promotion glides again.
      if (!off) { current=''; return; }
      if (off.key===current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      current=off.key;
      animation=node.animate([{transform:`translate(${off.dx}px,${off.dy}px)`},{transform:'translate(0,0)'}],{duration:240,easing:'cubic-bezier(.2,.7,.2,1)'});
    };
    play(offset);
    return {update:play,destroy:()=>animation?.cancel()};
  }
  function vanish(node:HTMLElement) {
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const animation=node.animate([{opacity:.8,transform:'scale(1)'},{opacity:0,transform:'scale(.55)'}],{duration:190,fill:'forwards',easing:'ease-out'});
    return {destroy:()=>animation.cancel()};
  }
  function ghostGlide(node:HTMLElement, value:typeof ghost) {
    let animation:Animation | undefined;
    const play=(next:typeof ghost)=>{
      animation?.cancel(); if(!next || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const a=squareCenter(next.from)!, b=squareCenter(next.to)!;
      animation=node.animate([{transform:`translate(${a.x-size/2}px,${a.y-size/2}px)`,opacity:0},{opacity:.6,offset:.18},{transform:`translate(${b.x-size/2}px,${b.y-size/2}px)`,opacity:.55,offset:.75},{transform:`translate(${b.x-size/2}px,${b.y-size/2}px)`,opacity:0}],{duration:800,fill:'forwards',easing:'ease-in-out'});
    };
    play(value); return {update:play,destroy:()=>animation?.cancel()};
  }

</script>

{#if parseError}
  <div class="board-error">Invalid FEN: {parseError}</div>
{:else if position}
  <div
    class="board"
    style:--size="{size}px"
    style:width="{size * 8 + (showCoords ? 18 : 0)}px"
    class:with-coords={showCoords}>
    <div class="grid" role="group" aria-label="Chess board" onpointerdown={annotationDown} onpointerup={annotationUp} oncontextmenu={(event)=>event.preventDefault()}>
      {#each rankOrder as r (r)}
        {#each fileOrder as f (f)}
          {@const sq = coordsToSquare(f, r)}
          {@const piece = position.board[r][f]}
          {@const light = isLight(f, r)}
          {@const isHighlighted = highlights.has(sq)}
          {@const isCheck = checkSquare === sq}
          {@const isSelected = selectedSquare === sq}
          {@const isTarget = legalTarget(sq)}
          {@const offset = moveOffset(sq)}
          <button
            type="button"
            class="square"
            class:light
            class:dark={!light}
            class:highlight={isHighlighted}
            class:check={isCheck}
            class:selected={isSelected}
            class:legal-target={isTarget}
            data-square={sq}
            aria-label={`${showCoords && f === fileOrder[0] ? `${8-r} ` : ""}${showCoords && r === rankOrder[7] ? `${String.fromCharCode(97+f)} ` : ""}${sq}: ${piece ?? "empty"}`}
            tabindex={onSquareClick || onMove ? 0 : -1}
            disabled={!onSquareClick && !onMove}
            onclick={() => onSquareClick?.(sq)}
            ondragover={(e) => { if (dragFrom && targetMove(dragFrom, sq)) e.preventDefault(); }}
            ondrop={(e) => dropOn(e, sq)}>
            {#if piece}
              <span
                role="img"
                aria-label={piece}
                class="piece"
                class:white={piece === piece.toUpperCase()}
                class:draggable={!!onMove}
                draggable={!!onMove}
                ondragstart={(e) => {
                  dragFrom = sq;
                  e.dataTransfer?.setData('text/plain', sq);
                  if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
                }}
                ondragend={() => { dragFrom = null; }}
                use:slideIn={offset}>
                <Piece {piece} />
              </span>
            {/if}
            {#if showCoords && f === fileOrder[0]}
              <span class="rank-label" aria-hidden="true">{8 - r}</span>
            {/if}
            {#if showCoords && r === rankOrder[7]}
              <span class="file-label" aria-hidden="true">{String.fromCharCode(97 + f)}</span>
            {/if}
          </button>
        {/each}
      {/each}
      {#each motion.captures as captured (fen+captured.square)}
        {@const center = squareCenter(captured.square)!}
        <span class="capture piece" style:left={`${center.x-size*.45}px`} style:top={`${center.y-size*.45}px`} aria-hidden="true" use:vanish><Piece piece={captured.piece}/></span>
      {/each}
      {#if ghost}<span class="ghost piece" data-ghost={ghost.key} aria-hidden="true" use:ghostGlide={ghost}><Piece piece={ghost.piece}/></span>{/if}
      {#if arrowGeom.length > 0}
        <svg
          class="arrows"
          viewBox="0 0 {overlaySize} {overlaySize}"
          width={overlaySize}
          height={overlaySize}
          aria-hidden="true">
          {#each arrowGeom as g, i (i)}
            {@const headLen = arrowHead * g.weight}
            {@const dx = g.x2 - g.x1}
            {@const dy = g.y2 - g.y1}
            {@const dist = Math.hypot(dx, dy) || 1}
            {@const ux = dx / dist}
            {@const uy = dy / dist}
            {@const lineEndX = g.x2 - ux * headLen * 0.6}
            {@const lineEndY = g.y2 - uy * headLen * 0.6}
            {@const headBaseX = g.x2 - ux * headLen}
            {@const headBaseY = g.y2 - uy * headLen}
            {@const perpX = -uy * headLen * 0.45}
            {@const perpY = ux * headLen * 0.45}
            <g style="color: {g.color}">
              <line
                x1={g.x1}
                y1={g.y1}
                x2={lineEndX}
                y2={lineEndY}
                stroke="currentColor"
                stroke-width={arrowStroke * g.weight}
                stroke-linecap="round" />
              <polygon
                points="{g.x2},{g.y2} {headBaseX + perpX},{headBaseY + perpY} {headBaseX - perpX},{headBaseY - perpY}"
                fill="currentColor" />
            </g>
          {/each}
        </svg>
      {/if}
      {#if circleGeom.length > 0}
        <svg class="arrows" viewBox="0 0 {overlaySize} {overlaySize}" width={overlaySize} height={overlaySize} aria-hidden="true">
          {#each circleGeom as center}<circle cx={center.x} cy={center.y} r={size*.38} fill="none" stroke="rgba(245,158,11,.82)" stroke-width={Math.max(3,size*.075)} />{/each}
        </svg>
      {/if}
    </div>
  </div>
{/if}

<style>
  .board {
    --light: var(--board-light, #e6dfcf);
    --dark: var(--board-dark, #77908a);
    --highlight: var(--board-highlight, rgba(255, 230, 100, 0.5));
    --piece-shadow: 0 1px 2px rgba(0, 0, 0, 0.6);
    display: inline-block;
  }

  .grid {
    position: relative;
    display: grid;
    width: calc(var(--size) * 8);
    grid-template-columns: repeat(8, var(--size));
    grid-template-rows: repeat(8, var(--size));
    border: 1px solid var(--border-strong);
    border-radius: var(--radius-sm);
    overflow: hidden;
  }

  .arrows {
    position: absolute;
    top: 0;
    left: 0;
    pointer-events: none;
    opacity: 0.85;
    filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.45));
  }

  .square {
    position: relative;
    border: 0;
    border-radius: 0;
    padding: 0;
    background: var(--sq-bg);
    cursor: default;
    width: var(--size);
    height: var(--size);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .square:disabled {
    opacity: 1;
    cursor: default;
  }

  .square.light {
    --sq-bg: var(--light);
  }
  .square.dark {
    --sq-bg: var(--dark);
  }

  .square.highlight::before {
    content: '';
    position: absolute;
    inset: 0;
    background: var(--highlight);
    pointer-events: none;
  }

  .square.check::after {
    content: '';
    position: absolute;
    inset: 0;
    background: radial-gradient(
      circle at center,
      rgba(220, 38, 38, 0.85) 0%,
      rgba(220, 38, 38, 0.5) 35%,
      rgba(220, 38, 38, 0) 70%
    );
    pointer-events: none;
  }

  .square.selected::after {
    content: '';
    position: absolute;
    inset: 3px;
    border: 3px solid color-mix(in srgb, var(--accent) 80%, white);
    border-radius: 4px;
    pointer-events: none;
  }

  .square.legal-target::after {
    content: '';
    position: absolute;
    width: 24%;
    height: 24%;
    border-radius: 50%;
    background: rgba(18, 24, 32, 0.32);
    pointer-events: none;
  }

  .square.legal-target:has(.piece)::after {
    width: 78%;
    height: 78%;
    background: transparent;
    border: 4px solid rgba(18, 24, 32, 0.32);
  }

  .piece {
    width: calc(var(--size) * 0.90);
    height: calc(var(--size) * 0.90);
    line-height: 1;
    user-select: none;
    -webkit-user-select: none;
    text-shadow: var(--piece-shadow);
    color: #1a1a1a;
    pointer-events: none;
  }

  .capture,.ghost { position:absolute; pointer-events:none; z-index:4; }
  .ghost { top:0;left:0;width:var(--size);height:var(--size);opacity:0;filter:drop-shadow(0 0 6px var(--accent)); }
  .square.check::after { animation:check-pulse 360ms ease-out; }
  @keyframes check-pulse { from{opacity:.2;transform:scale(.5)} 60%{opacity:1} to{opacity:1;transform:scale(1)} }
  @media(prefers-reduced-motion:reduce) { .square.check::after{animation:none}.capture,.ghost{display:none} }
  .piece.draggable {
    pointer-events: auto;
    cursor: grab;
  }

  .piece.white {
    color: #f9f9f9;
    text-shadow:
      -1px -1px 0 #1a1a1a,
      1px -1px 0 #1a1a1a,
      -1px 1px 0 #1a1a1a,
      1px 1px 0 #1a1a1a,
      0 1px 2px rgba(0, 0, 0, 0.5);
  }

  .rank-label,
  .file-label {
    position: absolute;
    font-size: 9px;
    font-weight: 600;
    pointer-events: none;
    color: var(--text-muted);
    opacity: 0.85;
  }

  .square.light .rank-label,
  .square.light .file-label {
    color: var(--dark);
  }

  .square.dark .rank-label,
  .square.dark .file-label {
    color: var(--light);
  }

  .rank-label {
    top: 2px;
    left: 3px;
  }

  .file-label {
    bottom: 1px;
    right: 4px;
  }

  .board-error {
    padding: var(--space-sm) var(--space-md);
    background: rgba(248, 113, 113, 0.1);
    border: 1px solid var(--danger);
    border-radius: var(--radius-sm);
    color: var(--danger);
    font-size: 0.85rem;
  }
</style>
