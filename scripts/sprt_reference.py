#!/usr/bin/env python3
"""Independent decimal implementation of Fishtest's logistic GSPRT mathematics.

Published specification:
https://github.com/official-stockfish/fishtest/wiki/Mathematics
https://github.com/official-stockfish/fishtest/blob/master/server/fishtest/stats/LLRcalc.py

For pair scores x = (0, 1/4, 1/2, 3/4, 1), maximize sum(n_i log p_i)
under sum(p_i)=1 and sum(x_i p_i)=logistic(elo). Lagrange multipliers
imply p_i=f_i/(1+lambda*(x_i-score)). LLR is the difference between the
two constrained maxima. Empty cells get 0.001 observations, as in Fishtest.
Normalized Elo is (800/ln(10))*(mean-.5)/sqrt(2*pair_variance).
This implementation uses 70-digit decimal arithmetic and imports no Go code.
The deterministic vectors include sparse, asymmetric and large distributions.
"""
import argparse
from decimal import Decimal, localcontext
import json
import math
from pathlib import Path
import re

COUNTS = [
 [1,1,1,1,1], [10,20,40,20,10], [100,200,300,400,500],
 [500,400,300,200,100], [0,1,20,3,0], [0,0,100,0,1],
 [1,0,100,0,0], [0,10,0,20,0], [10,0,0,0,10],
 [1,2,10000,2,1], [30,50,200,80,40], [40,80,200,50,30],
 [1000,2000,30000,2400,1200], [20000,1,2,3,4],
 [4,3,2,1,20000], [0,0,0,1,1], [1,1,0,0,0],
 [12,34,56,78,90], [90,78,56,34,12], [3,0,97,0,5],
 [100000,200000,600000,200001,100001], [0,2,3,5,7],
 [50,1,0,1,50], [1,9,81,729,6561],
]


def reference(counts, elo0, elo1):
    with localcontext() as ctx:
        ctx.prec = 70
        raw = list(map(Decimal, counts))
        n = sum(raw)
        mean = sum(Decimal(i)*v/4 for i, v in enumerate(raw))/n
        var = sum(v*(Decimal(i)/4-mean)**2 for i, v in enumerate(raw))/n
        nelo = 800/Decimal(10).ln()*(mean-Decimal('.5'))/(2*var).sqrt() if var else None
        cells = [v if v else Decimal('.001') for v in raw]
        total = sum(cells)
        frequencies = [v/total for v in cells]

        def log_likelihood(elo):
            score = 1/(1+Decimal(10)**(-Decimal(str(elo))/400))
            delta = [Decimal(i)/4-score for i in range(5)]
            lower, upper = -1/delta[-1], -1/delta[0]
            # Solve the constrained likelihood equations at high precision.
            for _ in range(240):
                lam = (lower+upper)/2
                derivative = sum(f*d/(1+lam*d) for f,d in zip(frequencies,delta))
                if derivative > 0:
                    lower = lam
                else:
                    upper = lam
            probs = [f/(1+(lower+upper)/2*d) for f,d in zip(frequencies,delta)]
            return sum(c*p.ln() for c,p in zip(cells,probs))

        llr = log_likelihood(elo1)-log_likelihood(elo0)
        return float(llr), float(nelo) if nelo is not None else None


def vectors():
    result = []
    for i, counts in enumerate(COUNTS):
        elo0, elo1 = [(-2,2), (0,5), (-5,10)][i % 3]
        llr,nelo = reference(counts,elo0,elo1)
        result.append(dict(counts=counts,elo0=elo0,elo1=elo1,llr=llr,nelo=nelo))
    return result


def tally(pgn, progress):
    text = Path(pgn).read_text()
    # Read only independent PGN headers, never the runner's printed standings.
    blocks = re.findall(r'(?m)^\[Event .*?(?=^\[Event |\Z)',text,re.S)
    wdl = [0,0,0]
    points = []
    for block in blocks:
        headers = dict(re.findall(r'^\[(\w+) "([^"]*)"\]$', block, re.M))
        result = headers['Result']
        assert 'Candidate' in (headers['White'], headers['Black'])
        if result == '1/2-1/2':
            wdl[1] += 1
            points.append(1)
        else:
            assert result in ('1-0','0-1'), result
            won = (result == '1-0') == (headers['White'] == 'Candidate')
            wdl[0 if won else 2] += 1
            points.append(2 if won else 0)
    assert len(points) == 40, len(points)
    counts = [0]*5
    for i in range(0,40,2):
        counts[points[i]+points[i+1]] += 1
    events = [json.loads(line) for line in Path(progress).read_text().splitlines()]
    assert sum(e['terminal'] for e in events) == 1
    assert events[-1]['terminal'] and events[-1]['decision'] == 'completed'
    last = events[-1]
    assert [last[k] for k in ('wins','draws','losses')] == wdl
    assert last['games'] == 40 and last['pairs'] == 20
    assert last['pentanomial'] == counts
    return dict(games=40,wins=wdl[0],draws=wdl[1],losses=wdl[2],pairs=counts,
                progress_events=len(events),terminal_events=1)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--write-vectors')
    p.add_argument('--go-results')
    p.add_argument('--pgn')
    p.add_argument('--progress')
    p.add_argument('--output')
    a = p.parse_args()
    expected = vectors()
    report = dict(reference='Fishtest logistic constrained multinomial likelihood',vectors=expected)
    if a.write_vectors:
        Path(a.write_vectors).write_text(json.dumps(expected,indent=2)+'\n')
    if a.go_results:
        actual = json.loads(Path(a.go_results).read_text())
        assert len(actual) == len(expected) >= 20
        errors = []
        for want,got in zip(expected,actual):
            assert want['counts'] == got['counts']
            assert (want['elo0'],want['elo1']) == (got['elo0'],got['elo1'])
            delta = max(abs(want[k]-got[k]) for k in ('llr','nelo'))
            assert math.isfinite(delta) and delta <= 1e-6, (want,got,delta)
            errors.append(delta)
        report['comparison'] = dict(vectors=len(actual),tolerance=1e-6,max_absolute_error=max(errors))
    if a.pgn:
        assert a.progress
        report['pgn_tally'] = tally(a.pgn,a.progress)
    output = json.dumps(report,indent=2)+'\n'
    if a.output:
        Path(a.output).write_text(output)
    else:
        print(output,end='')

if __name__ == '__main__':
    main()
