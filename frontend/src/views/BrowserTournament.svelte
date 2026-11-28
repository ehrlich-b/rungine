<script lang="ts">
  import { onMount } from 'svelte';
  import viewerURL from '../../../web/viewer/rungine-viewer.js?url';
  import { openAnalysis } from '../lib/analysis';
  import { navigate } from '../lib/router';
  import { savePGN } from '../lib/files';
  import { runTournament, createTournament, parseOpenings, defaultConfig, type Game, type Player, type TournamentState } from '../lib/browserTournament';
  import { CheckpointStore, checkpoint, engineHashes, validateCheckpoint, verifyEngineHashes, storageNotice, type EngineHashes } from '../lib/tournamentCheckpoint';
  import { buildStandings } from '../lib/tournamentScoring';

  type PlayerForm = { id: number; name: string; hash: number | undefined; useNNUE: boolean; overhead: number | undefined };
  type ResumePoint = { state: TournamentState; engines: EngineHashes };
  function playerForm({ id, name, options }: Player): PlayerForm {
    return { id, name, hash: Number(options?.Hash ?? 16), useNNUE: options?.UseNNUE !== 'false', overhead: Number(options?.['Move Overhead'] ?? 100) };
  }
  function configuredPlayer({ id, name, hash, useNNUE, overhead }: PlayerForm): Player {
    return { id, name, options: { Hash: hash!, UseNNUE: String(useNNUE), 'Move Overhead': overhead! } };
  }
  function inRange(value: number | undefined, min: number, max: number) {
    return value !== undefined && Number.isInteger(value) && value >= min && value <= max;
  }

  let players = $state<PlayerForm[]>([{ id: 1, name: 'ngn · Challenger' }, { id: 2, name: 'ngn · Reference' }].map(playerForm));
  let roster = $state<Player[]>([]); let nextId = 3;
  let config = $state(defaultConfig()); let seconds = $state(60); let increment = $state(0.1);
  let controller = $state.raw<AbortController | null>(null);
  let running = $derived(controller !== null);
  let stopping = $state(false); let stopped = $state(false);
  let current = $state(''); let error = $state(''); let openingFile = $state('Start position');
  let games = $state<Game[]>([]); let showAll = $state(false); let selected = $state<Game | null>(null); let ply = $state<number | null>(null);
  let replayError = $state('');
  let checking = $state(true); let saved = $state.raw<ResumePoint | null>(null); let notice = $state('');
  const store = new CheckpointStore(() => { notice = storageNotice; });
  onMount(() => {
    void restore();
    return () => controller?.abort();
  });
  async function restore() {
    try {
      const raw = await store.read();
      if (raw !== undefined) {
        let hashes: EngineHashes;
        try { hashes = await engineHashes(); } catch { throw new Error('Cannot resume: engine identity unavailable. Reload to try again.'); }
        const restored = await validateCheckpoint(raw, hashes);
        saved = restored;
        const state = restored.state;
        players = state.players.map(playerForm); roster = structuredClone(state.players);
        nextId = Math.max(...players.map(p => p.id)) + 1;
        config = structuredClone(state.config); seconds = config.initial / 1000; increment = config.increment / 1000;
        games = structuredClone(state.completed);
        openingFile = config.openings.length ? `${config.openings.length} saved openings` : 'Start position';
      }
    } catch (e) { error = e instanceof Error ? e.message : 'Cannot resume saved tournament.'; }
    finally { checking = false; }
  }
  let standingPlayers = $derived([...roster, ...players.filter(p => !roster.some(r => r.id === p.id))]);
  let standings = $derived(buildStandings(standingPlayers, games));
  let valid = $derived(players.length >= 2 && players.length <= 8 && (config.format !== 'match' || players.length === 2)
    && players.every(p => p.name.trim() && inRange(p.hash, 1, 1024) && inRange(p.overhead, 0, 5000))
    && new Set(players.map(p => p.name)).size === players.length && inRange(config.gamesPerPair, 2, 100)
    && config.gamesPerPair % 2 === 0 && Number.isInteger(config.parallel) && config.parallel > 0 && seconds > 0 && increment >= 0);

  async function start(resume = false) {
    const previous = resume ? saved : null;
    if (controller || checking || (resume ? !previous : !valid)) return;
    const run = new AbortController();
    controller = run;
    error = '';
    stopped = false;
    notice = store.available ? '' : storageNotice;
    try {
      const hashes = await engineHashes(run.signal).catch(() => undefined);
      run.signal.throwIfAborted();
      if (previous) {
        if (!hashes) throw new Error('Cannot resume: engine identity unavailable. Try again.');
        verifyEngineHashes(previous.engines, hashes);
      }
      const state = previous?.state ?? createTournament(players.map(configuredPlayer), { ...$state.snapshot(config), initial: seconds * 1000, increment: increment * 1000 });
      // A replacement without engine hashes cannot overwrite the old checkpoint through progress saves.
      if (!previous) await store.clear();
      if (!hashes && store.available) notice = 'Engine identity unavailable. This tournament cannot be resumed.';
      roster = structuredClone(state.players);
      saved = null;
      if (!resume) { showAll = false; selected = null; replayError = ''; }
      const completed = await runTournament(state.players, state.config, (g, c) => { games = g; current = c; }, {
        state,
        save: async progress => {
          if (hashes && store.available) {
            try { await store.write(await checkpoint(hashes, progress)); }
            catch { notice = storageNotice; }
          }
        },
      }, run.signal);
      if (hashes && run.signal.aborted && completed.length < state.pairings.length) {
        saved = { engines: hashes, state: { ...state, completed, unfinished: [] } };
      }
    } catch (e) {
      if (!run.signal.aborted) error = e instanceof Error ? e.message : 'Could not start tournament.';
    } finally {
      stopped = run.signal.aborted;
      stopping = false;
      controller = null;
      current = '';
    }
  }
  function stop() {
    stopping = true;
    controller?.abort();
  }
  let viewerLoad: Promise<void> | undefined;
  function loadViewer() {
    if (customElements.get('rungine-viewer')) return Promise.resolve();
    return viewerLoad ??= new Promise<void>((resolve, reject) => {
      // The public viewer bundle registers itself as a classic script.
      const script = document.createElement('script');
      script.src = viewerURL;
      function fail() {
        script.remove();
        reject(new Error('Viewer registration failed.'));
      }
      script.onerror = fail;
      script.onload = () => {
        if (customElements.get('rungine-viewer')) resolve();
        else fail();
      };
      document.head.append(script);
    }).catch(error => {
      viewerLoad = undefined;
      throw error;
    });
  }
  async function selectGame(game: Game) {
    try {
      await loadViewer();
      if (!games.some(result => result.number === game.number && result.pgn === game.pgn)) return;
      replayError = '';
      if (selected?.number !== game.number || selected.pgn !== game.pgn) { ply = null; selected = game; }
    } catch { replayError = 'Could not load replay. Try again.'; }
  }
  function trackPly(viewer: HTMLElement) {
    const updatePly = (event: Event) => { ply = (event as CustomEvent<{ ply: number }>).detail.ply; };
    viewer.addEventListener('rungine-position', updatePly);
    return { destroy: () => viewer.removeEventListener('rungine-position', updatePly) };
  }
  async function analyzeGame() {
    if (!selected || ply === null) return;
    try {
      await openAnalysis({ title: `Game ${selected.number} · ${selected.white} – ${selected.black}`, fen: selected.opening.fen, pgn: selected.pgn, ply });
      navigate('analyze');
    } catch { replayError = 'Could not open analysis.'; }
  }
  async function openings(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0]; if (!file) return;
    try { const parsed = parseOpenings(await file.text(), file.name.toLowerCase().endsWith('.epd') ? 'epd' : 'pgn'); config.openings = parsed; openingFile = `${file.name} · ${parsed.length} openings`; error = ''; }
    catch { error = 'Could not read openings. Use legal EPD positions or PGN games.'; }
  }
</script>
<section class="page">
  <header class:running>
    <h1>Tournaments</h1>
    {#if running}<button class="danger" disabled={stopping} onclick={stop}>Stop tournament</button>{/if}
  </header>
  {#if saved}<div class="recovery"><div><h2>{stopped ? 'Tournament stopped' : saved.state.completed.length < saved.state.pairings.length ? 'Saved tournament' : 'Saved results'}</h2><p>{saved.state.completed.length} finished · {saved.state.pairings.length - saved.state.completed.length} remaining{#if saved.state.unfinished.length} · Unfinished games start over.{/if}</p></div>{#if saved.state.completed.length < saved.state.pairings.length}<button class="primary" disabled={running} onclick={() => start(true)}>Resume tournament</button>{/if}</div>{/if}
  {#if stopped && !saved}<p class="notice">Tournament stopped</p>{/if}
  {#if notice}<p class="notice" role="status">{notice}</p>{/if}
  <div class="layout">
    <div class="setup"><h2>Players <span>{players.length}/8</span></h2>
      {#if !players.length}<p>Add two players to begin.</p>{/if}
      {#each players as player, i (player.id)}
        <div class="player">
          <div class="player-row">
            <label>Name <input bind:value={player.name} disabled={running} /></label>
            <button aria-label={`Remove player ${i + 1}`} disabled={running} onclick={() => players = players.filter(p => p.id !== player.id)}>Remove</button>
          </div>
          <details class="player-options">
            <summary>Player {i + 1} options</summary>
            <div class="controls">
              <label>Hash (MB) <input type="number" min="1" max="1024" bind:value={player.hash} disabled={running} /></label>
              <label>Move Overhead (ms) <input type="number" min="0" max="5000" bind:value={player.overhead} disabled={running} /></label>
              <label class="check"><input type="checkbox" bind:checked={player.useNNUE} disabled={running} /> UseNNUE</label>
            </div>
          </details>
        </div>
      {/each}
      <button disabled={running || players.length >= 8} onclick={() => { const id = nextId++; players = [...players, playerForm({ id, name: `ngn · Player ${id}` })]; }}>Add player</button>
      <div class="controls"><label>Format <select aria-label="Format" bind:value={config.format} disabled={running}><option value="match">Match</option><option value="round-robin">Round robin</option><option value="gauntlet">Gauntlet</option></select></label><label>Games per pair <input type="number" min="2" max="100" step="2" bind:value={config.gamesPerPair} disabled={running}/></label></div>
      {#if config.format === 'gauntlet'}<p class="hint">Player 1 faces every opponent.</p>{/if}
      <div class="controls"><label>Clock (seconds) <input type="number" min="0.001" step="0.1" bind:value={seconds} disabled={running}/></label><label>Increment (seconds) <input type="number" min="0" step="0.01" bind:value={increment} disabled={running}/></label><label>Parallel games <input type="number" min="1" bind:value={config.parallel} disabled={running}/></label></div>
      <label>Openings (EPD or PGN) <input type="file" accept=".epd,.pgn" onchange={openings} disabled={running}/></label><p class="hint">{openingFile} · paired colors</p>
      {#if config.openings.length}<button disabled={running} onclick={() => { config.openings = []; openingFile = 'Start position'; }}>Clear openings</button>{/if}
      <details><summary>Adjudication</summary><p class="hint">Zero moves disables the rule.</p><div class="controls"><label>Resign threshold (cp) <input type="number" min="0" bind:value={config.resignScore} disabled={running}/></label><label>Resign own moves <input type="number" min="0" bind:value={config.resignMoves} disabled={running}/></label></div><div class="controls"><label>Draw threshold (cp) <input type="number" min="0" bind:value={config.drawScore} disabled={running}/></label><label>Draw plies <input type="number" min="0" bind:value={config.drawMoves} disabled={running}/></label><label>Draw minimum ply <input type="number" min="0" bind:value={config.drawMinPly} disabled={running}/></label></div></details>
      {#if !running}<button class="primary" disabled={checking || !valid} onclick={() => start()}>{checking ? 'Checking saved games…' : saved ? 'Start new tournament' : 'Start tournament'}</button>{/if}
      {#if error}<p role="alert">{error}</p>{/if}
    </div>
    <div class="results">
      <div class="title">
        <h2>Standings</h2>
        {#if games.length}<button onclick={() => savePGN(games.map(g => g.pgn).join('\n\n'), 'tournament.pgn')}>Export all</button>{/if}
      </div>
      <p aria-live="polite">{games.length} {games.length === 1 ? 'game' : 'games'} completed{#if running} · {stopping ? 'Stopping…' : current || 'Preparing engines…'}{/if}</p>
      <div class="table-wrap"><table><thead><tr><th>Player</th><th>W/D/L</th><th>Score</th><th>Elo Δ <small>95% interval</small></th></tr></thead><tbody>{#each standings as p}<tr><td title={p.name}>{p.name}</td><td>{p.wins}/{p.draws}/{p.losses}</td><td>{p.points} <small>{(p.score * 100).toFixed(0)}%</small></td><td>{#if p.played}{p.elo[1].toFixed(1)}<small>[{p.elo[0].toFixed(1)}, {p.elo[2].toFixed(1)}]</small>{:else}—{/if}</td></tr>{/each}</tbody></table></div>
      <p class="hint">Elo difference against opponents played.</p>
      <h2>Games</h2>{#if games.length === 0}<p>No games yet.</p>{/if}
      {#each (showAll ? games : games.slice(0, 8)) as game (game.number)}<div class="game"><button aria-pressed={selected?.number === game.number} title={`${game.white} – ${game.black}`} onclick={() => selectGame(game)}><span>{game.number}. {game.white} – {game.black}</span><small>{game.result} · {game.reason}</small></button><button aria-label={`PGN game ${game.number}`} onclick={() => savePGN(game.pgn, `game-${game.number}.pgn`)}>PGN</button></div>{/each}
      {#if games.length > 8}<button onclick={() => showAll = !showAll}>{showAll ? 'Show fewer' : `+${games.length - 8} more`}</button>{/if}
      {#if replayError}<p role="alert">{replayError}</p>{/if}
      {#if selected}
        <div class="replay">
          <div class="title"><h2>Game {selected.number}</h2><button disabled={ply === null} onclick={analyzeGame}>Analyze position</button></div>
          {#key selected.number}<rungine-viewer pgn={selected.pgn} use:trackPly></rungine-viewer>{/key}
        </div>
      {/if}
    </div>
  </div>
</section>
<style>
  .recovery{display:flex;justify-content:space-between;align-items:center;gap:16px;border:1px solid var(--accent);border-radius:8px;padding:14px 18px;margin-bottom:18px;flex-wrap:wrap}.recovery h2{margin:0}.recovery p{margin:6px 0 0;font-size:.85rem;color:var(--text-secondary)}.notice{color:var(--text-secondary);font-size:.85rem;overflow-wrap:anywhere}
  .page{max-width:1280px;margin:auto}.hint{color:var(--text-secondary)}.layout{display:grid;grid-template-columns:minmax(300px,.9fr) minmax(360px,1.2fr);gap:24px;align-items:start}.setup,.results{background:var(--surface-1);padding:18px;border:1px solid var(--border);border-radius:8px;min-width:0}h2{font-size:1.1rem;margin:0 0 14px}h2 span{font-weight:400;color:var(--text-secondary);font-size:.85rem}.results h2:not(:first-child){margin-top:24px}.title{display:flex;justify-content:space-between;align-items:center;gap:12px}.title h2{margin:0}
  header { display: flex; justify-content: space-between; align-items: center; gap: 8px; padding-bottom: 12px; }
  header h1 { margin: 0; }
  header.running { position: sticky; top: 0; z-index: 1; background: var(--bg-base); }
  .player { border-bottom: 1px solid var(--border); margin-bottom: 10px; padding-bottom: 10px; }
  .player-row { display: flex; gap: 8px; align-items: end; }
  .player-row label { flex: 1; min-width: 0; }
  .player-options { margin: 6px 0 0; font-size: .85rem; }
  .player-options .controls { flex-wrap: wrap; margin: 8px 0 0; align-items: end; }
  .player-options .controls label { flex: 1 1 105px; }
  .player-options .check { display: flex; align-items: center; min-height: 35px; }
  .check input { width: auto; }
  .game button[aria-pressed=true] { border-color: var(--accent); }
  .replay rungine-viewer { display: block; margin-top: 12px; }
  .setup .primary { margin-top: 12px; }
  label{display:grid;gap:4px;font-size:.8rem}input,select{width:100%;min-width:0}input[type=file]{font-size:.8rem}.controls{display:flex;gap:10px;margin:18px 0}.controls label{flex:1;min-width:0}.hint{font-size:.8rem;overflow-wrap:anywhere}details{margin:18px 0}summary{cursor:pointer}.table-wrap{min-width:0}table{width:100%;border-collapse:collapse;text-align:left;font-size:.85rem;table-layout:fixed}th,td{padding:8px 4px;border-bottom:1px solid var(--border);overflow-wrap:anywhere;vertical-align:top}th:first-child{width:32%}th:nth-child(2){width:18%}th:nth-child(3){width:18%}small{display:block;color:var(--text-secondary);font-size:.73rem;margin-top:3px}.game{display:flex;gap:8px;margin:8px 0}.game button:first-child{flex:1;min-width:0;text-align:left}.game span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.replay{margin-top:20px}.replay .title h2{margin:0}.primary{margin-top:4px}@media(max-width:760px){.layout{grid-template-columns:1fr;gap:16px}.setup,.results{padding:12px}table{font-size:.75rem}th,td{padding:8px 2px}.controls{gap:8px}.player button{padding:8px}}
</style>
