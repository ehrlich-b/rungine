<script lang="ts">
  import { onMount } from 'svelte';
  import { Chess } from 'chess.js';
  import Board from '../components/Board.svelte';
  import { runTournament, createTournament, loadGamePgn, parseOpenings, defaultConfig, type Game, type Player } from '../lib/browserTournament';
  import { CheckpointStore, checkpoint, engineHashes, validateCheckpoint, storageNotice, type EngineHashes, type TournamentCheckpoint } from '../lib/tournamentCheckpoint';
  import { buildStandings } from '../lib/tournamentScoring';
  let players = $state<Player[]>([{ id: 1, name: 'ngn · Challenger' }, { id: 2, name: 'ngn · Reference' }]);
  let roster = $state<Player[]>([]); let nextId = 3;
  let config = $state(defaultConfig()); let seconds = $state(60); let increment = $state(0.1);
  let running = $state(false); let current = $state(''); let error = $state(''); let openingFile = $state('Start position');
  let games = $state<Game[]>([]); let showAll = $state(false); let selected = $state<Game | null>(null); let ply = $state(0);
  let checking = $state(true); let saved = $state<TournamentCheckpoint | null>(null); let notice = $state('');
  const store = new CheckpointStore(() => { notice = storageNotice; });
  onMount(() => { void restore(); });
  async function restore() {
    try {
      const raw = await store.read();
      if (raw !== undefined) {
        let hashes: EngineHashes;
        try { hashes = await engineHashes(); } catch { throw new Error('Cannot resume: engine identity unavailable. Reload to try again.'); }
        const restored = await validateCheckpoint(raw, hashes);
        saved = restored;
        const state = restored.state;
        players = structuredClone(state.players); roster = structuredClone(state.players);
        nextId = Math.max(...players.map(p => p.id)) + 1;
        config = structuredClone(state.config); seconds = config.initial / 1000; increment = config.increment / 1000;
        games = structuredClone(state.completed);
        openingFile = config.openings.length ? `${config.openings.length} saved openings` : 'Start position';
      }
    } catch (e) { error = e instanceof Error ? e.message : 'Cannot resume saved tournament.'; }
    finally { checking = false; }
  }
  let replay = $derived.by(() => {
    const c = new Chess(); if (selected) loadGamePgn(c, selected.pgn);
    const moves = c.history({ verbose: true }), root = moves[0]?.before ?? c.fen();
    return { fen: ply ? moves[ply - 1].after : root, moves };
  });
  let standingPlayers = $derived([...roster, ...players.filter(p => !roster.some(r => r.id === p.id))]);
  let standings = $derived(buildStandings(standingPlayers, games));
  let valid = $derived(players.length >= 2 && players.length <= 8 && (config.format !== 'match' || players.length === 2) && players.every(p => p.name.trim()) && new Set(players.map(p => p.name)).size === players.length && Number.isInteger(config.gamesPerPair) && config.gamesPerPair > 0 && config.gamesPerPair <= 100 && config.gamesPerPair % 2 === 0 && Number.isInteger(config.parallel) && config.parallel > 0 && seconds > 0 && increment >= 0);
  async function start(resume = false) {
    error = ''; showAll = false; selected = null; ply = 0; running = true;
    try {
      let hashes: EngineHashes | undefined;
      try { hashes = await engineHashes(); }
      catch { if (resume) throw new Error('Cannot resume: engine identity unavailable. Reload to try again.'); notice = storageNotice; }
      const previous = resume && saved ? await validateCheckpoint($state.snapshot(saved), hashes!) : null;
      const state = previous?.state ?? createTournament($state.snapshot(players), { ...$state.snapshot(config), initial: seconds * 1000, increment: increment * 1000 });
      roster = structuredClone(state.players); games = structuredClone(state.completed); saved = null;
      await runTournament(state.players, state.config, (g, c) => { games = g; current = c; }, { state, save: async progress => {
        if (hashes && store.available) {
          try { await store.write(await checkpoint(hashes, progress)); }
          catch { notice = storageNotice; }
        }
      } });
    } catch (e) { error = e instanceof Error ? e.message : 'Could not start tournament.'; }
    finally { running = false; current = ''; }
  }
  async function openings(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0]; if (!file) return;
    try { const parsed = parseOpenings(await file.text(), file.name.toLowerCase().endsWith('.epd') ? 'epd' : 'pgn'); config.openings = parsed; openingFile = `${file.name} · ${parsed.length} openings`; error = ''; }
    catch { error = 'Could not read openings. Use legal EPD positions or PGN games.'; }
  }
  function download(content: string, filename: string) {
    const url = URL.createObjectURL(new Blob([content], { type: 'application/x-chess-pgn' })); const a = document.createElement('a');
    a.href = url; a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
</script>
<section class="page">
  <header><h1>Tournaments</h1><p>Who scores best at the same clock?</p></header>
  {#if saved}<div class="recovery"><div><h2>{saved.state.completed.length < saved.state.pairings.length ? 'Saved tournament' : 'Saved results'}</h2><p>{saved.state.completed.length} games saved · {saved.state.pairings.length - saved.state.completed.length} remaining{#if saved.state.unfinished.length} · Unfinished games start over.{/if}</p></div>{#if saved.state.completed.length < saved.state.pairings.length}<button class="primary" disabled={running} onclick={() => start(true)}>Resume tournament</button>{/if}</div>{/if}
  {#if notice}<p class="notice" role="status">{notice}</p>{/if}
  <div class="layout">
    <div class="setup"><h2>Players <span>{players.length}/8</span></h2>
      {#if !players.length}<p>Add two players to begin.</p>{/if}
      {#each players as player, i}
        <div class="player"><span>{i + 1}</span><label>Name <input bind:value={player.name} disabled={running} /></label><button aria-label={`Remove player ${i + 1}`} disabled={running} onclick={() => players = players.filter((_, n) => n !== i)}>Remove</button></div>
      {/each}
      <button disabled={running || players.length >= 8} onclick={() => players = [...players, { id: nextId++, name: `ngn · Player ${nextId - 1}` }]}>Add player</button>
      <div class="controls"><label>Format <select aria-label="Format" bind:value={config.format} disabled={running}><option value="match">Match</option><option value="round-robin">Round robin</option><option value="gauntlet">Gauntlet</option></select></label><label>Games per pair <input type="number" min="2" max="100" step="2" bind:value={config.gamesPerPair} disabled={running}/></label></div>
      {#if config.format === 'gauntlet'}<p class="hint">Player 1 faces every opponent.</p>{/if}
      <div class="controls"><label>Clock (seconds) <input type="number" min="0.001" step="0.1" bind:value={seconds} disabled={running}/></label><label>Increment (seconds) <input type="number" min="0" step="0.01" bind:value={increment} disabled={running}/></label><label>Parallel games <input type="number" min="1" bind:value={config.parallel} disabled={running}/></label></div>
      <label>Openings (EPD or PGN) <input type="file" accept=".epd,.pgn" onchange={openings} disabled={running}/></label><p class="hint">{openingFile} · paired colors</p>
      {#if config.openings.length}<button disabled={running} onclick={() => { config.openings = []; openingFile = 'Start position'; }}>Clear openings</button>{/if}
      <details><summary>Adjudication</summary><p class="hint">Zero moves disables the rule.</p><div class="controls"><label>Resign threshold (cp) <input type="number" min="0" bind:value={config.resignScore} disabled={running}/></label><label>Resign own moves <input type="number" min="0" bind:value={config.resignMoves} disabled={running}/></label></div><div class="controls"><label>Draw threshold (cp) <input type="number" min="0" bind:value={config.drawScore} disabled={running}/></label><label>Draw plies <input type="number" min="0" bind:value={config.drawMoves} disabled={running}/></label><label>Draw minimum ply <input type="number" min="0" bind:value={config.drawMinPly} disabled={running}/></label></div></details>
      <button class="primary" disabled={checking || running || !valid} onclick={() => start()}>{checking ? 'Checking saved games…' : running ? 'Playing…' : saved ? 'Start new tournament' : 'Start tournament'}</button>
      {#if error}<p role="alert">{error}</p>{/if}
    </div>
    <div class="results"><div class="title"><h2>Standings</h2>{#if games.length}<button onclick={() => download(games.map(g => g.pgn).join('\n\n'), 'tournament.pgn')}>Export all</button>{/if}</div><p aria-live="polite">{games.length} games completed{#if running} · {current || 'Preparing engines'}{/if}</p>
      <div class="table-wrap"><table><thead><tr><th>Player</th><th>W/D/L</th><th>Score</th><th>Elo Δ <small>95% interval</small></th></tr></thead><tbody>{#each standings as p}<tr><td title={p.name}>{p.name}</td><td>{p.wins}/{p.draws}/{p.losses}</td><td>{p.points} <small>{(p.score * 100).toFixed(0)}%</small></td><td>{#if p.played}{p.elo[1].toFixed(1)}<small>[{p.elo[0].toFixed(1)}, {p.elo[2].toFixed(1)}]</small>{:else}—{/if}</td></tr>{/each}</tbody></table></div>
      <p class="hint">Elo difference against opponents played.</p>
      <h2>Games</h2>{#if games.length === 0}<p>No games yet.</p>{/if}
      {#each (showAll ? games : games.slice(0, 8)) as game}<div class="game"><button onclick={() => { selected = game; ply = 0; }}><span>{game.number}. {game.white} – {game.black}</span><small>{game.result} · {game.reason}</small></button><button aria-label={`PGN game ${game.number}`} onclick={() => download(game.pgn, `game-${game.number}.pgn`)}>PGN</button></div>{/each}
      {#if games.length > 8}<button onclick={() => showAll = !showAll}>{showAll ? 'Show fewer' : `+${games.length - 8} more`}</button>{/if}
      {#if selected}<div class="replay"><h2>Game {selected.number}</h2><Board fen={replay.fen} size={32}/><p>Move {ply} / {replay.moves.length}</p><button disabled={ply === 0} onclick={() => ply--}>Previous</button> <button disabled={ply === replay.moves.length} onclick={() => ply++}>Next</button><p>{replay.moves.map(m => m.san).join(' ')}</p></div>{/if}
    </div>
  </div>
</section>
<style>
  .recovery{display:flex;justify-content:space-between;align-items:center;gap:16px;border:1px solid var(--accent);border-radius:8px;padding:14px 18px;margin-bottom:18px;flex-wrap:wrap}.recovery h2{margin:0}.recovery p{margin:6px 0 0;font-size:.85rem;color:var(--text-secondary)}.notice{color:var(--text-secondary);font-size:.85rem;overflow-wrap:anywhere}
  .page{max-width:1280px;margin:auto}header p,.hint{color:var(--text-secondary)}.layout{display:grid;grid-template-columns:minmax(300px,.9fr) minmax(360px,1.2fr);gap:24px}.setup,.results{background:var(--surface-1);padding:18px;border:1px solid var(--border);border-radius:8px;min-width:0}h2{font-size:1.1rem;margin:0 0 14px}h2 span{font-weight:400;color:var(--text-secondary);font-size:.85rem}.results h2:not(:first-child){margin-top:24px}.title{display:flex;justify-content:space-between;align-items:center;gap:12px}.title h2{margin:0}.player{display:flex;gap:8px;align-items:end;margin-bottom:10px}.player>span{align-self:center;color:var(--text-secondary)}.player label{flex:1;min-width:0}label{display:grid;gap:4px;font-size:.8rem}input,select{width:100%;min-width:0}input[type=file]{font-size:.8rem}.controls{display:flex;gap:10px;margin:18px 0}.controls label{flex:1;min-width:0}.hint{font-size:.8rem;overflow-wrap:anywhere}details{margin:18px 0}summary{cursor:pointer}.table-wrap{min-width:0}table{width:100%;border-collapse:collapse;text-align:left;font-size:.85rem;table-layout:fixed}th,td{padding:8px 4px;border-bottom:1px solid var(--border);overflow-wrap:anywhere;vertical-align:top}th:first-child{width:32%}th:nth-child(2){width:18%}th:nth-child(3){width:18%}small{display:block;color:var(--text-secondary);font-size:.73rem;margin-top:3px}.game{display:flex;gap:8px;margin:8px 0}.game button:first-child{flex:1;min-width:0;text-align:left}.game span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.replay p{overflow-wrap:anywhere}.replay{margin-top:20px}.primary{margin-top:4px}@media(max-width:760px){.layout{grid-template-columns:1fr;gap:16px}.setup,.results{padding:12px}table{font-size:.75rem}th,td{padding:8px 2px}.controls{gap:8px}.player button{padding:8px}}
</style>
