#!/usr/bin/env python3
"""Restore the measured gzip PGN from its hash-pinned portable parts."""
import argparse
import hashlib
import json
from pathlib import Path


def restore(evidence, inputs=None):
    if inputs is None:
        inputs = json.loads(Path(__file__).with_name('aa-inputs.json').read_text())
    target = Path(evidence) / 'aa.pgn.gz'
    expected = inputs[target.name]
    if target.is_file():
        if hashlib.sha256(target.read_bytes()).hexdigest() != expected:
            raise ValueError('PGN hash mismatch: ' + str(target))
        return target
    parts = sorted(name for name in inputs if name.startswith(target.name + '.part-'))
    if not parts or parts != [f'{target.name}.part-{i:03d}' for i in range(len(parts))]:
        raise ValueError('Missing or nonconsecutive PGN parts')
    data = bytearray()
    for name in parts:
        chunk = (target.parent / name).read_bytes()
        if hashlib.sha256(chunk).hexdigest() != inputs[name]:
            raise ValueError('PGN part hash mismatch: ' + name)
        data.extend(chunk)
    if hashlib.sha256(data).hexdigest() != expected:
        raise ValueError('Restored PGN hash mismatch')
    temporary = target.with_suffix(target.suffix + '.restoring')
    temporary.write_bytes(data)
    temporary.replace(target)
    return target


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('evidence', type=Path)
    print(restore(parser.parse_args().evidence))
