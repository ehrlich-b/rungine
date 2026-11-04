"""Small real Go modules prove relocation works and changed inputs fail."""
import json
from pathlib import Path
import shutil
import subprocess
import tempfile
import unittest

from source_provenance import build_inputs, verify


class SourceProvenanceTest(unittest.TestCase):
    def test_relocated_checkout_and_changed_build_inputs(self):
        scratch = Path(__file__).resolve().parents[3]/'tmp'
        scratch.mkdir(exist_ok=True)
        with tempfile.TemporaryDirectory(dir=scratch) as folder:
            original = Path(folder)/'original'
            original.mkdir()
            (original/'go.mod').write_text('module example.test/control\n\ngo 1.21\n')
            (original/'main.go').write_text(
                'package main\nimport _ "embed"\n//go:embed asset.txt\n'
                'var asset string\nfunc main() { println(asset) }\n')
            (original/'asset.txt').write_text('measured input\n')
            subprocess.run(['git', 'init', '-q', str(original)], check=True)
            subprocess.run(['git', 'add', '.'], cwd=original, check=True)
            # write-tree snapshots the fixture without creating a commit.
            tree = subprocess.check_output(['git', 'write-tree'], cwd=original, text=True).strip()
            expected = dict(target='.', revision=tree, inputs=build_inputs(original, '.'))
            relocated = Path(folder)/'different-absolute-directory'
            shutil.copytree(original, relocated)
            self.assertEqual(verify(original, expected), verify(relocated, expected))
            self.assertEqual(set(expected['inputs']), {'go.mod', 'main.go', 'asset.txt'})
            for name, content in [
                ('main.go', (original/'main.go').read_text()+'\nvar changed = true\n'),
                ('asset.txt', 'changed embedded asset\n'),
                ('go.mod', 'module example.test/different\n\ngo 1.21\n'),
                ('added.go', 'package main\nvar added = true\n'),
            ]:
                with self.subTest(name=name):
                    (relocated/name).write_text(content)
                    with self.assertRaisesRegex(AssertionError, 'build inputs differ'):
                        verify(relocated, expected)
                    if name == 'asset.txt':
                        forged = dict(expected, inputs=build_inputs(relocated, '.'))
                        with self.assertRaisesRegex(AssertionError, 'asset.txt'):
                            verify(relocated, forged)
                    if (original/name).exists():
                        shutil.copyfile(original/name, relocated/name)
                    else:
                        # Keep every fixture; use a fresh copy for the final case.
                        self.assertEqual(name, 'added.go')
            print(json.dumps(dict(regression='relocated identical sources accepted; changed '
                                  'Go/module/embed inputs and added source rejected', inputs=3)))


if __name__ == '__main__':
    unittest.main()
