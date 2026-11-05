"""Independent corpus annotation expectations and Go FEN oracle for browser replay."""
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile

ROOT = Path.cwd()
OUT = ROOT.parent / 'evidence'
OUT.mkdir(exist_ok=True)
corpus = (ROOT / 'web/games/ngn-screen-2026-10-19/games.pgn').read_text()
games = [g.strip() + '\n' for g in re.split(r'(?=\[Event )', corpus) if g.strip()]
def tags(pgn):
    return dict(re.findall(r'^\[(\w+) "(.*)"\]$', pgn, re.M))
selected = []
seen = set()
for g in games:
    h = tags(g)
    opponent = h['Black'] if h['White'].lower().startswith('ngn') else h['White']
    key = (opponent, h['Result'])
    if key not in seen:
        selected.append(g); seen.add(key)
for g in games:
    if len(selected) == 20: break
    if g not in selected: selected.append(g)
assert len(selected) == 20 and len(seen) == 12
(OUT / 'annotation-games.json').write_text(json.dumps([tags(g)['GameId'] for g in selected], indent=2) + '\n')
selected += [(ROOT / ('web/viewer/tests/fixtures/' + f)).read_text() for f in ('annotations-none.pgn', 'annotations-gaps.pgn')]

def annotations(pgn, fens):
    body = pgn.split('\n\n', 1)[1]
    tokens = re.findall(r'\{[^}]*\}|[^\s{}]+', body)
    comments = ['']
    for token in tokens:
        if token.startswith('{'):
            comments[-1] += token
        elif re.fullmatch(r'\d+\.(?:\.\.)?', token) or token in ('1-0', '0-1', '1/2-1/2', '*') or token.startswith('$'):
            continue
        else:
            comments.append('')
    assert len(comments) == len(fens), (len(comments), len(fens))
    clocks = {'w': None, 'b': None}
    positions = []
    for i, comment in enumerate(comments):
        def extract(name):
            m = re.search(r'\[%' + name + r'\s+([^\],\s]+)', comment)
            return m.group(1) if m else None
        if i:
            mover = fens[i - 1].split()[1]
            clocks[mover] = extract('clk')
        evaluation = extract('eval')
        if evaluation:
            if evaluation.startswith('#'):
                n = int(evaluation[1:])
                negative = n < 0 or (n == 0 and fens[i].split()[1] == 'w')
                evaluation = ('-' if negative else '') + 'M' + str(abs(n))
            else:
                n = float(evaluation)
                evaluation = ('+' if n >= 0 else '') + f'{n:.2f}'
        positions.append({'fen': fens[i], 'eval': evaluation, 'w': clocks['w'], 'b': clocks['b'], 'emt': extract('emt') if i else None})
    return positions

with tempfile.TemporaryDirectory(dir=ROOT.parent) as tmp:
    binary = str(Path(tmp) / 'oracle')
    subprocess.run(['go', 'build', '-p', '2', '-o', binary, './web/viewer/tests/oracle'], check=True)
    entries = []
    for i, pgn in enumerate(selected):
        path = Path(tmp) / 'game.pgn'
        path.write_text(pgn)
        oracle = json.loads(subprocess.check_output([binary, str(path)]))
        entries.append({'id': tags(pgn).get('GameId', f'fixture-{i}'), 'pgn': pgn, 'positions': annotations(pgn, oracle['positions'])})
    data = Path(tmp) / 'expected.json'
    data.write_text(json.dumps(entries))
    # Chromium's Unix socket exceeds the path limit with long inherited TMPDIRs.
    with tempfile.TemporaryDirectory(prefix='rungine-', dir='/work/cache') as browser_tmp:
        env = dict(os.environ, PLAYWRIGHT_BROWSERS_PATH='/work/cache/ms-playwright',
                   XDG_CONFIG_HOME=browser_tmp, XDG_CACHE_HOME=browser_tmp, TMPDIR=browser_tmp)
        subprocess.run(['node', 'web/viewer/tests/annotations.mjs', str(data), str(OUT)], check=True, env=env)
