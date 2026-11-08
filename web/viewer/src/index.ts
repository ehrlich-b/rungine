import { mount, unmount } from 'svelte';
import { writable } from 'svelte/store';
import Viewer from './Viewer.svelte';
import type { EngineLine } from '../../../frontend/src/lib/engineInfo';

/** A standalone, storage-free PGN viewer. URL fetches use ordinary browser CORS. */
class RungineViewer extends HTMLElement {
  static observedAttributes = ['pgn', 'src'];
  private source = writable({ pgn: '', src: '' });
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
  constructor() { super(); this.attachShadow({ mode: 'open' }); }
  get pgn() { return this.value ?? this.getAttribute('pgn') ?? this.inline; }
  set pgn(value: string) { this.value = String(value ?? ''); this.update(); }
  connectedCallback() {
    const inline = this.querySelector('script[type="application/x-chess-pgn"], template');
    this.inline = (inline instanceof HTMLTemplateElement ? inline.content.textContent : inline?.textContent) ?? this.textContent ?? '';
    this.update();
    if (!this.app) this.app = mount(Viewer, { target: this.shadowRoot!, props: { source: this.source, host: this, seek: this.seek, line: this.line, preview: this.preview } });
  }
  disconnectedCallback() { if (this.app) { unmount(this.app); this.app = undefined; } }
  attributeChangedCallback() { this.update(); }
  private update() { this.source.set({ pgn: this.pgn, src: this.getAttribute('src') ?? '' }); }
}
if (!customElements.get('rungine-viewer')) customElements.define('rungine-viewer', RungineViewer);
