# -*- coding: utf-8 -*-
"""Pack skill/tunnikontroll/ into site/tunnikontroll-oskus.zip (served on the site for teachers to download).

    python tools/paki_oskus.py

The zip holds one folder, tunnikontroll/, with SKILL.md at its top — the layout claude.ai's "Upload skill",
Claude Code (~/.claude/skills/) and Agent-Skills-compatible tools expect. Run it after every change to the
skill; the Pages workflow also runs it before publishing.
"""
import os
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "skill", "tunnikontroll")
OUT = os.path.join(ROOT, "site", "tunnikontroll-oskus.zip")

if __name__ == "__main__":
    n = 0
    with zipfile.ZipFile(OUT, "w", zipfile.ZIP_DEFLATED) as z:
        for d, dirs, files in os.walk(SRC):
            dirs[:] = sorted(x for x in dirs if x != "__pycache__")
            for f in sorted(files):
                if f.endswith(".pyc") or f == ".DS_Store":
                    continue
                p = os.path.join(d, f)
                z.write(p, os.path.join("tunnikontroll", os.path.relpath(p, SRC)).replace(os.sep, "/"))
                n += 1
    print("%s: %d files, %d kB" % (os.path.relpath(OUT, ROOT), n, os.path.getsize(OUT) // 1024))
