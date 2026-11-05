#!/usr/bin/env python3
"""Verify a retained SPRT packet, then repeat its checks with a local engine.

The packet contains manifest.json, SHA256SUMS, and evidence/ from check_sprt.py
(excluding the generated executable). Supply the exact candidate revision and
the engine whose digest is recorded in the manifest. Output must be outside
the packet so the retained inputs remain unchanged.
"""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess
import sys


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def verify_packet(packet):
    inventory = {}
    for line in (packet / 'SHA256SUMS').read_text().splitlines():
        sha, name = line.split('  ', 1)
        path = packet / name
        if (Path(name).is_absolute() or '..' in Path(name).parts
                or path.resolve() != path.absolute() or not path.is_file()):
            raise ValueError('unsafe inventory path: ' + name)
        if name in inventory or digest(path) != sha:
            raise ValueError('inventory mismatch: ' + name)
        inventory[name] = sha
    files = {p.relative_to(packet).as_posix() for p in packet.rglob('*')
             if p.is_file() and '.git' not in p.relative_to(packet).parts}
    if files != set(inventory) | {'SHA256SUMS'}:
        raise ValueError('inventory must cover every packet file')
    required = {'manifest.json', 'evidence/sprt-check.json', 'evidence/match.pgn',
                'evidence/progress.ndjson', 'evidence/commands.json',
                'evidence/vector-comparison.json', 'evidence/go-vectors.json'}
    if not required <= set(inventory):
        raise ValueError('packet is missing verification inputs')
    return json.loads((packet / 'manifest.json').read_text())


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--packet', required=True)
    p.add_argument('--candidate-revision', required=True)
    p.add_argument('--engine', required=True)
    p.add_argument('--output', required=True)
    a = p.parse_args()
    packet = Path(a.packet).resolve(strict=True)
    output = Path(a.output).resolve()
    if output == packet or packet in output.parents:
        p.error('output must be outside the packet')
    manifest = verify_packet(packet)
    assert manifest['candidate_sha'] == a.candidate_revision
    engine = Path(a.engine).resolve(strict=True)
    assert digest(engine) == manifest['engine']['sha256'], 'engine digest mismatch'
    output.mkdir(parents=True, exist_ok=True)
    retained = output / 'retained-check.json'
    subprocess.run([sys.executable, 'scripts/sprt_reference.py',
                    '--go-results', str(packet / 'evidence/go-vectors.json'),
                    '--pgn', str(packet / 'evidence/match.pgn'),
                    '--progress', str(packet / 'evidence/progress.ndjson'),
                    '--output', str(retained)], check=True)
    actual = json.loads(retained.read_text())
    assert actual == json.loads((packet / 'evidence/sprt-check.json').read_text())
    comparison = json.loads((packet / 'evidence/vector-comparison.json').read_text())
    assert actual['comparison'] == comparison['comparison']
    # Regenerate Go results, compare the independent vectors first, and only
    # then run the same bounded match and independent PGN tally.
    subprocess.run([sys.executable, 'scripts/check_sprt.py', '--engine', str(engine),
                    '--output', str(output / 'fresh')], check=True)
    print(json.dumps(dict(candidate_sha=a.candidate_revision,
                          inventory_files=len((packet / 'SHA256SUMS').read_text().splitlines()),
                          retained_check='passed', fresh_check='passed')))


if __name__ == '__main__':
    main()
