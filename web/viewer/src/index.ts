import { mount, unmount } from 'svelte';
import { writable } from 'svelte/store';
import Viewer from './Viewer.svelte';
import type { EngineLine } from '../../../frontend/src/lib/engineInfo';
import { readPack, PackAdmissionError, type AdmittedPack, type GameKey, type PackInput, type PackLoader } from '../../embed/pack';

export type ViewerSource = { pgn: string; src: string; admitted?: AdmittedPack };

/** A standalone, storage-free PGN viewer. URL fetches use ordinary browser CORS. */
class RungineViewer extends HTMLElement {
  static observedAttributes = ['pgn', 'src'];
  private source = writable<ViewerSource>({ pgn: '', src: '' });
  private seek = writable({ ply: 0 });
  private line = writable<(EngineLine & { fen: string }) | null>(null);
  /** Seek the loaded game's mainline without reloading its PGN. */
  set ply(ply: number) { this.seek.set({ ply }); }
  /** A line is visible only while its FEN equals the shown position. */
  set analysis(line: (EngineLine & { fen: string }) | null) { this.line.set(line); }
  private preview = writable(true);
  /** Preview a retained line while its engine is running or the line is hovered. */
  set previewing(value:boolean) { this.preview.set(value); }
  private app: ReturnType<typeof mount> | undefined;
  private inline = '';
  private value: string | undefined;
  private loadRevision = 0;
  constructor() { super(); this.attachShadow({ mode: 'open' }); }
  get pgn() { return this.value ?? this.getAttribute('pgn') ?? this.inline; }
  set pgn(value: string) { this.value = String(value ?? ''); this.update(); }
  connectedCallback() {
    const inline = this.querySelector('script[type="application/x-chess-pgn"], template');
    this.inline = (inline instanceof HTMLTemplateElement ? inline.content.textContent : inline?.textContent) ?? this.textContent ?? '';
    this.update();
    if (!this.app) this.app = mount(Viewer, { target: this.shadowRoot!, props: { source: this.source, host: this, seek: this.seek, line: this.line, preview: this.preview } });
  }
  disconnectedCallback() { this.loadRevision++; if (this.app) { unmount(this.app); this.app = undefined; } }
  attributeChangedCallback() { this.update(); }
  private update() { this.loadRevision++; this.source.set({ pgn: this.pgn, src: this.getAttribute('src') ?? '' }); }
  /** Verify the entire archive and parse its selection before committing once.
   * A rejection leaves the current game, cursor and playback untouched.
   */
  async loadPack(manifest: PackInput, loadFile: PackLoader, selection?: GameKey): Promise<AdmittedPack> {
    const revision = ++this.loadRevision;
    try {
      const admitted = await readPack(manifest, loadFile, selection);
      if (revision !== this.loadRevision) throw new PackAdmissionError('superseded', selection ?? admitted.selected, 'A newer load replaced this request');
      this.value = admitted.selected.pgn;
      this.seek.set({ ply: 0 });
      this.source.set({ pgn: this.value, src: '', admitted });
      return admitted;
    } catch (error) {
      const problem = error instanceof PackAdmissionError ? error : new PackAdmissionError('load', selection ?? null, error);
      this.dispatchEvent(new CustomEvent('rungine-pack-error', { detail: problem.toJSON(), bubbles: true, composed: true }));
      throw problem;
    }
  }
}
if (!customElements.get('rungine-viewer')) customElements.define('rungine-viewer', RungineViewer);
