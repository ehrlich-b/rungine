"""Small host, ancestry and commit-policy checks for the evaluation river."""
import json
import os
from pathlib import Path
import re
import socket
import subprocess
import sys

BASE = 'a29879ec898a88d0cb790faee50f98a3a833b4bf'
root = Path.cwd()
out = root.parent / 'evidence/river'
out.mkdir(parents=True, exist_ok=True)

def git(*args):
    return subprocess.check_output(['git', *args], text=True).strip()

mode = sys.argv[1]
if mode == 'host':
    assert os.geteuid() != 0
    result = {'host': socket.gethostname(), 'uid': os.geteuid(),
              'checks': 'ordinary product Go, Wasm and headless browser tests',
              'linuxKernelTests': 'not applicable; no modules, devices or privileged operations'}
elif mode == 'base':
    subprocess.run(['git', 'merge-base', '--is-ancestor', BASE, 'HEAD'], check=True)
    assert git('remote', 'get-url', 'origin') == '/work/git/rungine.git'
    assert git('branch', '--show-current') == 'codex/kibitz-river-reads-1108-20261108'
    result = {'origin': git('remote', 'get-url', 'origin'), 'base': BASE,
              'head': git('rev-parse', 'HEAD'), 'ancestor': True,
              'baseAlreadyCompressed': 'Math.tanh(cp / 400)' in git('show', BASE+':web/viewer/src/River.svelte'),
              'baseSampleHasRecordedEvals': '[%eval' in git('show', BASE+':web/examples/ngn/ngn-vs-black-marlin.pgn'),
              'baseHasEngineNowLabel': 'Engine now' in git('show', BASE+':web/home/build.py')}
elif mode == 'identity':
    rows = git('log', '--format=%H|%an <%ae>|%cn <%ce>|%s', BASE+'..HEAD').splitlines()
    assert rows
    for row in rows:
        commit, author, committer, subject = row.split('|')
        assert author == committer == 'Bryan Ehrlich <ehrlich.bryan@gmail.com>'
        assert subject.endswith('.') and '\n' not in subject
    files = [*Path('web/viewer/src').glob('*'), *Path('web/home/src').glob('*')]
    for path in files:
        assert not re.search(r'\b(?:alert|confirm|prompt|showModal)\s*\(', path.read_text()), path
    result = {'commits': rows, 'sourceDialogCalls': 0,
              'decision': 'Use recorded sample annotations, a fixed compressed scale, and separate game and engine scores without dialogs.'}
else:
    raise ValueError(mode)
(out / (mode+'.json')).write_text(json.dumps(result, indent=2)+'\n')
print(json.dumps(result, indent=2))
