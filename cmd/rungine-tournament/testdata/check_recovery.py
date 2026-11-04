#!/usr/bin/env python3
"""Small real-process acceptance checks; all generated files stay outside the checkout."""
import json
import os
from pathlib import Path
import shlex
import signal
import subprocess
import sys
import tempfile
import time

ROOT = Path(__file__).resolve().parents[3]
OUTPUT_ROOT = ROOT.parent
EVIDENCE = OUTPUT_ROOT / 'evidence'
EVIDENCE.mkdir(exist_ok=True)


def check(condition, message):
    if not condition:
        raise AssertionError(message)


def run(args, **kwargs):
    return subprocess.run(['nice', '-n', '10', *map(str, args)], check=True, **kwargs)


def groups_gone(log):
    records = [json.loads(line) for line in log.read_text().splitlines()]
    groups = {r['pgid'] for r in records}
    survivors = []
    for entry in Path('/proc').iterdir():
        if not entry.name.isdigit():
            continue
        try:
            stat = (entry / 'stat').read_text().rsplit(')', 1)[1].split()
            if int(stat[2]) in groups:
                survivors.append({'pid': int(entry.name), 'pgid': int(stat[2]), 'state': stat[0]})
        except (FileNotFoundError, ProcessLookupError):
            pass
    check(not survivors, f'engine process groups survived: {survivors}')
    return {'starts': records, 'survivors': survivors}


def games(path):
    blocks = path.read_text().strip().split('[Event ')[1:]
    result = []
    for block in blocks:
        tags = {}
        for line in ('[Event ' + block).splitlines():
            if line.startswith('['):
                key, value = line[1:-1].split(' ', 1)
                tags[key] = value.strip('"')
        result.append(tags)
    return result


def main(mode):
    # Readiness re-executes checks. Fresh inputs prevent prior one-shot markers
    # or checkpoints from hiding a regression.
    work = Path(tempfile.mkdtemp(prefix=mode + '-', dir=OUTPUT_ROOT))
    cli, fake = work / 'tournament', work / 'fake-engine'
    buildlog = EVIDENCE / (mode + '-build.log')
    with buildlog.open('w') as out:
        run(['go', 'build', '-o', cli, './cmd/rungine-tournament'], cwd=ROOT, stdout=out, stderr=out)
        run(['go', 'build', '-o', fake, './cmd/rungine-tournament/testdata/fake-engine'], cwd=ROOT, stdout=out, stderr=out)

    def launcher(name, fault='normal', delay='0s', once=False):
        path = work / name
        values = {'FAKE_MODE': fault, 'FAKE_DELAY': delay, 'FAKE_LOG': str(work / 'processes.jsonl')}
        if once:
            values['FAKE_ONCE'] = str(work / (name + '.once'))
        path.write_text('#!/bin/sh\nexec env ' + ' '.join(k + '=' + shlex.quote(v) for k, v in values.items()) + ' ' + shlex.quote(str(fake)) + '\n')
        path.chmod(0o755)
        return path

    def invoke(args, label):
        with (EVIDENCE / (label + '.stdout')).open('w') as out, (EVIDENCE / (label + '.stderr')).open('w') as err:
            run([cli, *args], stdout=out, stderr=err, timeout=30)
        return (EVIDENCE / (label + '.stdout')).read_text()

    if mode == 'faults':
        results = []
        healthy = launcher('healthy')
        for fault in ['crash', 'hang', 'illegal', 'isready', 'closed']:
            broken = launcher(fault, fault, once=True)
            pgn = work / (fault + '.pgn')
            invoke(['--engine', 'Fault=' + str(broken), '--engine', 'Healthy=' + str(healthy),
                    '--games', '3', '--tc', 'depth=1', '--engine-timeout', '150ms', '--output', str(pgn)], 'fault-' + fault)
            records = games(pgn)
            check(len(records) == 3, f'{fault}: expected three games: {records}')
            expected = 'illegal move' if fault == 'illegal' else 'time forfeit' if fault in ['hang', 'isready'] else 'engine failure'
            check(records[0]['Result'] == '0-1' and records[0]['Termination'] == expected, f'{fault}: wrong forfeit: {records[0]}')
            check(all(g['Termination'] == 'checkmate' for g in records[1:]), f'{fault}: later games did not recover')
            retained = EVIDENCE / (fault + '.pgn')
            retained.write_text(pgn.read_text())
            results.append({'mode': fault, 'games': records, 'pgn': retained.name})
        processes = groups_gone(work / 'processes.jsonl')
        for fault in ['crash', 'hang', 'illegal', 'isready', 'closed']:
            check(sum(r['mode'] == fault for r in processes['starts']) == 1, f'{fault}: fault not exercised exactly once')
        check(len(processes['starts']) == 29, 'engines were not restarted per game (isready forfeits before black starts)')
        report = {'passed': True, 'cases': results, 'process_groups': processes}
    elif mode == 'terminal':
        white, black = launcher('white'), launcher('black', 'terminal')
        state, pgn = work / 'state.json', work / 'terminal.pgn'
        invoke(['--engine', 'White=' + str(white), '--engine', 'Black=' + str(black),
                '--games', '1', '--tc', 'depth=1', '--state', str(state), '--output', str(pgn)], 'terminal')
        records = games(pgn)
        check(len(records) == 1 and records[0]['Result'] == '0-1' and records[0]['Termination'] == 'checkmate',
              f'closed input overwrote checkmate: {records}')
        checkpoint = json.loads(state.read_text())
        before = pgn.read_text()
        invoke(['--state', str(state), '--resume'], 'terminal-resume')
        check(pgn.read_text() == before and json.loads(state.read_text()) == checkpoint,
              'resume changed the terminal game')
        (EVIDENCE / 'terminal.pgn').write_text(before)
        (EVIDENCE / 'terminal-state.json').write_text(state.read_text())
        report = {'passed': True, 'games': records, 'resume_unchanged': True,
                  'process_groups': groups_gone(work / 'processes.jsonl')}
        check(sum(r['mode'] == 'terminal' for r in report['process_groups']['starts']) == 1,
              'terminal input closure not exercised exactly once')
    elif mode == 'resume':
        engines = [launcher('engine-' + name, delay='5ms') for name in ['A', 'B', 'C']]
        common = ['--format', 'round-robin', '--games', '5', '--seed', '1104', '--tc', 'depth=1', '--concurrency', '2']
        for name, path in zip(['A', 'B', 'C'], engines):
            common.extend(['--engine', name + '=' + str(path)])
        state, pgn = work / 'state.json', work / 'resumed.pgn'
        with (EVIDENCE / 'interrupt.stdout').open('w') as out, (EVIDENCE / 'interrupt.stderr').open('w') as err:
            proc = subprocess.Popen(['nice', '-n', '10', str(cli), *common, '--state', str(state), '--output', str(pgn)], stdout=out, stderr=err)
            try:
                deadline = time.monotonic() + 15
                while time.monotonic() < deadline:
                    if state.exists():
                        data = json.loads(state.read_text())
                        if len(data['Completed']) >= 7:
                            break
                    check(proc.poll() is None, 'tournament ended before interrupt')
                    time.sleep(0.005)
                else:
                    raise AssertionError('checkpoint not written')
                proc.send_signal(signal.SIGINT)
                check(proc.wait(timeout=10) == 0, 'interrupt did not stop cleanly')
            finally:
                if proc.poll() is None:
                    proc.kill()
                    proc.wait()
        interrupted = json.loads(state.read_text())
        (EVIDENCE / 'interrupt-state.json').write_text(state.read_text())
        count = len(interrupted['Completed'])
        check(7 <= count < 30, f'interrupted completed count {count}')
        cleanup_after_interrupt = groups_gone(work / 'processes.jsonl')
        first = games(pgn)
        check(len(first) == count and all(g['Result'] != '*' for g in first), 'partial games leaked into PGN')
        resumed = invoke(['--state', str(state), '--resume'], 'resume')
        records = games(pgn)
        final = json.loads(state.read_text())
        (EVIDENCE / 'resume-state.json').write_text(state.read_text())
        check(len(records) == 30 and len(final['Completed']) == 30, 'resume must complete exactly thirty games')
        ids = [g['GameNumber'] for g in records]
        check(len(set(ids)) == 30 and set(map(int, ids)) == set(range(1, 31)), 'duplicate or missing PGN game IDs')
        baseline_pgn = work / 'baseline.pgn'
        baseline = invoke([*common, '--output', str(baseline_pgn)], 'uninterrupted')
        check(resumed == baseline, 'standings/crosstable/ratings differ')
        baseline_records = games(baseline_pgn)
        check([(g['GameNumber'], g['White'], g['Black'], g['Result']) for g in records] ==
              [(g['GameNumber'], g['White'], g['Black'], g['Result']) for g in baseline_records], 'game identities/results differ')
        again = invoke(['--state', str(state), '--resume'], 'resume-again')
        check(again == baseline and games(pgn) == records, 'repeat resume duplicated games')
        (EVIDENCE / 'resumed.pgn').write_text(pgn.read_text())
        (EVIDENCE / 'uninterrupted.pgn').write_text(baseline_pgn.read_text())
        report = {'passed': True, 'seed': 1104, 'interrupted_completed': count, 'final_games': len(records),
                  'unique_game_ids': len(set(ids)), 'standings_equal': resumed == baseline,
                  'repeat_resume_idempotent': True, 'interrupt_cleanup': cleanup_after_interrupt,
                  'process_groups': groups_gone(work / 'processes.jsonl')}
    else:
        raise ValueError(mode)
    (EVIDENCE / (mode + '.json')).write_text(json.dumps(report, indent=2) + '\n')
    print(json.dumps({k: v for k, v in report.items() if k not in ['cases', 'process_groups', 'interrupt_cleanup']}))


if __name__ == '__main__':
    main(sys.argv[1])
