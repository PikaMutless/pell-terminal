"""Kurulum gerektirmeyen hızlı protokol ve matematik denetimleri."""

import csv
import io
import json
import tempfile
import unittest
import zipfile
from pathlib import Path

from core import CONFIG, features, methods, oracle, run, selection, verify, blocked
from diagnostics import diagnostics, COUNTS
from merge_results import merge
from optimize_selection import holdout, calibration, kernel, gate
from reporting import accuracy, ranking, RAW
from measure import statistics


class TestBenchmark(unittest.TestCase):
    def test_split(self):
        for level in (1, 2, 3):
            sets = [
                {kernel(c[1]) for name, c in cases}
                for cases in (
                    calibration(level),
                    holdout("doğrulama", level),
                    holdout("nihai", level),
                )
            ]
            self.assertEqual(sum(map(len, sets)), len(set.union(*sets)))

    def test_policies(self):
        self.assertEqual(selection.choose(32, 1, 1, selection.V2)[0], "scan")
        self.assertEqual(selection.choose(33, 1, 1, selection.V2)[0], "lmm")
        self.assertEqual(selection.choose(36, 13, 9, selection.V2)[0], "scan")
        self.assertEqual(selection.choose(37, 13, 9, selection.V2)[0], "squarefree")
        self.assertEqual(selection.choose(40, 24, 9, selection.V2)[0], "lmm")
        self.assertEqual(selection.choose(100001, 5001, 100001, selection.V1)[0], "lmm")
        self.assertEqual(
            selection.choose(100001, 5001, 100000, selection.V1)[0], "squarefree"
        )
        self.assertEqual(
            selection.choose(100001, 5001, 100001, selection.V2)[0], "squarefree"
        )

    def test_decreasing(self):
        rules={"auto":selection.V2}
        for n,method,checks in [(95,"decreasing",95),(96,"descendingFree",25),
                                (100000,"descendingFree",464)]:
            c=(10000,-1,n)
            f=features(c)
            self.assertEqual(f["dal"],method)
            r=diagnostics(c,"auto",rules,f,oracle(c))
            self.assertEqual((r["gercek"],r["indis"]),(method,checks))

    def test_known_counts(self):
        rules = {"auto": selection.V2}
        for c in [
            (1, 47, 100000),
            (1, 6, 1000),
            (2, 3, 1000),
            (1, 9999, 100001),
            (-5, 1, 3),
            (0, 0, 10**11),
        ]:
            f, ref = features(c), oracle(c)
            for m in methods(f, rules, False):
                if blocked(f, m) or m == "brute" and c[2] > 5000:
                    continue
                verify(c, run(c, m, rules)[1], ref)
                data = diagnostics(c, m, rules, f, ref)
                if m == "auto" and c[1] == 47:
                    self.assertEqual(
                        [data[k] for k in ("H", "kok_sinifi", "pqa", "aile")],
                        [77, 14, 119, 13],
                    )
                if c == (2, 3, 1000) and m == "auto":
                    self.assertEqual(
                        [
                            data[k]
                            for k in (
                                "baslangic",
                                "aile",
                                "moduler",
                                "aday",
                                "dogrulama",
                            )
                        ],
                        [1, 1, 2, 3, 2],
                    )
        for n in (99999, 100000, 100001):
            self.assertEqual(
                features(({99999: 33, 100000: 36, 100001: 40}[n], 23, 14743))["B"], n
            )

    def test_refuses_bad_rows(self):
        c = (2, 3, 1000)
        ref = oracle(c)
        for x in [
            [],
            [(8, 10), (8, 10)],
            [(800, 980), (8, 10)],
            [(8, -10), (800, 980)],
        ]:
            with self.assertRaises(ValueError):
                verify(c, x, ref)

    def test_statistics(self):
        self.assertEqual(
            accuracy([{"durum": "PARTIAL"}, {"durum": "TIMEOUT"}]), (0, 0, None)
        )
        self.assertEqual(accuracy([{"durum": "OK"}, {"durum": "FAIL"}]), (1, 1, 50))
        self.assertEqual(
            accuracy([{"durum": "FAIL", "denetim": "kısmi"}]), (0, 0, None)
        )
        rows = {
            m: dict(
                istenen=m, gercek=m, dal="pell", durum="OK", **statistics([1.0] * 7)
            )
            for m in ("brute", "filter", "auto")
        }
        self.assertEqual(ranking(rows), ("belirsiz", 1))
        rows["filter"].update(medyan_ms=2)
        rows["auto"].update(medyan_ms=0.001)
        self.assertEqual(ranking(rows), ("brute", 1))
        rows["filter"].update(durum="TIMEOUT")
        self.assertEqual(ranking(rows), ("eksik", None))
        self.assertFalse(gate([], "new")["pass"])

    def test_merge(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp)
            for i in range(4):
                meta = dict(
                    id=str(i % 3),
                    tur="test",
                    profil="hardware",
                    motor="v1" if i != 2 else "v2",
                    kod="x",
                    paket="test",
                    tohum=1,
                    ayarlar=CONFIG,
                    kural=selection.V2,
                    durum="bitti",
                    donanim={"cpu": "test", "sistem": "test"},
                )
                f = io.StringIO()
                row = dict(
                    kume="test",
                    A=1,
                    d=1,
                    N=10,
                    istenen="brute",
                    gercek="brute",
                    cozum=2,
                    medyan_ms=1,
                    durum="OK",
                    kosul="test",
                    denetim="bağımsız",
                    **dict.fromkeys(COUNTS, 0),
                )
                row["kok"] = i
                out = csv.DictWriter(f, fieldnames=row.keys())
                out.writeheader()
                out.writerow(row)
                with zipfile.ZipFile(path / f"{i}.zip", "w") as z:
                    z.writestr("DENEY_METADATA.json", json.dumps(meta))
                    z.writestr(RAW, f.getvalue().encode("utf-8-sig"))
            merge(path, path)
            log = (path / "SAYAC_KONTROLU.log").read_text(encoding="utf8")
            self.assertIn("Yinelenen", log)
            self.assertIn("kok", log)
            self.assertIn("hardware-2", log)
            for file in path.glob("*.csv"):
                self.assertTrue(file.read_bytes().startswith(b"\xef\xbb\xbf"))
                with open(file, encoding="utf-8-sig", newline="") as data:
                    self.assertEqual(len({len(row) for row in csv.reader(data)}), 1)


if __name__ == "__main__":
    unittest.main()
