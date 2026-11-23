"""Bounded acceptance checks for the home frame and its embedded engine."""
import base64
import gzip
import hashlib
import json
import os
from pathlib import Path
import re
import socket
import subprocess
import sys

root = Path.cwd()
out = root.parent / 'evidence'
out.mkdir(exist_ok=True)
# The home verifier first landed in this commit on main.
base = '0b0465cc589386dbe628c46e381b9328f6cee64a'

def run(*command):
    return subprocess.check_output(command, cwd=root, text=True).strip()

def save(name, data):
    text = json.dumps(data, indent=2) + '\n'
    (out / name).write_text(text)
    print(text, end='')

mode = sys.argv[1]
if mode == 'host':
    assert os.geteuid() != 0, 'ordinary unprivileged execution required'
    host = socket.gethostname()
    save('host.json', {'hostname': host, 'uid': os.geteuid(), 'kernelChecksBlocked': host == 'forge',
                       'checks': 'ordinary Go, frontend and Chromium only; no privileged device operations'})
elif mode == 'base':
    subprocess.run(['git', 'merge-base', '--is-ancestor', base, 'HEAD'], check=True)
    save('ancestry.json', {'base': base, 'head': run('git', 'rev-parse', 'HEAD'),
                           'branch': run('git', 'branch', '--show-current'), 'ancestor': True})
elif mode == 'build':
    subprocess.run(['python3', 'web/home/build.py', '--with-engine'], check=True)
    paths = [root / 'web/home/dist' / name
             for name in ['index.html', 'analyze.html', 'gallery.js', 'engine.js']]
    first = {path.name: path.read_bytes() for path in paths}
    assert len(first['index.html']) < 200_000 and len(first['analyze.html']) <= 7_000_000
    assert first['gallery.js'].startswith(b'window.ngnGalleryData=')
    assert first['engine.js']
    html = first['analyze.html'].decode()
    match = re.search(r'<script id="ngn-wasm" type="application/octet-stream">([A-Za-z0-9+/=]+)</script>', html)
    assert match
    compressed = base64.b64decode(match[1], validate=True)
    wasm = (root / 'frontend/public/engine/ngn.wasm').read_bytes()
    assert gzip.decompress(compressed) == wasm
    for token in ['DecompressionStream', 'createObjectURL', 'WebAssembly.compile', 'new Worker(']:
        assert token in html, token
    assert 'new Worker(workerURL)' in (root / 'web/home/src/engine.ts').read_text()
    assert 'fetch(' not in (root / 'web/home/src/engine.ts').read_text()
    assert 'fetch(' not in (root / 'web/home/src/worker.js').read_text()
    assert b'analyze.html' in first['index.html']
    for name in ['game', 'ply']:
        assert name in (root / 'web/home/src/home.js').read_text()
    subprocess.run(['python3', 'web/home/build.py', '--with-engine'], check=True)
    assert first == {path.name: path.read_bytes() for path in paths}, 'build must be byte reproducible'
    assert (root / 'web/viewer/rungine-viewer.js').read_bytes() == subprocess.check_output(['git','show','HEAD:web/viewer/rungine-viewer.js'])
    assets = [{'path': str(path.relative_to(root)), 'bytes': len(first[path.name]),
               'sha256': hashlib.sha256(first[path.name]).hexdigest()} for path in paths]
    save('home-build.json', {'pages': assets[:2], 'scripts': assets[2:], 'wasmBytes': len(wasm),
                             'gzipBytes': len(compressed), 'wasmSha256': hashlib.sha256(wasm).hexdigest(),
                             'reproducible': True})
elif mode == 'media':
    layout = json.loads((out / 'home-layout.json').read_text())
    assert len(layout['screenshots']) == 24
    for theme in ['light', 'dark']:
        for width in [390,1440]:
            for suffix in ['', '-moves-0', '-moves-1', '-moves-8', '-moves-24', '-moves-25']:
                assert f'analyze-{width}-{theme}{suffix}.png' in layout['screenshots']
    files = [out / name for name in layout['screenshots']] + [out / 'analyze.webm']
    for file in files[:-1]:
        assert file.read_bytes().startswith(b'\x89PNG\r\n\x1a\n')
    video = json.loads(run('node', 'web/home/tests/media.mjs'))
    assert video['width'] == 960 and video['height'] == 600
    assert video['durationSeconds'] > 1 and video['presentedFrames'] > 20
    assert not any(p.name in ['analyze.html','ngn.wasm'] for p in out.rglob('*'))
    assert (out / 'PREVIEW.txt').is_file()
    save('media.json', {'files':[{'path':file.name,'bytes':file.stat().st_size,'sha256':hashlib.sha256(file.read_bytes()).hexdigest()} for file in files], 'video':video})
elif mode == 'identity':
    rows = run('git','log','--format=%H|%an <%ae>|%cn <%ce>|%s',base+'..HEAD').splitlines()
    assert rows, 'candidate must be committed'
    for row in rows:
        commit, author, committer, subject = row.split('|')
        assert author == committer == 'Bryan Ehrlich <ehrlich.bryan@gmail.com>'
        assert subject and '\n' not in subject
    save('identity.json', {'commits': rows})
elif mode == 'headless':
    files = [*list((root / 'web/home/src').glob('*')), *list((root / 'web/viewer/src').glob('*'))]
    for path in files:
        assert not re.search(r'\b(?:alert|confirm|prompt|showModal)\s*\(', path.read_text()), path
    report = json.loads((out / 'home-engine.json').read_text())
    for field in ['dialogs', 'errors', 'consoleErrors', 'http404s', 'networkRequestsAfterLoad']:
        assert not report[field], field
    assert not report['observations']['stale']
    assert [journey['width'] for journey in report['journeys']] == [390, 1440]
    assert all(not journey['stale'] for journey in report['journeys'])
    save('headless.json', {'sourceFiles': [str(path.relative_to(root)) for path in files], 'dialogs': report['dialogs'], 'decision': 'Navigate within the frame and cap move rows at 24; no questions or dialogs are needed.'})
else:
    raise SystemExit('unknown acceptance mode')
