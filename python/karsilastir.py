"""Örnek: python3 karsilastir.py 4 3 100000000000 [--tam]"""

import argparse
from decimal import Decimal
from statistics import median
from time import perf_counter_ns

from pell import ara, kokler, olasilik, adet, tamsayi

TEKRAR = 7
TAM_SINIR = 200_000
ORNEK = 10_000


def bilimsel(x, birim):
    if x <= 0:
        return "Ölçüm çözünürlüğünün altında"
    katsayi, us = f"{x:.3e}".split("e")
    ust = str(int(us)).translate(str.maketrans("0123456789-", "⁰¹²³⁴⁵⁶⁷⁸⁹⁻"))
    return katsayi.rstrip("0").rstrip(".").replace(".", ",") + " × 10" + ust + birim


def sure(ns):
    return bilimsel(Decimal(ns) / 1_000_000, " ms")


def tahmin(A: int, d: int, N: int, boy: int) -> Decimal:
    """Farklı büyüklüklerdeki sayılar için aralığa yayılmış blokları zamanla."""
    ornekler = []
    for i in range(TEKRAR):
        bas = 1 + i * (N - boy) // (TEKRAR - 1)
        t = perf_counter_ns()
        list(kokler(A, d, bas, bas+boy-1))
        ornekler.append(perf_counter_ns()-t)
    return Decimal(median(ornekler)) * N / boy


def karsilastir(A: int, d: int, N: int, tam: bool = False) -> None:
    if tam and N > 1_000_000:
        raise ValueError("--tam en çok 1.000.000 indis için kullanılabilir.")
    ad, referans = ara(A, d, N)
    print(f"A = {A}    d = {d}    N = {N}")
    print(olasilik(adet(referans), N))
    # Aynı aralığı eksiksiz tarayan yöntemler için sonuç olasılığı değişmez.
    tahmini = N > TAM_SINIR and not tam
    if tam and N > TAM_SINIR:
        print("Tam tarama uzun sürebilir. İptal için Ctrl+C.", flush=True)

    iz = {}
    hibrit_ad, hibrit = ara(A,d,N,"hybrid",stats=iz)
    if hibrit != referans:
        raise ArithmeticError("Adaptif sonuç farklı.")
    if iz.get("source") in ("scan","lmm"):
        hibrit_ad = ("LMM" if iz["source"]=="lmm" else "Çift y taraması") + " + modüler atlama + Chebyshev"
    yontemler = {"jump": ad, "hybrid": "Adaptif · " + hibrit_ad}
    if ad == "Pell + atlama":
        yontemler["filter"] = "Pell + filtre"
    if not tahmini:
        yontemler["brute"] = "Brute force"

    # Her grupta ilk yöntemi değiştir.
    tekrar = TEKRAR
    sureler = {kod: [] for kod in yontemler}
    sira = list(yontemler)
    for _ in range(tekrar):
        for kod in sira:
            t = perf_counter_ns()
            _, sonuc = ara(A, d, N, kod)
            sureler[kod].append(perf_counter_ns()-t)
            if sonuc != referans:
                raise ArithmeticError(f"{yontemler[kod]} farklı sonuç verdi.")
        sira = sira[1:] + sira[:1]
    ortalar = {kod: median(grup) for kod, grup in sureler.items()}
    if tahmini:
        boy = 64 if N>10**100 else ORNEK
        ortalar["brute"] = tahmin(A, d, N, boy)
        print(f"Tahmin için {TEKRAR} × {boy} indis ölçüldü.")
    else:
        print("Tam tarama ile sonuçların tamamı eşleşti.")
    print(f"{tekrar} tekrarın medyanı.")
    durum = "(tahmin)" if tahmini else "(ölçüm)"
    print(f"Brute force {durum}    {sure(ortalar['brute'])}")
    for kod in ("filter", "jump", "hybrid"):
        if kod in ortalar:
            print(f"{yontemler[kod]} (ölçüm)    {sure(ortalar[kod])}")
    fark = ortalar["brute"] - ortalar["jump"]
    sonuc = "kazanç" if fark >= 0 else "ek süre"
    print(f"{ad} için {sonuc} {durum}    {sure(abs(fark))}")
    if ortalar["jump"] > 0:
        print(f"Brute force / {ad} {durum}", bilimsel(Decimal(ortalar["brute"]) / ortalar["jump"], " kat"))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Doğrudan tarama ile hızlı yöntemi karşılaştır.")
    parser.add_argument("girdi", nargs="*", type=tamsayi, metavar="SAYI", help="A d N (varsayılan 4 3 100000)")
    parser.add_argument("--tam", action="store_true", help="En çok 1.000.000 indis için tam tarama çalıştır.")
    args = parser.parse_args()
    if len(args.girdi) not in (0, 3):
        parser.error("A d N değerlerinin üçünü de gir veya varsayılanı kullanmak için boş bırak.")
    try:
        karsilastir(*(args.girdi or [4, 3, 100_000]), tam=args.tam)
    except ValueError as hata:
        parser.error(str(hata))
    except KeyboardInterrupt:
        parser.exit(130, "Tarama durduruldu.\n")
