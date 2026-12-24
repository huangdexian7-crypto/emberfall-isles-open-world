#!/usr/bin/env python3
"""Emberfall Isles — entry point.

Prints how to play, then serves the single-file game in ``game/`` with the
standard library ``http.server`` so it can be opened in a browser.

Usage:
    python3 main.py              # serve on http://localhost:8000/
    python3 main.py --port 9000  # serve on a custom port
    python3 main.py --no-serve   # print instructions only, then exit
"""

from __future__ import annotations

import argparse
import functools
import http.server
import socketserver
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
GAME_DIR = ROOT / "game"
GAME_FILE = GAME_DIR / "index.html"

INSTRUCTIONS = """
============================================================
  Emberfall Isles — Open World
============================================================
  A single-file canvas open-world adventure. Explore five
  islands, visit three villages, fight monsters, collect
  Ember Shards, light the beacons and defeat the Ember Warden.

  Controls
    Move ......... W A S D / arrow keys   (touch: left joystick)
    Sprint ....... hold Shift             (touch: push joystick far)
    Attack ....... Space / J              (touch: ATK button)
    Interact ..... E  (talk, light beacons; touch: E button)
    Pause ........ P / Esc
    Mute ......... M

  Quest chain
    1. Gather 5 Ember Shards
    2. Defeat 8 monsters
    3. Light 3 ancient beacons
    4. Defeat the Ember Warden at the central shrine

  Tip: monsters are faster and stronger at night. Bridges
  beat swimming, and villagers heal you when you talk to them.
============================================================
""".strip()


def serve(port: int) -> int:
    """Serve GAME_DIR over HTTP until interrupted. Returns an exit code."""
    if not GAME_FILE.is_file():
        print(f"error: game file not found: {GAME_FILE}", file=sys.stderr)
        return 1

    handler = functools.partial(
        http.server.SimpleHTTPRequestHandler, directory=str(GAME_DIR)
    )
    # Allow quick restarts without "address already in use" on TIME_WAIT.
    socketserver.TCPServer.allow_reuse_address = True
    try:
        with socketserver.TCPServer(("", port), handler) as httpd:
            print(f"Serving {GAME_DIR}")
            print(f"Open http://localhost:{port}/ in your browser.")
            print("Press Ctrl+C to stop.")
            httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nServer stopped. Thanks for playing Emberfall Isles!")
    except OSError as exc:
        print(f"error: could not bind port {port}: {exc}", file=sys.stderr)
        print("Try another port, e.g. python3 main.py --port 9000", file=sys.stderr)
        return 1
    return 0


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="Emberfall Isles — print instructions and serve the game."
    )
    parser.add_argument(
        "--port", type=int, default=8000, help="port to serve on (default: 8000)"
    )
    parser.add_argument(
        "--no-serve",
        action="store_true",
        help="only print the instructions; do not start the server",
    )
    args = parser.parse_args(argv)

    print(INSTRUCTIONS)
    if args.no_serve:
        print(f"\nGame file: {GAME_FILE}")
        print("Open it directly in a browser, or run without --no-serve.")
        return 0
    print()
    return serve(args.port)


if __name__ == "__main__":
    raise SystemExit(main())
