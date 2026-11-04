#!/usr/bin/env python3
"""Small reproducible checks for environment and candidate provenance."""
import json
import os
from pathlib import Path
import socket
import subprocess
import sys

BASE = '0072279c31dee7cf8bf4ff04984ff2ebfd49b63e'
mode = sys.argv[1]
if mode == 'host':
    hostname = socket.gethostname()
    assert os.geteuid() != 0, 'checks must run without root'
    print(json.dumps({'hostname': hostname, 'uid': os.geteuid(), 'kernelTestsBlocked': hostname == 'forge', 'privilegedOperations': False}))
elif mode == 'authors':
    subprocess.run(['git', 'merge-base', '--is-ancestor', BASE, 'HEAD'], check=True)
    rows = subprocess.check_output(['git', 'log', '--format=%H|%an|%ae|%cn|%ce|%s', BASE + '..HEAD'], text=True).splitlines()
    assert rows, 'candidate must be committed'
    for row in rows:
        commit, author, email, committer, committed_email, subject = row.split('|', 5)
        assert (author, email, committer, committed_email) == ('Bryan Ehrlich', 'ehrlich.bryan@gmail.com', 'Bryan Ehrlich', 'ehrlich.bryan@gmail.com'), row
        assert '\n' not in subject and subject.endswith('.'), subject
    print('\n'.join(rows))
elif mode == 'headless':
    report = json.loads(Path('../evidence/live-feed.json').read_text())
    assert report['dialogs'] == [] and report['errors'] == [] and report['failures'] == []
    assert report['externalRequests'] == []
    source = Path('web/live/tests/browser.mjs').read_text()
    assert 'headless: true' in source
    assert report['gamesRequested'] == len(report['games']) == 8
    print(json.dumps({'headless': True, 'dialogs': report['dialogs'], 'externalRequests': report['externalRequests'], 'decision': 'Use the specified timing, feed retention and static viewer defaults without interactive prompts.'}))
else:
    raise SystemExit('unknown check: ' + mode)
