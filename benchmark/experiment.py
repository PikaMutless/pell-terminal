"""Deney kimliği, kişisel bilgi içermeyen ortam bilgisi ve kontrol noktaları."""

import collections
import csv
import hashlib
import json
import os
import platform
import re
import sqlite3
import subprocess
import sys
import time
import uuid
import zipfile
from datetime import datetime, timezone
from pathlib import Path

from core import ROOT, CONFIG, SEED, PACKED, features, pell, selection, reference
from measure import Guard, RES


def now():
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def command(args):
    try:
        return subprocess.check_output(
            args, stderr=subprocess.DEVNULL, text=True, timeout=6, cwd=ROOT
        ).strip()
    except (OSError, subprocess.SubprocessError):
        return ""


def version():
    if PACKED:
        return json.loads((ROOT / "source.json").read_text(encoding="utf8"))
    files = [Path(x.__file__) for x in (pell, pell.hybrid, selection, reference)]
    return dict(
        commit=command(["git", "rev-parse", "HEAD"]) or "bilinmiyor",
        degisiklik=bool(command(["git", "status", "--porcelain"])),
        motor=signature(files),
    )


def signature(files):
    h = hashlib.sha256()
    for file in sorted(files, key=lambda x: x.name):
        h.update(file.name.encode())
        h.update(file.read_bytes().replace(b"\r\n", b"\n"))
    return h.hexdigest()


def hardware():
    cpu, cores, ram = "", None, None
    try:
        if sys.platform.startswith("linux"):
            records = [
                dict(
                    line.split(":", 1)
                    for line in p.replace("\t", "").splitlines()
                    if ":" in line
                )
                for p in Path("/proc/cpuinfo").read_text().split("\n\n")
                if p.strip()
            ]
            cpu = records[0].get("model name", records[0].get("Hardware", "")).strip()
            ram = os.sysconf("SC_PHYS_PAGES") * os.sysconf("SC_PAGE_SIZE")
            if all("core id" in p and "physical id" in p for p in records):
                cores = len(set((p["physical id"], p["core id"]) for p in records))
        elif sys.platform == "darwin":
            cpu, cores, ram = [
                command(["sysctl", "-n", k])
                for k in ("machdep.cpu.brand_string", "hw.physicalcpu", "hw.memsize")
            ]
        elif sys.platform == "win32":
            cpu, cores, ram = command(
                [
                    "powershell",
                    "-NoProfile",
                    "-Command",
                    "$a=Get-CimInstance Win32_Processor; ($a | Select-Object -First 1).Name; ($a | Measure-Object NumberOfCores -Sum).Sum; (Get-CimInstance Win32_ComputerSystem).TotalPhysicalMemory",
                ]
            ).splitlines()
    except (OSError, ValueError, IndexError):
        pass
    return dict(
        cpu=cpu or "bilinmiyor",
        mimari=platform.machine() or "bilinmiyor",
        fiziksel=cores or "bilinmiyor",
        mantiksal=os.cpu_count() or "bilinmiyor",
        RAM_bayt=ram or "bilinmiyor",
        sistem=platform.system() + " " + platform.release(),
        python=platform.python_version(),
        ortam=platform.python_implementation(),
        islem=1,
    )


def write_csv(path, rows, columns=None):
    with open(path, "w", encoding="utf-8-sig", newline="") as f:
        writer = csv.DictWriter(
            f, fieldnames=columns or list(rows[0]), extrasaction="ignore"
        )
        writer.writeheader()
        writer.writerows(rows)


def save_json(file, data):
    tmp = file.with_suffix(".tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf8")
    tmp.replace(file)


class Experiment:
    def __init__(self, profile, opt=False, resume=False, seconds=None):
        self.opt = opt
        base = ROOT / "results"
        base.mkdir(exist_ok=True)
        self.last = base / ("opt.json" if opt else "last.json")
        code = signature(
            [
                ROOT / k
                for k in (
                    "core.py",
                    "diagnostics.py",
                    "measure.py",
                    "experiment.py",
                    "optimize_selection.py",
                    "test_cases.json",
                )
            ]
        )
        if resume:
            if not self.last.is_file():
                raise SystemExit("Devam edilecek koşu bulunamadı.")
            self.folder = base / json.loads(self.last.read_text(encoding="utf8"))["id"]
            meta = json.loads(
                (self.folder / "DENEY_METADATA.json").read_text(encoding="utf8")
            )
            if meta["durum"] == "bitti":
                raise SystemExit("Son koşu zaten tamamlandı.")
            if (
                meta["motor"] != version()["motor"]
                or meta["kod"] != code
                or meta["donanim"] != hardware()
            ):
                raise SystemExit("Sürüm veya ortam değişti. Yeni koşu başlatın.")
        else:
            mid = uuid.uuid4().hex[:12]
            self.folder = base / mid
            self.folder.mkdir()
            meta = dict(
                id=mid,
                profil=profile,
                tur="opt" if opt else "test",
                baslangic=now(),
                paket=CONFIG["version"],
                kod=code,
                **version(),
                donanim=hardware(),
                tohum=SEED,
                ayarlar=CONFIG,
                saat_ms=RES,
                kural=selection.ACTIVE,
                hedef_s=seconds,
                sure_ms=0,
            )
            save_json(self.last, dict(id=mid))
        self.meta = meta
        self.db = sqlite3.connect(self.folder / "checkpoint.sqlite")
        self.db.execute(
            "CREATE TABLE IF NOT EXISTS history (id text PRIMARY KEY, data text)"
        )
        self.db.execute(
            "CREATE TABLE IF NOT EXISTS pending (id text PRIMARY KEY, data text)"
        )
        self.db.execute("CREATE TABLE IF NOT EXISTS interrupted (data text)")
        with self.db:
            self.db.execute("INSERT INTO interrupted SELECT data FROM pending")
            self.db.execute("DELETE FROM pending")
        self.ids = {k for (k,) in self.db.execute("SELECT id FROM history")}
        self.status = collections.Counter(row["durum"] for row in self.rows())
        self.guard = Guard()
        self.t0 = time.monotonic() - meta["sure_ms"] / 1000
        self.last_print = self.last_save = 0
        self.goal = None
        self.save("sürüyor")

    def elapsed(self):
        return time.monotonic() - self.t0

    def save(self, status):
        self.meta.update(durum=status, sure_ms=self.elapsed() * 1000)
        save_json(self.folder / "DENEY_METADATA.json", self.meta)
        self.last_save = time.monotonic()

    def rows(self):
        for (data,) in self.db.execute("SELECT data FROM history ORDER BY rowid"):
            yield from json.loads(data)

    def progress(self, m):
        t = time.monotonic()
        if t - self.last_print < 3:
            return
        self.last_print = t
        if t - self.last_save > 8:
            self.save("sürüyor")
        elapsed = self.elapsed()
        target = self.meta["hedef_s"]
        pct = (
            elapsed / target
            if target and not self.opt
            else len(self.ids) / self.goal
            if self.goal
            else 0
        )
        eta = max(0, elapsed * (1 - pct) / pct) if pct else None
        msg = f"{eta * 1000:.3e} ms" if eta is not None else "hesaplanıyor"
        print(
            f"{self.meta['profil']} %{min(100, pct * 100):.1f} | {len(self.ids)} girdi, {self.status.total()} yöntem | OK {self.status['OK']} hata {self.status['FAIL'] + self.status['ERROR']} | {elapsed * 1000:.3e} ms, kalan ~{msg} | {m}",
            flush=True,
        )

    def case(self, split, name, c, rules):
        k = str((split, *c))
        if k in self.ids:
            return
        f = features(c)
        rows = []

        def emit(row):
            row.update(kume=split, grup_adi=name)
            rows.append(row)
            with self.db:
                self.db.execute(
                    "INSERT OR REPLACE INTO pending VALUES (?,?)", (k, json.dumps(rows))
                )

        self.guard.evaluate(
            c,
            f,
            rules,
            self.opt,
            self.meta["profil"] == "hardware",
            emit,
            self.progress,
        )
        with self.db:
            self.db.execute("INSERT INTO history VALUES (?,?)", (k, json.dumps(rows)))
            self.db.execute("DELETE FROM pending WHERE id=?", (k,))
        self.status.update(row["durum"] for row in rows)
        self.ids.add(k)

    def finish(self, reporter):
        self.guard.close()
        self.meta["bitis"] = now()
        self.save("rapor")
        interrupted = [
            dict(r, durum="INTERRUPTED", onceki_durum=r["durum"])
            for (data,) in self.db.execute("SELECT data FROM interrupted")
            for r in json.loads(data)
        ]
        if interrupted:
            write_csv(
                self.folder / "KESILEN_GRUPLAR.csv",
                interrupted,
                sorted({k for r in interrupted for k in r}),
            )
        reporter(self)
        self.meta["durum"] = "bitti"
        save_json(self.folder / "DENEY_METADATA.json", self.meta)
        fields = [
            "id",
            "baslangic",
            "bitis",
            "sure_ms",
            "profil",
            "tur",
            "commit",
            "motor",
            "kod",
            "paket",
        ]
        write_csv(
            self.folder / "DONANIM_BILGILERI.csv",
            [{**self.meta["donanim"], **{k: self.meta[k] for k in fields}}],
        )
        with open(self.folder / "TEST_HATALARI.log", "w", encoding="utf8") as f:
            for r in self.rows():
                if r["durum"] not in ("OK", "PARTIAL"):
                    print(
                        *(
                            r.get(k, "")
                            for k in ("A", "d", "N", "istenen", "durum", "hata")
                        ),
                        file=f,
                    )
        summary = f"{self.meta['id']} {self.meta['profil']}, {len(self.ids)} girdi, {dict(self.status)}, {self.meta['sure_ms']:.4e} ms"
        (self.folder / "TEST_OZETI.txt").write_text(summary + "\n", encoding="utf8")
        model = re.sub("[^a-zA-Z0-9]+", "-", self.meta["donanim"]["cpu"]).strip("-")
        name = f"PellBenchmark_{model}_{self.meta['baslangic'][:10]}_{self.meta['profil']}_{self.meta['id']}.zip"
        dest = self.folder.parent / name
        with zipfile.ZipFile(dest, "w", zipfile.ZIP_DEFLATED) as archive:
            for file in sorted(self.folder.iterdir()):
                if file.suffix in {".md", ".log", ".csv", ".txt", ".svg", ".json"}:
                    archive.write(file, file.name)
        print(summary, dest, sep="\n")

    def stop(self):
        self.guard.close()
        self.save("durdu")
        print("Kontrol noktası korundu. --resume ile devam edebilirsiniz.")
