"""Koşul dilimlerini bitmiş bir normal koşunun yerel verisinden yeniden çıkar."""

import sys
import argparse
import sqlite3
import json
import math
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "benchmark"))
from reporting import bycase, paired, band, avg, diff, fmt
from experiment import write_csv

cli = argparse.ArgumentParser()
cli.add_argument("folder", type=Path)
args = cli.parse_args()
folder = args.folder
db = sqlite3.connect(
    (folder / "checkpoint.sqlite").resolve().as_uri() + "?mode=ro", uri=True
)
data = list(
    bycase(
        r for (row,) in db.execute("SELECT data FROM history") for r in json.loads(row)
    ).values()
)
db.close()
detail = []
for a, b, field, label, f in [
    ("scan+cheb", "lmm+cheb", "B", "B", lambda r: r["B"]),
    ("lmm+cheb", "squarefree", "K", "K", lambda r: r["K"]),
    ("lmm+cheb", "squarefree", "u_bit", "u bit", lambda r: r["u_bit"]),
    ("lmm+cheb", "squarefree", "periyot", "L", lambda r: r["periyot"]),
    ("lmm+cheb", "squarefree", "R", "R", lambda r: r["R"]),
    (
        "lmm+cheb",
        "squarefree",
        "karesiz_sayisi",
        "bölen",
        lambda r: r["karesiz_sayisi"],
    ),
    ("scan+pair", "scan+cheb", "cheb", "yineleme", lambda r: r["cheb"]),
    ("lmm+pair", "lmm+cheb", "cheb", "yineleme", lambda r: r["cheb"]),
    ("old", "auto", "N", "N", lambda r: r["N"]),
    ("filter", "jump", "atlanan", "atlanan", lambda r: r["atlanan"]),
    ("old", "auto", "A", "A", lambda r: r["A"]),
    ("old", "auto", "d", "d", lambda r: r["d"]),
    ("lmm+cheb", "squarefree", "q", "q", lambda r: r["q"]),
    (
        "lmm+cheb",
        "squarefree",
        "tahmini_gecis",
        "tahmini geçiş",
        lambda r: r["tahmini_gecis"],
    ),
    ("old", "auto", "yogunluk", "yoğunluk", lambda r: r["yogunluk"]),
]:
    bins = {
        "B": [32, 256, 1000, 10000],
        "K": [100, 1000, 10000, 100000],
        "u_bit": [10, 50, 100, 200],
        "periyot": [10, 30, 100],
        "R": [16, 256, 1000, 5000],
        "karesiz_sayisi": [2, 4, 8, 16],
        "cheb": [0, 1, 5],
        "atlanan": [0, 1, 5],
        "A": [-1, 0],
        "d": [-1, 0],
        "q": [-1, 0, 1],
        "yogunluk": [0, 0.0001, 0.01],
        "tahmini_gecis": [1, 2, 10],
        "N": [10, 1000, 100000, 10000000],
    }[field]
    for lo, hi in zip([float("-inf")] + bins, bins + [float("inf")]):
        pairs = [(x, y) for x, y in paired(data, a, b) if lo < f(y) <= hi]
        if not pairs:
            continue
        n1 = sum(diff(x, y) < -band(x, y) for x, y in pairs)
        n2 = sum(diff(x, y) > band(x, y) for x, y in pairs)
        cond = (
            (str(lo) + " < " if math.isfinite(lo) else "")
            + label
            + (" ≤ " + str(hi) if math.isfinite(hi) else "")
        )
        detail.append(
            {
                "Koşul": cond,
                "Yöntem 1": a,
                "Yöntem 2": b,
                "Eş": len(pairs),
                "İlk ortalama (ms)": fmt(avg(x["medyan_ms"] for x, y in pairs)),
                "İkinci ortalama (ms)": fmt(avg(y["medyan_ms"] for x, y in pairs)),
                "İlk hızlı": n1,
                "Belirsiz": len(pairs) - n1 - n2,
                "İkinci hızlı": n2,
            }
        )
write_csv(folder / "Kosul_Dilimleri.csv", detail)
