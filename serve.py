#!/usr/bin/env python3
import argparse
import os
import ipaddress
import queue
import sys
import threading
import time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


HOT_CLIENTS = set()
HOT_CLIENTS_LOCK = threading.Lock()
RELOAD_SNIPPET = b"""
<script>
(() => {
  const source = new EventSource('/_dl_landing_reload');
  source.onmessage = (event) => {
    if (event.data === 'reload') window.location.reload();
  };
})();
</script>
"""


def is_loopback(host):
  if host == "localhost":
    return True
  try:
    return ipaddress.ip_address(host.strip("[]")).is_loopback
  except ValueError:
    return False


def parse_args():
  parser = argparse.ArgumentParser(description="Serve the dl_landing static site.")
  parser.add_argument("--host", default="127.0.0.1", help="Bind address. Default: 127.0.0.1")
  parser.add_argument("--port", "-p", type=int, default=8000, help="HTTP port. Default: 8000")
  parser.add_argument("--directory", "-d", help="Static directory. Default: packaged site, or cwd with --hot")
  parser.add_argument("--default-directory", required=True, help=argparse.SUPPRESS)
  parser.add_argument("--hot", "--hot-reload", action="store_true", help="Reload browser when local files change")
  parser.add_argument("--poll", type=float, default=0.5, help="Hot reload polling interval in seconds")
  return parser.parse_args()


def site_files(directory):
  ignored_dirs = {".git", ".direnv", ".cache", "node_modules", "result"}
  suffixes = {".html", ".css", ".js", ".yaml", ".yml", ".json"}
  root = Path(directory)

  for path in root.rglob("*"):
    if any(part in ignored_dirs for part in path.parts):
      continue
    if path.is_file() and path.suffix in suffixes:
      yield path


def snapshot(directory):
  files = {}
  for path in site_files(directory):
    try:
      files[str(path)] = path.stat().st_mtime_ns
    except FileNotFoundError:
      continue
  return files


def notify_reload():
  with HOT_CLIENTS_LOCK:
    clients = list(HOT_CLIENTS)
  for client in clients:
    try:
      client.put_nowait("reload")
    except queue.Full:
      pass


def watch(directory, poll):
  previous = snapshot(directory)
  while True:
    time.sleep(poll)
    current = snapshot(directory)
    if current != previous:
      previous = current
      notify_reload()


def make_handler(directory, hot):
  class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
      super().__init__(*args, directory=directory, **kwargs)

    def do_GET(self):
      if hot and self.path == "/_dl_landing_reload":
        self.handle_reload_stream()
        return
      super().do_GET()

    def send_head(self):
      path = Path(self.translate_path(self.path))
      if path.is_dir():
        index = path / "index.html"
        if index.exists():
          path = index
      if hot and path.is_file() and path.suffix == ".html":
        data = path.read_bytes()
        if b"</body>" in data:
          data = data.replace(b"</body>", RELOAD_SNIPPET + b"</body>", 1)
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        return BytesReader(data)
      return super().send_head()

    def handle_reload_stream(self):
      client = queue.Queue(maxsize=1)
      with HOT_CLIENTS_LOCK:
        HOT_CLIENTS.add(client)

      self.send_response(200)
      self.send_header("Content-Type", "text/event-stream")
      self.send_header("Cache-Control", "no-cache")
      self.send_header("Connection", "keep-alive")
      self.end_headers()

      try:
        while True:
          message = client.get()
          self.wfile.write(f"data: {message}\n\n".encode())
          self.wfile.flush()
      except (BrokenPipeError, ConnectionResetError):
        pass
      finally:
        with HOT_CLIENTS_LOCK:
          HOT_CLIENTS.discard(client)

  return Handler


class BytesReader:
  def __init__(self, data):
    self.data = data
    self.sent = False

  def read(self, _size=-1):
    if self.sent:
      return b""
    self.sent = True
    return self.data

  def close(self):
    pass


def main():
  args = parse_args()
  cwd = Path.cwd()
  directory = args.directory
  if directory is None and args.hot and (cwd / "index.html").exists():
    directory = str(cwd)
  if directory is None:
    directory = args.default_directory

  directory = str(Path(directory).resolve())
  if not is_loopback(args.host):
    print(
      f"WARNING: binding to non-loopback address {args.host!r}: this unauthenticated "
      "server (and hot reload, if enabled) will be reachable from the network.",
      file=sys.stderr,
      flush=True,
    )
  if args.hot:
    thread = threading.Thread(target=watch, args=(directory, args.poll), daemon=True)
    thread.start()

  server = ThreadingHTTPServer((args.host, args.port), make_handler(directory, args.hot))
  mode = " with hot reload" if args.hot else ""
  print(f"Serving {directory} on http://{args.host}:{args.port}/{mode}", flush=True)
  try:
    server.serve_forever()
  except KeyboardInterrupt:
    print("\nStopping server.", flush=True)


if __name__ == "__main__":
  main()
