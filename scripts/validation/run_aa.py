#!/usr/bin/env python3
"""Run a local paired A/A control and measure the runner separately from engines."""
import argparse
import datetime
import gzip
import hashlib
import json
import os
from pathlib import Path
import platform
import subprocess
import time


def sha(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--runner', type=Path, required=True)
    p.add_argument('--engine', type=Path, required=True)
    p.add_argument('--openings', type=Path, required=True)
    p.add_argument('--evidence', type=Path, required=True)
    p.add_argument('--pgn', type=Path, required=True)
    args = p.parse_args()
    out = args.evidence.resolve()
    out.mkdir(parents=True, exist_ok=True)
    args.pgn = args.pgn.resolve()
    cmd = ['nice', '-n', '10', 'taskset', '-c', '12-15', str(args.runner.resolve()),
           '--engine', 'ngn-A='+str(args.engine.resolve()),
           '--engine', 'ngn-B='+str(args.engine.resolve()),
           '--games', '2000', '--tc', '1+0.01', '--concurrency', '3',
           '--openings', str(args.openings.resolve()), '--sample-ply', '6',
           '--pair-mode=true', '--max-plies', '1000', '--output', str(args.pgn),
           '--event', 'NGN A/A 2000', '--site', platform.node()]
    metadata = dict(command=cmd, host=platform.uname()._asdict(),
                    logical_cpus=os.cpu_count(), available_cpus=sorted(os.sched_getaffinity(0)),
                    started_utc=datetime.datetime.now(datetime.timezone.utc).isoformat(),
                    launcher_nice=os.getpriority(os.PRIO_PROCESS,0),
                    runner_sha256=sha(args.runner), engine_sha256=sha(args.engine),
                    openings_sha256=sha(args.openings),
                    engine_head=subprocess.check_output(['git', '-C', str(args.openings.parent.parent),
                                                         'rev-parse', 'HEAD'], text=True).strip())
    (out/'command.json').write_text(json.dumps(metadata, indent=2)+'\n')
    start = time.monotonic()
    ticks = os.sysconf('SC_CLK_TCK')
    samples = []
    with (out/'runner.stdout').open('w') as stdout, (out/'runner.stderr').open('w') as stderr:
        proc = subprocess.Popen(cmd, stdout=stdout, stderr=stderr)
        if os.getpriority(os.PRIO_PROCESS,0) < 10:
            os.nice(10)  # Lower the monitor's priority after launching the required command.
        while True:
            # Leave the exited child as a zombie until its own CPU counters
            # have been captured; cutime/cstime measure its engine children.
            ended = os.waitid(os.P_PID, proc.pid, os.WEXITED | os.WNOHANG | os.WNOWAIT)
            fields = Path(f'/proc/{proc.pid}/stat').read_text().rsplit(')', 1)[1].split()
            sample = dict(elapsed_seconds=time.monotonic()-start,
                          runner_cpu_seconds=(int(fields[11])+int(fields[12]))/ticks,
                          engine_cpu_seconds=(int(fields[13])+int(fields[14]))/ticks,
                          load=os.getloadavg(), nice=int(fields[16]))
            samples.append(sample)
            if ended is not None:
                status = proc.wait()
                break
            time.sleep(5)
    metadata.update(exit_code=status, elapsed_seconds=sample['elapsed_seconds'],
                    runner_cpu_seconds=sample['runner_cpu_seconds'],
                    engine_cpu_seconds=sample['engine_cpu_seconds'], samples=samples,
                    runner_cpu_percent_one_core=100*sample['runner_cpu_seconds']/sample['elapsed_seconds'],
                    runner_share_of_total_cpu=sample['runner_cpu_seconds']/max(1e-9,
                        sample['runner_cpu_seconds']+sample['engine_cpu_seconds']),
                    cpu_measurement='Linux /proc stat utime+stime; engine cutime+cstime; 5-second sampling')
    if args.pgn.exists():
        with args.pgn.open('rb') as src, gzip.open(out/'aa.pgn.gz', 'wb') as dst:
            while data := src.read(1024*1024):
                dst.write(data)
        metadata['pgn_sha256'] = sha(args.pgn)
        metadata['pgn_gzip_sha256'] = sha(out/'aa.pgn.gz')
    (out/'run.json').write_text(json.dumps(metadata, indent=2)+'\n')
    raise SystemExit(status)


if __name__ == '__main__':
    main()
