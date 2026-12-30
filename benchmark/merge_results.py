"""Aynı profil ve sürümü kullanan koşuların ortak girdilerini karşılaştır."""

import argparse
import csv
import io
import json
import math
import statistics as st
import zipfile
from collections import defaultdict
from pathlib import Path

from diagnostics import COUNTS
from experiment import write_csv
from reporting import RAW, OPT, fmt


def read_run(path):
    # Yalnız bilinen iki dosyayı akıştan oku, arşivi diske açma.
    with zipfile.ZipFile(path) as z:
        if z.getinfo("DENEY_METADATA.json").file_size > 1_000_000:
            raise ValueError("metadata boyutu")
        meta = json.loads(z.read("DENEY_METADATA.json"))
        if meta["durum"] != "bitti" or meta["tur"] not in ("test", "opt"):
            raise ValueError("tamamlanmadı")
        raw = OPT if meta["tur"] == "opt" else RAW
        if z.getinfo(raw).file_size > 512 * 1024 * 1024:
            raise ValueError("ham dosya sınırı")
        rows = {}
        with z.open(raw) as data:
            reader = csv.DictReader(
                io.TextIOWrapper(data, encoding="utf-8-sig", newline="")
            )
            for r in reader:
                key = (r["kume"], int(r["A"]), int(r["d"]), int(r["N"]), r["istenen"])
                if key in rows or None in r:
                    raise ValueError("tekrarlı veya bozuk kayıt")
                if r["durum"] == "OK":
                    t = float(r["medyan_ms"])
                    if not math.isfinite(t) or t <= 0:
                        raise ValueError("süre")
                    for k in COUNTS:
                        int(r[k])
                rows[key] = r
        if not rows:
            raise ValueError("boş")
        return meta, rows


def merge(source, target):
    target.mkdir(parents=True, exist_ok=True)
    seen = set()
    warnings = []
    groups = defaultdict(list)
    for path in sorted(source.glob("*.zip")):
        try:
            meta, rows = read_run(path)
            mid = meta["id"]
            if mid in seen:
                warnings.append(f"Yinelenen kimlik {mid} atlandı.")
                continue
            # Ayrı optimizasyonlarda aynı isimli kuralların katsayıları değişebilir.
            key = tuple(
                meta[k] for k in ("tur", "profil", "motor", "kod", "paket", "tohum")
            )
            key += (
                json.dumps(
                    [
                        meta["ayarlar"],
                        meta["kural"],
                        meta.get("alternatif"),
                        meta.get("kilit"),
                    ],
                    sort_keys=True,
                ),
            )
            groups[key].append((meta, rows))
            seen.add(mid)
        except (
            KeyError,
            TypeError,
            ValueError,
            OSError,
            zipfile.BadZipFile,
            RuntimeError,
            csv.Error,
        ) as err:
            warnings.append(f"Okunamayan sonuç atlandı ({type(err).__name__}).")
    if not groups:
        raise SystemExit("Geçerli sonuç ZIP'i bulunamadı.")
    joined, table, perf, speeds = [], [], [], []
    for idx, (signature, runs) in enumerate(groups.items(), 1):
        label = f"{signature[0]}-{signature[1]}-{idx}"
        keys = set.intersection(*(set(rs) for _, rs in runs))
        shared = set()
        for key in sorted(keys):
            samples = [rs[key] for _, rs in runs]
            if any(r["durum"] != "OK" for r in samples):
                continue
            fields = ["gercek", "cozum", *COUNTS]
            delta = [k for k in fields if len({r[k] for r in samples}) > 1]
            if delta:
                reason = (
                    "yol değişmiş"
                    if "gercek" in delta
                    else "aynı yol, nedeni araştırılmalı"
                )
                warnings.append(
                    f"{label} {key} {reason}, karşılaştırmadan çıkarıldı. "
                    + " ".join(
                        f"{k}=" + str({m["id"]: rs[key][k] for m, rs in runs})
                        for k in delta
                    )
                )
                continue
            shared.add(key)
        warnings.append(
            f"{label} koşu {len(runs)}, ortak satır {len(keys)}, sayacı uyuşan tam ölçüm {len(shared)}."
        )
        for meta, rows in runs:
            hw = meta["donanim"]
            base = {
                "Küme": label,
                "Koşu": meta["id"],
                "Donanım": hw["cpu"],
                "İşletim sistemi": hw["sistem"],
            }

            def value(k):
                return float(rows[k]["medyan_ms"])

            bins = defaultdict(list)
            for k, r in rows.items():
                joined.append(
                    {**r, **base, "motor": meta["motor"], "ortak": int(k in shared)}
                )
                if k in keys:
                    bins[(k[0], k[-1], r["kosul"])].append(k)
            for (split, m, cond), keys_in_bin in bins.items():
                b = {**base, "Veri": split, "Yöntem": m, "Koşul": cond}
                valid = [k for k in keys_in_bin if k in shared]
                times = [value(k) for k in valid]
                total = sum(
                    rows[k]["durum"] in ("OK", "FAIL") and rows[k]["denetim"] != "kısmi"
                    for k in keys_in_bin
                )
                good = sum(rows[k]["durum"] == "OK" for k in keys_in_bin)
                pairs = [
                    (k[:-1] + ("brute",), k)
                    for k in valid
                    if k[:-1] + ("brute",) in shared
                ]
                speed = (
                    sum(value(x) for x, y in pairs) / sum(value(y) for x, y in pairs)
                    if pairs
                    else None
                )
                duration = {
                    "Ortak test": len(times),
                    "Ortalama (ms)": fmt(st.mean(times) if times else None),
                    "Medyan (ms)": fmt(st.median(times) if times else None),
                }
                metrics = {
                    "Aday": st.mean(int(rows[k]["aday"]) for k in valid)
                    if valid
                    else None,
                    "Pell": st.mean(int(rows[k]["pell"]) for k in valid)
                    if valid
                    else None,
                    "Doğruluk (%)": 100 * good / total if total else None,
                }
                ratios = {"Brute eşleri": len(pairs), "Brute / yöntem": speed}
                table.append({**b, **duration, **metrics, **ratios})
                perf.append({**b, **duration, **metrics})
                speeds.append({**b, **ratios})
    write_csv(
        target / "BIRLESTIRILMIS_TEST_SONUCLARI.csv",
        joined,
        sorted({k for r in joined for k in r}),
    )
    for name, data in (
        ("DONANIM_KARSILASTIRMASI", table),
        ("DONANIMA_GORE_YONTEM_PERFORMANSI", perf),
        ("DONANIMA_GORE_HIZLANMA_ORANLARI", speeds),
    ):
        write_csv(
            target / (name + ".csv"), data, None if data else ["Küme", "Ortak test"]
        )
    (target / "SAYAC_KONTROLU.log").write_text(
        "\n".join(warnings) + "\n", encoding="utf8"
    )
    print(len(seen), "koşu,", len(groups), "ayrı küme.", target)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", type=Path, required=True)
    parser.add_argument("--output", type=Path, default=Path("results/merged"))
    args = parser.parse_args()
    merge(args.input, args.output)
