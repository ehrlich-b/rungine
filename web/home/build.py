#!/usr/bin/env python3
"""Build storage-free home pages; --with-engine embeds the local NGN engine."""
import argparse
import base64
import gzip
import json
from pathlib import Path
import subprocess

root = Path(__file__).resolve().parents[2]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--with-engine', action='store_true')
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
games = [{'id': game_id, 'label': label, 'pgn': (root / 'web/examples/ngn' / filename).read_text()}
         for game_id, label, filename in [
             ('black-marlin', 'Black Marlin 9.0', 'ngn-vs-black-marlin-annotated.pgn'),
             ('berserk', 'Berserk 12', 'ngn-vs-berserk.pgn')]]
data = json.dumps(games, ensure_ascii=True).replace('<', r'\u003c')
style = (root / 'web/home/src/home.css').read_text()
app = inline((root / 'web/home/src/home.js').read_text())

def page(engine=False, payload='', runtime=''):
    link = '<a id="destination" href="index.html">Games</a>' if engine else (
        '<a id="destination" href="analyze.html">Analyze</a>' if args.with_engine else '')
    engine_panel = '''<section id="engine" aria-label="Engine analysis"><div class="engine-heading"><span id="engine-label">Engine now</span><strong id="score" title="White's advantage">—</strong><span id="depth">Depth —</span><span id="status" role="status">Ready</span><button id="analyze" type="button" aria-pressed="false">Analyze</button></div><div id="pv" aria-label="Principal variation"></div></section>''' if engine else ''
    embedded = ('<script id="ngn-wasm" type="application/octet-stream">' + payload + '</script><script>' + runtime + '</script>') if engine else ''
    return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>NGN {'analysis' if engine else 'games'}</title><link rel="icon" href="data:,"><style>{style}</style></head>
<body><main class="{'analysis' if engine else 'replay'}"><nav aria-label="Game"><label for="game">NGN</label><select id="game" aria-label="Game"><option value="black-marlin">Black Marlin 9.0</option><option value="berserk">Berserk 12</option></select>{link}</nav><div class="identity"><span>{'ANALYSIS' if engine else 'REPLAY'} / NGN</span><h1>NGN <em>×</em> <span id="rival">Black Marlin 9.0</span></h1></div><rungine-viewer compact></rungine-viewer>{engine_panel}</main>
<script>{bundle}</script><script>const games={data};{app}</script>{embedded}</body></html>\n'''

index = page()
assert len(index.encode()) < 200_000, 'Home page exceeds its 200 kB budget'
(out / 'index.html').write_text(index)
print(f'index.html: {len(index.encode())} bytes')
if args.with_engine:
    run('bash', 'scripts/build-ngn.sh')
    run('frontend/node_modules/.bin/esbuild', 'web/home/src/engine.ts', '--bundle', '--format=iife',
        '--target=es2020', '--define:import.meta.env.BASE_URL="/"', '--minify', '--outfile=web/home/dist/engine.js')
    wasm = (root / 'frontend/public/engine/ngn.wasm').read_bytes()
    compressed = gzip.compress(wasm, compresslevel=9, mtime=0)
    payload = base64.b64encode(compressed).decode('ascii')
    runtime = 'const ngnWorkerSource=' + json.dumps((root / 'frontend/public/engine/wasm_exec.js').read_text() + '\n' + (root / 'web/home/src/worker.js').read_text()).replace('<', r'\u003c') + ';'
    runtime += (out / 'engine.js').read_text()
    analyze = page(True, payload, inline(runtime))
    assert len(analyze.encode()) <= 7_000_000, 'Analyze page exceeds 7 MB'
    (out / 'analyze.html').write_text(analyze)
    print(f'ngn.wasm: {len(wasm)} bytes; gzip: {len(compressed)} bytes; analyze.html: {len(analyze.encode())} bytes')
