"""Small deterministic checks for viewer deliverable and provenance."""
import gzip
import json
from pathlib import Path
import re
import subprocess
import sys

root = Path.cwd()
mode = sys.argv[1]
def git(*args): return subprocess.check_output(['git', *args], text=True).strip()
if mode == 'host':
    host = subprocess.check_output(['hostname'], text=True).strip()
    print('hostname:', host, '; no kernel modules or block devices requested')
elif mode == 'base':
    subprocess.run(['git', 'merge-base', '--is-ancestor', 'a4afec1dc31f7a29005ceee87e390d99b066d688', 'HEAD'], check=True)
    print('candidate base is an ancestor of', git('rev-parse', 'HEAD'))
elif mode == 'size':
    data = (root / 'web/viewer/rungine-viewer.js').read_bytes()
    raw, compressed = len(data), len(gzip.compress(data, compresslevel=9, mtime=0))
    assert raw < 200000 and compressed <= 45000, (raw, compressed)
    print(json.dumps({'raw': raw, 'gzip9': compressed}))
elif mode == 'identity':
    rows = git('log', '--format=%an <%ae>|%cn <%ce>|%s', 'a4afec1dc31f7a29005ceee87e390d99b066d688..HEAD').splitlines()
    assert rows
    for row in rows:
        a, c, msg = row.split('|', 2)
        assert a == c == 'Bryan Ehrlich <ehrlich.bryan@gmail.com>' and msg and '\n' not in msg
    print('\n'.join(rows))
elif mode == 'headless':
    for path in (root / 'web/viewer/src').glob('*'):
        assert not re.search(r'\b(?:alert|prompt|confirm|showModal|showOpenFilePicker|showSaveFilePicker)\s*\(', path.read_text())
    report = json.loads((root.parent / 'evidence/annotation-replay.json').read_text())
    assert not report['dialogs'] and not report['errors']
    print('No viewer dialogs or browser page errors')
else: raise SystemExit('unknown mode')
