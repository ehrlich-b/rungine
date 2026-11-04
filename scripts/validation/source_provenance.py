"""Verify Go build inputs independently of path-sensitive executable hashes."""
import hashlib
import json
from pathlib import Path
import subprocess


# Inputs recognized by go list, including non-Go sources and embedded assets.
INPUT_FIELDS = ('GoFiles', 'CgoFiles', 'CFiles', 'CXXFiles', 'MFiles', 'HFiles',
                'FFiles', 'SFiles', 'SwigFiles', 'SwigCXXFiles', 'SysoFiles', 'EmbedFiles')


def build_inputs(root, target):
    root = Path(root).resolve()
    output = subprocess.check_output(
        ['go', 'list', '-deps', '-json', target], cwd=root, text=True)
    decoder = json.JSONDecoder()
    files = {root/'go.mod'}
    if (root/'go.sum').exists():
        files.add(root/'go.sum')
    while output.strip():
        package, end = decoder.raw_decode(output.lstrip())
        output = output.lstrip()[end:]
        if not package.get('Module', {}).get('Main'):
            continue
        directory = Path(package['Dir'])
        for field in INPUT_FIELDS:
            files.update(directory/name for name in package.get(field, []))
        if package['Name'] == 'main' and (directory/'default.pgo').exists():
            files.add(directory/'default.pgo')
    return {path.relative_to(root).as_posix(): hashlib.sha256(path.read_bytes()).hexdigest()
            for path in sorted(files)}


def verify(root, expected):
    actual = build_inputs(root, expected['target'])
    assert actual == expected['inputs'], 'Go build inputs differ from measured source provenance'
    # Also bind the manifest to the recorded revision, rather than trusting a
    # newly generated list of current hashes. This reads Git objects, not paths
    # embedded in the historical binaries.
    for name, digest in expected['inputs'].items():
        data = subprocess.check_output(['git', 'show', expected['revision']+':'+name], cwd=root)
        assert hashlib.sha256(data).hexdigest() == digest, name
    return dict(revision=expected['revision'], target=expected['target'], inputs=len(actual))
