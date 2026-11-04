<script lang="ts">
  import { onMount } from 'svelte';
  import Match from './views/Match.svelte';
  import BrowserTournament from './views/BrowserTournament.svelte';
  import BrowserViewer from './views/BrowserViewer.svelte';
  import BrowserEngine from './views/BrowserEngine.svelte';
  const browser = !(window as any).go?.main?.App;
  import Nav from './components/Nav.svelte';
  import StatusBar from './components/StatusBar.svelte';
  import Tournaments from './views/Tournaments.svelte';
  import Analyze from './views/Analyze.svelte';
  import Engines from './views/Engines.svelte';
  import Settings from './views/Settings.svelte';
  import { route } from './lib/router';
  import { initTheme } from './lib/theme';

  let mainElement: HTMLElement;
  $effect(() => { void $route; if (mainElement) mainElement.scrollTop = 0; });

  onMount(() => {
    initTheme();
  });
</script>

<div class="shell">
  <Nav {browser} />
  <main bind:this={mainElement}>
    {#if browser}
      <div hidden={$route !== 'tournaments'}><BrowserTournament /></div>
    {/if}
    {#if browser && $route === 'tournaments'}
      <!-- The tournament remains mounted while navigating. -->
    {:else if browser && $route === 'analyze'}
      <Analyze />
    {:else if browser && $route === 'engines'}
      <BrowserEngine />
    {:else if browser}
      <BrowserViewer />
    {:else if $route === 'match'}
      <Match />
    {:else if $route === 'engines'}
      <Engines />
    {:else if $route === 'analyze'}
      <Analyze />
    {:else if $route === 'settings'}
      <Settings />
    {:else}
      <Tournaments />
    {/if}
  </main>
  {#if !browser}<StatusBar />{/if}
</div>

<style>
  .shell {
    display: grid;
    grid-template-rows: auto minmax(0, 1fr) auto;
    height: 100%;
  }

  .shell:has(> main:first-child) { grid-template-rows: minmax(0, 1fr); }

  main {
    min-width: 0;
    overflow: auto;
    padding: var(--space-lg);
  }
</style>
