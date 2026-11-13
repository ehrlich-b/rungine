import { flushSync, mount, unmount } from 'svelte';
import { get, writable } from 'svelte/store';
import Viewer from './Viewer.svelte';
import type { EngineLine } from '../../../frontend/src/lib/engineInfo';
import { readPack, PackAdmissionError, type AdmittedPack, type GameKey, type PackInput, type PackLoader } from '../../embed/pack';
import { decodeGameEnvelope, type GameEnvelope } from '../../embed/protocol';
import type { CommandResult, Orientation, OrientationResult, ViewerBridge, ViewerEvent, ViewerOptions, ViewerReadiness, ViewerSnapshot } from '../../embed/controller';
import type { parseGame } from './pgn';

export type ViewerSource = { pgn: string; src: string; admitted?: AdmittedPack;
  controlled?: { envelope: GameEnvelope; loadId: number; game: ReturnType<typeof parseGame> } };
export type ViewerSeek = { ply: number; source: ViewerSource };
export type ViewerRuntime = {
  position(): { ply: number; fen: string; playing: boolean };
  loadEnvelope(envelope: GameEnvelope, loadId: number): void;
  seek(ply: number): void;
  play(): void;
  pause(): void;
};
let instanceCount = 0;


/** A standalone, storage-free PGN viewer. URL fetches use ordinary browser CORS. */
class RungineViewer extends HTMLElement {
  static observedAttributes = ['pgn', 'src', 'orientation'];
  private source = writable<ViewerSource>({ pgn: '', src: '' });
  private seek = writable<ViewerSeek>({ ply: 0, source: get(this.source) });
  private line = writable<(EngineLine & { fen: string }) | null>(null);
  /** Seek the loaded game's mainline without reloading its PGN. */
  set ply(ply: number) { this.seek.set({ ply, source: get(this.source) }); }
  /** A line is visible only while its FEN equals the shown position. */
  set analysis(line: (EngineLine & { fen: string }) | null) { this.line.set(line); }
  private preview = writable(true);
  set previewing(value:boolean) { this.preview.set(value); }
  private app: ViewerRuntime | undefined;
  private inline = '';
  private value: string | undefined;
  private loadRevision = 0;
  private instanceId: string = globalThis.crypto?.randomUUID?.() ?? `viewer-${++instanceCount}`;
  constructor() { super(); this.attachShadow({ mode: 'open' }); }
  get pgn() { return this.value ?? this.getAttribute('pgn') ?? this.inline; }
  set pgn(value: string) { this.value = String(value ?? ''); this.update(); }
  connectedCallback() {
    const inline = this.querySelector('script[type="application/x-chess-pgn"], template');
    this.inline = (inline instanceof HTMLTemplateElement ? inline.content.textContent : inline?.textContent) ?? this.textContent ?? '';
    this.update();
    this.mountViewer();
  }
  disconnectedCallback() { this.loadRevision++; if (this.app) { unmount(this.app); this.app = undefined; } }
  attributeChangedCallback(name: string) { if (name === 'orientation') this.dispatchEvent(new Event('rungine-orientation')); else this.update(); }
  goto(ply: number) { this.ply = Math.max(0, Math.floor(ply)); }
  private update() { this.loadRevision++; this.source.set({ pgn: this.pgn, src: this.getAttribute('src') ?? '' }); }
  private mountViewer() {
    if (!this.app) flushSync(() => {
      this.app = mount(Viewer, { target: this.shadowRoot!, props: {
        source: this.source, host: this, seekRequest: this.seek, line: this.line, preview: this.preview, changed: () => this.publish({ type: 'position', ...this.position() }),
      } }) as unknown as ViewerRuntime;
    });
  }
  private position(): ViewerSnapshot {
    const source = get(this.source);
    const envelope = source.controlled?.envelope ?? source.admitted?.selected;
    return { instanceId: this.instanceId, loadId: source.controlled?.loadId ?? 0,
      runId: envelope?.runId ?? null, gameId: envelope?.gameId ?? null,
      ...(this.app?.position() ?? { ply: 0, fen: '', playing: false }) };
  }
  private publish(event: ViewerEvent) {
    this.dispatchEvent(new CustomEvent('rungine-controller', { detail: event, bubbles: true, composed: true }));
  }
  /** Each handle closes over its lifecycle, so a destroyed handle stays inert
   * even if a new controller later attaches to the same custom element.
   */
  get viewerController(): ViewerBridge {
    let destroyed: ViewerSnapshot | undefined;
    let seekRevision = 0;
    const snapshot = () => destroyed ? { ...destroyed } : this.position();
    const error = (cause: unknown, code = 'command'): CommandResult => ({ status: 'error', code,
      message: cause instanceof Error ? cause.message : String(cause), snapshot: snapshot() });
    const command = (action: () => void, code = 'command'): CommandResult => {
      if (destroyed || !this.isConnected || !this.app) return error('Viewer is disconnected or destroyed', 'destroyed');
      try { flushSync(action); return { status: 'ok', snapshot: snapshot() }; }
      catch (cause) { return error(cause, code); }
    };
    const orient = (orientation: Orientation): OrientationResult => {
      if (destroyed) return error('Viewer is destroyed', 'destroyed');
      if (orientation !== 'white' && orientation !== 'black') return error('Expected white or black', 'orientation');
      // Compose with an inherited flip API when available; do not add one here.
      const inherited = (this as HTMLElement & { setOrientation?: (value: Orientation) => void }).setOrientation;
      return typeof inherited === 'function' ? command(() => inherited.call(this, orientation)) : { status: 'unsupported', snapshot: snapshot() };
    };
    return {
      configure: (options: ViewerOptions): ViewerReadiness => {
        if (options.instanceId !== undefined && (typeof options.instanceId !== 'string' || !options.instanceId.trim())) throw new TypeError('Expected an instanceId');
        if (options.orientation !== undefined && options.orientation !== 'white' && options.orientation !== 'black') throw new TypeError('Expected white or black');
        this.instanceId = options.instanceId ?? this.instanceId;
        this.mountViewer();
        if (options.orientation) orient(options.orientation);
        const capabilities: ViewerReadiness['capabilities'] = ['load', 'seek', 'play', 'pause', 'snapshot', 'destroy',
          ...(typeof (this as HTMLElement & { setOrientation?: unknown }).setOrientation === 'function' ? ['orientation' as const] : [])];
        return { ...snapshot(), protocolVersion: 1, capabilities };
      },
      snapshot,
      load: async (input: GameEnvelope): Promise<CommandResult> => {
        if (destroyed || !this.isConnected) return error('Viewer is disconnected or destroyed', 'destroyed');
        const revision = ++this.loadRevision;
        ++seekRevision;
        let result: CommandResult;
        try {
          const envelope = decodeGameEnvelope(JSON.stringify(input));
          const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(envelope.pgn)));
          if (destroyed || revision !== this.loadRevision || !this.isConnected) result = { status: 'superseded', snapshot: snapshot() };
          else {
            if (Array.from(hash, byte => byte.toString(16).padStart(2, '0')).join('') !== envelope.contentSha256) throw new TypeError('PGN SHA-256 mismatch');
            result = command(() => { this.app!.loadEnvelope(envelope, revision); this.value = envelope.pgn; }, 'load');
          }
        } catch (cause) { result = error(cause, 'load'); }
        if (!destroyed) this.publish({ type: 'load', ...result.snapshot, status: result.status,
          ...(result.status === 'error' ? { code: result.code, message: result.message } : {}) });
        return result;
      },
      seek: async (position: { ply: number }): Promise<CommandResult> => {
        const revision = ++seekRevision, loadRevision = this.loadRevision;
        await Promise.resolve();
        if (destroyed || revision !== seekRevision || loadRevision !== this.loadRevision) return { status: 'superseded', snapshot: snapshot() };
        return command(() => this.app!.seek(position?.ply), 'seek');
      },
      play: () => command(() => this.app!.play()),
      pause: () => command(() => this.app!.pause()),
      setOrientation: orient,
      destroy: () => {
        if (destroyed) return;
        command(() => this.app!.pause());
        destroyed = snapshot();
        ++this.loadRevision;
        ++seekRevision;
        if (this.app) { unmount(this.app); this.app = undefined; }
        this.publish({ type: 'destroy', ...destroyed });
      },
    };
  }
  /** Verify the entire archive and parse its selection before committing once.
   * A rejection leaves the current game, cursor and playback untouched.
   */
  async loadPack(manifest: PackInput, loadFile: PackLoader, selection?: GameKey): Promise<AdmittedPack> {
    const revision = ++this.loadRevision;
    try {
      const admitted = await readPack(manifest, loadFile, selection);
      if (revision !== this.loadRevision) throw new PackAdmissionError('superseded', selection ?? admitted.selected, 'A newer load replaced this request');
      this.value = admitted.selected.pgn;
      const source: ViewerSource = { pgn: this.value, src: '', admitted };
      this.seek.set({ ply: 0, source });
      this.source.set(source);
      return admitted;
    } catch (error) {
      const problem = error instanceof PackAdmissionError ? error : new PackAdmissionError('load', selection ?? null, error);
      this.dispatchEvent(new CustomEvent('rungine-pack-error', { detail: problem.toJSON(), bubbles: true, composed: true }));
      throw problem;
    }
  }
}
if (!customElements.get('rungine-viewer')) customElements.define('rungine-viewer', RungineViewer);
