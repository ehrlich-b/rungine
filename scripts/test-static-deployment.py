#!/usr/bin/env python3
"""Serve the production directory and verify the application and engine assets."""

import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.request import urlopen

ENGINE_ASSETS = (
    'ngn-worker.js',
    'ngn.wasm',
    'ngn-simd.wasm',
    'ngn-simd.js',
    'wasm_exec.js',
    'chess-rules.js',
)


def verify(directory):
    handler = partial(SimpleHTTPRequestHandler, directory=directory)
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        base = f'http://127.0.0.1:{server.server_port}/'
        try:
            with urlopen(base, timeout=10) as response:
                index = response.read().decode()
                if response.status != 200 or '<div id="app">' not in index or '/assets/' not in index:
                    raise ValueError('The production index is missing the app or its bundle')
            for asset in ENGINE_ASSETS:
                with urlopen(base + 'engine/' + asset, timeout=10) as response:
                    size = len(response.read())
                    if response.status != 200 or size == 0:
                        raise ValueError(f'engine/{asset}: HTTP {response.status}, {size} bytes')
                    print(f'engine/{asset}: HTTP {response.status}, {size} bytes')
        finally:
            server.shutdown()
            thread.join()


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--directory', type=Path,
                        default=Path(__file__).resolve().parents[1] / 'frontend/dist/build')
    verify(parser.parse_args().directory)
