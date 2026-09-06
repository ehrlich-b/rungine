/** Native save dialog. False means the user cancelled. */
export async function savePGN(content: string, filename = 'game.pgn'): Promise<boolean> {
  const app = (window as unknown as { go: { main: { App: {
    SavePGN: (filename: string, content: string) => Promise<boolean>;
  } } } }).go.main.App;
  return app.SavePGN(filename, content);
}
