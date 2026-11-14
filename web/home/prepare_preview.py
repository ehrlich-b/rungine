#!/usr/bin/env python3
"""Build the two recorded games into a portable, viewer-only preview."""
import argparse
import hashlib
import json
from pathlib import Path
import shlex
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[2]
INPUTS = ['web/examples/ngn/ngn-vs-black-marlin.pgn',
          'tools/tests/fixtures/black-marlin.json',
          'web/examples/ngn/ngn-vs-berserk.pgn',
          'tools/tests/fixtures/berserk.json', 'web/examples/ngn/SOURCES.json']


def prepare(output):
    output = output.resolve()
    if output == ROOT or ROOT in output.parents:
        raise ValueError('Preview evidence belongs outside the checkout')
    output.mkdir(parents=True, exist_ok=True)
    scratch = ROOT.parent / 'scratch'
    scratch.mkdir(exist_ok=True)
    pack = Path(tempfile.mkdtemp(prefix='preview-', dir=scratch)) / 'pack'
    subprocess.run([sys.executable, 'tools/spectator_pack.py',
                    '--game', *INPUTS[:2], '--game', *INPUTS[2:4],
                    '--sources', INPUTS[4], '--output', str(pack)], cwd=ROOT, check=True)
    subprocess.run([sys.executable, 'web/home/build.py', '--spectator-pack', str(pack)],
                   cwd=ROOT, check=True)
    artifacts = {'index.html': (ROOT / 'web/home/dist/index.html').read_bytes()}
    for path in pack.rglob('*'):
        if path.is_file():
            artifacts['pack/' + path.relative_to(pack).as_posix()] = path.read_bytes()
    artifacts['INPUTS.json'] = (json.dumps({name: hashlib.sha256((ROOT / name).read_bytes()).hexdigest()
                                          for name in INPUTS}, indent=2) + '\n').encode()
    command = 'nice -n 10 python3 web/home/prepare_preview.py --output ' + shlex.quote(str(output))
    destination = 'web/home/dist/index.html (documented local preview: http://127.0.0.1:8000/)'
    for name, data in artifacts.items():
        path = output / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)
    (output / 'PREVIEW.txt').write_text(
        f'Existing preview destination: {destination}\nRetained artifact: {output / "index.html"}\n'
        f'From repository root, rebuild exactly:\n{command}\n'
        'Build only; no desktop state or installed preview is changed.\n'
        'The HTML is standalone and needs no pack files or engine at runtime.\n')
    (output / 'SHA256SUMS').write_text(
        f'# Existing preview destination: {destination}\n# Rebuild: {command}\n' +
        ''.join(f'{hashlib.sha256(data).hexdigest()}  {name}\n' for name, data in sorted(artifacts.items())))
    return output


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, required=True)
    print(prepare(parser.parse_args().output))
