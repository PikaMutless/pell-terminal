import unittest
from math import isqrt
from aileler import adima_git, kokler, diziye_don
from pell import temel_cozum, ilerle

class AileTesti(unittest.TestCase):
    def test_ornek(self):
        self.assertEqual(kokler(6, 25, (5, 2)), [(5, 0), (7, 2), (11, 4)])
        self.assertEqual(adima_git((5, 0), (5, 2), 6, 2), (245, 100))
        self.assertEqual(adima_git((1, 0), (5, 2), 6, 4), (4801, 1960))
        self.assertEqual(diziye_don(245, 100, 6, 5), "n = 40, m = 50")
        self.assertEqual(diziye_don(49, 20, 6, 1), "n = 8, m = 10")
        self.assertIn("tam sayı değil", diziye_don(49, 20, 6, -1))

    def test_uzak_adim(self):
        for D, ilk in [(6, (5, 0)), (2, (1, 1)), (13, (1, 0)), (6, (7, 2))]:
            temel = temel_cozum(D)
            nokta = ilk
            for j in range(201):
                self.assertEqual(adima_git(ilk, temel, D, j), nokta)
                nokta = ilerle(nokta, temel, D)

    def test_sinirlar(self):
        with self.assertRaises(ValueError):
            kokler(6, 25, (5, 2), tarama_siniri=9)
        with self.assertRaises(ValueError):
            adima_git((1, 0), (5, 2), 6, -1)

    def test_tum_aileler(self):
        for D in (2,3,5,6,7,8,10,11,12,13,14,15,17,18,19,20):
            temel = temel_cozum(D)
            for c in range(-30, 31):
                beklenen = []
                for y in range(201):
                    xx = D*y*y+c
                    if xx >= 0 and isqrt(xx)**2 == xx:
                        beklenen.append((isqrt(xx), y))
                bulunan = []
                for baslangic in kokler(D, c, temel):
                    x, y = baslangic
                    while y <= 200:
                        bulunan.append((x, y))
                        if c == 0:
                            break
                        x, y = ilerle((x, y), temel, D)
                self.assertEqual(sorted(bulunan), sorted(beklenen), (D,c))

if __name__ == "__main__":
    unittest.main()
