"""Exercise the scanner against real commits in a small temporary repository."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest


REPO = Path(__file__).resolve().parents[2]


class HistoryScanTest(unittest.TestCase):
    def test_added_locations_and_secrets_survive_later_deletion(self):
        with tempfile.TemporaryDirectory(dir=REPO.parent) as directory:
            root = Path(directory)

            def git(*args):
                return subprocess.check_output(['git', '-C', str(root), *args], text=True).strip()

            def commit(subject):
                git('add', 'config.txt')
                git('-c', 'user.name=Bryan Ehrlich', '-c', 'user.email=ehrlich.bryan@gmail.com',
                    'commit', '-qm', subject)
                return git('rev-parse', 'HEAD')

            git('init', '-q')
            lines = (REPO / 'scripts/tests/fixtures/history-locations.txt').read_text().splitlines()
            # Synthetic values only, assembled to avoid resembling live secrets.
            lines += ['-----BEGIN ' + 'PRIVATE KEY-----',
                      'api_key=' + 'synthetic' * 3, 'ghp_' + 'x' * 24]
            (root / 'config.txt').write_text('\n'.join(lines) + '\n')
            first = commit('Add synthetic scanner inputs.')
            (root / 'config.txt').write_text('host=second-build.internal\n')
            second = commit('Replace synthetic scanner inputs.')
            scan = json.loads(subprocess.check_output(
                [sys.executable, str(REPO / 'scripts/scan-history.py')], cwd=root, text=True))
            self.assertEqual(scan['head'], second)
            self.assertEqual(scan['commits_scanned'], 2)
            first_hits = [h for h in scan['hits'] if h['commit'] == first]
            self.assertEqual(len(first_hits), len(lines))
            for number, line in enumerate(lines, 1):
                hit, = [h for h in first_hits if h['line'] == number]
                self.assertEqual(hit['path'], 'config.txt')
                if number <= 4:
                    self.assertEqual(hit['category'], 'personal_path')
                    self.assertEqual(hit['match'], line.split('=', 1)[-1])
                elif number <= 9:
                    self.assertEqual(hit['category'], 'hostname')
                    self.assertEqual(hit['match'], line.split('=', 1)[-1])
                else:
                    self.assertEqual(hit['category'], ['private_key', 'credential', 'token'][number - 10])
            self.assertEqual([h for h in scan['hits'] if h['commit'] == second], [{
                'commit': second, 'path': 'config.txt', 'line': 1,
                'category': 'hostname', 'match': 'second-build.internal',
            }])
            self.assertEqual(git('rev-parse', 'HEAD'), second)
            self.assertEqual(git('status', '--porcelain'), '')


if __name__ == '__main__':
    unittest.main()
