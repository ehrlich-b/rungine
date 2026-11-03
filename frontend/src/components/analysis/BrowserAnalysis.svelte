<script lang="ts">
  import { analyze, type EngineLine } from '../../lib/browserEngine';
  type Props = { fen: string; onLine?: (line: EngineLine | null) => void };
  let { fen, onLine }: Props = $props();
  let enabled = $state(false), error = $state(''), expanded = $state(false), terminal = $state(false);
  let line = $state<EngineLine | null>(null);
  let score = $derived(line?.mate != null ? `${line.mate < 0 ? '−' : ''}M${Math.abs(line.mate)}` : line?.cp != null ? `${line.cp > 0 ? '+' : ''}${(line.cp / 100).toFixed(2)}` : '—');
  $effect(() => {
    const position = fen, active = enabled;
    line = null; expanded = false; terminal = false; onLine?.(null);
    if (!active) return;
    error = '';
    return analyze(position, next => { line = next; onLine?.(next); }, message => { error = message; enabled = false; }, () => { terminal = true; });
  });
</script>

<section class="browser-analysis" aria-label="Position analysis">
  <div class="heading"><strong>ngn</strong><button class:primary={enabled} aria-pressed={enabled} onclick={() => enabled = !enabled}>Analyze</button></div>
  {#if error}<p role="alert">{error}</p>
  {:else if line}
    <div class="line" data-testid="browser-line"><strong aria-label="Evaluation">{score}</strong><span aria-label="Best line">{(expanded ? line.san : line.san.slice(0, 8)).join(' ')}{#if !expanded && line.san.length > 8} <button class="more" onclick={() => expanded = true}>+{line.san.length - 8} more</button>{/if}</span><small>Depth {line.depth}</small></div>
  {:else}<p role="status">{enabled ? terminal ? 'No legal moves' : 'Evaluating…' : 'Analyze this position'}</p>{/if}
</section>

<style>
  .browser-analysis{border:1px solid var(--border);border-radius:var(--radius-sm);background:var(--surface-1);padding:10px;min-width:0}
  .heading{display:flex;align-items:center;justify-content:space-between;gap:12px}.heading strong{color:var(--text-secondary)}
  .line{display:grid;grid-template-columns:52px minmax(0,1fr);gap:7px;margin-top:10px;font-variant-numeric:tabular-nums}.line span{overflow-wrap:anywhere}.line small{grid-column:2;color:var(--text-muted)}
  p{margin:8px 0 0;color:var(--text-muted);font-size:.85rem}.more{padding:0;border:0;background:transparent;color:var(--accent);white-space:nowrap;margin-left:4px}
</style>
