<script lang="ts">
  import type { AnalysisNode, AnalysisTab } from '../lib/analysis';
  type Props = { tab: AnalysisTab; onSelect: (id: string) => void; limit?: number; annotations?: Record<string, { comment: string; nags: string[] }> };
  let { tab, onSelect, limit, annotations = {} }: Props = $props();
  let rootBlack = $derived(tab.rootFen.split(/\s+/)[1] === 'b');
  let rootMove = $derived(Number(tab.rootFen.split(/\s+/)[5] || 1));
  type Row = { node: AnalysisNode; depth: number; ply: number };
  function rows(): Row[] {
    const out: Row[] = [];
    const visit = (parentId: string, ply: number, depth: number) => {
      const parent = tab.nodes[parentId]; if (!parent) return;
      const main = tab.mainline[parentId] ?? parent.children[0];
      const ordered = main ? [main, ...parent.children.filter((id) => id !== main)] : parent.children;
      if (!ordered.length) return;
      const id = ordered[0], node = tab.nodes[id];
      if (!node) return;
      out.push({ node, depth, ply });
      ordered.slice(1).forEach(alt => { const branch = tab.nodes[alt]; if (branch) { out.push({ node: branch, depth: depth + 1, ply }); visit(alt, ply + 1, depth + 1); } });
      visit(id, ply + 1, depth);
    };
    visit('root', 0, 0); return out;
  }
  let moveRows = $derived(rows());
  let page = $state(0);
  $effect(() => {
    const selected = moveRows.findIndex(row => row.node.id === tab.currentId);
    page = limit && selected >= 0 ? Math.floor(selected / limit) : 0;
  });
  let visibleRows = $derived(limit ? moveRows.slice(page * limit, (page + 1) * limit) : moveRows);
  let hidden = $derived(moveRows.length - visibleRows.length);
  // Evaluation and timing directives already have dedicated viewer fields.
  function comment(id: string) { return (annotations[id]?.comment ?? '').replace(/\[%(?:eval|clk|emt)\s+[^\]]*\]/g, '').trim(); }
  function path(id: string): string { const moves: string[] = []; while (id !== 'root') { const node = tab.nodes[id]; moves.unshift(node.san); id = node.parentId ?? 'root'; } return JSON.stringify(moves); }
</script>
<div class="moves" aria-label="Moves">
  {#if comment('root')}<span class="annotation root-comment">{comment('root')}</span>{/if}
  {#if moveRows.length === 0}<button class="root current" onclick={() => onSelect('root')}>Root</button>{/if}
  {#if limit && hidden > 0}
    <button class="more" onclick={() => page = (page + 1) % Math.ceil(moveRows.length / limit!)}>+{hidden} more</button>
  {/if}
  {#each visibleRows as row (row.node.id)}
    {@const black = rootBlack ? row.ply % 2 === 0 : row.ply % 2 === 1}
    <button data-node-fen={row.node.fen} data-path={path(row.node.id)} class:current={row.node.id === tab.currentId} class:branch={row.depth > 0} style:--depth={row.depth} title={row.node.uci} onclick={() => onSelect(row.node.id)}>
      <span class="number">{rootMove + Math.floor((row.ply + (rootBlack ? 1 : 0)) / 2)}{black ? '…' : '.'}</span>{row.node.san}
    </button>{#if annotations[row.node.id]?.nags.length}<span class="annotation">{annotations[row.node.id].nags.map(n => ({'$1':'!', '$2':'?', '$3':'!!', '$4':'??', '$5':'!?', '$6':'?!', '$10':'=', '$11':'=', '$12':'=', '$13':'∞', '$14':'⩲', '$15':'⩱', '$16':'±', '$17':'∓', '$18':'+−', '$19':'−+'}[n] ?? n)).join(' ')}</span>{/if}{#if comment(row.node.id)}<span class="annotation">{comment(row.node.id)}</span>{/if}
  {/each}
</div>
<style>
  .moves { display:flex; align-content:flex-start; flex-wrap:wrap; gap:3px; min-height:76px; max-height:210px; overflow:auto; padding:10px; }
  button { padding:3px 7px; border:0; background:transparent; margin-left:calc(var(--depth) * 10px); font-weight:600; }
  button:hover { background:var(--surface-2); } button.current { color:var(--accent); background:color-mix(in srgb,var(--accent) 15%,transparent); }
  button.branch { border-left:2px solid var(--border-strong); border-radius:0 4px 4px 0; }
  .annotation { color:var(--text-muted); padding:3px; overflow-wrap:anywhere; }
  .current .number { color:inherit; }
  .number { color:var(--text-muted); font-size:.78rem; margin-right:3px; font-weight:500; }
</style>
