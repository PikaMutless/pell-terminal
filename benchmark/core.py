"""Sabit yollar, matematiksel özellikler ve bağımsız sonuç denetimi."""

import json
import math
import sys
from pathlib import Path
from random import Random

ROOT = Path(__file__).resolve().parent
CONFIG = json.loads((ROOT / "test_cases.json").read_text(encoding="utf8"))
PACKED = (ROOT / "engine").is_dir()
sys.path.insert(0, str(ROOT / "engine" if PACKED else ROOT.parent / "python"))
sys.path.insert(0, str(ROOT / "engine" if PACKED else ROOT.parent / "tests/oracle"))
import pell
import selection
import reference

SEED = CONFIG["seed"]
FIXED = [
    "brute",
    "filter",
    "jump",
    "scan+pair",
    "scan+cheb",
    "lmm+pair",
    "lmm+cheb",
    "squarefree",
]
SPECIAL = {
    "Kapalı form": "closed",
    "Tüm toplamlar negatif": "negative",
    "Azalan dizi": "decreasing",
    "Azalan dizi · Karesiz bölenler": "descendingFree",
    "Çarpan çiftleri": "factor",
}
NAMES = {
    "Brute force": "brute",
    "Pell + filtre": "filter",
    "Pell + atlama": "jump",
    "Karesiz bölenler": "squarefree",
    **SPECIAL,
}


def case_list():
    for name, cases in CONFIG["cases"].items():
        for c in cases:
            yield name, tuple(c)


def stream():
    seen = set()
    rng = Random(SEED)
    base = list(case_list())
    for i in range(10**8):
        if i < len(base):
            name, c = base[i]
        else:
            d = rng.randint(1, 10000)
            a = rng.randint(-10000, 10000)
            n = rng.randint(1, 9) * 10 ** rng.choice([0, 1, 2, 3, 4, 5, 6, 8, 10])
            key = i % 16
            if key == 0:
                name, d = "sabit", 0
            elif key == 1:
                name, a = "q sıfır", rng.randint(-5000, 5000)
                d = 2 * a
            elif key == 2:
                name, d = "azalan", -d
            elif key == 3:
                name, d = "kare D", 2 * rng.randint(1, 70) ** 2
            elif key == 4:
                name, a, n, d = (
                    "negatif",
                    -abs(a) - 1 if abs(a) < 10000 else -10000,
                    1,
                    d,
                )
            elif key in (5, 6):
                name, d = "birim q", d | 1 if d < 10000 else 9999
                a = (d + rng.choice([-1, 1])) // 2
            elif key in (7, 8):
                name, d = "küçük birim", rng.choice([1, 3, 4, 6, 9, 12, 15, 24])
                a = rng.randint(-100, 100)
            elif key == 9:
                name, a = "sıfır A", 0
            elif key == 10:
                name, n = "eşik N", rng.choice([99999, 100000, 100001])
            elif key == 11:
                name, d, n = (
                    "çok aile",
                    rng.choice([1, 3, 47]),
                    rng.randint(1000, 10**9),
                )
                a = (d + rng.choice([45, 105, 315, 495, 525, 945, 1365])) // 2
            else:
                name = "katmanlı"
            c = a, d, n
        if c not in seen:
            seen.add(c)
            yield name, c


def features(c):
    a, d, n = c
    D, q = 2 * d, 2 * a - d
    f = dict(A=a, d=d, N=n, D=D, q=q, abs_q=abs(q), parite=q % 2)
    if not d or not q:
        return dict(f, dal="closed", kosul="d=0" if not d else "q=0")
    if d < 0:
        t=max(0,min(n,1+2*a//(-d)))
        return dict(f, dal="descendingFree" if t>=96 else "decreasing",
                    kosul="d<0, T≥96" if t>=96 else "d<0, T<96")
    if D * n + q < abs(q):
        return dict(f, dal="negative", kosul="Xmax<|q|")
    if math.isqrt(D) ** 2 == D:
        return dict(f, dal="factor", kosul="D kare")
    u, v = pell.temel_cozum(D)
    t = w = math.isqrt(D)
    i, j, L = 0, 1, 0
    while True:
        i = w * j - i
        j = (D - i * i) // j
        w = (t + i) // j
        L += 1
        if w == 2 * t:
            break
    B = min(v * abs(q), math.isqrt(4 * pell.kismi_toplam(a, d, n)) + 1)
    R = abs(q) // math.gcd(q, 2)
    divisors = pell.karesiz_bolenler(2 * abs(q))
    return dict(
        f,
        dal="pell",
        kosul="Pell, q " + ("tek" if q % 2 else "çift"),
        B=B,
        R=R,
        u=u,
        v=v,
        u_bit=u.bit_length(),
        v_bit=v.bit_length(),
        periyot=L,
        H_tahmin=sum(h for h in range(2, R + 1) if R % h == 0),
        K=sum(math.isqrt(n // s) for s in divisors),
        karesiz_sayisi=len(divisors),
        tahmini_gecis=math.log(2 * (D * n + q) / abs(q))
        / math.log(u + v * math.sqrt(D)),
    )


def methods(f, rules, opt):
    m = ["brute"]
    if f["dal"] == "pell":
        m += FIXED[1:]
        if not f["parite"]:
            m.append("standard+cheb")
        if opt and 100000 < f["B"] <= CONFIG["max_wide_B"]:
            m.append("wide+cheb")
    else:
        m.append(f["dal"])
    return m + list(rules)


def blocked(f, m):
    if m == "brute" and f["N"] > CONFIG["max_brute"]:
        return "N sınırı"
    if (
        m in ("filter", "jump", "scan+pair", "scan+cheb")
        and f["B"] > selection.SCAN_LIMIT
    ):
        return "B sınırı"
    if m == "squarefree" and f["K"] > CONFIG["max_squarefree"]:
        return "K sınırı"


def run(c, m, rules, stats=None, engine=pell):
    a, d, n = c
    if m == "squarefree":
        return "Karesiz bölenler", engine.karesiz_tara(a, d, n, 2 * a - d)
    if m in ("brute", "filter", "jump"):
        return engine.ara(a, d, n, m)
    opts = {}
    if m in rules:
        opts["rule"] = rules[m]
    elif "+" in m:
        src, gen = m.split("+")
        opts.update(
            source={"standard": "lmm", "wide": "scan"}.get(src, src),
            generator=gen,
            reduce=src != "standard",
        )
    if stats is not None:
        opts["stats"] = stats
    old = engine.BASLANGIC_SINIRI
    try:
        if m == "wide+cheb":
            engine.BASLANGIC_SINIRI = CONFIG["max_wide_B"]
        return engine.ara(a, d, n, "hybrid", **opts)
    finally:
        engine.BASLANGIC_SINIRI = old


def oracle(c):
    a, d, n = c
    if n <= 200000:
        return "bağımsız", list(map(tuple, reference.direct(a, d, n)))
    if not d or d == 2 * a:
        if a < 0:
            return "formül", []
        if not a or d:
            z = math.isqrt(a)
            count = n if z * z == a else 0

            def point(k):
                return k, z * k
        else:
            r = max(i for i in range(1, math.isqrt(a) + 1) if a % (i * i) == 0)
            s = a // (r * r)
            count = math.isqrt(n // s)

            def point(k):
                return s * k * k, r * s * k

        if count <= 10000:
            return "formül", [point(k + 1) for k in range(count)]
        return "kısmi", (
            count,
            {
                k: point(k + 1)
                for k in (0, 1, count // 3, count // 2, count - 2, count - 1)
            },
        )
    if d < 0:
        return "bağımsız", list(map(tuple, reference.direct(a, d, min(n, 20001))))
    return ("bağımsız" if n <= 1000000 else "çapraz"), list(
        map(tuple, reference.expected(a, d, n))
    )


def verify(c, rows, ref):
    a, d, n = c
    kind, data = ref
    if kind == "kısmi":
        count, points = data
        if len(rows) != count or any(rows[i] != p for i, p in points.items()):
            raise ValueError("Kısmi doğrulama")
        pairs = points.values()
    else:
        if len(rows) != len(data) or any(x != y for x, y in zip(rows, data)):
            raise ValueError("Çiftler farklı")
        pairs = rows
    prev = 0
    for j, k in pairs:
        if not prev < j <= n or k < 0 or 2 * k * k != j * (2 * a + (j - 1) * d):
            raise ValueError("Sıra, aralık veya denklem")
        prev = j
