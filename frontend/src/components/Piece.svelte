<script lang="ts">
  let { piece }: { piece: string } = $props();
  const paths: Record<string, string> = {
    p: 'M18 17a6 6 0 1 1 12 0c0 3-2 5-4 6l2 8 5 5v4H15v-4l5-5 2-8c-2-1-4-3-4-6Z',
    r: 'M13 9h6v6h3V9h4v6h3V9h6v12l-5 4v9l4 3v4H14v-4l4-3v-9l-5-4Z M18 21h12 M18 34h12',
    n: 'M14 39h23l-2-7-1-13-7-8-8-3 1 6-8 10 2 6 9-4-1 5-6 4Z M20 19h2 M25 13l-1 8 M17 36h16',
    b: 'M24 6c-4 5-10 9-10 15 0 5 4 8 8 9l-3 5-6 3v3h22v-3l-6-3-3-5c4-1 8-4 8-9 0-6-6-10-10-15Z M27 14l-6 10 M19 35h10',
    q: 'M12 16l4 17h16l4-17-8 9-4-13-4 13Z M16 33l-3 7h22l-3-7Z M9 13a3 3 0 1 0 6 0 3 3 0 1 0-6 0 M21 9a3 3 0 1 0 6 0 3 3 0 1 0-6 0 M33 13a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
    k: 'M24 5v11 M20 9h8 M24 20c-9-11-19 0-10 10l4 4h12l4-4c9-10-1-21-10-10Z M18 34l-4 7h20l-4-7 M24 20v12',
  };
</script>
<svg viewBox="0 0 48 48" aria-hidden="true" class:white={piece === piece.toUpperCase()}><path d={paths[piece.toLowerCase()]} /></svg>
<style>
  svg { width: 100%; height: 100%; overflow: visible; fill: #283038; stroke: #e4e0d5; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; filter: drop-shadow(0 2px 1px #0004); }
  svg.white { fill: #faf6eb; stroke: #323b40; }
</style>
