# -*- coding: utf-8 -*-
"""Turn a checked quiz file into the teacher's link: the quiz travels inside the link, so the teacher
uploads nothing.

    python link.py quiz.json

Prints https://aivarots.github.io/tunnikontroll/opetaja.html#q=1.<data>, where <data> is the quiz JSON,
compressed (raw deflate) and base64url-encoded. The part after # is never sent to any server: the
teacher's browser decodes it. Python 3, no packages. Run kontrolli.py first; this refuses a file with
errors.
"""
import base64
import json
import os
import sys
import zlib

BASE = "https://aivarots.github.io/tunnikontroll/opetaja.html"


def encode(z):
    raw = json.dumps(z, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    c = zlib.compressobj(9, zlib.DEFLATED, -15)
    data = c.compress(raw) + c.flush()
    return "1." + base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def decode(s):
    assert s.startswith("1.")
    b = s[2:] + "=" * (-len(s[2:]) % 4)
    return json.loads(zlib.decompress(base64.urlsafe_b64decode(b), -15).decode("utf-8"))


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from kontrolli import check
    with open(sys.argv[1], encoding="utf-8-sig") as f:
        z = json.load(f)
    err, _ = check(z)
    if err:
        sys.exit("Fix these first (kontrolli.py):\n" + "\n".join("ERROR: " + e for e in err))
    s = encode(z)
    assert decode(s) == z
    print(BASE + "#q=" + s)
