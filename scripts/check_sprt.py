#!/usr/bin/env python3
"""Compare independent SPRT vectors, then tally a bounded 40-game UCI match.

Run from the repository root. All generated files are written to --output.
The engine must be a local UCI executable; its provenance is caller supplied.
"""
import argparse
import json
import os
from pathlib import Path
import subprocess
import sys
import time


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--engine', required=True)
    p.add_argument('--output', required=True)
    a = p.parse_args()
    engine = Path(a.engine).resolve(strict=True)
    output = Path(a.output).resolve()
    output.mkdir(parents=True,exist_ok=True)
    commands = []

    def run(args, name, env=None, timeout=180):
        cmd = ['nice','-n','10',*map(str,args)]
        commands.append(dict(command=cmd,log=name,timeout_seconds=timeout))
        (output/'commands.json').write_text(json.dumps(commands,indent=2)+'\n')
        with (output/name).open('w') as log:
            subprocess.run(cmd,stdout=log,stderr=subprocess.STDOUT,env=env,timeout=timeout,check=True)

    env = dict(os.environ,SPRT_GO_RESULTS=str(output/'go-vectors.json'))
    run(['go','test','-p','2','./internal/tournament','-run','^TestSPRTReferenceVectors$','-count=1'],
        'vectors.log',env)
    reference = ['python3','scripts/sprt_reference.py','--go-results',output/'go-vectors.json']
    # Fail before starting the engine if the independent numerical check fails.
    run([*reference,'--output',output/'vector-comparison.json'],'comparison.log')
    run(['go','build','-o',output/'rungine-tournament','./cmd/rungine-tournament'],'build.log')
    started = time.monotonic()
    run([output/'rungine-tournament','--engine',f'Candidate={engine}',
         '--engine',f'Baseline={engine}','--games','40','--concurrency','2',
         '--tc','nodes=1000','--max-plies','160','--pair-mode=true',
         '--sprt=-5,5,0.05,0.05','--progress-json',output/'progress.ndjson',
         '--output',output/'match.pgn'],'match.log')
    elapsed = time.monotonic()-started
    run([*reference,'--pgn',output/'match.pgn','--progress',output/'progress.ndjson',
         '--output',output/'sprt-check.json'],'tally.log')
    events = (output/'progress.ndjson').read_text().splitlines()
    # Four updates per second plus the immediate and terminal events.
    assert len(events) <= int(elapsed*4)+2, (len(events),elapsed)
    print((output/'sprt-check.json').read_text())


if __name__ == '__main__':
    main()
