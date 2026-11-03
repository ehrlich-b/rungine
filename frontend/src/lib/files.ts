/** Save through the desktop service, or download a PGN in a plain browser. */
export async function savePGN(content: string, filename = 'game.pgn'): Promise<boolean> {
  const app = (window as any).go?.main?.App;
  if (app?.SavePGN) return app.SavePGN(filename, content);
  const url = URL.createObjectURL(new Blob([content], { type: 'application/x-chess-pgn' }));
  const link = document.createElement('a');
  link.href = url; link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}
