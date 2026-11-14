"""Build real spectator packs and check offline rendering and rejection atomically."""
import gzip
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[3]
OUT = Path(os.environ.get('HOME_EVIDENCE', ROOT.parent / 'evidence')).resolve()
assert not OUT.is_relative_to(ROOT), 'evidence belongs outside the checkout'
OUT.mkdir(parents=True, exist_ok=True)


def run(*args, ok=True):
    result = subprocess.run(args, cwd=ROOT, text=True, capture_output=True)
    if ok and result.returncode:
        raise AssertionError(result.stdout + result.stderr)
    return result


def build(pack=None, ok=True):
    return run(sys.executable, 'web/home/build.py', *(['--spectator-pack', str(pack)] if pack else []), ok=ok)


def package(pairs, path, authentic=False):
    run(sys.executable, 'tools/spectator_pack.py',
        *[arg for pair in pairs for arg in ['--game', *map(str, pair)]],
        *(['--sources', 'web/examples/ngn/SOURCES.json'] if authentic else []), '--output', str(path))


page = ROOT / 'web/home/dist/index.html'
report = {}
with tempfile.TemporaryDirectory(dir=OUT) as scratch:
    scratch = Path(scratch)
    build()
    default = page.read_bytes()
    assert b'Black Marlin 9.0</option><option value="berserk">Berserk 12' in default
    assert b'[%eval' in default
    report['default'] = {'raw': len(default), 'gzip': len(gzip.compress(default, mtime=0))}
    (OUT / 'pack-default.html').write_bytes(default)
    pairs = [(ROOT / f'web/examples/ngn/ngn-vs-{name}.pgn', ROOT / f'tools/tests/fixtures/{sidecar}.json')
             for name, sidecar in [('black-marlin', 'black-marlin'), ('berserk', 'berserk')]]
    authentic = scratch / 'authentic'
    package(pairs, authentic, True)
    build(authentic)
    data = page.read_bytes()
    assert len(data) < 200_000
    (OUT / 'pack-authentic.html').write_bytes(data)
    report['authentic'] = {'raw': len(data), 'gzip': len(gzip.compress(data, mtime=0)),
                           'manifest': json.loads((authentic / 'manifest.json').read_text())}
    # Both PGN headers and JSON identities contain raw HTML/script delimiters.
    text = '</ScRiPt><script>globalThis.injected=1</script> 雪 ♞ <b>&'
    pgn = scratch / 'hostile.pgn'
    pgn.write_text(f'[White "NGN"]\n[Black "{text}"]\n[Result "*"]\n\n1. e4 {{ {text} }} *\n')
    sidecar = scratch / 'hostile.json'
    sidecar.write_text(json.dumps({'runId': text, 'sourceGameId': text,
                                'provenance': {'black': {'name': text}}}, ensure_ascii=False))
    hostile = scratch / 'hostile'
    package([(pgn, sidecar)], hostile)
    build(hostile)
    (OUT / 'pack-hostile.html').write_bytes(page.read_bytes())
    report['hostileText'] = text
    before = page.read_bytes()
    manifest_path = authentic / 'manifest.json'
    manifest = json.loads(manifest_path.read_text())
    # A corrupt later record must fail before any output is replaced.
    manifest['games'][1]['contentSha256'] = '0' * 64
    manifest_path.write_text(json.dumps(manifest))
    failed = build(authentic, ok=False)
    assert failed.returncode and 'SHA-256 mismatch' in failed.stderr, failed.stderr
    assert page.read_bytes() == before
    report['hashRejection'] = failed.stderr.strip()
    # Valid hashes cannot disguise illegal PGN in a nonselected game.
    bad_pgn = b'[Result "*"]\n\n1. e5 *\n'
    record = manifest['games'][1]
    (authentic / record['pgn']).write_bytes(bad_pgn)
    record.update(contentSha256=hashlib.sha256(bad_pgn).hexdigest(), bytes=len(bad_pgn))
    manifest_path.write_text(json.dumps(manifest))
    failed = build(authentic, ok=False)
    assert failed.returncode and 'Invalid move' in failed.stderr, failed.stderr
    assert page.read_bytes() == before
    report['laterPgnRejection'] = failed.stderr.strip()
    # A valid pack below admission limits can exceed the smaller home budget.
    build()
    before = page.read_bytes()
    gallery = ROOT / 'web/home/dist/gallery.js'
    gallery_before = gallery.read_bytes()
    pgn.write_text('[White "NGN"]\n[Black "Large"]\n[Result "*"]\n\n1. e4 {' + 'x' * 150_000 + '} *\n')
    large = scratch / 'large'
    package([(pgn, sidecar)], large)
    failed = build(large, ok=False)
    assert failed.returncode and '200000 byte limit' in failed.stderr, failed.stderr
    assert page.read_bytes() == before, 'oversize build must preserve the complete previous output'
    assert gallery.read_bytes() == gallery_before, 'oversize build must preserve the gallery'
    report['sizeRejection'] = failed.stderr.strip()
    # Bound manifest reads before parsing and reject escaping PGN symlinks.
    manifest_path.write_bytes(b' ' * (1024 * 1024 + 1))
    failed = build(authentic, ok=False)
    assert failed.returncode and '1048576' in failed.stderr
    assert page.read_bytes() == before
    report['manifestSizeRejection'] = failed.stderr.strip()
    manifest = json.loads((hostile / 'manifest.json').read_text())
    manifest['games'][0]['pgn'] = 'outside.pgn'
    (hostile / 'outside.pgn').symlink_to(pgn)
    (hostile / 'manifest.json').write_text(json.dumps(manifest))
    failed = build(hostile, ok=False)
    assert failed.returncode and 'escapes its directory' in failed.stderr
    assert page.read_bytes() == before
    report['pathRejection'] = failed.stderr.strip()
    build()
    assert page.read_bytes() == default, 'default examples and options must stay byte identical'
(OUT / 'home-pack.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
run('node', 'web/home/tests/pack.mjs')
print(json.dumps(report, ensure_ascii=False, indent=2))
