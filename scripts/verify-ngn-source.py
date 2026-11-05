#!/usr/bin/env python3
"""Verify the pinned NGN source subset before building its browser adapter."""
import hashlib
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1] / 'third_party/ngn'
manifest = json.loads((root / 'SOURCE.json').read_text())
assert (root / 'UPSTREAM_COMMIT').read_text().strip() == manifest['commit']
for name, expected in manifest['sha256'].items():
    assert hashlib.sha256((root / name).read_bytes()).hexdigest() == expected, name
for patch in manifest.get('patches', []):
    assert hashlib.sha256((root / patch['path']).read_bytes()).hexdigest() == patch['sha256'], patch['path']
print(f"Verified {len(manifest['sha256'])} NGN inputs ({len(manifest.get('normalizations', {}))} notice whitespace normalization) at {manifest['commit']}")
