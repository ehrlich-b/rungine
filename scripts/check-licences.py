#!/usr/bin/env python3
"""Check the repository and production npm licence boundary."""
import json, re, subprocess
from pathlib import Path
root = Path(__file__).resolve().parent.parent
tracked = subprocess.check_output(['git', 'ls-files', '-z'], cwd=root).decode().split('\0')
errors = []
license_text = (root / 'LICENSE').read_text()
if not all(s in license_text for s in ('MIT License', 'Permission is hereby granted, free of charge', 'THE SOFTWARE IS PROVIDED "AS IS"')):
    errors.append('root LICENSE is not MIT')
gpl = []
for name in filter(None, tracked):
    path = root / name
    if not path.is_file(): continue
    data = path.read_bytes()
    if re.search(rb'GNU GENERAL ' + rb'PUBLIC LICENSE|SPDX-License-Identifier:\s*(?:AGPL|LGPL|GPL)', data, re.I):
        gpl.append(name)
        if not name.startswith('third_party/ngn/'): errors.append('GPL file outside third_party/ngn: ' + name)
viewer = (root / 'web/viewer/rungine-viewer.js').read_text()
if re.search(r'\bngn\b|ngnSearch', viewer, re.I): errors.append('viewer contains ngn references')
lock = json.loads((root / 'frontend/package-lock.json').read_text())
allowed = {'MIT', 'ISC', 'BSD-2-Clause', 'BSD-3-Clause', 'BSD-1-Clause', '0BSD'}
deps = {}
for name, package in lock['packages'].items():
    if not name or package.get('dev') or package.get('devOptional'): continue
    licence = package.get('license')
    if not licence:
        manifest = root / 'frontend' / name / 'package.json'
        if manifest.exists(): licence = json.loads(manifest.read_text()).get('license')
    deps[name] = licence
    if licence not in allowed: errors.append(f'{name}: disallowed or missing license {licence}')
result = {'root_license': 'MIT', 'gpl_files': gpl, 'production_dependencies': deps, 'errors': errors}
print(json.dumps(result, indent=2))
raise SystemExit(bool(errors))
