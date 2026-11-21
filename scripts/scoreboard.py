#!/usr/bin/env python3
"""Build and verify Rungine locally, then report the health of the checkout."""

import argparse
from html.parser import HTMLParser
import json
import os
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
NPM = 'npm.cmd' if os.name == 'nt' else 'npm'
ASSETS = (
    'web/viewer/rungine-viewer.js',
    'web/embed/controller.js',
    'web/home/dist/index.html',
    'web/home/dist/analyze.html',
)


class Page(HTMLParser):
    def __init__(self, filename):
        super().__init__()
        self.path = ROOT / filename
        self.tags = {}
        self.feed(self.path.read_text(encoding='utf-8'))
        self.close()

    def handle_starttag(self, tag, attributes):
        self.tags.setdefault(tag, []).append(dict(attributes))

    def require(self, tag, **attributes):
        for candidate in self.tags.get(tag, ()):
            if all(candidate.get(key) == value for key, value in attributes.items()):
                return
        raise ValueError(f'{self.path.relative_to(ROOT)}: missing <{tag}> with {attributes}')

    def require_file(self, tag, attribute, path):
        self.require(tag, **{attribute: path})
        if (self.path.parent / path).stat().st_size == 0:
            raise ValueError(f'{self.path.relative_to(ROOT)}: empty {path}')


def surface_wiring():
    checks = {}
    for name in ('demo', 'ngn', 'live'):
        filename = 'web/live/index.html' if name == 'live' else f'web/examples/{name}/index.html'
        page = Page(filename)
        viewer = '../viewer/rungine-viewer.js' if name == 'live' else '../../viewer/rungine-viewer.js'
        page.require_file('script', 'src', viewer)
        page.require('rungine-viewer')
        if name == 'live':
            page.require('script', type='module', src='live.js')
            page.require_file('script', 'src', 'live.js')
            page.require_file('link', 'href', 'style.css')
        else:
            for element in page.tags['rungine-viewer']:
                if 'src' in element:
                    page.require_file('rungine-viewer', 'src', element['src'])
        checks[filename] = 'passed'

    for filename, destination in (('index.html', 'analyze.html'), ('analyze.html', 'index.html')):
        path = f'web/home/dist/{filename}'
        page = Page(path)
        page.require('rungine-viewer')
        page.require('script', id='gallery-data', type='application/octet-stream')
        page.require_file('a', 'href', destination)
        if filename == 'analyze.html':
            page.require('section', id='engine')
            page.require('script', id='ngn-wasm', type='application/octet-stream')
        checks[path] = 'passed'
    return checks


def run(*command, capture=False, env=None):
    print('+ ' + subprocess.list2cmdline(command), file=sys.stderr, flush=True)
    result = subprocess.run(command, cwd=ROOT, text=True, env=env,
                            stdout=subprocess.PIPE if capture else sys.stderr)
    if result.returncode and capture and result.stdout:
        print(result.stdout, file=sys.stderr, end='')
    result.check_returncode()
    return result.stdout


def npm(*args):
    run(NPM, *args, '--prefix', 'frontend')


def python(*args):
    run(sys.executable, *args)


def frontend():
    run(NPM, 'ci', '--prefix', 'frontend',
        env={**os.environ, 'PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD': '1'})
    npm('run', 'build')
    python('scripts/test-static-deployment.py')


def go():
    run('go', 'vet', './...')
    run('go', 'test', '-p', '2', './...')


def standalone():
    npm('run', 'build:viewer')
    npm('run', 'build:controller')
    run('node', 'web/viewer/tests/parser.mjs')


def protocol_and_packs():
    run('node', '--test', 'web/embed/tests/protocol.test.mjs', 'web/embed/tests/pack.test.mjs')
    python('tools/tests/test_spectator_pack.py')


def compliance():
    python('scripts/check-licences.py')
    python('scripts/verify-ngn-source.py')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--json', nargs='?', const='-', metavar='PATH',
                        help='write the JSON report to PATH or stdout')
    parser.add_argument('--skip-browser', action='store_true',
                        help='skip the Chromium smoke and first-board sample')
    parser.add_argument('--measure-wasm', action='store_true',
                        help='sample WASM search speed at a fixed, shallow depth')
    args = parser.parse_args()
    report = {
        'gates': {},
        'asset_bytes': {},
        'surface_wiring': {},
        'first_board_ms': None,
        'wasm_nps': None,
        'browser': 'skipped' if args.skip_browser else 'pending',
    }

    def web_surfaces():
        python('web/home/build.py', '--with-engine')
        report['surface_wiring'] = surface_wiring()
        if not args.skip_browser:
            report['browser'] = 'failed'
            output = run('node', 'web/viewer/tests/first-board.mjs', '--browser=chromium',
                         '--samples=1', capture=True, env={**os.environ, 'FIRST_BOARD_EVIDENCE': '-'})
            result = json.loads(output)['browsers']['chromium']
            report['first_board_ms'] = result['medianMs']
            report['browser'] = result['status']
        if args.measure_wasm:
            report['wasm_nps'] = int(run('node', 'scripts/scoreboard-nps.mjs', capture=True))

    for name, check in (
        ('frontend', frontend),
        ('go', go),
        ('standalone', standalone),
        ('protocol_and_packs', protocol_and_packs),
        ('compliance', compliance),
        ('web_surfaces', web_surfaces),
    ):
        try:
            check()
        except (OSError, ValueError, subprocess.CalledProcessError) as error:
            report['gates'][name] = {'status': 'failed', 'error': str(error)}
            print(f'{name}: {error}', file=sys.stderr)
        else:
            report['gates'][name] = {'status': 'passed'}

    for asset in ASSETS:
        path = ROOT / asset
        report['asset_bytes'][asset] = path.stat().st_size if path.is_file() else None
    report['gates_total'] = len(report['gates'])
    report['gates_passed'] = sum(gate['status'] == 'passed' for gate in report['gates'].values())

    print(f"{report['gates_passed']}/{report['gates_total']} gates passed", file=sys.stderr)
    if args.json not in (None, '-'):
        Path(args.json).write_text(json.dumps(report, indent=2) + '\n', encoding='utf-8')
    else:
        print(json.dumps(report, indent=2))
    return int(report['gates_passed'] != report['gates_total'])


if __name__ == '__main__':
    sys.exit(main())
