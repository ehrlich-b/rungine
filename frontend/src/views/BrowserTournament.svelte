<script lang="ts">
  import { Chess } from 'chess.js';
  import Board from '../components/Board.svelte';
  import { runTournament, loadGamePgn, type Game, type Player } from '../lib/browserTournament';
  let players = $state<Player[]>([{ id: 1, name: 'ngn · fast', movetime: 10 }, { id: 2, name: 'ngn · steady', movetime: 50 }]);
  let nextId = 3;
  let count = $state(2); let running = $state(false); let current = $state(''); let error = $state('');
  let games = $state<Game[]>([]); let showAll = $state(false); let selected = $state(-1); let ply = $state(0);
  let replay = $derived.by(() => { const c = new Chess(); if (selected >= 0) loadGamePgn(c, games[selected].pgn); const moves = c.history(); c.reset(); for (const m of moves.slice(0, ply)) c.move(m); return { fen: c.fen(), moves }; });
  let standings = $derived(players.map(p => { let points = 0, played = 0; for (const g of games) { if (g.whiteId !== p.id && g.blackId !== p.id) continue; played++; points += g.result === '1/2-1/2' ? 0.5 : ((g.whiteId === p.id) === (g.result === '1-0') ? 1 : 0); } return { ...p, played, points }; }).sort((a,b) => b.points-a.points));
  async function start() { error = ''; games = []; showAll = false; selected = -1; running = true; try { await runTournament(players, count, (g, c) => { games = g; current = c; }); } catch (e) { error = String(e); } finally { running = false; current = ''; } }
  function download(g: Game, i: number) { const url = URL.createObjectURL(new Blob([g.pgn], {type:'application/x-chess-pgn'})); const a = document.createElement('a'); a.href = url; a.download = `game-${i+1}.pgn`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
</script>
<section class="page">
  <header><h1>Tournaments</h1><p>Set up a match or round robin and follow the results.</p></header>
  <div class="layout">
    <div class="setup"><h2>Players</h2>
      {#each players as player, i}
        <div class="player"><label>Name <input bind:value={player.name} disabled={running} /></label><label>Time per move (ms) <input type="number" min="10" max="10000" bind:value={player.movetime} disabled={running} /></label><button disabled={running || players.length <= 2} onclick={() => players = players.filter((_, n) => n !== i)}>Remove</button></div>
      {/each}
      <button disabled={running || players.length >= 8} onclick={() => players = [...players, {id: nextId++, name: `ngn ${players.length + 1}`, movetime: 10}]}>Add player</button>
      <div class="controls"><label>Games per pair <input type="number" min="1" max="20" bind:value={count} disabled={running}/></label></div>
      <button class="primary" disabled={running || !Number.isInteger(count) || count < 1 || count > 20 || players.some(p => !p.name.trim() || !Number.isInteger(p.movetime) || p.movetime < 10 || p.movetime > 10000) || new Set(players.map(p => p.name)).size !== players.length} onclick={start}>Start tournament</button>
      {#if error}<p role="alert">{error}</p>{/if}
    </div>
    <div class="results"><h2>Standings</h2><p aria-live="polite">{games.length} games completed{#if running} · {current || 'Preparing engines'}{/if}</p>
      <table><thead><tr><th>Player</th><th>Played</th><th>Points</th></tr></thead><tbody>{#each standings as p}<tr><td>{p.name}</td><td>{p.played}</td><td>{p.points}</td></tr>{/each}</tbody></table>
      <h2>Games</h2>{#if games.length === 0}<p>No games yet.</p>{/if}
      {#each (showAll ? games : games.slice(0, 8)) as game, i}<div class="game"><button onclick={() => { selected = i; ply = 0; }}>{i+1}. {game.white} – {game.black} · {game.result} · {game.reason}</button><button onclick={() => download(game, i)}>PGN</button></div>{/each}
      {#if games.length > 8 && !showAll}<button onclick={() => showAll = true}>+{games.length - 8} more</button>{/if}
      {#if selected >= 0}<div class="replay"><h2>Game {selected + 1}</h2><Board fen={replay.fen} size={36}/><p>Move {ply} / {replay.moves.length}</p><button disabled={ply === 0} onclick={() => ply--}>Previous</button> <button disabled={ply === replay.moves.length} onclick={() => ply++}>Next</button><p>{replay.moves.join(' ')}</p></div>{/if}
    </div>
  </div>
</section>
<style>
  .page{max-width:1100px;margin:auto} header p{color:var(--text-secondary)} .layout{display:grid;grid-template-columns:minmax(280px, 1fr) minmax(300px, 1.2fr);gap:24px}.setup,.results{background:var(--surface-1);padding:20px;border:1px solid var(--border);border-radius:8px;min-width:0} h2{font-size:1.1rem;margin:0 0 16px} .results h2:not(:first-child){margin-top:24px} .player{display:flex;gap:8px;align-items:end;margin-bottom:10px}.player label:first-child{flex:1;min-width:0}.player label:nth-child(2){width:110px} label{display:grid;gap:4px;font-size:.85rem} input{width:100%;min-width:0}.controls{display:flex;gap:12px;margin:18px 0}.controls label{flex:1} table{width:100%;border-collapse:collapse;text-align:left} th,td{padding:8px;border-bottom:1px solid var(--border);overflow-wrap:anywhere} .game{display:flex;gap:8px;margin:8px 0}.game button:first-child{flex:1;text-align:left;overflow-wrap:anywhere}.replay p{overflow-wrap:anywhere}@media(max-width:700px){.layout{grid-template-columns:1fr}.player{flex-wrap:wrap}}
</style>
