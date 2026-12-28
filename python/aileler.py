"""x² − D y² = c için negatif olmayan çözümleri aileler hâlinde incele.

Bu dosya ile pell.py aynı klasörde bulunmalı.
Örnekler
    python3 aileler.py 6 25
    python3 aileler.py 6 25 --adim 2 --q 5
    python3 aileler.py 6 1 --adim 100 --q 1
"""
import argparse
from math import isqrt
from pell import Nokta, ilerle, kismi_toplam, temel_cozum, uygun_mu


def kokler(D: int, c: int, temel: Nokta, tarama_siniri: int = 1_000_000) -> list[Nokta]:
    """Ters adımı negatif bir koordinat veren tüm başlangıçları bul."""
    u, v = temel
    if c == 0:
        return [(0, 0)]  # D bir tam kare olmadığından başka çözüm yok.
    if c == 1:
        return [(1, 0)]  # Klasik Pell ailesi.

    if c > 0:
        # y' = uy − vx < 0  ⇔  y² < v²c
        alt, ust = 0, isqrt(v * v * c - 1)
    else:
        # x' = ux − Dvy < 0  ⇔  Dy² < u²|c|. Ayrıca Dy² ≥ |c|.
        alt = isqrt((-c - 1) // D) + 1
        ust = isqrt((u * u * (-c) - 1) // D)

    if ust - alt + 1 > tarama_siniri:
        raise ValueError("Başlangıç taraması çok uzun. Tarama yapılmadı, çözüm yok denemez.")

    bulunan = []
    for y in range(alt, ust + 1):
        kare = c + D * y * y
        x = isqrt(kare)
        if x * x == kare:
            bulunan.append((x, y))
    return bulunan


def adima_git(ilk: Nokta, temel: Nokta, D: int, j: int) -> Nokta:
    """İlk nokta çarpı (u + v√D)^j. j = 0 başlangıçtır."""
    if j < 0:
        raise ValueError("Adım numarası negatif olamaz.")
    sonuc = ilk
    kuvvet = temel
    while j:
        if j % 2 == 1:  # Üssün en sağdaki ikili basamağı 1 mi?
            sonuc = ilerle(sonuc, kuvvet, D)
        j //= 2
        if j:
            kuvvet = ilerle(kuvvet, kuvvet, D)
    return sonuc


def diziye_don(x: int, y: int, D: int, q: int) -> str:
    """q = 2A − d ve D = 2d gösteriminden diziye geri dön."""
    d = D // 2
    A = (q + d) // 2
    if not uygun_mu(x, y, q, D):
        return "n veya m tam sayı değil"
    n, m = (x - q) // D, y // 2
    if n < 1:
        return f"n = {n} pozitif değil"
    if kismi_toplam(A, d, n) != m * m:
        raise ArithmeticError("Kısmi toplam eşitliği sağlanmadı.")
    return f"n = {n}, m = {m}"


def main() -> None:
    p = argparse.ArgumentParser(description="Pell ailelerini ve seçilen adımı göster.")
    p.add_argument("D", type=int, help="Pozitif, tam kare olmayan katsayı")
    p.add_argument("c", type=int, help="Denklemin sağ tarafı")
    p.add_argument("--adim", type=int, help="Her ailede yalnız bu j adımına git")
    p.add_argument("--q", type=int, help="Diziye de dönmek için işaretli q = 2A − d")
    args = p.parse_args()
    D, c, q = args.D, args.c, args.q
    if D <= 0 or isqrt(D) ** 2 == D:
        p.error("D pozitif ve tam kare olmayan bir tam sayı olmalı.")
    if q is not None and (q * q != c or D % 2 or (q + D // 2) % 2):
        p.error("D = 2d, c = q² ve A = (q + d)/2 tam sayı olmalı.")
    if args.adim is not None and args.adim < 0:
        p.error("Adım numarası negatif olamaz.")
    if c == 0:
        print("Tek çözüm (0, 0).")
        if q is not None:
            print(diziye_don(0, 0, D, q))
        return

    try:
        temel = temel_cozum(D)
        ilkler = kokler(D, c, temel)
        print(f"x² − {D}y² = {c}    Temel çarpan = {temel[0]} + {temel[1]}√{D}")
        if q is not None:
            print(f"Dizi için A = {(q + D//2)//2}, d = {D//2}, q = {q}")
        if not ilkler:
            print("Bu denklemin tam sayı çözümü yok.")
            return
        adimlar = range(5) if args.adim is None else [args.adim]
        # Terminalde çok uzun ondalık çıktı üretmemek için yaklaşık ön kontrol.
        if max(adimlar) * (temel[0].bit_length() + 1) > 12000:
            p.error("Bu adımın çıktısı terminal örneği için çok uzun. Daha küçük j seçin.")
        for i, ilk in enumerate(ilkler, start=1):
            print(f"\nAile {i}   Başlangıç {ilk}")
            for j in adimlar:
                x, y = adima_git(ilk, temel, D, j)
                if x*x - D*y*y != c:
                    raise ArithmeticError("Pell eşitliği sağlanmadı.")
                bilgi = diziye_don(x, y, D, q) if q is not None else ""
                print(f"  j = {j}    ({x}, {y})    {bilgi}")
    except ValueError as hata:
        p.error(str(hata))


if __name__ == "__main__":
    main()
