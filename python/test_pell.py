"""Bağımsız denetimler. Çalıştırmak için aynı klasörde python3 -m unittest -v."""

import unittest
from contextlib import redirect_stdout
from io import StringIO
from math import isqrt
from random import Random
from unittest.mock import patch

import pell
import karsilastir


def tek_tek_topla(A: int, d: int, N: int) -> list[tuple[int, int]]:
    """Formülü kullanmadan her seferinde bir terim daha ekle."""
    toplam = 0
    terim = A
    bulunan = []
    for n in range(1, N + 1):
        toplam += terim
        terim += d
        if toplam >= 0 and isqrt(toplam) ** 2 == toplam:
            bulunan.append((n, isqrt(toplam)))
    return bulunan


class TestPell(unittest.TestCase):
    def karsilastir(self, A, d, N):
        beklenen = tek_tek_topla(A, d, N)
        for yontem in ("brute", "filter", "jump"):
            gercek = pell.solve(A, d, N, yontem)
            self.assertEqual(gercek, beklenen, (A, d, N, yontem))

    def test_ornekler(self):
        self.assertEqual(pell.solve(1, 3, 1000), [(1, 1), (81, 99)])
        self.assertEqual(pell.solve(2, 3, 1000), [(8, 10), (800, 980)])
        self.assertEqual(pell.solve(4, 3, 40), [(1, 2), (9, 12), (40, 50)])
        self.assertEqual(pell.solve(-1, 1, 10), [(3, 0), (6, 3)])
        self.assertEqual(pell.solve(4, 1, 25), [(1, 2), (2, 3), (7, 7), (18, 15), (25, 20)])

    def test_baslangiclar(self):
        self.assertEqual(pell.temel_cozum(6), (5, 2))
        self.assertEqual(pell.temel_cozum(2), (3, 2))
        self.assertEqual(list(pell.baslangiclar(2, 7, 14)), [(7, 0), (9, 4), (11, 6)])
        # (21, 14) bir sonraki adımda (7, 0) üzerinden bulunur.
        self.assertEqual(pell.ilerle((7, 0), (3, 2), 2), (21, 14))

    def test_atlama_ara_noktayi_uretmez(self):
        temel = (5, 2)
        with patch.object(pell, "ilerle", wraps=pell.ilerle) as gecis:
            noktalar = list(pell.aileyi_tara((1, 0), temel, 6, 1, 6001, True))
        self.assertEqual(noktalar, [(1, 0), (49, 20), (4801, 1960)])
        gecis.assert_any_call((49, 20), (49, 20), 6)
        self.assertNotIn(((49, 20), temel, 6), [c.args for c in gecis.call_args_list])

    def test_sinir_ve_ozel_durumlar(self):
        for A, d in [(0, 0), (4, 0), (4, -1), (1, 2), (2, 4), (7, 8), (-9, 1)]:
            self.karsilastir(A, d, 50)
        for N in (1, 7, 8, 9, 799, 800, 801):
            self.karsilastir(2, 3, N)
        self.karsilastir(10_000, 10_000, 100_000)
        self.karsilastir(-10_000, -10_000, 1)

    def test_buyuk_baslangic_araliginda_karesiz_bolenler(self):
        with patch.object(pell, "dogrudan_tara", wraps=pell.dogrudan_tara) as tarama:
            gercek = pell.solve(1, 47, 15_000)
        tarama.assert_not_called()
        self.assertEqual(gercek, tek_tek_topla(1, 47, 15_000))

    def test_kucuk_alanda_tum_girdiler(self):
        for A in range(-10, 11):
            for d in range(-4, 17):
                for N in (1, 8, 25, 100):
                    self.karsilastir(A, d, N)

    def test_sabit_tohumlu_ornekler(self):
        rng = Random(123)
        for _ in range(100):
            self.karsilastir(rng.randint(-500, 500), rng.randint(1, 200), rng.randint(1, 900))

    def test_yuz_milyar(self):
        N = 100_000_000_000
        for A, d, sayi, son in [
            (2, 3, 6, (73_774_087_200, 90_354_434_940)),
            (4, 3, 17, None),
            (1, 47, 17, (44_762_807_256, 216_995_759_094)),
            (10_000, -1, 27, (20_001, 0)),
            (4, 1, 42, (91_360_241_336, 64_601_446_182)),
        ]:
            sonuc = pell.solve(A, d, N)
            self.assertEqual(len(sonuc), sayi)
            if son:
                self.assertEqual(sonuc[-1], son)
            self.assertEqual(sorted(set(sonuc)), sonuc)
            for n, m in sonuc:
                self.assertEqual(m*m, n*A + d*n*(n-1)//2)
                self.assertTrue(1 <= n <= N)
        self.assertEqual(pell.solve(2, 3, 73_774_087_199)[-1][0], 752_875_208)
        self.assertEqual(pell.solve(2, 3, 73_774_087_200)[-1][0], 73_774_087_200)
        self.assertEqual(pell.solve(4, 3, N), pell.solve(4, 3, N, "filter"))

    def test_yogun_dizi(self):
        N = 100_000_000_000
        for A, d, m in [(0, 0, 0), (1, 2, N), (4, 8, 2*N)]:
            sonuc = pell.solve(A, d, N)
            self.assertIsInstance(sonuc, pell.Duzenli)
            self.assertEqual(len(sonuc), N)
            self.assertEqual(sonuc[-1], (N, m))
            self.assertEqual(sonuc[N-1:N], [(N, m)])
            with self.assertRaises(IndexError):
                _ = sonuc[N]
        sabit = pell.solve(12, 0, N)
        self.assertEqual(len(sabit), isqrt(N//3))
        self.assertEqual(sabit[0:3], [(3, 6), (12, 12), (27, 18)])
        self.assertEqual(sabit[-1][1]**2, 12*sabit[-1][0])
        self.assertEqual(pell.solve(2, 4, N), [])
        self.assertEqual(pell.solve(-3, 0, N), [])

    def test_karesiz_bolenler_dogrulama(self):
        for A in range(-8, 8):
            for d in range(1, 12):
                q = 2*A-d
                if q:
                    self.assertEqual(pell.karesiz_tara(A, d, 800, q), tek_tek_topla(A, d, 800))

    def test_karsilastirma(self):
        cikti = StringIO()
        with redirect_stdout(cikti), patch.object(
            pell, "dogrudan_tara", side_effect=AssertionError("Uzun tam tarama çalışmamalı")
        ):
            karsilastir.karsilastir(4, 3, 100_000_000_000)
        self.assertIn("Brute force (tahmin)", cikti.getvalue())
        self.assertIn("%0,000000017", cikti.getvalue())

        cikti = StringIO()
        with redirect_stdout(cikti):
            karsilastir.karsilastir(4, 3, 200_001, tam=True)
        self.assertIn("Brute force (ölçüm)", cikti.getvalue())
        self.assertIn("tamamı eşleşti", cikti.getvalue())

    def test_hatalar(self):
        for girdi in ((1, 1, 0), (1, 2, 100_000_000_001), (10001, 1, 1), (1, -10001, 1), (1, 1, 1, "x")):
            with self.assertRaises(ValueError):
                pell.solve(*girdi)
        for value in (True, 1.2, "2"):
            with self.assertRaises(TypeError):
                pell.solve(value, 1, 1)
        for D in (-2, 0, 4):
            with self.assertRaises(ValueError):
                pell.temel_cozum(D)


if __name__ == "__main__":
    unittest.main()
