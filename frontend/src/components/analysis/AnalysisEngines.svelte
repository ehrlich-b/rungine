<script module lang="ts">
  const tabSettings = new Map<string, { selected: string[]; multipv: number }>();
</script>

<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import { navigate } from '../../lib/router';
  import { App, on } from '../../lib/wails';
  import type { registry } from '../../../wailsjs/go/models';

  type Props = {
    fen: string;
    rootFen: string;
    moves: string[];
    analysisKey?: string;
    onKeepLine?: (moves: string[]) => void;
    onPreviewLine?: (moves: string[] | null) => void;
    onEvaluation?: (evaluation: { cp: number | null; mate: number | null } | null) => void;
  };
  type Info = Record<string, any>;
  type Line = { pv: string[]; san: string[]; depth: number; selDepth: number; nps: number; score: string };

  type Pin = { engine: string; version: string; pv: string[]; san: string[]; score: string; depth: number; fen: string; searchId: string; multipv: number; threads: number; hash: number };
  let { fen, rootFen, moves, analysisKey, onKeepLine, onPreviewLine, onEvaluation }: Props = $props();
  let installed = $state<registry.InstalledEngine[]>([]);
  let selected = $state<string[]>([]);
  let lines = $state<Record<string, Record<number, Line>>>({});
  let running = $state(false);
  let busy = $state(false);
  let error = $state('');
  let analysisId = '';
  let sequence = 0;
  let stopEvent: (() => void) | undefined;
  let lastTarget = '';
  let retargetBusy = false;
  let retargetAgain = false;
  let multipv = $state(3);
  let disposed = false;
  let generation = 0;
  let operation: Promise<void> = Promise.resolve();
  let lineVersions: Record<string, number> = {};
  let pinned = $state<Pin | null>(null);

  const api = App as typeof App & {
    AnalysisMovesToSAN(fen: string, moves: string[]): Promise<string[]>;
  };

  function scoreText(info: Info): string {
    const value = whiteEvaluation(info);
    if (value.mate !== null) return value.mate < 0 ? `−M${Math.abs(value.mate)}` : `M${value.mate}`;
    if (value.cp === null) return '—';
    const n = value.cp / 100;
    return `${n > 0 ? '+' : ''}${n.toFixed(2)}`;
  }

  function whiteEvaluation(info: Info): { cp: number | null; mate: number | null } {
    const pov = fen.trim().split(/\s+/)[1] === 'b' ? -1 : 1;
    const mate = info.score?.Mate ?? info.score?.mate;
    const cp = info.score?.Centipawns ?? info.score?.centipawns;
    return { cp: cp === undefined || cp === null ? null : cp * pov, mate: mate === undefined || mate === null ? null : mate * pov };
  }

  function shortNps(n: number): string {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}m`;
    if (n >= 1_000) return `${Math.round(n / 1_000)}k`;
    return String(n || 0);
  }

  function targetKey(): string { return `${fen}|${moves.join(' ')}`; }

  async function prepare(id: string) {
    const engines = await App.ListEngines();
    const state = engines.find((e) => e.id === id)?.state;
    if (state !== 'ready' && state !== 'thinking' && state !== 'pondering') await App.StartEngine(id);
    const options = await App.GetEngineOptions(id);
    for (const [name, value] of [['MultiPV', String(multipv)], ['Threads', '1'], ['Hash', '64']]) {
      if (Object.prototype.hasOwnProperty.call(options ?? {}, name)) await App.SetEngineOption(id, name, value);
    }
  }

  async function retarget(expectedGeneration = generation) {
    if (disposed || !running || selected.length === 0 || expectedGeneration !== generation) return;
    if (analysisId && targetKey() === lastTarget) return;
    if (retargetBusy) { retargetAgain = true; return; }
    retargetBusy = true;
    do {
      retargetAgain = false;
      const target = targetKey();
      const id = `analysis-${Date.now()}-${++sequence}`;
      const base = rootFen || fen;
      const path = [...(moves ?? [])];
      if (disposed || !running || expectedGeneration !== generation) break;
      analysisId = id;
      lastTarget = target;
      lines = {};
      onEvaluation?.(null);
      try {
        await App.StartAnalysis({ analysisId: id, fen: base, moves: path, engineIds: selected,
          infinite: true, depth: 0, moveTime: 0 } as any);
      } catch (e) {
        if (!retargetAgain && analysisId === id) { running = false; error = String(e); onEvaluation?.(null); await App.StopAnalysis(selected).catch(() => {}); }
      }
    } while (running && retargetAgain);
    retargetBusy = false;
  }

  async function start() {
    if (!selected.length || busy) return;
    busy = true; error = ''; const expected = ++generation; const ids = [...selected];
    operation = operation.then(async () => {
      try {
        for (const id of ids) { await prepare(id); if (disposed || expected !== generation) return; }
        running = true;
        await retarget(expected);
      } catch (e) { running = false; error = String(e); await App.StopAnalysis(ids).catch(() => {}); }
      finally { if (expected === generation) busy = false; }
    });
    await operation;
  }

  async function pause() {
    const ids = [...selected];
    ++generation;
    analysisId = '';
    running = false;
    onEvaluation?.(null);
    busy = false;
    operation = operation.then(async () => { try { await App.StopAnalysis(ids); } catch (e) { error = String(e); } });
    await operation;
  }

  async function receive(info: Info) {
    const eventId = info.AnalysisID ?? info.analysisId;
    const eventFen = info.PositionFEN ?? info.positionFen;
    const engineId = info.EngineID ?? info.engineId;
    const pv: string[] = info.PV ?? info.pv ?? [];
    if (!running || !analysisId || eventId !== analysisId || eventFen !== (rootFen || fen)) return;
    const rank = info.MultiPV ?? info.multiPV ?? 1;
    const versionKey = `${engineId}:${rank}`;
    const version = (lineVersions[versionKey] ?? 0) + 1;
    lineVersions[versionKey] = version;
    const prior = lines[engineId]?.[rank];
    let san = prior?.san ?? pv;
    if (!prior || prior.pv.join(' ') !== pv.join(' ')) {
      try { san = await api.AnalysisMovesToSAN(fen, pv); } catch { san = pv; }
      if (eventId !== analysisId || lineVersions[versionKey] !== version) return;
    }
    lines = { ...lines, [engineId]: { ...(lines[engineId] ?? {}), [rank]: {
      pv, san, depth: info.Depth ?? info.depth ?? 0, selDepth: info.SelDepth ?? info.selDepth ?? 0,
      nps: info.NPS ?? info.nps ?? 0, score: scoreText({ ...info, score: info.Score ?? info.score }),
    } } };
    if (engineId === selected[0] && Number(rank) === 1) onEvaluation?.(whiteEvaluation({ ...info, score: info.Score ?? info.score }));
  }

  async function chooseEngine(id: string) {
    if (!id || selected.includes(id)) return;
    if (running || busy) await pause();
    selected = [...selected, id].slice(0, 2);
    saveSettings();
  }
  async function removeEngine(id: string) {
    if (running) await pause();
    selected = selected.filter((x) => x !== id);
    lines = Object.fromEntries(Object.entries(lines).filter(([key]) => key !== id));
  }

  function storageKey() { return `rungine.analysis.${analysisKey || rootFen}`; }
  function saveSettings() {
    const value = { selected: [...selected], multipv };
    tabSettings.set(analysisKey || rootFen, value);
    try { localStorage.setItem(storageKey(), JSON.stringify(value)); } catch { /* unavailable */ }
  }
  function keep(id: string, line: Line) {
    const engine = installed.find((e) => e.ID === id);
    pinned = { engine: engine?.Name ?? id, version: engine?.Version ?? '', pv: [...line.pv], san: [...line.san], score: line.score,
      depth: line.depth, fen, searchId: analysisId, multipv, threads: 1, hash: 64 };
    try { localStorage.setItem(`${storageKey()}.pin`, JSON.stringify(pinned)); } catch { /* unavailable */ }
    onKeepLine?.(line.pv);
  }

  $effect(() => {
    const target = targetKey();
    if (running && lastTarget && target !== lastTarget) {
      const expected = generation;
      operation = operation.then(() => retarget(expected));
    }
  });

  onMount(async () => {
    stopEvent = on<Info>('analysis:info', receive);
    try {
      installed = (await App.ListInstalledEngines()) ?? [];
      let durable: { selected: string[]; multipv: number } | undefined;
      try { durable = JSON.parse(localStorage.getItem(storageKey()) || 'null') ?? undefined; } catch { /* ignore */ }
      const saved = tabSettings.get(analysisKey || rootFen) ?? durable;
      selected = saved?.selected.filter((id) => installed.some((e) => e.ID === id)).slice(0, 2) ?? [];
      multipv = saved?.multipv ?? 3;
      try { pinned = JSON.parse(localStorage.getItem(`${storageKey()}.pin`) || 'null'); } catch { /* ignore */ }
      if (!selected.length && installed.length) selected = [installed[0].ID];
    } catch (e) { error = String(e); }
  });
  onDestroy(() => {
    disposed = true; ++generation; running = false; saveSettings(); onPreviewLine?.(null); onEvaluation?.(null);
    stopEvent?.();
    const ids = [...selected];
    operation = operation.then(() => App.StopAnalysis(ids).catch(() => {}));
  });
</script>

<section class="engines">
  <div class="toolbar">
    <div class="slots">
      {#each selected as id (id)}
        {@const engine = installed.find((e) => e.ID === id)}
        <span class="engine-chip">{engine?.Name ?? id}{engine?.Version ? ` ${engine.Version}` : ''}<button aria-label="Remove engine" onclick={() => removeEngine(id)}>×</button></span>
      {/each}
      {#if selected.length < 2 && installed.length > selected.length}
        <select aria-label="Add engine" value="" onchange={(e) => chooseEngine((e.currentTarget as HTMLSelectElement).value)}>
          <option value="">+ Engine</option>
          {#each installed.filter((e) => !selected.includes(e.ID)) as engine (engine.ID)}<option value={engine.ID}>{engine.Name} {engine.Version}</option>{/each}
        </select>
      {/if}
    </div>
    <button class:primary={!running} disabled={!selected.length || busy} onclick={running ? pause : start}>{busy ? 'Starting…' : running ? 'Pause' : 'Run'}</button>
    <label class="multipv">Lines <select bind:value={multipv} onchange={saveSettings} disabled={running}><option value={1}>1</option><option value={2}>2</option><option value={3}>3</option><option value={4}>4</option><option value={5}>5</option></select></label>
  </div>
  {#if !installed.length}<div class="empty"><button onclick={() => navigate('engines')}>Add engine</button></div>{/if}
  {#if error}<div class="error">{error}</div>{/if}
  {#each selected as id (id)}
    {@const engine = installed.find((e) => e.ID === id)}
    <div class="engine">
      <div class="engine-name">{engine?.Name ?? id}<span>{engine?.Version ?? ''}</span></div>
      {#each Object.entries(lines[id] ?? {}).sort(([a], [b]) => Number(a) - Number(b)) as [rank, line] (rank)}
        <div class="line" role="group" aria-label={`Variation ${rank}`}>
          <button class="keep" title="Keep line" onclick={() => keep(id, line)}>+</button>
          <strong class="score">{line.score}</strong>
          <button class="pv" title="Preview line" onclick={() => onPreviewLine?.(line.pv)}>{line.san.join(' ')}</button>
          <span class="detail">d{line.depth}/{line.selDepth} · {shortNps(line.nps)} n/s</span>
        </div>
      {/each}
    </div>
  {/each}
  {#if pinned}
    <div class="pin"><strong>{pinned.score}</strong><span>{pinned.san.join(' ')}</span><small>{pinned.engine} {pinned.version} · d{pinned.depth} · {pinned.multipv} lines · 1 thread · 64 MB</small></div>
  {/if}
</section>

<style>
  .engines { display:grid; gap:10px; min-width:0; }
  .toolbar,.slots,.engine-name,.line { display:flex; align-items:center; }
  .toolbar { justify-content:space-between; gap:8px; flex-wrap:wrap; }
  .multipv { display:flex; align-items:center; gap:5px; color:var(--text-muted); font-size:12px; }
  .multipv select { padding:5px; }
  .slots { gap:6px; flex-wrap:wrap; }
  .engine-chip { display:flex; align-items:center; gap:5px; padding:3px 5px 3px 8px; border:1px solid var(--border); border-radius:4px; background:var(--surface-1); }
  .engine-chip button { border:0; padding:0 3px; color:var(--text-muted); background:transparent; }
  .engine { border:1px solid var(--border); border-radius:var(--radius-md); overflow:hidden; background:var(--surface-1); }
  .engine-name { justify-content:space-between; padding:7px 10px; color:var(--text-secondary); border-bottom:1px solid var(--border); font-size:12px; }
  .line { min-width:0; gap:8px; padding:8px 9px; border-top:1px solid var(--border); }
  .line:first-of-type { border-top:0; }
  .keep { padding:1px 6px; line-height:1.3; }
  .score { width:52px; font-variant-numeric:tabular-nums; }
  .pv { flex:1; min-width:0; text-align:left; padding:0; border:0; background:transparent; white-space:normal; overflow-wrap:anywhere; font-family:ui-monospace, SFMono-Regular, Menlo, monospace; }
  .detail { color:var(--text-muted); font-size:11px; white-space:nowrap; }
  .empty { color:var(--text-muted); padding:12px 0; }
  .pin { display:grid; grid-template-columns:auto 1fr; gap:4px 9px; padding:8px 10px; border-left:2px solid var(--accent); background:var(--surface-1); }
  .pin span { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-family:ui-monospace, SFMono-Regular, Menlo, monospace; }
  .pin small { grid-column:2; color:var(--text-muted); }
  .error { color:var(--danger); font-size:12px; }
</style>
