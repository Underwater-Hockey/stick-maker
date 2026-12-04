#!/usr/bin/env python3
"""Repository hygiene checks for stick-maker. Plain CPython, no dependencies.

    python3 Scripts/check_repo.py

Run from anywhere inside the repository. Exits non-zero and lists every problem it finds. CI runs it
on every pull request (.github/workflows/ci.yml). It checks only tracked files.

Checks:
  1. No secrets files are tracked (.env, keys, certificates, ...).
  2. No exported STLs, zips or other large files are tracked.
  3. Every CDN URL in a tracked HTML or JavaScript file names an exact version.
  4. The model stays pure: src/stick.js and every file in src/model/ use no document, window or three.js.
  5. CLAUDE.md imports AGENTS.md, so every agent reads the same rules.
"""
import os
import re
import subprocess
import sys

MAX_PLAIN_BYTES = 512 * 1024

FORBIDDEN_NAME = re.compile(
    r"(\.pem|\.key|\.p12|\.pfx|\.cer|\.jks|\.keystore)$|(^|/)\.env(\..*)?$|(^|/)credentials\.json$",
    re.IGNORECASE,
)
EXPORT_NAME = re.compile(r"\.(stl|3mf|obj|zip|gcode)$", re.IGNORECASE)
CDN_URL = re.compile(r"https://(?:cdn\.jsdelivr\.net/npm|unpkg\.com)/([^\"'\s)]+)")
EXACT = re.compile(r"^(@[^/]+/)?[^@/]+@\d+\.\d+\.\d+(/|$)")
IMPURE = re.compile(r"\b(document|window|localStorage|THREE)\b|from\s+[\"']three[\"']")


def git(*args):
    return subprocess.run(["git", *args], check=True, capture_output=True, text=True).stdout


def main():
    root = git("rev-parse", "--show-toplevel").strip()
    os.chdir(root)
    files = [f for f in git("ls-files", "-z").split("\0") if f]
    problems = []

    for f in files:
        if FORBIDDEN_NAME.search(f):
            problems.append(f"{f}: secrets file is tracked")
        if EXPORT_NAME.search(f):
            problems.append(f"{f}: exported model or archive is tracked; keep exports out of the repo")
        if os.path.isfile(f) and os.path.getsize(f) > MAX_PLAIN_BYTES:
            problems.append(f"{f}: {os.path.getsize(f) // 1024} KiB file; keep the repo small")

    for f in files:
        if not f.endswith((".html", ".js", ".mjs")) or not os.path.isfile(f):
            continue
        with open(f, encoding="utf-8") as fh:
            for n, line in enumerate(fh, 1):
                for m in CDN_URL.finditer(line):
                    if not EXACT.match(m.group(1)):
                        problems.append(f"{f}:{n}: CDN URL without an exact version: {m.group(0)}")

    model = [f for f in files if f == "src/stick.js" or (f.startswith("src/model/") and f.endswith(".js"))]
    if "src/stick.js" not in model:
        problems.append("src/stick.js: missing")
    for f in model:
        if not os.path.isfile(f):
            continue
        with open(f, encoding="utf-8") as fh:
            for n, line in enumerate(fh, 1):
                code = line.split("//", 1)[0]
                if IMPURE.search(code):
                    problems.append(f"{f}:{n}: must stay pure (no DOM or three.js)")

    if os.path.isfile("CLAUDE.md"):
        with open("CLAUDE.md", encoding="utf-8") as fh:
            head = fh.read(4096)
        if "@AGENTS.md" not in head:
            problems.append("CLAUDE.md: must import @AGENTS.md near the top")
    if not os.path.isfile("AGENTS.md"):
        problems.append("AGENTS.md: missing")

    if problems:
        print(f"check_repo: {len(problems)} problem(s)")
        for p in problems:
            print("  " + p)
        return 1
    print(f"check_repo: ok ({len(files)} tracked files)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
