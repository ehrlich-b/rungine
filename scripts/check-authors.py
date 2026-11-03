#!/usr/bin/env python3
"""Check the author and committer of every commit after the supplied base."""
import subprocess
import sys

identity = 'Bryan Ehrlich <ehrlich.bryan@gmail.com>'
commits = subprocess.check_output(['git', 'log', '--format=%H%x09%an <%ae>%x09%cn <%ce>%x09%s', f'{sys.argv[1]}..HEAD'], text=True).splitlines()
assert commits, 'candidate must be committed'
for commit in commits:
    head, author, committer, subject = commit.split('\t')
    assert author == identity and committer == identity, commit
    assert subject.endswith('.') and '\n' not in subject, subject
    print(head, author, committer, subject)
