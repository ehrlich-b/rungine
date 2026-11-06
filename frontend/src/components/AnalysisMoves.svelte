<script lang="ts">
  import type { AnalysisNode, AnalysisTab } from '../lib/analysis';
  type Props = { tab: AnalysisTab; onSelect: (id: string) => void; limit?: number };
  let { tab, onSelect, limit }: Props = $props();
  let rootBlack = $derived(tab.rootFen.split(/\s+/)[1] === 'b');
  let rootMove = $derived(Number(tab.rootFen.split(/\s+/)[5] || 1));
  type Row = { node: AnalysisNode; depth: number; ply: number };
  function rows(): Row[] {
    const out: Row[] = [];
    const visit = (parentId: string, ply: number, depth: number) => {
      const parent = tab.nodes[parentId]; if (!parent) return;
      const main = tab.mainline[parentId] ?? parent.children[0];
      const ordered = main ? [main, ...parent.children.filter((id) => id !== main)] : parent.children;
      ordered.forEach((id, index) => { const node = tab.nodes[id]; if (!node) return; const d = depth + (index > 0 ? 1 : 0); out.push({ node, depth: d, ply }); visit(id, ply + 1, d); });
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
</script>
<div class="moves" aria-label="Moves">
  {#if moveRows.length === 0}<button class="root current" onclick={() => onSelect('root')}>Root</button>{/if}
  {#if limit && hidden > 0}
    <button class="more" onclick={() => page = (page + 1) % Math.ceil(moveRows.length / limit!)}>+{hidden} more</button>
  {/if}
  {#each visibleRows as row (row.node.id)}
    {@const black = rootBlack ? row.ply % 2 === 0 : row.ply % 2 === 1}
    <button class:current={row.node.id === tab.currentId} class:branch={row.depth > 0} style:--depth={row.depth} title={row.node.uci} onclick={() => onSelect(row.node.id)}>
      <span class="number">{rootMove + Math.floor((row.ply + (rootBlack ? 1 : 0)) / 2)}{black ? '…' : '.'}</span>{row.node.san}
    </button>
  {/each}
</div>
<style>
  .moves { display:flex; align-content:flex-start; flex-wrap:wrap; gap:3px; min-height:76px; max-height:210px; overflow:auto; padding:10px; }
  button { padding:3px 7px; border:0; background:transparent; margin-left:calc(var(--depth) * 10px); font-weight:600; }
  button:hover { background:var(--surface-2); } button.current { color:var(--accent); background:color-mix(in srgb,var(--accent) 15%,transparent); }
  button.branch { border-left:2px solid var(--border-strong); border-radius:0 4px 4px 0; }
  .number { color:var(--text-muted); font-size:.78rem; margin-right:3px; font-weight:500; }
</style>
