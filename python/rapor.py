"""Depo kökünde python3 python/rapor.py ile Markdown tablolarını üret."""
import platform
import sys
from pathlib import Path
from statistics import median
from time import perf_counter_ns

from pell import solve

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tests"))
from oracle.reference import expected

cases = [(1, 47, 100000), (1, 9999, 100000),
         (1, 47, 10**11), (1, 9999, 10**11),
         (2, 3, 10**11), (4, 3, 10**11)]
labels = {"brute": "Tam tarama", "filter": "Filtre", "jump": "Atlama",
          "scan/pair": "Tarama + Pell", "scan/cheb": "Tarama + Chebyshev",
          "lmm/pair": "LMM + Pell", "lmm/cheb": "LMM + Chebyshev",
          "auto": "Otomatik"}
paths = {"scan": "tarama", "lmm": "LMM", "squarefree": "karesiz bölenler"}


def measure(args, mode, ref):
    source, _, generator = mode.partition("/")
    stats = {}
    method = mode if mode in ("jump", "filter", "brute") else "hybrid"
    options = dict(source=source, generator=generator or "cheb", stats=stats)
    # Her çağrının tüm satırlarını sürenin dışında denetle.
    start = perf_counter_ns()
    result = solve(*args, method, **options)
    elapsed = perf_counter_ns() - start
    if result != ref:
        raise AssertionError((args, mode))
    if source in ("scan", "lmm") and stats["source"] != source:
        raise AssertionError(stats)
    return elapsed, stats


def benchmark(args):
    A, d, N = args
    ref = list(map(tuple, expected(*args)))
    modes = ["filter", "jump", "lmm/pair", "lmm/cheb", "auto"]
    if N <= 100000:
        modes.insert(0, "brute")
    if d == 3:
        modes += ["scan/pair", "scan/cheb"]
    samples = {mode: [] for mode in modes}
    counts = {}
    for mode in modes:
        elapsed, stats = measure(args, mode, ref)
        counts[mode] = 20 if elapsed < 2_000_000 else 1
        if mode == "auto":
            selected = paths[stats["source"]]
    for i in range(9):
        for mode in modes[i % len(modes):] + modes[:i % len(modes)]:
            count = counts[mode]
            samples[mode].append(sum(measure(args, mode, ref)[0]
                                     for _ in range(count)) / count / 1000)
    return len(ref), selected, {m: median(v) for m, v in samples.items()}, counts


def fmt(value):
    if value <= 0:
        return "Ölçüm çözünürlüğünün altında"
    mantissa, exponent = f"{value / 1000:.3e}".split("e")
    power = str(int(exponent)).translate(str.maketrans("0123456789-", "⁰¹²³⁴⁵⁶⁷⁸⁹⁻"))
    return mantissa.rstrip("0").rstrip(".").replace(".", ",") + " × 10" + power


print("## Python yöntemlerinin süre karşılaştırması\n")
print(f"{platform.system()} {platform.machine()}, Python {platform.python_version()}. "
      "Süreler bir çağrı için milisaniye (ms) cinsindendir. "
      "Her yöntem bir kez ısıtıldı. Dokuz grupta çalışma sırası döndürüldü. "
      "Isınması 2 × 10⁰ ms altında kalan yöntemlerde grup başına 20, diğerlerinde bir çağrı yapıldı. "
      "Tablolar grup ortalamalarının medyanını gösterir. "
      "Her çağrının sıralı çiftleri süre dışında tests/oracle/reference.py ile karşılaştırıldı. "
      "N = 100.000 için referans terimleri tek tek toplar. N = 10¹¹ için referans ile eski yedek aynı karesiz bölen özelliğini kullanır.\n")
results = [benchmark(args) for args in cases]
print("### Uçtan uca süreler (ms)\n")
print("| (A, d, N) | Çift | Tam tarama | Filtre | Atlama | Otomatik | Otomatik seçim | Atlama / otomatik |")
print("|---|---:|---:|---:|---:|---:|---|---:|")
for args, (size, selected, t, counts) in zip(cases, results):
    print(f"| {args} | {size} | {fmt(t['brute']) if 'brute' in t else '—'} | "
          f"{fmt(t['filter'])} | {fmt(t['jump'])} | {fmt(t['auto'])} | {selected} | "
          f"{format(t['jump']/t['auto'],'.3g').replace('.',',')}× |")
print("\nOran 1’in üzerindeyse otomatik yol daha kısa sürmüştür. "
      "İlk dört satırda filtre ve atlama aynı karesiz bölen yordamına geçer. "
      "Bu satırlardaki süre farkı modüler atlamanın etkisini ölçmez.\n")
print("### Başlangıç bulma ve aile üretme seçenekleri (ms)\n")
print("| (A, d, N) | Tarama + Pell | Tarama + Chebyshev | LMM + Pell | LMM + Chebyshev |")
print("|---|---:|---:|---:|---:|")
for args, (_, _, t, _) in zip(cases, results):
    print(f"| {args} | " + " | ".join(fmt(t[m]) if m in t else "—" for m in
          ("scan/pair", "scan/cheb", "lmm/pair", "lmm/cheb")) + " |")
print("\nSatır içinde aynı üreticiyle başlangıç yöntemini, aynı başlangıç yöntemiyle üreticiyi karşılaştırın. "
      "Tüm süreler hazırlığı ve son doğrulamayı içerir. Çizgi, büyük N için tam taramanın veya B > 100.000 için başlangıç taramasının atlandığını gösterir.\n")
for args, (_, _, t, _) in zip(cases[:4],results[:4]):
    faster = "daha kısa" if t["lmm/cheb"] < t["jump"] else "daha uzun"
    print(f"- {args} için LMM + Chebyshev {fmt(t['lmm/cheb'])} ms, karesiz bölenler "
          f"{fmt(t['jump'])} ms sürdü. LMM + Chebyshev bu girdide {faster} sürdü.")
print("\nTekrar sayıları grup başınadır.\n")
for args, (_, _, _, counts) in zip(cases, results):
    singles = [labels[m] for m, count in counts.items() if count == 1]
    print(f"- {args} için " + (", ".join(singles) + " birer çağrı, kalanlar 20 çağrı." if singles else "tüm yollar 20 çağrı."))
print("\nYeniden üretmek için depo kökünde `python3 python/rapor.py` çalıştırın.")
