"""Render actual pack labels with the production Analyze link, without an engine build."""
import ast
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import shutil

ROOT = Path.cwd()
OUT = Path(os.environ.get('LONG_PACK_EVIDENCE', ROOT.parent / 'evidence/long-pack')).resolve()
OUT.mkdir(parents=True, exist_ok=True)
# Use real game identities and event metadata, rather than the short demo choices.
import re
texts = re.split(r'(?=^\[Event )', (ROOT / 'web/games/ngn-screen-2026-10-19/games.pgn').read_text(), flags=re.M)
texts = [s.strip() for s in texts if s.strip()][:8]
inputs = OUT / 'inputs'
inputs.mkdir(exist_ok=True)
pairs = []
for i, text in enumerate(texts):
    tags = dict(re.findall(r'^\[(\w+) "([^"]*)"\]', text, re.M))
    for side in ['White', 'Black']:
        label = f'{tags[side]} · {tags["Event"]} · {tags["Date"]} · {tags["GameId"]}'
        text = text.replace(f'[{side} "{tags[side]}"]', f'[{side} "{label}"]')
    pgn, sidecar = inputs / f'{i}.pgn', inputs / f'{i}.json'
    pgn.write_text(text + '\n')
    sidecar.write_text(json.dumps({'runId': 'ngn-screen-2026-10-19', 'sourceGameId': tags['GameId']}))
    pairs.extend(['--game', str(pgn), str(sidecar)])
scratch = ROOT.parent / 'scratch'
scratch.mkdir(exist_ok=True)
pack = Path(tempfile.mkdtemp(prefix='long-pack-', dir=scratch)) / 'pack'
subprocess.run([sys.executable, 'tools/spectator_pack.py', *pairs, '--output', str(pack)], check=True)
shutil.copytree(pack, OUT / 'pack', dirs_exist_ok=True)
# Execute the production builder through `index = page()`. The remaining code
# builds NGN, which is not needed to test replay geometry and is host-restricted.
builder = Path(os.environ.get('HOME_BUILDER_ROOT', ROOT)) / 'web/home/build.py'
tree = ast.parse(builder.read_text(), filename=str(builder))
end = next(i for i, node in enumerate(tree.body) if isinstance(node, ast.Assign)
           and any(isinstance(t, ast.Name) and t.id == 'index' for t in node.targets))
tree.body = tree.body[:end + 1]
# Relative imports/assets are resolved from the selected builder's real root.
namespace = {'__file__': str(builder.resolve()), '__name__': '__main__'}
sys.argv = [str(builder), '--spectator-pack', str(pack), '--with-engine']
exec(compile(tree, str(builder), 'exec'), namespace)
page = namespace['index'].encode()
assert b'id="destination" href="analyze.html"' in page
assert len(page) < 200_000
(OUT / 'index.html').write_bytes(page)
# Reject both FIFO entry points in seconds; no writer may be needed to unblock.
validator = subprocess.check_output(['frontend/node_modules/.bin/esbuild', 'web/home/pack.ts', '--bundle',
    '--platform=node', '--format=esm', '--alias:chess.js=./frontend/node_modules/chess.js/dist/esm/chess.js'], text=True)
manifest = json.loads((pack / 'manifest.json').read_text())
rejections = []
for name in ['manifest', 'pgn']:
    directory = OUT / f'fifo-{name}'
    directory.mkdir(exist_ok=True)
    path = directory / ('manifest.json' if name == 'manifest' else 'blocked.pgn')
    if not path.exists(): os.mkfifo(path)
    if name == 'pgn':
        manifest['games'][0]['pgn'] = 'blocked.pgn'
        (directory / 'manifest.json').write_text(json.dumps(manifest))
    rejected = subprocess.run(['node', '--input-type=module', '-', str(directory)], input=validator,
                              text=True, capture_output=True, timeout=3)
    assert rejected.returncode and 'regular pack file' in rejected.stderr, rejected.stderr
    rejections.append({'input': name, 'exit': rejected.returncode, 'stderr': rejected.stderr.strip()})
(OUT / 'build.json').write_text(json.dumps({'games': 8, 'bytes': len(page), 'sha256': hashlib.sha256(page).hexdigest(),
    'render': 'production page() with --with-engine; stopped before engine compilation', 'fifo': rejections}, indent=2) + '\n')
print('PASS: eight real annotated games, long event labels, production Analyze link, manifest and PGN FIFO rejection')
