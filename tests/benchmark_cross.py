"""Geliştirme ağacında iki seçici ve bağımsız referansı aynı girdilerde çaprazla."""

import json
import subprocess
import sys
from pathlib import Path
from itertools import islice

BASE = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BASE / "benchmark"))
from core import stream, oracle, run, verify, selection, features, blocked

with subprocess.Popen(
    ["node", str(BASE / "tests" / "solve.cjs")],
    stdin=subprocess.PIPE,
    stdout=subprocess.PIPE,
    text=True,
) as child:
    totals = {}
    for group, c in islice(stream(), 400):
        ref = oracle(c)
        f = features(c)
        opts = {"auto": {}, "old": {"version": 1}}
        if f["dal"] == "pell":
            for m in (
                "scan+cheb",
                "scan+pair",
                "filter",
                "jump",
                "lmm+cheb",
                "lmm+pair",
                "squarefree",
            ):
                if blocked(f, m):
                    continue
                if m in ("filter", "jump"):
                    opts[m] = {"classic": m}
                elif "+" in m:
                    src, gen = m.split("+")
                    opts[m] = {"source": src, "generator": gen}
                elif f["K"] < 100000:
                    opts[m] = {"source": m}
        for mode, options in opts.items():
            stats = {}
            label, py = run(c, mode, {"auto": selection.V2, "old": selection.V1}, stats)
            verify(c, py, ref)
            options["sampleLarge"] = ref[0] == "kısmi"
            print(json.dumps([*c, None, options]), file=child.stdin, flush=True)
            res = json.loads(child.stdout.readline())
            assert "error" not in res, (mode, c, res)
            if stats:
                assert res["source"] == stats["source"], (
                    mode,
                    c,
                    stats["source"],
                    res["source"],
                )
            if ref[0] == "kısmi":
                assert res["count"] == len(py) and all(
                    tuple(pair) == py[i] for i, pair in res["samples"]
                ), (mode, c)
            else:
                assert [tuple(pair) for pair in res["pairs"]] == list(py), (mode, c)
            totals[mode] = totals.get(mode, 0) + 1
    child.stdin.close()
print(sum(totals.values()), totals)
