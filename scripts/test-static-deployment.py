#!/usr/bin/env python3
"""Serve the production directory and verify the application and engine assets."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from urllib.request import urlopen

server = ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory='frontend/dist/build'))
Thread(target=server.serve_forever, daemon=True).start()
try:
    base = f'http://127.0.0.1:{server.server_port}/'
    with urlopen(base) as response:
        index = response.read().decode()
    assert 'frontend not built' not in index
    assert '<div id="app">' in index and '/assets/' in index
    for asset in ('engine/ngn-worker.js', 'engine/ngn.wasm', 'engine/wasm_exec.js'):
        with urlopen(base + asset) as response:
            assert response.status == 200 and len(response.read()) > 0
    print('Production application and engine assets served successfully')
finally:
    server.shutdown()
