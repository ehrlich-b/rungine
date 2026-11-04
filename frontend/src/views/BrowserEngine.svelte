<script lang="ts">
  import { onMount } from 'svelte';
  import { Chess } from 'chess.js';
  import Board from '../components/Board.svelte';
  let fen = $state(new Chess().fen()); let ms = $state(100); let best = $state(''); let error = $state(''); let busy = $state(false);
  let worker: Worker;
  onMount(() => { worker = new Worker(`${import.meta.env.BASE_URL}engine/ngn-worker.js`); worker.onmessage = (event) => { for (const line of String(event.data).split('\n')) { if (line.startsWith('info string ')) { error = 'Engine failed. Try again.'; best = ''; } else if (line.startsWith('bestmove ')) { if (!error) best = line.split(/\s+/)[1]; busy = false; } } }; worker.onerror = () => { error = 'Engine failed.'; busy = false; }; return () => worker.terminate(); });
  function analyze() { try { const chess = new Chess(fen); if (chess.isGameOver()) throw new Error(); fen = chess.fen(); error = ''; best = ''; busy = true; worker.postMessage(`position fen ${fen}`); worker.postMessage(`go movetime ${ms}`); } catch { error = 'Enter a playable FEN.'; } }
</script>
<section class="engine"><h1>Engine</h1><label>Position (FEN)<input bind:value={fen}/></label><label>Time per move (ms)<input type="number" min="10" max="10000" bind:value={ms}/></label><button onclick={analyze} disabled={busy || !Number.isInteger(ms) || ms < 10 || ms > 10000}>{busy ? 'Thinking…' : 'Find best move'}</button>{#if error}<p role="alert">{error}</p>{/if}{#if best}<p>Best move: <strong>{best}</strong></p>{/if}<div class="board"><Board fen={(() => { try { return new Chess(fen).fen(); } catch { return new Chess().fen(); } })()} size={36}/></div></section>
<style>.engine{max-width:700px;margin:auto}.engine label{display:grid;gap:6px;margin:12px 0}.engine input{width:100%}.board{margin-top:20px}</style>
