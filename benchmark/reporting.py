"""Yalnız tamamlanmış, eşleşen girdileri özetle. Her girdi tek oy."""

import math
import statistics as st
from collections import Counter, defaultdict
from html import escape

from core import ROOT, FIXED, selection
from experiment import write_csv
from measure import RES
from optimize_selection import bycase

RAW = "01_Ham_Test_Sonuclari.csv"
OPT = "00_01_Esik_Optimizasyonu_Ham_Veriler.csv"
PAIRS = [
    ("brute", "filter"),
    ("filter", "jump"),
    ("scan+cheb", "lmm+cheb"),
    ("wide+cheb", "lmm+cheb"),
    ("standard+cheb", "lmm+cheb"),
    ("lmm+cheb", "squarefree"),
    ("scan+pair", "scan+cheb"),
    ("lmm+pair", "lmm+cheb"),
]


def fmt(x):
    return f"{x:.3e}" if x is not None else ""


def avg(xs):
    data = list(xs)
    return st.mean(data) if data else None


def ratio(a, b):
    return a / b if a is not None and b and b > RES else None


def export(e, rows):
    first = "kume grup_adi A d N D q istenen gercek gerekce durum denetim cozum".split()
    columns = first + sorted(set().union(*(r.keys() for r in rows)) - set(first))
    write_csv(e.folder / (OPT if e.opt else RAW), rows, columns)


def ok(r):
    return r.get("durum") == "OK" and r["medyan_ms"] > RES


def ranking(g):
    # Kaynak sınırındaki yollar dahil eksik deney, kazanan üretmez.
    fixed = [
        r
        for k, r in g.items()
        if k in FIXED or k in ("standard+cheb", "wide+cheb", r["dal"])
    ]
    if len(fixed) < 2 or not all(ok(r) and r["gercek"] == r["istenen"] for r in fixed):
        return "eksik", None
    first, *rest = sorted(fixed, key=lambda r: r["medyan_ms"])
    method = first["gercek"]
    if any(
        first["medyan_ms"] + first["belirsizlik_ms"]
        >= r["medyan_ms"] - r["belirsizlik_ms"]
        for r in rest
    ):
        method = "belirsiz"
    return method, first["medyan_ms"]


def paired(groups, a, b):
    for g in groups:
        if ok(g.get(a, {})) and ok(g.get(b, {})):
            x, y = g[a], g[b]
            if (a in FIXED and x["gercek"] != a) or (b in FIXED and y["gercek"] != b):
                continue
            yield x, y


def diff(x, y):
    return x["medyan_ms"] - y["medyan_ms"]


def band(x, y):
    return x["belirsizlik_ms"] + y["belirsizlik_ms"]


def table(groups):
    lines = [
        "| Sabit karşılaştırma | Eş | İlk ms | İkinci ms | İlk hızlı | Belirsiz | İkinci hızlı |",
        "|---|---:|---:|---:|---:|---:|---:|",
    ]
    for a, b in PAIRS:
        pairs = list(paired(groups, a, b))
        if pairs:
            x = sum(diff(u, v) < -band(u, v) for u, v in pairs)
            y = sum(diff(u, v) > band(u, v) for u, v in pairs)
            lines.append(
                f"| {a} / {b} | {len(pairs)} | {fmt(avg(u['medyan_ms'] for u, v in pairs))} | {fmt(avg(v['medyan_ms'] for u, v in pairs))} | {x} | {len(pairs) - x - y} | {y} |"
            )
    return "\n".join(lines)


def intro(e, rows):
    meta = e.meta
    hw = meta["donanim"]
    return f"""Kaynak commit `{meta["commit"]}`, motor SHA-256 `{meta["motor"]}`. Yerel değişiklik kaydı {meta["degisiklik"]}. Koşu `{meta["id"]}` ({meta["profil"]}), tohum {meta["tohum"]}.

{hw["cpu"]}, {hw["mimari"]}, {hw["fiziksel"]} fiziksel ve {hw["mantiksal"]} mantıksal çekirdek, {hw["RAM_bayt"]} bayt RAM, {hw["sistem"]}, {hw["ortam"]} {hw["python"]}. Tek hesap işçisi. {meta["baslangic"]} – {meta["bitis"]}. Deney {fmt(meta["sure_ms"])} ms sürdü.

{len(e.ids)} girdi, {len(rows)} yöntem kaydı, {sum(r.get("grup", 0) for r in rows)} zaman grubu, {sum(r.get("grup", 0) * r.get("tekrar", 0) for r in rows)} zamanlanan çağrı. Durumlar {dict(e.status)}.

Bir ısıtma ve dönüşümlü sırada yedi grup kullanıldı. Grup başına çağrı sayısı donanım profilinde sabit, diğerlerinde kısa çağrılar için 512'ye kadar çıkar. Her girdinin grup medyanı bir oy alır. Süreler ms. ±max(saat çözünürlüğü, 2 MAD) bantları çakışırsa üstünlük belirsizdir. Aynı cihaz üzerinde farklı zamanlardaki yük ve frekans değişimleri giderilemez. Aşamalar, sayaçlar, Python ayırıcı tepe belleği ve referans ayrı koşulardadır. Eşler yalnız tam denetlenmiş ve tamamlanmış ölçümlerdir. LIMIT önceden konmuş kapsam sınırıdır.
"""


def plot(path, title, xlabel, ylabel, series, logx=True, logy=True):
    colors = [
        "#1557b0",
        "#bc5120",
        "#13755b",
        "#6539a1",
        "#715021",
        "#394451",
        "#c63366",
        "#178290",
        "#83221d",
        "#000",
    ]
    out = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="880" height="515" viewBox="0 0 880 515">',
        '<rect width="100%" height="100%" fill="white"/><g font-family="sans-serif" font-size="13" fill="#1a2943">',
    ]

    def label(x, y, t):
        out.append(f'<text x="{x}" y="{y}">{escape(str(t))}</text>')

    label(25, 25, title)
    label(90, 50, ylabel + (" · log₁₀" if logy else ""))
    label(330, 500, xlabel + (" · log₁₀" if logx else ""))

    def transform(x, y):
        return math.log10(x) if logx else x, math.log10(y) if logy else y

    data = [
        (
            k,
            [
                transform(x, y)
                for x, y in pts
                if (x > 0 or not logx) and (y > 0 or not logy)
            ],
        )
        for k, pts in series.items()
    ]
    points = [p for _, pts in data for p in pts]
    if points:
        xs, ys = zip(*points)
        x0, y0 = math.floor(min(xs)), math.floor(min(ys))
        w, h = max(1, math.ceil(max(xs)) - x0), max(1, math.ceil(max(ys)) - y0)
        for i in range(6):
            x, y = 90 + i * 118, 450 - i * 76
            out.append(f'<path d="M{x} 70V450 M90 {y}H680" stroke="#dce4ec"/>')
            label(
                x - 14,
                472,
                f"{10 ** (x0 + w * i / 5):.1e}" if logx else f"{x0 + w * i / 5:.2g}",
            )
            label(
                12,
                y + 3,
                f"{10 ** (y0 + h * i / 5):.1e}" if logy else f"{y0 + h * i / 5:.3g}",
            )
        for j, (k, pts) in enumerate(data):
            color = colors[j % len(colors)]
            out.append(f'<circle cx="709" cy="{87 + 22 * j}" r="5" fill="{color}"/>')
            label(720, 91 + 22 * j, k)
            for x, y in pts:
                out.append(
                    f'<circle cx="{90 + 590 * (x - x0) / w:.1f}" cy="{450 - 380 * (y - y0) / h:.1f}" r="3.2" fill="{color}" opacity=".68"/>'
                )
    else:
        label(260, 260, "Yeterli karşılaştırılabilir ölçüm yok")
    path.write_text("".join(out) + "</g></svg>", encoding="utf8")


def rule_text(rule):
    mode, b, w, k = rule
    if mode in ("cost", "mixed"):
        return {
            "scan+cheb": f"B≤{b} veya B≤min(100000,{w}R,{k}⌊√N⌋)",
            "lmm+cheb": f"B>{b}, (B>{w}R veya B>100000), {w}R≤{k}⌊√N⌋",
            "squarefree": f"B>{b}, min(B′,{w}R)>{k}⌊√N⌋ (B′=B, B>100000 ise ∞)",
        }
    direct = f"B>100000, |q|>{w}, N≤{k}" if mode != "single" else "yalnız PQa bütçesi"
    return {
        "scan+cheb": f"B≤{b}",
        "lmm+cheb": f"B>{b}, doğrudan koşul yok",
        "squarefree": direct,
    }


def optimization(e):
    rows = list(e.rows())
    export(e, rows)
    meta = e.meta
    rule = meta["alternatif"][meta["kilit"]]
    folder = e.folder
    cal = list(bycase(r for r in rows if r["kume"] in ("kaba", "ince")).values())
    final = list(bycase(r for r in rows if r["kume"] == "nihai").values())
    comparisons = []
    boundaries = [
        0,
        64,
        256,
        1000,
        5000,
        25000,
        75000,
        99999,
        100000,
        100001,
        150000,
        500000,
        1000000,
        10**16,
    ]
    for a, b in PAIRS:
        data = list(paired(cal, a, b))
        for low, high in zip(boundaries, boundaries[1:]):
            pts = [(x, y) for x, y in data if low < x["B"] <= high]
            if not pts:
                continue
            first = sum(diff(x, y) < -band(x, y) for x, y in pts)
            second = sum(diff(x, y) > band(x, y) for x, y in pts)

            def side(items):
                n1 = sum(diff(x, y) < -band(x, y) for x, y in items)
                n2 = sum(diff(x, y) > band(x, y) for x, y in items)
                if not items:
                    return ""
                return f"{a} {n1}, {b} {n2}, belirsiz {len(items) - n1 - n2}"

            comparisons.append(
                {
                    "Yöntem 1": a,
                    "Yöntem 2": b,
                    "Değişken": f"{low}<B≤{high}",
                    "Mevcut sınır": "B≤256"
                    if a == "scan+cheb"
                    else "B>100000, |q|>5000, N≤100000"
                    if b == "squarefree"
                    else "sabit deney",
                    "Alt bölge": side([(x, y) for x, y in data if x["B"] <= low]),
                    "Üst bölge": side([(x, y) for x, y in data if x["B"] > high]),
                    "Öneri": rule_text(rule)["lmm+cheb"]
                    if b in ("squarefree", "lmm+cheb")
                    and a != "standard+cheb"
                    and a != "lmm+pair"
                    else "bağımsız teknik",
                    "Test": len(pts),
                    "İlk hızlı": first,
                    "İkinci hızlı": second,
                    "Belirsiz": len(pts) - first - second,
                    "Fark (ms)": fmt(avg(diff(x, y) for x, y in pts)),
                    "Bant toplamı (ms)": fmt(avg(band(x, y) for x, y in pts)),
                    "Gerekçe": "Komşu B dilimleri, farklı R ve N. Evrensel kesişim varsayılmadı.",
                }
            )
    write_csv(folder / "00_02_Yontem_Gecis_Sinirlari.csv", comparisons)
    changes = []
    for g in final:
        old, new = g["old"], g["new"]
        win, den = ranking(g)
        good = ok(old) and ok(new)
        changes.append(
            {
                "Koşul": f"A={old['A']} d={old['d']} N={old['N']}",
                "Test": 1,
                "Eski": old.get("gercek"),
                "Yeni": new.get("gercek"),
                "Eski ortalama (ms)": fmt(old.get("ortalama_ms")),
                "Yeni ortalama (ms)": fmt(new.get("ortalama_ms")),
                "Eski / yeni": ratio(old["medyan_ms"], new["medyan_ms"])
                if good
                else None,
                "Aday farkı": new["aday"] - old["aday"] if good else None,
                "Pell farkı": new["pell"] - old["pell"] if good else None,
                "Kazanan": win,
                "Seçim başarısı (%)": 100 * int(win == new.get("gercek"))
                if good and win not in ("eksik", "belirsiz")
                else None,
                "Eski maliyet": ratio(old.get("medyan_ms"), den),
                "Yeni maliyet": ratio(new.get("medyan_ms"), den),
                "Doğruluk": old["durum"] + "/" + new["durum"],
            }
        )
    write_csv(folder / "00_03_Eski_Yeni_Secim_Mekanizmasi.csv", changes)
    grouped = defaultdict(list)
    for g in final:
        r = g["new" if meta["onay"] else "old"]
        if ok(r):
            grouped[r["gercek"]].append(r)
    summary = []
    used = rule if meta["onay"] else selection.V1
    for name, condition in rule_text(used).items():
        items = grouped[name]
        summary.append(
            {
                "Matematiksel koşul": "d>0, q≠0, X≥|q|, D kare değil",
                "Seçilen yöntem": name,
                "Geçiş sınırı": condition,
                "Seçim gerekçesi": {
                    "lmm+cheb": "Başlangıç taramasından kaçın",
                    "scan+cheb": "Kısa çift y araması",
                    "squarefree": "İndisleri doğrudan dene",
                }[name],
                "Ortalama süre (ms)": fmt(avg(r["medyan_ms"] for r in items)),
                "Ortalama aday sayısı": avg(r["aday"] for r in items),
                "Test sayısı": len(items),
            }
        )
    write_csv(folder / "00_04_Nihai_Yontem_Secim_Kosullari.csv", summary)
    graphs = []

    def add(title, x, y, data, **kw):
        file = f"grafik{len(graphs) + 1}.svg"
        plot(folder / file, title, x, y, data, **kw)
        graphs.append(f"![{title}]({file})")

    for title, x, names in [
        ("Başlangıç arama sınırı", "B", ["scan+cheb", "wide+cheb", "lmm+cheb"]),
        ("Üst sınır", "N", ["brute", "jump", "lmm+cheb", "squarefree"]),
        ("Temel birim", "u_bit", ["scan+cheb", "lmm+cheb", "squarefree"]),
        ("Karesiz bölenler ve Pell", "K", ["squarefree", "lmm+cheb", "scan+cheb"]),
    ]:
        add(
            title,
            x,
            "Toplam süre (ms)",
            {
                m: [(g[m][x], g[m]["medyan_ms"]) for g in cal if ok(g.get(m, {}))]
                for m in names
            },
        )
    cross = [
        (x["B"], x["medyan_ms"] / y["medyan_ms"])
        for x, y in paired(cal, "scan+cheb", "lmm+cheb")
    ]
    add(
        "Tarama / LMM, eşitlik 1",
        "B",
        "Süre oranı",
        {"oran": cross, "eşitlik": [(x, 1) for x, y in cross]},
    )
    add(
        "Nihai seçim",
        "N",
        "Toplam süre (ms)",
        {
            m: [(g[m]["N"], g[m]["medyan_ms"]) for g in final if ok(g[m])]
            for m in ["old", "new"]
        },
    )
    wins = defaultdict(list)
    for g in cal + final:
        w, _ = ranking(g)
        r = g["old"]
        wins[w].append((r["R"], r["B"]))
    add("Ayırt edilebilen sabit yollar", "R", "B", wins)

    def stats(data):
        return ", ".join(
            f"{k} = {fmt(v) if k.endswith('_ms') else v}" for k, v in data.items()
        )

    scores = Counter(ranking(g)[0] for g in final)
    fair = [
        g
        for g in final
        if ranking(g)[0] not in ("eksik", "belirsiz") and ok(g["new"]) and ok(g["old"])
    ]
    wins = {
        m: sum(g[m]["gercek"] == ranking(g)[0] for g in fair) for m in ("old", "new")
    }
    eq = list(paired(final, "old", "new"))
    better = sum(diff(x, y) > band(x, y) for x, y in eq)
    worse = sum(diff(x, y) < -band(x, y) for x, y in eq)
    out = f"""# Yöntem seçimi optimizasyonu

{intro(e, rows)}

## Karar

Kalibrasyon sonrası adaylar {meta["alternatif"]}. Doğrulama ortalamaları (ms) {", ".join(k + " " + fmt(v) for k, v in meta["skor"].items())}.
Kilitlenen aday **{meta["kilit"]}**, kural {rule}. Doğrulama için {stats(meta["dogrulama"])}. Nihai test için {stats(meta["nihai"])}. Python uygulama kapısı **{meta["onay"]}**.

Nihai kümede {len(changes)} eş. Eski ve yeni girdi medyanlarının ortalaması sırasıyla {fmt(avg(x["medyan_ms"] for x, y in paired(final, "old", "new")))} ve {fmt(avg(y["medyan_ms"] for x, y in paired(final, "old", "new")))} ms. Kural değişimi yalnız iki kapı geçildiğinde önerilir.

Girdi bazında yeni yöntem {better}, eski yöntem {worse} kez ayırt edilebilir ölçüde hızlıydı. {len(eq) - better - worse} eş belirsizdi. Sabit yöntem yarışında {scores["eksik"]} eksik ve {scores["belirsiz"]} belirsiz vaka vardı. {len(fair)} eksiksiz ve ayırt edilebilir girdide eski kural {wins["old"]}, yeni kural {wins["new"]} kez en hızlı yolu seçti. Bu iki başarı sayısı ortalama süre iyileşmesinden farklı bir soruyu yanıtlar. 00_04 yalnız nihai girdileri özetler. Örnek sayısı sıfır olduğunda ortalama hücreleri boş kalır.

{(ROOT / "protocol.md").read_text(encoding="utf8")}

## Kalibrasyon ve yakın bölgeler

{table(cal)}

{(ROOT / "model.md").read_text(encoding="utf8")}

## Grafikler

{chr(10).join(graphs)}
"""
    (folder / "YONTEM_SECIM_OPTIMIZASYON_RAPORU.md").write_text(out, encoding="utf8")


def grouped(rows, *keys):
    data = defaultdict(list)
    for r in rows:
        data[tuple(r.get(k) for k in keys)].append(r)
    return data


def mean_field(rs, key):
    return avg(r[key] for r in rs if r.get(key) is not None)


def accuracy(rs):
    good = sum(r["durum"] == "OK" for r in rs)
    bad = sum(r["durum"] == "FAIL" and r.get("denetim") != "kısmi" for r in rs)
    return good, bad, 100 * good / (good + bad) if good + bad else None


def method_summary(rows):
    for (method,), all_rows in grouped(rows, "istenen").items():
        rs = [r for r in all_rows if ok(r)]
        times = [r["medyan_ms"] for r in rs]
        success, failed, rate = accuracy(all_rows)
        yield {
            "Yöntem": method,
            "Test sayısı": len(all_rows),
            "Başarılı test sayısı": success,
            "Başarısız test sayısı": failed,
            "Diğer": len(all_rows) - success - failed,
            "Ortalama süre (ms)": fmt(avg(times)),
            "Medyan süre (ms)": fmt(st.median(times) if times else None),
            "Minimum süre (ms)": fmt(min(times, default=None)),
            "Maksimum süre (ms)": fmt(max(times, default=None)),
            "Standart sapma (ms)": fmt(st.stdev(times) if len(times) > 1 else None),
            "Ortalama aday sayısı": mean_field(rs, "aday"),
            "Ortalama Pell geçişi": mean_field(rs, "pell"),
            "Ortalama karekök işlemi": mean_field(rs, "kok"),
            "Ortalama LMM iterasyonu": mean_field(rs, "pqa"),
            "Ortalama Chebyshev iterasyonu": mean_field(rs, "cheb"),
        }


def normal(e):
    rows = list(e.rows())
    export(e, rows)
    groups = bycase(rows)
    folder = e.folder
    summary = list(method_summary(rows))
    write_csv(folder / "02_Yontem_Performans_Ozeti.csv", summary)
    decisions, comparisons, results = [], [], []
    ranks = Counter()
    losses = []
    successes = eligible = 0
    for c, g in groups.items():
        winner, den = ranking(g)
        auto = g["auto"]
        good = ok(auto)
        if good:
            ranks[winner] += 1
        matched = good and winner not in ("eksik", "belirsiz")
        if matched:
            eligible += 1
            successes += auto["gercek"] == winner
        if good and den:
            losses.append(auto["medyan_ms"] / den)
        auto.update(
            kazanan=winner,
            eslesme=int(winner == auto.get("gercek")) if matched else None,
        )
        for m, r in g.items():
            comparisons.append(
                {
                    "A": c[0],
                    "d": c[1],
                    "N": c[2],
                    "Yöntem": m,
                    "Gerçek yol": r.get("gercek"),
                    "Durum": r["durum"],
                    "Medyan (ms)": fmt(r.get("medyan_ms")),
                    "Aday": r.get("aday"),
                    "Pell": r.get("pell"),
                    "PQa": r.get("pqa"),
                    "Chebyshev": r.get("cheb"),
                    "Kazanan": winner if good else "",
                    "Seçim maliyet oranı": ratio(r.get("medyan_ms"), den)
                    if m in ("auto", "old") and ok(r)
                    else None,
                }
            )
    valid = [g["auto"] for g in groups.values() if ok(g["auto"])]
    for (cond, group, method), rs in grouped(
        valid, "kosul", "grup_adi", "gercek"
    ).items():
        score = mean_field(rs, "eslesme")
        decisions.append(
            {
                "Matematiksel koşul": cond,
                "Girdi grubu": group,
                "Seçilen yöntem": method,
                "Seçilme gerekçesi (ilk örnek)": rs[0]["gerekce"],
                "Test sayısı": len(rs),
                "Ortalama süre (ms)": fmt(mean_field(rs, "medyan_ms")),
                "Medyan süre (ms)": fmt(st.median(r["medyan_ms"] for r in rs)),
                "Ortalama aday": mean_field(rs, "aday"),
                "Ortalama geçiş": mean_field(rs, "pell"),
                "Ortalama isqrt": mean_field(rs, "kok"),
                "Ortalama PQa": mean_field(rs, "pqa"),
                "En hızlı uygulanabilir yöntem (mod)": Counter(
                    r["kazanan"] for r in rs
                ).most_common(1)[0][0],
                "Ayırt edilen": sum(r["eslesme"] is not None for r in rs),
                "Adaptif başarı (%)": 100 * score if score is not None else None,
            }
        )
    write_csv(
        folder / "03_Kosullara_Gore_Yontem_Secimi.csv",
        decisions,
        None if decisions else ["Matematiksel koşul", "Girdi grubu", "Seçilen yöntem"],
    )
    write_csv(folder / "04_Algoritma_Karsilastirmasi.csv", comparisons)
    for (cond, m), all_rows in grouped(rows, "kosul", "istenen").items():
        rs = [r for r in all_rows if ok(r)]
        pairs = [
            (groups[r["A"], r["d"], r["N"]]["brute"], r)
            for r in rs
            if ok(groups[r["A"], r["d"], r["N"]]["brute"])
        ]
        speed = ratio(
            avg(x["medyan_ms"] for x, y in pairs), avg(y["medyan_ms"] for x, y in pairs)
        )
        good, bad, rate = accuracy(all_rows)
        results.append(
            {
                "İncelenen koşul": cond,
                "Kullanılan yöntem": m,
                "Test sayısı": good + bad,
                "Ortalama süre (ms)": fmt(mean_field(rs, "medyan_ms")),
                "Ortalama aday": mean_field(rs, "aday"),
                "Ortalama geçiş": mean_field(rs, "pell"),
                "Brute eşleri": len(pairs),
                "Brute force'a göre hız oranı": round(speed, 4) if speed else None,
                "Doğruluk (%)": rate,
            }
        )
    write_csv(folder / "05_TUBITAK_Rapor_Tablolari.csv", results)
    good, bad, rate = accuracy(rows)
    desc = [
        f"| {r['Yöntem']} | {r['Başarılı test sayısı']} | {r['Başarısız test sayısı']} | {r['Diğer']} | {r['Ortalama süre (ms)']} | {r['Ortalama aday sayısı'] or 0:.2f} | {r['Ortalama Pell geçişi'] or 0:.2f} |"
        for r in summary
    ]
    paired_auto = list(paired(groups.values(), "old", "auto"))
    conditions = Counter(r["gercek"] for r in valid)
    verified = Counter(r["denetim"] for r in rows if r["durum"] == "OK")
    worst = sorted(
        [
            (g["auto"]["medyan_ms"] / den, c, g["auto"]["gercek"], w)
            for c, g in groups.items()
            for w, den in [ranking(g)]
            if w not in ("eksik", "belirsiz")
            and ok(g["auto"])
            and w != g["auto"]["gercek"]
        ],
        reverse=True,
    )[:5]
    stages = [
        "| Sabit yol | Arama | Üretim | Modüler kontrol | Son doğrulama |",
        "|---|---:|---:|---:|---:|",
    ]
    for (m,), items in grouped((r for r in rows if ok(r)), "istenen").items():
        stages.append(
            "| "
            + m
            + " | "
            + " | ".join(
                fmt(mean_field(items, k + "_ms"))
                for k in ("arama", "uretim", "moduler", "dogrulama")
            )
            + " |"
        )
    report = f"""# Pell Terminal kapsamlı deney raporu

{intro(e, rows)}
## Doğruluk

Tam kontrolde {good} başarılı, {bad} hatalı yöntem sonucu. Tam doğruluk yüzdesi {rate if rate is not None else "hesaplanamadı"}. Başarılı kontroller {dict(verified)}. Kısmi kontroller {e.status["PARTIAL"]}. Diğer durumlar ve sınır nedenleri TEST_HATALARI.log dosyasındadır.

Bağımsız referans küçük ve orta N için terimleri toplar. d<0 için uygulama sınırlarından dolayı ilk 20.001 terim eksiksizdir. Büyük girdilerde bağımsız yazılmış çapraz kontrol karesiz kısım teoremini üretim koduyla paylaşır. Tam kontroller her satırı karşılaştırır, sıra, denklem, n ve m sınırlarını doğrular. Büyük düzenli listelerde ayrı formülün uzunluğu ve altı satırı incelenir. Tek tek isabetlerin doğru olması tek başına bütünlüğü kanıtlamaz.

## Ölçüm dağılımı

| Yöntem | Tam geçen | Hatalı | Diğer | Ortalama ms | Aday | Pell çarpımı |
|---|---:|---:|---:|---:|---:|---:|
{chr(10).join(desc)}

Girdi dağılımları farklı olduğundan bu tablodan hız sıralaması yapılamaz. Aday birimi doğrudan yollarda indis, çarpanlarda denenen bölen, filtrede ziyaret edilen nokta, atlamalı üretimde iç n=0 dahil üretilen noktadır. Ayrı sayaçlar toplanmaz.

## Aynı girdilerde karşılaştırmalar

{table(groups.values())}

Eski ve güncel seçicinin {len(paired_auto)} eşinde süre ortalamaları {fmt(avg(x["medyan_ms"] for x, y in paired_auto))} ve {fmt(avg(y["medyan_ms"] for x, y in paired_auto))} ms. Yalnız seçim fonksiyonunun ayrı tanı ölçümü ortalama {fmt(mean_field(valid, "secim_ms"))} ms.

## Yöntem seçimi

{chr(10).join("- " + name + " için " + cond for name, cond in rule_text(e.meta["kural"]).items())}

Etkin kural {e.meta["kural"]}. Tam denetimde seçimler {dict(conditions)}. Klasik filtre ve atlama sabit karşılaştırmalardır. Otomatik seçim özel eşitliklerden sonra çift y veya LMM ile aileleri bulur, geçerli fazları Chebyshev ile üretir. Karesiz yol indisleri doğrudan dener. Özel dallar sırasıyla d=0 veya q=0, d<0, X<|q| ve kare D koşullarındadır.

En hızlı sabit yolu seçme başarısı {successes}/{eligible} ({100 * successes / eligible if eligible else "tanımsız"} %). Bantları örtüşen {ranks["belirsiz"]}, eksik {ranks["eksik"]} vaka paydaya girmez. Karşılaştırılabilen {len(losses)} girdide adaptif medyan / en küçük sabit medyan oranının medyanı {st.median(losses) if losses else "tanımsız"}. En büyük ayırt edilebilir kayıplar (oran, girdi, seçilen, kazanan) {worst}.

## Ayrı tanı koşularındaki süreler (ms)

{chr(10).join(stages)}

## Yorum ve kısıtlar

LMM etkisi aynı cheb üreticisinde, Chebyshev etkisi aynı başlangıç kaynağında ölçüldü. İlk iki noktayla sınırlı ailelerde bağıntının maliyetini amorti edecek uzun bir kuyruk yoktur. Karesiz yöntem küçük K ve yüksek LMM işiyle avantaj sağlayabilir. Düşük N için brute force, birim arama maliyetini önleyebilir. Bunlar koşullu açıklamalardır. Gelecekte küçük N için ayrı bir seçici ve kısa ailelerde üretici değişimi yeni veriyle sınanabilir. Bu koşuda hiçbir eşik değiştirilmedi.

01 dosyasındaki temel, arama, modüler kontrol, üretim, kabul koşulu ve seçim süreleri tek ayrı tanı geçişindeki fonksiyon ölçümleridir. İç çağrı maliyeti çıkarılır, zamanlayıcı ve sarmalayıcı yükü kalır. Aşamalar toplam süreye eklenmez. Sayaçlar Python kaynak ifadesi düzeyindedir. * ve //, % ve divmod sayılır, pow, gcd, artırımlı atamalar ve kütüphane iç işlemleri kapsanmaz. Büyük çarpma en az bir operandı 64 bitten uzun çarpmadır. Bit sütunu izlenen işlemlerin operandları ve çarpım sonuçlarının azamisidir. Pell sayacı normalleştirme dahil ilerle çağrılarını sayar. Atlananlar filtrede gezilecek uygunsuz konumlardır. Chebyshev döngüsü sınırı aşan son hesaplamayı içerebilir. Donanım genellemesi için aynı sürümde hardware profillerini karşılaştırın.
"""
    (folder / "KAPSAMLI_TEST_RAPORU.md").write_text(report, encoding="utf8")
