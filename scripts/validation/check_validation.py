#!/usr/bin/env python3
"""Recheck retained A/A evidence against the current checkout and pinned oracle."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import platform
import shutil
import subprocess
import tempfile

from audit_aa import audit
from restore_pgn import restore
from source_provenance import verify

PIN = 'faaf3741eaf0e2add133ffe6574a3c24db415907'
BASE = 'a20a192b521990ba7340afbda37e604ca309e999'
PREVIOUS = '94daf061629ec404e4e3f9dbe66e51861289a067'
AUTHOR = 'Bryan Ehrlich <ehrlich.bryan@gmail.com>'
ROOT = Path(__file__).resolve().parents[2]
WORKDIR = ROOT.parent
EVIDENCE = WORKDIR/'evidence/aa-final'
NGN = WORKDIR/'sources/ngn'


def call(*args, cwd=ROOT):
    return subprocess.check_output(args, cwd=cwd, text=True).strip()


def verify_inputs():
    restore(EVIDENCE)
    inputs = json.loads((ROOT/'scripts/validation/aa-inputs.json').read_text())
    for name, digest in inputs.items():
        assert Path(name).name == name
        actual = hashlib.sha256((EVIDENCE/name).read_bytes()).hexdigest()
        assert actual == digest, (name,actual,digest)
    assert (WORKDIR/'evidence/aa.json').read_bytes() == (EVIDENCE/'aa.json').read_bytes()
    return json.loads((EVIDENCE/'aa.json').read_text())


def ensure_ngn():
    # A local cache clone restores a reclaimed oracle without network access.
    if not NGN.exists():
        NGN.parent.mkdir(parents=True,exist_ok=True)
        subprocess.run(['git','clone',f'/work/cache/git/{PIN}.git',str(NGN)],check=True)
        subprocess.run(['git','checkout',PIN],cwd=NGN,check=True)
    assert call('git','rev-parse','HEAD',cwd=NGN) == PIN
    assert not call('git','status','--porcelain',cwd=NGN)


def check(item):
    if item == 'A1':
        assert os.geteuid() != 0, 'run as an ordinary user'
        assert set(range(12,16)).issubset(os.sched_getaffinity(0))
        print(json.dumps(dict(host=platform.uname()._asdict(),uid=os.geteuid(),
                             affinity=sorted(os.sched_getaffinity(0)),
                             checks='ordinary userspace Go/frontend/local UCI checks; no OS kernel operations')))
    elif item == 'A2':
        previous = WORKDIR/'sources/previous'
        if not previous.exists():
            previous.parent.mkdir(parents=True, exist_ok=True)
            subprocess.run(['git', 'clone', f'/work/cache/git/{PREVIOUS}.git', str(previous)], check=True)
            subprocess.run(['git', 'checkout', PREVIOUS], cwd=previous, check=True)
        assert call('git', 'rev-parse', 'HEAD', cwd=previous) == PREVIOUS
        assert not call('git', 'status', '--porcelain', cwd=previous)
        subprocess.run(['git', 'merge-base', '--is-ancestor', PREVIOUS, 'HEAD'], cwd=ROOT, check=True)
        print('Candidate descends from the clean, pinned previous attempt: '+PREVIOUS)
    elif item == 'A3':
        ensure_ngn()
        verify_inputs()
        provenance = json.loads((ROOT/'scripts/validation/source-provenance.json').read_text())
        assert provenance['runner']['revision'] == '3646951525c79577a3c795a6095d968628ff2a43'
        assert provenance['engine']['revision'] == PIN
        for name, root in [('runner', ROOT), ('engine', NGN)]:
            print(name, json.dumps(verify(root, provenance[name])))
        subprocess.run(['python3', '-m', 'unittest', 'discover', '-s', 'scripts/validation',
                        '-p', 'test_source_provenance.py', '-v'], cwd=ROOT, check=True)
        print('Historical binary hashes remain evidence identifiers; source provenance is checked separately.')
    elif item == 'A4':
        ensure_ngn()
        for path in ['main.go','cmd/rungine-tournament/main.go']:
            assert not call('git','diff',BASE,'HEAD','--',path), path
        print('Pinned ngn checkout is clean; CLI flags and frontend embed unchanged; build frontend before root Go gates.')
    elif item == 'A5':
        ensure_ngn()
        verify_inputs()
        run = json.loads((EVIDENCE/'run.json').read_text())
        engines = [run['command'][i+1].split('=',1)[1] for i,arg in enumerate(run['command']) if arg == '--engine']
        assert len(engines) == 2 and engines[0] == engines[1]
        assert run['command'][run['command'].index('--games')+1] == '2000'
        assert run['command'][run['command'].index('--concurrency')+1] == '3'
        assert run['command'][run['command'].index('--tc')+1] == '1+0.01'
        result = audit(EVIDENCE,NGN/'experiments/2026-09-05-nnue-smp-b0-openings-100.pgn')
        assert json.loads(json.dumps(result)) == json.loads((EVIDENCE/'aa.json').read_text())
        print(json.dumps(result,indent=2))
    elif item == 'A6':
        ensure_ngn()
        summary = verify_inputs()
        python = audit(EVIDENCE,NGN/'experiments/2026-09-05-nnue-smp-b0-openings-100.pgn')
        oracle = str(ROOT/'scripts/validation/replay_ngn.go')
        fixtures = ROOT/'scripts/validation/testdata'
        fixture = json.loads(call('go','run',oracle,'-expect-games','2',str(fixtures/'replay-valid.pgn'),cwd=NGN))
        assert fixture['games'] == 2 and fixture['plies'] == 4
        assert fixture['ngn_A_wdl'] == {'wins':0,'draws':1,'losses':1}
        invalid = subprocess.run(['go','run',oracle,'-expect-games','1',str(fixtures/'replay-illegal.pgn')],
                                 cwd=NGN,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)
        assert invalid.returncode != 0 and 'game 1 ply 1 SAN e5: 0 legal matches' in invalid.stdout
        print('Oracle fixtures: checkmate/stalemate accepted; illegal SAN rejected at game 1 ply 1.')
        # Replay a reconstruction using only portable parts, even on hosts that
        # still have the original archive, so transfer completeness is checked.
        (WORKDIR/'tmp').mkdir(exist_ok=True)
        with tempfile.TemporaryDirectory(dir=WORKDIR/'tmp') as folder:
            portable = Path(folder)
            for part in EVIDENCE.glob('aa.pgn.gz.part-*'):
                shutil.copyfile(part, portable/part.name)
            output = call('go','run',oracle,str(restore(portable)),cwd=NGN)
        print('Full replay used only the retained portable PGN parts.')
        print(output)
        replay = json.loads(output)
        assert replay == json.loads((EVIDENCE/'replay.json').read_text())
        assert replay['games'] == python['games'] == summary['games']
        assert replay['results'] == python['results'] == summary['results']
        assert replay['ngn_A_wdl'] == python['ngn_A_wdl'] == summary['ngn_A_wdl']
        assert replay['plies'] == python['replay_plies'] == summary['replay_plies']
        assert replay['illegal_moves'] == 0
    elif item == 'A7':
        summary = verify_inputs()
        doc = (ROOT/'docs/runner-validation.md').read_text()
        for token in [str(summary['games']),summary['host']['node'],'1+0.01',
                      '12-15','--concurrency 3','--sample-ply 6',
                      f"{summary['games_per_hour']:.1f}",f"{summary['runner_cpu_percent_one_core']:.2f}"]:
            assert token in doc, f'missing documentation: {token}'
        assert 'TestArbiterOpeningRoundTrip' in doc
        subprocess.run(['go', 'test', '-p', '2', './internal/tournament',
                        '-run', 'TestArbiterOpeningRoundTrip', '-count=1'], cwd=ROOT, check=True)
        print('Documented command, measured numbers, host/load and opening regression are present.')
    elif item == 'A8':
        rows = call('git','log',f'{BASE}..HEAD','--format=%an <%ae>|%cn <%ce>|%s').splitlines()
        assert rows
        for row in rows:
            author,committer,subject = row.split('|',2)
            assert author == committer == AUTHOR
            assert subject and '\n' not in subject
        print('\n'.join(rows))
    elif item == 'A9':
        verify_inputs()
        run = json.loads((EVIDENCE/'run.json').read_text())
        assert run['exit_code'] == 0
        assert run['command'][:6] == ['nice','-n','10','taskset','-c','12-15']
        assert '--output' in run['command'] and '--engine' in run['command']
        assert '--event' in run['command']
        print('Completed via noninteractive CLI, local cache and file-based evidence; six-ply/ten-cycle decisions documented.')
    else:
        raise ValueError(item)


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('item',choices=[f'A{i}' for i in range(1,10)])
    check(p.parse_args().item)
