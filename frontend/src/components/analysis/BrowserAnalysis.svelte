<script lang="ts">
  import { analyze, type EngineLine } from '../../lib/browserEngine';
  type Props = { fen: string; onLines?: (lines: EngineLine[]) => void };
  let { fen, onLines }: Props = $props();
  let enabled = $state(false), error = $state(''), terminal = $state(false);
  let multipv = $state(1), expanded = $state<number[]>([]);
  let lines = $state<EngineLine[]>([]);
  function score(line: EngineLine) {
    return line.mate != null ? `${line.mate < 0 ? '−' : ''}M${Math.abs(line.mate)}` : line.cp != null ? `${line.cp > 0 ? '+' : ''}${(line.cp / 100).toFixed(2)}` : '—';
  }
  $effect(() => {
    const position = fen, active = enabled, width = multipv;
    lines = []; expanded = []; terminal = false; onLines?.([]);
    if (!active) return;
    error = '';
    return analyze(position, next => { lines = next; onLines?.(next); }, message => { error = message; enabled = false; }, () => { terminal = true; }, width);
  });
</script>

<section class="browser-analysis" aria-label="Position analysis">
  <div class="heading"><strong>ngn</strong>{#if lines.length}<small>Depth {lines[0].depth}</small>{/if}<label>Lines <select aria-label="Analysis lines" bind:value={multipv}>{#each [1, 3, 5, 8] as count}<option value={count}>{count}</option>{/each}</select></label><button class:primary={enabled} aria-pressed={enabled} onclick={() => enabled = !enabled}>Analyze</button></div>
  {#if error}<p role="alert">{error}</p>
  {:else if lines.length}
    <ol aria-label="Ranked lines">
      {#each lines as line (line.multipv)}
        <li class="line" data-testid="browser-line" data-rank={line.multipv} data-depth={line.depth}>
          <span class="rank" aria-label="Rank {line.multipv}">{line.multipv}.</span><strong aria-label="Evaluation">{score(line)}</strong><span aria-label="Best line">{(expanded.includes(line.multipv) ? line.san : line.san.slice(0, 8)).join(' ')}{#if !expanded.includes(line.multipv) && line.san.length > 8} <button class="more" onclick={() => expanded = [...expanded, line.multipv]}>+{line.san.length - 8} more</button>{/if}</span>
        </li>
      {/each}
    </ol>
  {:else}<p role="status">{enabled ? terminal ? 'No legal moves' : 'Evaluating…' : 'Analyze this position'}</p>{/if}
</section>

<style>
  .browser-analysis{border:1px solid var(--border);border-radius:var(--radius-sm);background:var(--surface-1);padding:10px;min-width:0}
  .heading{display:flex;align-items:center;gap:12px}.heading strong{color:var(--text-secondary);margin-right:auto}.heading small{color:var(--text-muted);white-space:nowrap}.heading label{display:flex;align-items:center;gap:6px;font-size:.85rem;color:var(--text-secondary)}.heading select{padding:3px 6px}
  ol{list-style:none;margin:0;padding:0}.line{display:grid;grid-template-columns:16px 52px minmax(0,1fr);gap:7px;margin-top:8px;padding-top:8px;border-top:1px solid var(--border);font-variant-numeric:tabular-nums}.line span{overflow-wrap:anywhere}.rank{color:var(--text-muted)}
  p{margin:8px 0 0;color:var(--text-muted);font-size:.85rem}.more{padding:0;border:0;background:transparent;color:var(--accent);white-space:nowrap;margin-left:4px}
</style>
