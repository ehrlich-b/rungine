#!/usr/bin/env python3
"""Build storage-free home pages; --with-engine embeds the local NGN engine."""
import argparse
import base64
import gzip
import html
import json
import re
from html import escape
from pathlib import Path
import subprocess

root = Path(__file__).resolve().parents[2]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--with-engine', action='store_true')
parser.add_argument('--spectator-pack', type=Path, help='validated spectator pack directory to embed')
args = parser.parse_args()
out = root / 'web/home/dist'
out.mkdir(parents=True, exist_ok=True)

def run(*command):
    subprocess.run(command, cwd=root, check=True)

def inline(text):
    return text.replace('</script', r'<\/script')

run('frontend/node_modules/.bin/svelte-check', '--tsconfig', 'web/viewer/tsconfig.json')
run('npm', 'run', 'build:viewer', '--prefix', 'frontend')
bundle = inline((root / 'web/viewer/rungine-viewer.js').read_text())
corpus = root / 'web/games/ngn-screen-2026-10-19'
games = json.loads((corpus / 'index.json').read_text())
texts = [s.strip() for s in re.split(r'(?=^\[Event )', (corpus / 'games.pgn').read_text(), flags=re.M) if s.strip()]
assert len(games) == len(texts) == 320
for game, pgn in zip(games, texts):
    assert f'[GameId "{game["id"]}"]' in pgn
    game['pgn'] = pgn
    game['color'] = 'White' if game['white'].startswith('ngn ') else 'Black'
    game['label'] = game['black'] if game['color'] == 'White' else game['white']
    game['outcome'] = 'Draw' if game['result'] == '1/2-1/2' else ('Win' if (game['result'] == '1-0') == (game['color'] == 'White') else 'Loss')
# Preserve existing position links alongside the full screen gallery.
aliases = [{'id': game_id, 'label': label, 'pgn': (root / 'web/examples/ngn' / filename).read_text()}
           for game_id, label, filename in [
               ('black-marlin', 'Black Marlin 9.0', 'ngn-vs-black-marlin-annotated.pgn'),
               ('berserk', 'Berserk 12', 'ngn-vs-berserk.pgn')]]
if args.spectator_pack:
    validator = subprocess.check_output([
        'frontend/node_modules/.bin/esbuild', 'web/home/pack.ts', '--bundle',
        '--platform=node', '--format=esm',
        '--alias:chess.js=./frontend/node_modules/chess.js/dist/esm/chess.js',
    ], cwd=root, text=True)
    result = subprocess.run(['node', '--input-type=module', '-', str(args.spectator_pack.resolve())],
                            input=validator, cwd=root, text=True, capture_output=True)
    if result.returncode:
        parser.exit(1, result.stderr)
    aliases = json.loads(result.stdout)
    games = []
options = ''.join(f'<option value="{html.escape(game["id"], quote=True)}">'
                  f'{html.escape(game["label"])}</option>' for game in aliases)
def encode(games):
    return base64.b64encode(gzip.compress(json.dumps({'games': games, 'aliases': aliases}, ensure_ascii=True, separators=(',', ':')).encode(), mtime=0)).decode()

# Replay keeps metadata inline and loads the full annotated corpus on selection.
# Analysis embeds the corpus so its opaque-origin frame remains self-contained.
data = encode(games)
replay_data = encode([{key: value for key, value in game.items() if key != 'pgn'} for game in games])
gallery = 'window.ngnGalleryData=' + json.dumps(data) + ';\n'
initial = aliases[0]
style = (root / 'web/home/src/home.css').read_text()
app = inline((root / 'web/home/src/home.js').read_text())

def page(engine=False, payload='', runtime=''):
    link = '<a id="destination" href="index.html">Games</a>' if engine else (
        '<a id="destination" href="analyze.html">Analyze</a>' if args.with_engine else '')
    engine_panel = '''<section id="engine" aria-label="Engine analysis"><div class="engine-heading"><span id="engine-label">Engine now</span><strong id="score" title="White's advantage">—</strong><span id="depth">Depth —</span><span id="status" role="status">Ready</span><button id="analyze" type="button" aria-pressed="false">Analyze</button></div><div id="pv" aria-label="Principal variation"></div></section>''' if engine else ''
    embedded = ('<script id="ngn-wasm" type="application/octet-stream">' + payload + '</script><script>' + runtime + '</script>') if engine else ''
    return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>NGN {'analysis' if engine else 'games'}</title><link rel="icon" href="data:,"><style>{style}</style></head>
<body><main class="{'analysis' if engine else 'replay'}"><nav aria-label="Game"><label for="game">{'Game' if args.spectator_pack else 'NGN'}</label><select id="game" aria-label="Game">{options}</select><button id="browse" {"hidden" if args.spectator_pack else ""} aria-expanded="false" aria-controls="gallery">Games · {len(games)}</button>{link}</nav><div class="identity"><span>{'ANALYSIS' if engine else 'REPLAY'}{'' if args.spectator_pack else ' / NGN'}</span><h1><span id="player">{html.escape(initial.get("white", "NGN"))}</span> <em>×</em> <span id="rival">{html.escape(initial.get("black", initial["label"]))}</span></h1></div><section id="gallery" hidden aria-label="Game gallery"><h2>Results</h2><table><thead><tr><th>Opponent</th><th>W</th><th>D</th><th>L</th></tr></thead><tbody id="summary"></tbody></table><div class="filters"><label>Opponent<select id="opponent"><option value="">All</option></select></label><label>Result<select id="result"><option value="">All</option><option>Win</option><option>Draw</option><option>Loss</option></select></label><label>Color<select id="color"><option value="">All</option><option>White</option><option>Black</option></select></label></div><h2>Games <span id="count">320</span></h2><div id="list"></div><button id="more" hidden></button></section><rungine-viewer compact><template>{escape(initial['pgn'])}</template></rungine-viewer>{engine_panel}</main>
<script>{bundle}</script><script id="gallery-data" type="application/octet-stream">{data if engine else replay_data}</script><script>{app}</script>{embedded}</body></html>\n'''

index = page()
if len(index.encode()) >= 200_000:
    parser.exit(1, 'Home page size exceeds its 200000 byte limit (200 kB)\n')
if args.with_engine:
    run('bash', 'scripts/build-ngn.sh')
    run('frontend/node_modules/.bin/esbuild', 'web/home/src/engine.ts', '--bundle', '--format=iife',
        '--target=es2020', '--define:import.meta.env.BASE_URL="/"', '--minify', '--outfile=web/home/dist/engine.js')
    wasm = (root / 'frontend/public/engine/ngn.wasm').read_bytes()
    compressed = gzip.compress(wasm, compresslevel=9, mtime=0)
    payload = base64.b64encode(compressed).decode('ascii')
    runtime = 'const ngnSIMD=' + json.dumps(base64.b64encode((root / 'frontend/public/engine/ngn-simd.wasm').read_bytes()).decode()) + ';const ngnWorkerSource=' + json.dumps((root / 'frontend/public/engine/wasm_exec.js').read_text() + '\n' + (root / 'frontend/public/engine/ngn-simd.js').read_text() + '\n' + (root / 'web/home/src/worker.js').read_text()).replace('<', r'\u003c') + ';'
    runtime += (out / 'engine.js').read_text()
    analyze = page(True, payload, inline(runtime))
    assert len(analyze.encode()) <= 7_000_000, 'Analyze page exceeds 7 MB'
# Publish the linked assets only after every requested page passes its budget.
(out / 'gallery.js').write_text(gallery)
(out / 'index.html').write_text(index)
print(f'index.html: {len(index.encode())} bytes')
if args.with_engine:
    (out / 'analyze.html').write_text(analyze)
    print(f'ngn.wasm: {len(wasm)} bytes; gzip: {len(compressed)} bytes; analyze.html: {len(analyze.encode())} bytes')
