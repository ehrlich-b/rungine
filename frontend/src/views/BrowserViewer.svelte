<script lang="ts">
  import { Chess } from 'chess.js';
  import Board from '../components/Board.svelte';
  let pgn = $state('');
  let moves = $state<string[]>([]);
  let ply = $state(0);
  let root = $state(new Chess().fen());
  let error = $state('');
  let position = $derived.by(() => { const chess = new Chess(root); for (const move of moves.slice(0, ply)) chess.move(move); return chess.fen(); });
  function load() {
    try {
      const chess = new Chess();
      try { chess.loadPgn(pgn); } catch { chess.loadPgn(pgn.replace(/^\[[^\n]*\]\r?\n/gm, '')); }
      moves = chess.history(); root = chess.getHeaders().FEN || new Chess().fen(); ply = 0; error = '';
    } catch { error = 'Could not read this PGN.'; }
  }
</script>
<section class="viewer"><h1>Viewer</h1><label>PGN<textarea bind:value={pgn} rows="5"></textarea></label><button onclick={load} disabled={!pgn.trim()}>Load game</button>{#if error}<p role="alert">{error}</p>{/if}<div class="board"><Board fen={position} size={36}/></div><p>Move {ply} / {moves.length}</p><button onclick={() => ply--} disabled={ply === 0}>Previous</button> <button onclick={() => ply++} disabled={ply === moves.length}>Next</button><p class="moves">{moves.join(' ')}</p></section>
<style>.viewer{max-width:700px;margin:auto}.viewer label{display:grid;gap:6px}.viewer textarea{width:100%;margin-bottom:10px}.board{margin-top:20px}.moves{overflow-wrap:anywhere}</style>
