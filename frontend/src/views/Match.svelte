<script lang="ts">
  import { onMount } from 'svelte';
  import { App, on } from '../lib/wails';
  import { navigate } from '../lib/router';
  import Board from '../components/Board.svelte';
  import GameView from '../components/GameView.svelte';
  import { main, registry } from '../../wailsjs/go/models';

  const EVENT = 'Rungine match';
  let installed = $state<registry.InstalledEngine[]>([]);
  let available = $state<registry.EngineInfo[]>([]);
  let history = $state<main.TournamentSummary[]>([]);
  let white = $state('');
  let black = $state('');
  let seconds = $state(1);
  let active = $state<main.TournamentSummary | null>(null);
  let detail = $state<main.GameDetail | null>(null);
  let loading = $state(true);
  let busy = $state(false);
  let stopping = $state(false);
  let error = $state('');
  let progress = $state('');
  let activeId = '';
  let disposed = false;
  let refreshing = false;
  let refreshAgain = false;
  let boardWidth = $state(450);
  const running = $derived(active?.status === 'running');
  const stockfish = $derived(available.find(e => e.hasBuild && !e.requiresNetwork && e.id.startsWith('stockfish')));

  async function loadEngines() {
    installed = await App.ListInstalledEngines() ?? [];
    if (!installed.some(e => e.ID === white)) white = installed[0]?.ID ?? '';
    if (!installed.some(e => e.ID === black)) black = installed[1]?.ID ?? white;
  }

  async function refresh() {
    if (disposed) return;
    if (refreshing) { refreshAgain = true; return; }
    refreshing = true;
    const id = activeId;
    try {
      if (!id || active?.status !== 'running') {
        const all = await App.ListTournaments() ?? [];
        if (disposed || id !== activeId) return;
        history = all.filter(t => t.spec?.event === EVENT).reverse();
      }
      if (id) {
        const snapshot = await App.GetTournament(id);
        if (disposed || id !== activeId) return;
        const completed = active?.status === 'running' && snapshot.status !== 'running';
        active = snapshot;
        if (completed) {
          const all = await App.ListTournaments() ?? [];
          if (disposed || id !== activeId) return;
          history = all.filter(t => t.spec?.event === EVENT).reverse();
        }
        // The scheduler may not have started game 1 yet. Wait for the next
        // snapshot rather than reporting a normal startup transition as an error.
        const lives = snapshot.status === 'running' ? await App.LiveGames(id) : [];
        if ((snapshot.outcomes?.length ?? 0) > 0 || lives?.some(g => g.gameNumber === 1)) {
          const game = await App.GetGameDetail(id, 1);
          if (!disposed && id === activeId) detail = game;
        }
        if (!running) stopping = false;
      }
    } catch (e) {
      if (!disposed && id === activeId) error = `Could not update the game: ${e}`;
    } finally {
      refreshing = false;
      if (refreshAgain && !disposed) { refreshAgain = false; void refresh(); }
    }
  }

  function select(t: main.TournamentSummary) {
    activeId = t.id;
    active = t;
    white = t.spec.engines[0]?.id ?? white;
    black = t.spec.engines[1]?.id ?? black;
    seconds = (t.spec.timeControlMs || 1000) / 1000;
    detail = null;
    error = '';
    void refresh();
  }

  async function start(swap = false) {
    if (busy || running || !white || !black) return;
    busy = true;
    error = '';
    try {
      const w = swap ? black : white;
      const b = swap ? white : black;
      const id = await App.StartTournament(main.TournamentSpec.createFrom({
        format: 'match', engines: [
          { id: w, name: `${installed.find(e => e.ID === w)?.Name ?? w} · White` },
          { id: b, name: `${installed.find(e => e.ID === b)?.Name ?? b} · Black` },
        ], games: 1, concurrency: 1, timeControlMs: seconds * 1000,
        event: EVENT, pairMode: false, maxPlies: 300,
        resignScore: 900, resignMoves: 5, drawScore: 10, drawMoves: 10, drawMinPly: 80,
      }));
      white = w; black = b;
      activeId = id;
      detail = null;
      active = await App.GetTournament(id);
      await refresh();
    } catch (e) { error = `Could not start the match: ${e}`; }
    finally { busy = false; }
  }

  async function stop() {
    if (!activeId || stopping) return;
    stopping = true;
    error = '';
    try { await App.StopTournament(activeId); await refresh(); }
    catch (e) { error = `Could not stop the match: ${e}`; stopping = false; }
  }

  async function install() {
    if (!stockfish || busy) return;
    busy = true; error = ''; progress = 'Downloading Stockfish…';
    try { await App.InstallEngine(stockfish.id); await loadEngines(); }
    catch (e) { error = `Could not install Stockfish: ${e}`; }
    finally { busy = false; progress = ''; }
  }

  async function addEngine() {
    busy = true; error = '';
    try {
      const path = await App.PickEngineBinary();
      if (path) { await App.AddCustomEngine(path, ''); await loadEngines(); }
    } catch (e) { error = `Could not add the engine: ${e}`; }
    finally { busy = false; }
  }

  function newMatch() {
    activeId = ''; active = null; detail = null; error = '';
  }

  function result(t: main.TournamentSummary) {
    if (t.status === 'running') return 'Playing';
    if (t.status === 'stopped') return 'Stopped';
    if (t.status === 'error') return 'Engine error';
    const outcome = t.outcomes?.[0]?.outcome;
    return outcome === '1-0' ? 'White wins' : outcome === '0-1' ? 'Black wins' : outcome === '1/2-1/2' ? 'Draw' : 'Finished';
  }

  onMount(() => {
    const off = on<{ message?: string }>('install:progress', p => { if (p?.message) progress = p.message; });
    void (async () => {
      try {
        await loadEngines();
        available = await App.ListAvailableEngines() ?? [];
        await refresh();
        const live = history.find(t => t.status === 'running');
        if (live) select(live);
      } catch (e) { error = `Could not load the workspace: ${e}`; }
      finally { loading = false; }
    })();
    const timer = setInterval(() => { if (active?.status === 'running') void refresh(); }, 700);
    return () => { disposed = true; clearInterval(timer); off(); };
  });
</script>

<div class="workspace">
  <header class="page-head" class:compact={!!active}>
    <h1>{active ? 'Match' : 'Play'}</h1>
    {#if active}<span class="status" class:live={running}>{result(active)}</span>{/if}
  </header>
  {#if error}<div class="notice error" role="alert">{error}<button onclick={() => { error = ''; void loadEngines().catch(e => error = String(e)); void refresh(); }}>Retry</button></div>{/if}
  {#if active?.status !== 'stopped' && (active?.error || detail?.error)}<div class="notice error" role="alert">{active?.error || detail?.error}</div>{/if}
  {#if loading}<p role="status">Loading…</p>
  {:else if !active}
    <div class="setup-layout">
      <div class="preview" bind:clientWidth={boardWidth}><Board size={Math.max(22, Math.min(58, (boardWidth - 20) / 8))} /></div>
      <section class="setup">
        {#if installed.length === 0}
          <h2>Add engine</h2>
          {#if stockfish}<button class="primary large" disabled={busy} onclick={install}>{busy ? 'Installing…' : 'Install Stockfish'}</button>{/if}
          <button disabled={busy} onclick={addEngine}>Choose an engine file…</button>
          {#if progress}<p role="status">{progress}</p>{/if}
        {:else}
          <h2>New match</h2>
          <label><span>White</span><select bind:value={white} disabled={busy}>{#each installed as e}<option value={e.ID}>{e.Name}</option>{/each}</select></label>
          <label><span>Black</span><select bind:value={black} disabled={busy}>{#each installed as e}<option value={e.ID}>{e.Name}</option>{/each}</select></label>
          <label><span>Thinking time per move</span><select bind:value={seconds} disabled={busy}><option value={0.1}>Quick · 0.1 seconds</option><option value={1}>Relaxed · 1 second</option><option value={3}>Thoughtful · 3 seconds</option></select></label>
          <button class="primary large" disabled={busy || !white || !black} onclick={() => start()}>{busy ? 'Starting…' : 'Start game'}</button>
          <button class="text-button" onclick={() => navigate('engines')}>Manage engines →</button>
        {/if}
      </section>
    </div>
  {:else}
    {#if detail}
      {#key active.id}<GameView {detail} tournamentId={active.id} isLive={running} />{/key}
    {:else}<div class="waiting" role="status"><h2>{running ? 'Starting…' : result(active)}</h2>{#if !running}<p class="subtle">No moves recorded.</p>{/if}</div>{/if}
    <div class="session-actions">
      {#if running}<button class="danger" disabled={stopping} onclick={stop}>{stopping ? 'Stopping…' : 'Stop game'}</button>
      {:else}<button class="primary" disabled={busy} onclick={() => start(true)}>Play again · swap colors</button><button onclick={newMatch}>New match</button>{/if}
    </div>
  {/if}
  {#if history.length && !running}
    <section class="history"><h2>Recent games</h2><div class="history-list">{#each history.slice(0, 12) as t (t.id)}
      <button class="history-row" class:selected={active?.id === t.id} onclick={() => select(t)}><span>{t.spec.engines.map(e => e.name?.replace(/ · (White|Black)$/, '') || e.id).join(' vs ')}</span><strong>{result(t)}</strong><time>{new Date(t.startedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</time></button>
    {/each}</div></section>
  {/if}
</div>

<style>
  .workspace { max-width: 1120px; margin: 0 auto; padding: 4px 0 32px; }
  .page-head.compact { margin-bottom: 12px; }
  .compact h1 { font-size: 22px; margin: 0; }
  .page-head { display: flex; justify-content: space-between; align-items: center; gap: 20px; margin-bottom: 24px; }
  h1 { font-size: clamp(25px, 3vw, 34px); font-weight: 500; letter-spacing: -1px; margin: 6px 0; }
  h2 { font-size: 18px; }
  .setup-layout { display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(260px, 1fr); gap: 42px; align-items: center; }
  .preview { min-width: 0; text-align: center; }
  .setup { padding: 26px; border: 1px solid var(--border); border-radius: 12px; background: var(--surface-1); display: flex; flex-direction: column; gap: 18px; }
  .setup p, .setup h2 { margin: 0; }
  label { display: flex; flex-direction: column; gap: 7px; font-size: 12px; }
  select { width: 100%; min-width: 0; padding: 12px; font-size: 14px; }
  .large { padding: 12px 18px; font-weight: 600; }
  .text-button { border: 0; color: var(--text-secondary); background: transparent; }
  .status { border: 1px solid var(--border); padding: 7px 14px; border-radius: 30px; white-space: nowrap; }
  .status.live { color: var(--accent); }
  .session-actions { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; margin-top: 16px; font-size: 12px; }
  .session-actions .danger { margin-left: auto; }
  .waiting { padding: 80px 24px; text-align: center; border: 1px solid var(--border); border-radius: 12px; }
  .notice { padding: 12px; margin-bottom: 16px; overflow-wrap: anywhere; display: flex; align-items: center; gap: 12px; }
  .error { border: 1px solid var(--danger); color: var(--danger); border-radius: 8px; }
  .history { margin-top: 36px; }
  .history h2 { font-size: 13px; color: var(--text-secondary); }
  .history-list { border-top: 1px solid var(--border); }
  .history-row { width: 100%; display: grid; grid-template-columns: minmax(0, 1fr) auto 65px; gap: 20px; text-align: left; padding: 14px 8px; background: transparent; border: 0; border-bottom: 1px solid var(--border); border-radius: 0; font-size: 12px; }
  .history-row span { overflow-wrap: anywhere; }
  time { color: var(--text-secondary); text-align: right; }
  .selected { background: var(--surface-1); }
  @media(max-width: 720px) { .setup-layout { grid-template-columns: minmax(0, 1fr); gap: 20px; } .preview { max-width: 400px; margin: auto; width: 100%; } .setup { padding: 20px; } .history-row { gap: 8px; } }
</style>
