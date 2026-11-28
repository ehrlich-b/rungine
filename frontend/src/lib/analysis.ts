import { writable, get } from 'svelte/store';
import { STARTING_FEN } from './chess';
import { browserPosition, browserPGN } from './browserChess';

export type AnalysisNode = {
  id: string;
  parentId: string | null;
  uci: string;
  san: string;
  fen: string;
  children: string[];
};

export type AnalysisTab = {
  id: string;
  title: string;
  source?: string;
  rootFen: string;
  result: string;
  nodes: Record<string, AnalysisNode>;
  currentId: string;
  mainline: Record<string, string>;
  flipped: boolean;
};

export type OpenAnalysisInput = { title: string; fen: string; pgn?: string; source?: string; ply?: number };
export type AnalysisWorkspace = { tabs: AnalysisTab[]; activeId: string };

const KEY = 'rungine.analysis.v1';
const rootNode = (fen: string): AnalysisNode => ({ id: 'root', parentId: null, uci: '', san: '', fen, children: [] });

function id(prefix = 'analysis'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function initial(): AnalysisWorkspace {
  try {
    if (typeof localStorage !== 'undefined') {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? '') as AnalysisWorkspace;
      if (Array.isArray(saved.tabs) && saved.tabs.length && typeof saved.activeId === 'string' && saved.tabs.every((tab) => tab?.nodes?.root && tab.nodes[tab.currentId])) return saved;
    }
  } catch { /* new workspace, including an opaque sandbox origin */ }
  const tabId = id();
  return { tabs: [{ id: tabId, title: 'Analysis 1', rootFen: STARTING_FEN, result: '*', nodes: { root: rootNode(STARTING_FEN) }, currentId: 'root', mainline: {}, flipped: false }], activeId: tabId };
}

function persistentStore() {
  const store = writable<AnalysisWorkspace>(initial());
  store.subscribe((value) => { try { localStorage.setItem(KEY, JSON.stringify(value)); } catch { /* storage unavailable or full */ } });
  return store;
}

export const analysisTabs = persistentStore();

export function activeAnalysisTab(workspace = get(analysisTabs)): AnalysisTab | undefined {
  return workspace.tabs.find((tab) => tab.id === workspace.activeId);
}

function backend(): any { return (window as any).go?.main?.App; }

export async function getAnalysisPosition(rootFen: string, moves: string[]): Promise<any> {
  const fn = backend()?.GetAnalysisPosition;
  return fn ? fn(rootFen, moves) : browserPosition(rootFen, moves);
}

export async function applyAnalysisMove(rootFen: string, moves: string[], uci: string): Promise<any> {
  const fn = backend()?.ApplyAnalysisMove;
  return fn ? fn(rootFen, moves, uci) : browserPosition(rootFen, moves, uci);
}

export async function openAnalysis(input: OpenAnalysisInput): Promise<string> {
  const tabId = id();
  let tab: AnalysisTab;
  if (input.pgn?.trim()) {
    const fn = backend()?.ImportAnalysisPGN;
    const imported = fn ? await fn(input.pgn) : browserPGN(input.pgn);
    const nodes: Record<string, AnalysisNode> = { root: rootNode(imported.rootFen) };
    const mainline: Record<string, string> = {};
    for (const raw of imported.nodes ?? []) {
      const node: AnalysisNode = { id: raw.id, parentId: raw.parentId || 'root', uci: raw.uci, san: raw.san, fen: raw.fen, children: [] };
      nodes[node.id] = node;
      const parent = nodes[node.parentId!];
      if (parent) {
        parent.children.push(node.id);
        if (!mainline[parent.id]) mainline[parent.id] = node.id;
      }
    }
    let currentId = 'root';
    for (let ply = 0; mainline[currentId] && (input.ply === undefined || ply < input.ply); ply++) {
      currentId = mainline[currentId];
    }
    tab = { id: tabId, title: input.title || imported.title, source: input.source, rootFen: imported.rootFen, result: imported.result || '*', nodes, currentId, mainline, flipped: false };
  } else {
    const fen = input.fen || STARTING_FEN;
    await getAnalysisPosition(fen, []);
    tab = { id: tabId, title: input.title || 'Analysis', source: input.source, rootFen: fen, result: '*', nodes: { root: rootNode(fen) }, currentId: 'root', mainline: {}, flipped: false };
  }
  analysisTabs.update((ws) => ({ tabs: [...ws.tabs, tab], activeId: tabId }));
  return tabId;
}

export function closeAnalysis(idToClose: string) {
  analysisTabs.update((ws) => {
    if (ws.tabs.length === 1) return ws;
    const index = ws.tabs.findIndex((tab) => tab.id === idToClose);
    const tabs = ws.tabs.filter((tab) => tab.id !== idToClose);
    const activeId = ws.activeId === idToClose ? tabs[Math.max(0, index - 1)]?.id ?? tabs[0].id : ws.activeId;
    return { tabs, activeId };
  });
}

export function pathTo(tab: AnalysisTab, nodeId = tab.currentId): AnalysisNode[] {
  const path: AnalysisNode[] = [];
  let node = tab.nodes[nodeId];
  while (node?.parentId) { path.unshift(node); node = tab.nodes[node.parentId]; }
  return path;
}

export function exportPGN(tab: AnalysisTab): string {
  const tags = [`[Event "${tab.title.replaceAll('"', '\\"')}"]`, `[Result "${tab.result || '*'}"]`];
  if (tab.rootFen !== STARTING_FEN) tags.push('[SetUp "1"]', `[FEN "${tab.rootFen}"]`);
  const rootTurn = tab.rootFen.split(/\s+/)[1] === 'b' ? 'b' : 'w';
  const rootFullmove = Number(tab.rootFen.split(/\s+/)[5] || 1);
  const render = (parentId: string, ply: number, forcedChild?: string): string => {
    const parent = tab.nodes[parentId];
    const childId = forcedChild ?? tab.mainline[parentId] ?? parent?.children[0];
    if (!childId) return '';
    const child = tab.nodes[childId];
    const moveNo = rootFullmove + Math.floor((ply + (rootTurn === 'b' ? 1 : 0)) / 2);
    const black = (rootTurn === 'b' ? ply % 2 === 0 : ply % 2 === 1);
    let text = `${black ? `${moveNo}...` : `${moveNo}.`} ${child.san}`;
    if (!forcedChild) for (const alt of parent.children.filter((candidate) => candidate !== childId)) text += ` (${render(parentId, ply, alt)})`;
    const tail = render(childId, ply + 1);
    return tail ? `${text} ${tail}` : text;
  };
  return `${tags.join('\n')}\n\n${render('root', 0)} ${tab.result || '*'}`.trim();
}
