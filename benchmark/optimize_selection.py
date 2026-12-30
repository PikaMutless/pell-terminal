"""Ayrık kalibrasyon, doğrulama ve kilitli nihai deney."""

import argparse
import itertools
import math
import statistics as st
from collections import defaultdict
from random import Random

from core import SEED, features, selection
from experiment import Experiment

TARGETS = [
    32,
    64,
    128,
    240,
    255,
    256,
    257,
    320,
    512,
    1000,
    5000,
    10000,
    25000,
    50000,
    75000,
    90000,
    99999,
    100000,
    100001,
    110000,
    150000,
    250000,
    500000,
    1000000,
]
LEVELS = {"quick": 1, "standard": 2, "full": 3}


def boundary(B, d, q):
    # 4 S(n) = 2n(dn+q). En yakın tamsayıyı seç ve gerçek B'yi sakla.
    n = max(1, round((math.sqrt(q * q + 2 * d * (B - 0.5) ** 2) - q) / (2 * d)))
    return (d + q) // 2, d, n


def calibration(level):
    for b in TARGETS if level > 1 else TARGETS[::4]:
        for d, q in [(23, 43), (47, 315), (61, 4095)][:level]:
            c = boundary(b, d, q)
            yield "B hedefi " + str(b), c
    for a in (33, 36, 40):
        yield "B komşusu", (a, 23, 14743)
    for d in (47, 46, 9999)[:level]:
        for q in (4998 + d % 2, 5000 + d % 2, 5002 + d % 2):
            for n in [99999, 100000, 100001][:level]:
                yield "q ve N komşusu", ((d + q) // 2, d, n)
    for d in (1, 3, 5, 6, 23, 47, 46, 61, 9999):
        for j, q in enumerate((17, 225, 1001, 4001, 9997, 16383)[: 2 * level]):
            q -= 1 - d % 2
            if d + q > 20000:
                q = -q
            yield (
                "ölçek",
                ((d + q) // 2, d, [300, 3000, 15000, 30000, 120000, 400000][j]),
            )
    for n in [100, 1000, 10000, 100000, 1000000, 10000000][: level * 2]:
        for a, d in ((1, 47), (1, 9999)):
            yield "N mertebesi", (a, d, n)
    for c in ((2, 3, 1000), (1, 6, 1000), (4, 1, 100000), (1, 5, 500), (4, 3, 100000)):
        yield "kısa aile", c


def kernel(d):
    k = 2
    while k * k <= d:
        while d % (k * k) == 0:
            d //= k * k
        k += 1
    return d


def holdout(split, level):
    # d'nin karesiz çekirdeği veri kümeleri arasında ortak değildir.
    ds = {
        "doğrulama": [
            7,
            13,
            19,
            31,
            53,
            71,
            97,
            114,
            166,
            293,
            398,
            839,
            1357,
            2157,
            3871,
            6126,
            7945,
            9893,
        ],
        "nihai": [
            11,
            17,
            29,
            41,
            59,
            79,
            89,
            134,
            202,
            349,
            454,
            929,
            1663,
            2689,
            4253,
            6586,
            8627,
            9887,
        ],
    }[split]
    rng = Random(SEED + (1 if split == "nihai" else 0))
    exclude = {kernel(d) for _, (_, d, _) in calibration(3)}
    if split == "nihai":
        exclude.update(kernel(c[1]) for _, c in holdout("doğrulama", 3))
    for d in ds[:: 4 - level]:
        if kernel(d) in exclude:
            continue
        for j in range(2 + level):
            q = (
                rng.choice([1, 3, 5, 9])
                if j == 0
                else rng.randint(
                    *[(0, 0), (20, 400), (600, 4500), (4500, 9000), (9000, 18000)][j]
                )
            )
            q += (q - d) % 2
            if d + q > 20000 or j and rng.random() < 0.45:
                q = -q
            n = (
                rng.randint(300, 4000)
                if j == 0
                else rng.choice([200, 1500, 25000, 90000, 150000, 400000, 2000000])
                + rng.randint(1, 100)
            )
            if d * n + q >= 0:
                yield "bağımsız d", ((d + q) // 2, d, n)


def bycase(rows):
    result = defaultdict(dict)
    for r in rows:
        result[r["A"], r["d"], r["N"]][r["istenen"]] = r
    return result


def refine(rows, level):
    near = []
    for c, g in bycase(rows).items():
        for m1, m2 in [("scan+cheb", "lmm+cheb"), ("lmm+cheb", "squarefree")]:
            if all(g.get(m, {}).get("durum") == "OK" for m in (m1, m2)):
                near.append(
                    (abs(math.log(g[m1]["medyan_ms"] / g[m2]["medyan_ms"])), c, m1)
                )
    for _, (a, d, n), m in sorted(near)[: level * 4]:
        for k in (-1, 1):
            yield "yakın " + m, (a + k, d, max(1, n + k * max(1, n // 10)))


def fit(rows):
    candidates = {
        "single": [("single", b, 0, 0) for b in [8, 32, 64, 128, 256, 512, 1000, 5000]],
        "tree": [
            ("tree", b, q, n)
            for b, q, n in itertools.product(
                [16, 64, 256, 512, 1000],
                [200, 1000, 2500, 5000],
                [10000, 100000, 500000, 2000000],
            )
        ],
        "cost": [
            ("cost", 0, w, k)
            for w, k in itertools.product([1, 2, 3, 4, 6, 8], [2, 4, 6, 8, 12, 16, 24])
        ],
        "mixed": [
            ("mixed", b, w, k)
            for b, w, k in itertools.product(
                [8, 32, 64, 128, 256, 512], [1, 2, 3, 4, 6, 8], [2, 4, 6, 8, 12, 16, 24]
            )
        ],
    }
    data = []
    for g in bycase(rows).values():
        f = next(iter(g.values()))
        if f["dal"] != "pell":
            continue
        paths = {
            k.split("+")[0]: r["medyan_ms"]
            for k, r in g.items()
            if k in ("scan+cheb", "lmm+cheb", "squarefree") and r["durum"] == "OK"
        }
        if {"lmm", "squarefree"} <= paths.keys() and (
            f["B"] > 100000 or "scan" in paths
        ):
            data.append((f["B"], f["q"], f["N"], paths))
    if not data:
        raise RuntimeError("Kalibrasyon yok")

    def loss(rule):
        return sum(paths[selection.choose(b, q, n, rule)[0]] for b, q, n, paths in data)

    return {
        "old": selection.V1,
        **{name: min(rules, key=loss) for name, rules in candidates.items()},
    }


def gate(rows, chosen):
    groups = defaultdict(list)
    for (_, d, _), g in bycase(rows).items():
        if any(g.get(m, {}).get("durum") != "OK" for m in ("old", chosen)):
            return {"pass": False, "reason": "eksik eş"}
        groups[d].append(g["old"]["medyan_ms"] - g[chosen]["medyan_ms"])
    if len(groups) < 6:
        return {"pass": False, "reason": "d sayısı"}
    rng = Random(SEED)
    data = [(sum(v), len(v)) for v in groups.values()]
    sample = []
    for _ in range(2000):
        pairs = rng.choices(data, k=len(data))
        sample.append(sum(s for s, n in pairs) / sum(n for s, n in pairs))
    lo, hi = sorted(sample)[49], sorted(sample)[1949]
    return {
        "pass": lo > 0,
        "low_ms": lo,
        "high_ms": hi,
        "d": len(groups),
        "n": sum(n for _, n in data),
    }


def select(rows, rules):
    groups = list(bycase(rows).values())
    scores = {
        k: st.mean(g[k]["medyan_ms"] for g in groups)
        for k in rules
        if all(g.get(k, {}).get("durum") == "OK" for g in groups)
    }
    return min(scores, key=scores.get), scores


def optimize(e):
    level = LEVELS[e.meta["profil"]]
    initial = list(calibration(level))
    e.goal = (
        len(initial)
        + 8 * level
        + sum(len(list(holdout(k, level))) for k in ("doğrulama", "nihai"))
    )

    def batch(split, cases, rules):
        for name, c in cases:
            if e.meta["hedef_s"] and e.elapsed() >= e.meta["hedef_s"]:
                raise KeyboardInterrupt
            if features(c)["dal"] == "pell":
                e.case(split, name, c, rules)

    def rows(split):
        return [r for r in e.rows() if r["kume"] == split]

    batch("kaba", initial, {"old": selection.V1})
    batch("ince", refine(rows("kaba"), level), {"old": selection.V1})
    if "alternatif" not in e.meta:
        e.meta["alternatif"] = fit(rows("kaba") + rows("ince"))
        e.save("kalibrasyon")
    rules = e.meta["alternatif"]
    batch("doğrulama", holdout("doğrulama", level), rules)
    if "kilit" not in e.meta:
        k, scores = select(rows("doğrulama"), rules)
        e.meta.update(kilit=k, skor=scores, dogrulama=gate(rows("doğrulama"), k))
        e.save("kilitli")
    k = e.meta["kilit"]
    batch("nihai", holdout("nihai", level), {"old": selection.V1, "new": rules[k]})
    e.meta["nihai"] = gate(rows("nihai"), "new")
    e.meta["onay"] = e.meta["dogrulama"]["pass"] and e.meta["nihai"]["pass"]
    print(
        {
            key: e.meta[key]
            for key in ("alternatif", "kilit", "skor", "dogrulama", "nihai", "onay")
        }
    )
    e.save("analiz")
    from reporting import optimization

    e.finish(optimization)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--profile", choices=LEVELS, default="standard")
    parser.add_argument("--resume", action="store_true")
    parser.add_argument(
        "--minutes", type=float, help="Süre bütçesi, verilmezse tüm tasarım biter"
    )
    args = parser.parse_args()
    exp = Experiment(
        args.profile, True, args.resume, args.minutes * 60 if args.minutes else None
    )
    if args.minutes:
        exp.meta["hedef_s"] = args.minutes * 60
    try:
        optimize(exp)
    except KeyboardInterrupt:
        exp.stop()
    finally:
        exp.guard.close()
