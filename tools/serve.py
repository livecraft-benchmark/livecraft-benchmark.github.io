#!/usr/bin/env python3
"""Serve public/ locally. The port is chosen once by the OS (bind to port 0) and kept in .port; later starts reuse it
and fail if it is taken. Responses are sent with Cache-Control: no-store."""
import functools
import http.server
import socket
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
port_file = ROOT / ".port"
port = int(port_file.read_text()) if port_file.exists() else 0
sock = socket.socket()
sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
try:
    sock.bind(("127.0.0.1", port))
except OSError as exc:
    sys.exit(f"port {port} (from {port_file}) is in use: {exc}")
if not port:
    port_file.write_text(str(sock.getsockname()[1]))
sock.listen()
class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):                      # a preview server: the browser must always fetch the current files
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


handler = functools.partial(Handler, directory=str(ROOT / "public"))
server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler, bind_and_activate=False)
server.socket.close()
server.socket = sock
server.server_address = sock.getsockname()
print(f"http://127.0.0.1:{sock.getsockname()[1]}/", flush=True)
server.serve_forever()
