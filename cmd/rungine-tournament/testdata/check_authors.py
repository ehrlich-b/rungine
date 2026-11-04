#!/usr/bin/env python3
"""Audit the candidate's author and committer identities without network access."""
import json
from pathlib import Path
import subprocess

root = Path(__file__).resolve().parents[3]
base = 'a20a192b521990ba7340afbda37e604ca309e999'
rows = subprocess.check_output(['git', 'log', '--format=%H%x09%an <%ae>%x09%cn <%ce>', base + '..HEAD'], cwd=root, text=True).splitlines()
assert rows, 'candidate must be committed'
commits = []
for row in rows:
    sha, author, committer = row.split('\t')
    assert author == committer == 'Bryan Ehrlich <ehrlich.bryan@gmail.com>', row
    commits.append({'head': sha, 'author': author, 'committer': committer})
result = {'passed': True, 'commits': commits}
(root.parent / 'evidence' / 'authors.json').write_text(json.dumps(result, indent=2) + '\n')
print(json.dumps(result))
