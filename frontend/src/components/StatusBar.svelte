<script lang="ts">
  import { onMount } from 'svelte';
  import { route } from '../lib/router';
  import { App, on } from '../lib/wails';

  const desktop = Boolean((window as any).go?.main?.App);
  let cpuFeatures = $state('');
  let engineCount = $state(0);

  async function refresh() {
    try {
      cpuFeatures = await App.GetCPUFeatures();
      const installed = await App.ListInstalledEngines();
      engineCount = installed?.length ?? 0;
    } catch {
      cpuFeatures = 'unavailable';
    }
  }

  onMount(() => {
    if (!desktop) return;
    const off = on('install:progress', () => { void refresh(); });
    const unsubscribe = route.subscribe(() => { void refresh(); });
    return () => { off(); unsubscribe(); };
  });
</script>

<footer>
  {#if desktop}
  <span class="muted">CPU: {cpuFeatures || '—'}</span>
  <span class="sep">·</span>
  <span class="muted">{engineCount} engine{engineCount === 1 ? '' : 's'} installed</span>
  {:else}<span class="muted">ngn · Local analysis</span>{/if}
</footer>

<style>
  footer {
    display: flex;
    align-items: center;
    gap: var(--space-sm);
    padding: 4px var(--space-lg);
    background: var(--surface-1);
    border-top: 1px solid var(--border);
    font-size: 0.78rem;
    color: var(--text-secondary);
    height: 24px;
  }

  .sep {
    color: var(--text-muted);
  }
</style>
