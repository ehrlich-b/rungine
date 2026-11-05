import '../viewer/src/index';
import type { GameEnvelope } from './protocol';

export type { GameEnvelope } from './protocol';
export const VIEWER_PROTOCOL_VERSION = 1;
export type Orientation = 'white' | 'black';
export type ViewerCapability = 'load' | 'seek' | 'play' | 'pause' | 'snapshot' | 'destroy' | 'orientation';
export type ViewerOptions = { instanceId?: string; orientation?: Orientation };
export type ViewerSnapshot = {
  instanceId: string;
  loadId: number;
  runId: string | null;
  gameId: string | null;
  ply: number;
  fen: string;
  playing: boolean;
};
export type ViewerReadiness = ViewerSnapshot & {
  protocolVersion: typeof VIEWER_PROTOCOL_VERSION;
  capabilities: readonly ViewerCapability[];
};
export type CommandResult =
  | { status: 'ok'; snapshot: ViewerSnapshot }
  | { status: 'error'; code: string; message: string; snapshot: ViewerSnapshot }
  | { status: 'superseded'; snapshot: ViewerSnapshot };
export type OrientationResult = CommandResult | { status: 'unsupported'; snapshot: ViewerSnapshot };
export type ViewerEventMap = {
  ready: ViewerReadiness;
  position: ViewerSnapshot;
  load: ViewerSnapshot & { status: CommandResult['status']; code?: string; message?: string };
  destroy: ViewerSnapshot;
};
export type ViewerEvent = { [K in keyof ViewerEventMap]: ViewerEventMap[K] & { type: K } }[keyof ViewerEventMap];
export interface ViewerController {
  readonly ready: Promise<ViewerReadiness>;
  load(envelope: GameEnvelope): Promise<CommandResult>;
  seek(position: { ply: number }): Promise<CommandResult>;
  play(): CommandResult;
  pause(): CommandResult;
  setOrientation(orientation: Orientation): OrientationResult;
  snapshot(): ViewerSnapshot;
  on<K extends keyof ViewerEventMap>(type: K, listener: (event: ViewerEventMap[K]) => void): () => void;
  destroy(): void;
}

/** Implemented by the custom element, keeping commands on its existing viewer. */
export interface ViewerBridge {
  configure(options: ViewerOptions): ViewerReadiness;
  load(envelope: GameEnvelope): Promise<CommandResult>;
  seek(position: { ply: number }): Promise<CommandResult>;
  play(): CommandResult;
  pause(): CommandResult;
  setOrientation(orientation: Orientation): OrientationResult;
  snapshot(): ViewerSnapshot;
  destroy(): void;
}

const controllers = new WeakMap<HTMLElement, ViewerController>();

/** Attach to a connected <rungine-viewer>. The ESM entry also registers it.
 * One controller owns an element at a time; destroy releases that ownership.
 */
export function createViewer(element: HTMLElement, options: ViewerOptions = {}): ViewerController {
  const bridge = (element as HTMLElement & { viewerController?: ViewerBridge }).viewerController;
  if (element.localName !== 'rungine-viewer' || !element.isConnected || !bridge) {
    throw new TypeError('createViewer requires a connected rungine-viewer element');
  }
  if (controllers.has(element)) throw new TypeError('This element already has a controller');
  const readiness = bridge.configure(options);
  const subscriptions = new Set<() => void>();
  let destroyed = false;
  const controller: ViewerController = {
    ready: Promise.resolve(readiness),
    load: envelope => bridge.load(envelope),
    seek: position => bridge.seek(position),
    play: () => bridge.play(),
    pause: () => bridge.pause(),
    setOrientation: orientation => bridge.setOrientation(orientation),
    snapshot: () => bridge.snapshot(),
    on(type, listener) {
      if (destroyed) return () => {};
      const receive = (event: Event) => {
        const detail = (event as CustomEvent<ViewerEvent>).detail;
        if (detail.type === type) listener(detail as unknown as ViewerEventMap[typeof type]);
      };
      const remove = () => { element.removeEventListener('rungine-controller', receive); subscriptions.delete(remove); };
      element.addEventListener('rungine-controller', receive);
      subscriptions.add(remove);
      return remove;
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      bridge.destroy();
      for (const remove of subscriptions) remove();
      controllers.delete(element);
    },
  };
  controllers.set(element, controller);
  queueMicrotask(() => {
    if (!destroyed) element.dispatchEvent(new CustomEvent('rungine-controller', {
      detail: { type: 'ready', ...readiness }, bubbles: true, composed: true,
    }));
  });
  return controller;
}
