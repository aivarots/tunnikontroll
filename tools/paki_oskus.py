# -*- coding: utf-8 -*-
"""Pack plugin/skills/tunnikontroll/ into site/tunnikontroll-oskus.zip and plugin/ into site/tunnikontroll-plugin.zip
(both served on the site for teachers to download).

    python tools/paki_oskus.py

The zip holds one folder, tunnikontroll/, with SKILL.md at its top — the layout claude.ai's "Upload skill",
Claude Code (~/.claude/skills/) and Agent-Skills-compatible tools expect. Run it after every change to the
skill; the Pages workflow also runs it before publishing.
"""
import os
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "plugin", "skills", "tunnikontroll")
OUT = os.path.join(ROOT, "site", "tunnikontroll-oskus.zip")

PLUGIN = os.path.join(ROOT, "plugin")
OUT_PLUGIN = os.path.join(ROOT, "site", "tunnikontroll-plugin.zip")


def pack(src, out, prefix):
    n = 0
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
        for d, dirs, files in os.walk(src):
            dirs[:] = sorted(x for x in dirs if x != "__pycache__")
            for f in sorted(files):
                if f.endswith(".pyc") or f == ".DS_Store":
                    continue
                p = os.path.join(d, f)
                z.write(p, os.path.join(prefix, os.path.relpath(p, src)).replace(os.sep, "/"))
                n += 1
    print("%s: %d files, %d kB" % (os.path.relpath(out, ROOT), n, os.path.getsize(out) // 1024))


if __name__ == "__main__":
    pack(SRC, OUT, "tunnikontroll")          # the skill alone: claude.ai "Upload skill", ChatGPT Skills
    pack(PLUGIN, OUT_PLUGIN, "")             # the plugin, plugin.json at the top: ChatGPT/Codex plugin upload
