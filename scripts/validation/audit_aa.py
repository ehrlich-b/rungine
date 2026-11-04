#!/usr/bin/env python3
"""Independently tally PGN tags, book/color pairs, logs and A/A statistics."""
import argparse
from collections import Counter
import gzip
import hashlib
import json
import math
from pathlib import Path
import re

from restore_pgn import restore


def read(path):
    return gzip.open(path, 'rt').read() if str(path).endswith('.gz') else Path(path).read_text()


def games(text):
    for block in re.split(r'(?m)(?=^\[Event )', text):
        if not block.strip():
            continue
        tags = dict(re.findall(r'^\[(\w+) "(.*)"\]$', block, re.M))
        body = re.sub(r'^\[.*\]\s*$', '', block, flags=re.M)
        body = re.sub(r'\{[^}]*\}', '', body)
        body = re.sub(r'\d+\.(?:\.\.)?', '', body)
        tokens = body.split()
        assert tokens[-1] == tags['Result'], (tags, tokens[-1])
        yield tags, tokens[:-1]


def elo(p):
    return max(-800, min(800, 400*math.log10(max(1e-10,p)/max(1e-10,1-p))))


def audit(evidence, openings):
    restore(evidence)
    text = read(evidence/'aa.pgn.gz')
    played = list(games(text))
    book = [moves for _, moves in games(read(openings))]
    assert len(book) == 100 and all(len(m) == 6 for m in book)
    assert len(set(map(tuple, book))) == 100
    assert len(played) == 2000, len(played)
    results, terminations, colors, wdl, per_opening = Counter(), Counter(), Counter(), Counter(), Counter()
    scores = []
    for i, (tags, moves) in enumerate(played):
        assert tags['Round'] == str(i+1)
        expected = ('ngn-A','ngn-B') if i % 2 == 0 else ('ngn-B','ngn-A')
        assert (tags['White'],tags['Black']) == expected, (i+1,tags)
        assert tags['TimeControl'] == '1+0.01', tags
        opening = (i//2) % 100
        assert moves[:6] == book[opening], (i+1,moves[:6],book[opening])
        per_opening[opening] += 1
        results[tags['Result']] += 1
        terminations[tags['Termination']] += 1
        colors[tags['White']] += 1
        score = {'1-0':1.,'1/2-1/2':.5,'0-1':0.}[tags['Result']]
        if tags['White'] != 'ngn-A':
            score = 1-score
        scores.append(score)
        wdl[{1.:'wins',.5:'draws',0.:'losses'}[score]] += 1
        if i % 2:
            prev = played[i-1]
            assert prev[1][:6] == moves[:6]
            assert prev[0]['White'] == tags['Black'] and prev[0]['Black'] == tags['White']
    assert colors == {'ngn-A':1000,'ngn-B':1000}
    assert set(per_opening.values()) == {20}  # ten cycles, two reversed games each
    assert not terminations['illegal move']
    assert not terminations['adjudication'], terminations  # no crashes or ply-limit adjudications
    stderr = read(evidence/'runner.stderr')
    assert 'engine crashed' not in stderr and ': error ' not in stderr
    completed = re.findall(r'^\[(\d+) r\d+\] .*: (1-0|0-1|1/2-1/2) \((.*), (\d+) plies\)$', stderr, re.M)
    assert len(completed) == 2000
    assert {int(row[0]) for row in completed} == set(range(1,2001))
    for number, result, reason, plies in completed:
        tags, moves = played[int(number)-1]
        assert result == tags['Result'] and reason == tags['Termination'] and int(plies) == len(moves)
    assert stderr.count('INFO engine process started ') == 4000
    assert stderr.count('INFO UCI initialization complete ') == 4000
    stdout = read(evidence/'runner.stdout')
    rows = re.findall(r'^\s*(ngn-[AB])\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s+([\d.]+)\s+([\d.]+)%$',stdout,re.M)
    assert len(rows) == 2, stdout
    for name, n, w, d, l, pts, percent in rows:
        expected = [wdl['wins'],wdl['draws'],wdl['losses']]
        if name == 'ngn-B':
            expected.reverse()
        assert [int(w),int(d),int(l)] == expected
        assert int(n) == 2000 and float(pts) == expected[0]+expected[1]*.5
        assert abs(float(percent)-100*float(pts)/2000) <= .051
    mean = sum(scores)/len(scores)
    se = math.sqrt(sum((s-mean)**2 for s in scores)/len(scores)**2)
    ci = [elo(mean-1.96*se),elo(mean+1.96*se)]
    pair_scores = [(scores[i]+scores[i+1])/2 for i in range(0,len(scores),2)]
    pair_se = math.sqrt(sum((s-mean)**2 for s in pair_scores)/(len(pair_scores)*(len(pair_scores)-1)))
    pair_ci = [elo(mean-1.96*pair_se),elo(mean+1.96*pair_se)]
    assert ci[0] <= 0 <= ci[1], ci
    assert pair_ci[0] <= 0 <= pair_ci[1], pair_ci
    # Check the CLI's displayed estimate and trinomial interval to its 0.1 Elo precision.
    row = re.search(r'ngn-A\s+rating\s+[+-]?[\d.]+\s+delta\s+([+-]?[\d.]+)\s+CI95% \[\s*([+-]?[\d.]+),\s*([+-]?[\d.]+)\]',stdout)
    assert row, stdout
    assert all(abs(a-b) <= .051 for a,b in zip(map(float,row.groups()),[elo(mean),*ci]))
    run = json.loads((evidence/'run.json').read_text())
    assert run['exit_code'] == 0
    assert run['engine_head'] == 'faaf3741eaf0e2add133ffe6574a3c24db415907'
    assert hashlib.sha256(gzip.decompress((evidence/'aa.pgn.gz').read_bytes())).hexdigest() == run['pgn_sha256']
    assert hashlib.sha256(Path(openings).read_bytes()).hexdigest() == run['openings_sha256']
    assert run['command'][:6] == ['nice','-n','10','taskset','-c','12-15']
    assert all(s['nice'] == min(19,run['launcher_nice']+10) for s in run['samples'])
    assert run['runner_cpu_seconds'] > 0 and run['engine_cpu_seconds'] > 0
    return dict(games=2000, pairs=1000, book_openings=100, book_cycles=10,
                games_per_opening=20, white_games=dict(colors), results=dict(results),
                ngn_A_wdl=dict(wdl), terminations=dict(terminations), illegal_moves=0, crashes=0,
                replay_plies=sum(len(m) for _,m in played),
                score=mean, elo_delta=elo(mean), elo_ci95=ci, paired_elo_ci95=pair_ci,
                paired_score_distribution=dict(Counter(pair_scores)),
                elapsed_seconds=run['elapsed_seconds'], games_per_hour=2000*3600/run['elapsed_seconds'],
                runner_cpu_seconds=run['runner_cpu_seconds'], engine_cpu_seconds=run['engine_cpu_seconds'],
                launcher_nice=run['launcher_nice'], effective_nice=run['samples'][0]['nice'],
                runner_cpu_percent_one_core=run['runner_cpu_percent_one_core'],
                runner_share_of_total_cpu=run['runner_share_of_total_cpu'],
                host=run['host'], load_start=run['samples'][0]['load'], load_end=run['samples'][-1]['load'],
                load_1m_range=[min(s['load'][0] for s in run['samples']),max(s['load'][0] for s in run['samples'])],
                shutdown_pipe_read_errors=stderr.count('err="read |0: file already closed"'),
                pgn_sha256=run['pgn_sha256'], engine_sha256=run['engine_sha256'])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--evidence',type=Path,required=True)
    parser.add_argument('--openings',type=Path,required=True)
    parser.add_argument('--check',action='store_true',help='compare to retained aa.json')
    args = parser.parse_args()
    result = audit(args.evidence,args.openings)
    # JSON string round-trip normalizes float keys in the pair distribution.
    text = json.dumps(result,indent=2,sort_keys=True)+'\n'
    if args.check:
        assert json.loads(text) == json.loads((args.evidence/'aa.json').read_text())
    print(text,end='')


if __name__ == '__main__':
    main()
