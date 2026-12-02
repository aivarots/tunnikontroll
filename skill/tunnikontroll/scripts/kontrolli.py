# -*- coding: utf-8 -*-
"""Check a tunnikontroll quiz file: format and typography.

    python kontrolli.py quiz.json

ERROR = the teacher page would refuse it or students would see something wrong. WARN = read and decide.
Exit code 1 if there is any ERROR. Python 3, no packages. It does not check the maths: compute every
answer and distractor with code (sympy) separately.
"""
import json
import re
import sys

NBSP = "\u00a0"


def check(z):
    err, warn = [], []
    E, W = err.append, warn.append
    if not isinstance(z, dict):
        return ["the file is not a JSON object"], []
    if z.get("format") != "tunnikontroll/1":
        E('format must be "tunnikontroll/1"')
    if not isinstance(z.get("title"), str) or not z["title"].strip():
        E("title is missing")
    elif len(z["title"]) > 60:
        W("title is long (%d chars): it is shown on phones" % len(z["title"]))
    for f in ("level", "curriculum", "goals"):
        if not z.get(f):
            W("%s is empty: fill it (see formaat.md)" % f)
    m = z.get("minutes", 5)
    if not isinstance(m, (int, float)) or not 1 <= m <= 20:
        E("minutes must be 1–20")
    goals = z.get("goals") or []
    if not isinstance(goals, list) or not all(isinstance(g, str) for g in goals):
        E("goals must be a list of strings")
        goals = []
    for g in goals:
        if not g.startswith("Ma "):
            W('goal does not start with "Ma …": %r' % g)
    qs = z.get("questions")
    if not isinstance(qs, list) or not qs:
        E("questions missing")
        return err, warn
    if len(qs) > 20:
        E("more than 20 questions")
    if len(qs) != 6:
        W("%d questions: 6 is the norm for 5 minutes" % len(qs))
    used = set()
    for i, q in enumerate(qs, 1):
        n = "Q%d" % i
        g = q.get("goal")
        if g is not None:
            if not isinstance(g, int) or not 0 <= g < len(goals):
                E("%s: goal %r is not an index into goals" % (n, g))
            else:
                used.add(g)
        elif goals:
            W("%s: no goal" % n)
        vs = q.get("variants")
        if not isinstance(vs, list) or not vs:
            E("%s: variants missing" % n)
            continue
        if len(vs) > 5:
            E("%s: more than 5 versions" % n)
        if len(vs) != 3:
            W("%s: %d versions, 3 is the norm" % (n, len(vs)))
        qtexts = set()
        for j, v in enumerate(vs, 1):
            m = "%s.v%d" % (n, j)
            t = v.get("q")
            if not isinstance(t, str) or not t.strip():
                E("%s: question text missing" % m)
                continue
            if t in qtexts:
                E("%s: same text as another version" % m)
            qtexts.add(t)
            o, w = v.get("options"), v.get("why")
            if not isinstance(o, list) or not 2 <= len(o) <= 4 or not all(isinstance(x, str) and x.strip() for x in o):
                E("%s: options must be 2–4 non-empty strings" % m)
                continue
            if len(o) != 4:
                W("%s: %d options, 4 is the norm" % (m, len(o)))
            norm = [re.sub(r"\s+", " ", x.replace(NBSP, " ")).strip() for x in o]
            if len(set(norm)) != len(norm):
                E("%s: two options are the same: %s" % (m, norm))
            if not isinstance(w, list) or len(w) != len(o) or not all(isinstance(x, str) for x in w):
                E("%s: why must be a list of strings as long as options" % m)
            else:
                if w[0]:
                    W("%s: why[0] should be empty (it belongs to the right option)" % m)
                for k in range(1, len(w)):
                    if not w[k].strip():
                        W("%s: wrong option %d has no why" % (m, k + 1))
            if not v.get("explain"):
                W("%s: explain missing" % m)
            if len(t) > 220:
                W("%s: question is long (%d chars) for a phone and under a minute" % (m, len(t)))
            lens = [len(x) for x in norm]
            if max(lens) > 2 * max(3, sorted(lens)[1]) and lens[0] == max(lens):
                W("%s: the right option is much longer than the others — it stands out" % m)
            for s in [t] + o + (w if isinstance(w, list) else []) + [v.get("explain") or ""]:
                typo(m, s, E, W)
    for gi, g in enumerate(goals):
        if gi not in used:
            W("goal %d is not tested by any question: %r" % (gi, g))
    return err, warn


def typo(m, s, E, W):
    if not isinstance(s, str):
        return
    short = s if len(s) < 50 else s[:47] + "…"
    # a minus written as a hyphen: " - 3", "(-3", "= -x", "-5" at the start. Not "10-ga", "2-st" (case endings).
    if re.search(r"(^|[\s(=\[;{ ])-(?=[\d(a-zA-Z√])|[\s ]-[\s ]", s):
        E("%s: hyphen used as minus, use − (U+2212): %r" % (m, short))
    if re.search(r"\d\.\d", s) and not re.search(r"\d\.\d\.\d", s):
        W("%s: decimal point? Estonian uses a decimal comma: %r" % (m, short))
    if re.search(r"\\(frac|sqrt|cdot|le|ge|pi)\b|\$", s):
        E("%s: LaTeX in plain text: %r" % (m, short))
    if re.search(r"\*\*|\^", s):
        W("%s: ** or ^ — use ² ³ or write the power in words: %r" % (m, short))
    if re.search(r"[{\[\]]\s*-?\d+(,\d+)?\s*,\s*-?\d", s):
        W("%s: comma between elements of a set/interval? Use a semicolon: %r" % (m, short))
    if re.search(r"\d [=+−<>≤≥] [\d−x-z(]", s):
        W("%s: plain space inside a short formula — glue with no-break spaces (U+00A0): %r" % (m, short))


def main(path):
    with open(path, encoding="utf-8-sig") as f:
        try:
            z = json.load(f)
        except json.JSONDecodeError as e:
            print("ERROR: not valid JSON: %s" % e)
            return 1
    err, warn = check(z)
    for e in err:
        print("ERROR: " + e)
    for w in warn:
        print("WARN:  " + w)
    if not err:
        n = len(z["questions"])
        v = sum(len(q["variants"]) for q in z["questions"])
        print("OK: %d questions, %d versions. The maths is not checked here." % (n, v))
    return 1 if err else 0


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    sys.exit(main(sys.argv[1]))
