"""Tam kare kısmi toplamları bul. Örnek kullanım: python3 pell.py 2 3 1000"""

import argparse
if __package__:
    from . import hybrid, selection
else:
    import hybrid, selection
from collections.abc import Iterator, Sequence
from dataclasses import dataclass
from math import isqrt

Nokta = tuple[int, int]
BASLANGIC_SINIRI = selection.SCAN_LIMIT
N_SINIR = 10**1000
DOGRUDAN_SINIR = 10**11
SAYFA = 12


def kismi_toplam(A: int, d: int, n: int) -> int:
    """İlk n terimin toplamı. Pay her zaman çift olduğundan bölme tamdır."""
    return n * (2 * A + (n - 1) * d) // 2


def kokler(A: int, d: int, bas: int, son: int) -> Iterator[Nokta]:
    """Her n'yi doğrudan sınar. Sıfır da bir tam karedir."""
    for n in range(bas, son + 1):
        S = kismi_toplam(A, d, n)
        if S >= 0:
            m = isqrt(S)
            if m * m == S:
                yield n, m


@dataclass(frozen=True)
class Duzenli(Sequence[Nokta]):
    """Milyarlarca çifti belleğe yazmadan istenen satırı hesaplar."""
    adet: int
    n_carpan: int
    m_carpan: int
    kareli: bool = False

    def __bool__(self):
        return self.adet > 0

    def __len__(self):
        return self.adet

    def __getitem__(self, i):
        if isinstance(i, slice):
            return [self[j] for j in range(*i.indices(self.adet))]
        if i < 0:
            i += self.adet
        if not 0 <= i < self.adet:
            raise IndexError(i)
        k = i + 1
        return self.n_carpan * (k * k if self.kareli else k), self.m_carpan * k


def adet(sonuc):
    return sonuc.adet if isinstance(sonuc, Duzenli) else len(sonuc)


def sabit_veya_kare(A: int, d: int, N: int) -> Duzenli:
    if A == 0:
        return Duzenli(N, 1, 0)
    if A < 0:
        return Duzenli(0, 1, 0)
    if d == 2*A:  # Sₙ = A · n²
        m = isqrt(A)
        return Duzenli(N if m*m == A else 0, 1, m)
    # d = 0 ve A = s · r². Sₙ = nA tam kare ⇔ n = s · k².
    s, r, t = A, 1, 2
    while t*t <= s:
        while s % (t*t) == 0:
            s //= t*t
            r *= t
        t += 1
    return Duzenli(isqrt(N // s), s, s*r, True)


def dogrudan_tara(A: int, d: int, N: int) -> Sequence[Nokta]:
    if N > 10_000 and (d == 0 or d == 2*A):
        # Tam tarama ile her isabeti sırayla denetle, satırları bellekte biriktirme.
        sonuc = sabit_veya_kare(A, d, N)
        if any(a != b for a, b in zip(kokler(A, d, 1, N), sonuc, strict=True)):
            raise ArithmeticError("Kısmi toplamlar uyuşmadı.")
        return list(sonuc) if sonuc.adet <= 10_000 else sonuc
    return list(kokler(A, d, 1, N))


def temel_cozum(D: int, units=None) -> Nokta:
    """Karekökün sürekli kesriyle u² − Dv² = 1 için en küçük pozitif çözümü bul."""
    if D <= 0 or isqrt(D) ** 2 == D:
        raise ValueError("D pozitif olmalı ve tam kare olmamalı.")

    kok = isqrt(D)
    a = kok
    kalan, bolen = 0, 1
    # Ardışık iki yaklaşımın payları ve paydaları.
    eski_u, u = 0, 1
    eski_v, v = 1, 0
    while True:
        eski_u, u = u, a * u + eski_u
        eski_v, v = v, a * v + eski_v
        if units is not None and u*u-D*v*v == -1:
            units.append((u,v))
        if u * u - D * v * v == 1:
            return u, v
        kalan = a * bolen - kalan
        bolen = (D - kalan * kalan) // bolen
        a = (kok + kalan) // bolen


def baslangiclar(D: int, q: int, y_sinir: int, step: int = 1) -> Iterator[Nokta]:
    """Her y için x² = q² + Dy² tam kareyse bir başlangıç noktası elde edilir."""
    for y in range(0, y_sinir, step):
        kare = q * q + D * y * y
        x = isqrt(kare)
        if x * x == kare:
            yield x, y


def ilerle(nokta: Nokta, carpan: Nokta, D: int) -> Nokta:
    """(x + y√D) ile (u + v√D) ifadelerini çarp."""
    x, y = nokta
    u, v = carpan
    return u * x + D * v * y, v * x + u * y


def uygun_mu(x: int, y: int, q: int, D: int) -> bool:
    """n = (x − q)/D ve m = y/2 birer tam sayı mı?"""
    return (x - q) % D == 0 and y % 2 == 0


def aileyi_tara(
    baslangic: Nokta, temel: Nokta, D: int, q: int, x_son: int, atla: bool
) -> Iterator[Nokta]:
    """Tek bir başlangıçtan çıkan uygun Pell noktalarını sırayla ver."""
    x, y = baslangic
    carpan = temel
    if atla:
        # T²'nin çarpanı (1 + 2Dv², 2uv) olur. Bu yüzden iki adım sonra
        # x'in D ile bölümünden kalan ve y'nin tek/çift oluşu tekrarlanır.
        u, v = temel
        cift_adim = uygun_mu(x, y, q, D)
        tek_adim = uygun_mu((u * x) % D, (v * x + u * y) % 2, q, D)
        if not cift_adim and not tek_adim:
            return
        if not cift_adim:
            x, y = ilerle((x, y), temel, D)  # Önce j = 1'e geç.
        if cift_adim != tek_adim:
            carpan = ilerle(temel, temel, D)  # Bundan sonra T² ile ilerle.

    while x <= x_son:
        if uygun_mu(x, y, q, D):
            yield x, y
        x, y = ilerle((x, y), carpan, D)


def karesiz_bolenler(sayi: int) -> list[int]:
    """Pozitif sayının her asalını en fazla bir kez kullan."""
    bolenler = [1]
    p = 2
    while p*p <= sayi:
        if sayi % p == 0:
            bolenler += [s*p for s in bolenler]
            while sayi % p == 0:
                sayi //= p
        p += 1
    if sayi > 1:
        bolenler += [s*sayi for s in bolenler]
    return bolenler


def karesiz_tara(A: int, d: int, N: int, q: int) -> list[Nokta]:
    # n = s·k² ve s karesiz. (2m)² = 2n(dn+q) olduğundan s | 2q.
    # Yalnız s | 2q adaylarını dene. Her birini asıl eşitlikle kontrol et.
    bulunan = []
    for s in karesiz_bolenler(abs(2*q)):
        for k in range(1, isqrt(N // s) + 1):
            n = s*k*k
            S = kismi_toplam(A, d, n)
            if S >= 0:
                m = isqrt(S)
                if m*m == S:
                    bulunan.append((n, m))
    return sorted(bulunan)


def carpan_ciftleri(D: int, q: int) -> Iterator[Nokta]:
    # D = t² ve q ≠ 0. (x − ty)(x + ty) = q².
    t = isqrt(D)
    for a in range(1, abs(q) + 1):
        b, kalan = divmod(q*q, a)
        if kalan == 0 and (b+a) % 2 == 0 and (b-a) % (2*t) == 0:
            yield (b+a)//2, (b-a)//(2*t)


def ara(A: int, d: int, N: int, method: str = "jump", **options) -> tuple[str, Sequence[Nokta]]:
    """Yöntemi ve tüm çözümleri döndürür. n sıralı, m negatif olmayan köktür."""
    if any(type(x) is not int for x in (A, d, N)):
        raise TypeError("A, d ve N tam sayı olmalı.")
    if not (abs(A) <= 10_000 and abs(d) <= 10_000 and 1 <= N <= N_SINIR):
        raise ValueError("|A| ve |d| en çok 10000, N ise 1 ile 10^1000 arasında olmalı.")
    if method not in ("brute", "filter", "jump", "hybrid"):
        raise ValueError("Yöntem brute, filter, jump veya hybrid olmalı.")
    if method == "brute":
        if N>1_000_000: raise ValueError("Tam tarama en çok 1.000.000 indis")
        return "Brute force", dogrudan_tara(A, d, N)

    D, q = 2*d, 2*A-d
    if d == 0 or q == 0:
        sonuc = sabit_veya_kare(A, d, N)
        return "Kapalı form", list(sonuc) if sonuc.adet <= 10_000 else sonuc
    if d < 0:  # n > 1 + 2A/|d| olduğunda Sₙ < 0
        son = min(N, max(0, 1 + 2*A // (-d)))
        if options.get("source")=="squarefree" or (son >= 96 and not options.get("linear")):
            return "Azalan dizi · Karesiz bölenler", karesiz_tara(A,d,son,q)
        return "Azalan dizi", dogrudan_tara(A, d, son)

    x_son = D*N + q
    if x_son < abs(q):
        return "Tüm toplamlar negatif", []
    if isqrt(D)**2 == D:
        ad = "Çarpan çiftleri"
        noktalar = carpan_ciftleri(D, q)
    else:
        units = []
        temel = temel_cozum(D, units)
        _, v = temel
        # Ters adım y' = uy − vx, y ≥ v|q| için negatif olmaz ve y' < y.
        # Ayrıca x ≤ DN + q, dolayısıyla y² ≤ 4·S_N.
        kare = 4*kismi_toplam(A,d,N)
        ters = v*abs(q)
        sinir = ters if ters**2 <= kare else isqrt(kare)+1
        if method!="hybrid" and sinir>BASLANGIC_SINIRI and N>DOGRUDAN_SINIR:
            return ara(A,d,N,"hybrid",generator="pair")
        if method == "hybrid":
            stats = options.get("stats", {})
            source = options.get("source","auto")
            auto = source == "auto"
            reason = "forced"
            if auto:
                source, reason = selection.choose(sinir, q, N, options.get("rule", selection.ACTIVE))
            stats.update(B=sinir, scanned=0, H=0, roots=0, steps=0, source=source, candidates=0,
                         reason=reason)
            def direct(reason):
                if N>DOGRUDAN_SINIR: raise ValueError("Karesiz tarama sınırı")
                stats.update(source="squarefree",reason=reason)
                stats["candidates"] = sum(isqrt(N//s) for s in karesiz_bolenler(abs(2*q)))
                return "Karesiz bölenler", karesiz_tara(A,d,N,q)

            if source == "squarefree":
                return direct(reason)
            if source=="scan":
                if sinir > BASLANGIC_SINIRI:
                    raise ValueError("Tarama sınırı")
                stats["scanned"] = (sinir+1)//2
                seeds = list(baslangiclar(D,q,sinir,2))
            elif source=="lmm":
                try:
                    seeds = hybrid.starts(D,q,sinir,x_son,temel,units[0] if units else None,
                                          ilerle,stats,(2**53-1 if auto and N>DOGRUDAN_SINIR else options.get("limit",selection.PQA_LIMIT)),
                                          reduce=options.get("reduce", True))
                except hybrid.BudgetExceeded:
                    if not auto:
                        raise
                    return direct("PQa bütçesi")
            else:
                raise ValueError(source)
            stats["families"] = seeds
            if "ready" in options:
                options["ready"]()
            rows = {}
            generator = options.get("generator","cheb")
            for seed in seeds:
                if generator=="cheb":
                    pairs = hybrid.cheb(seed,temel,D,q,N,ilerle,uygun_mu)
                elif generator=="pair":
                    pairs = (((x-q)//D,y//2) for x,y in aileyi_tara(seed,temel,D,q,x_son,True))
                else:
                    raise ValueError(generator)
                for n,m in pairs:
                    stats["candidates"] += 1
                    if n==0:
                        continue
                    if not 1<=n<=N or m<0 or kismi_toplam(A,d,n)!=m*m or rows.setdefault(n,m)!=m:
                        raise ArithmeticError("Aday")
            return source+" + "+generator, sorted(rows.items())
        if sinir > BASLANGIC_SINIRI:
            return "Karesiz bölenler", karesiz_tara(A, d, N, q)
        ad = "Pell + atlama" if method == "jump" else "Pell + filtre"
        noktalar = (
            nokta for ilk in baslangiclar(D, q, sinir)
            for nokta in aileyi_tara(ilk, temel, D, q, x_son, method == "jump")
        )

    bulunan = set()
    for x, y in noktalar:
        if not uygun_mu(x, y, q, D):
            continue
        n, m = (x-q)//D, y//2
        if 1 <= n <= N:
            if kismi_toplam(A, d, n) != m*m:
                raise ArithmeticError("Aday kısmi toplamda doğrulanamadı.")
            bulunan.add((n, m))
    return ad, sorted(bulunan)


def solve(A: int, d: int, N: int, method: str = "jump", **options) -> Sequence[Nokta]:
    return ara(A, d, N, method, **options)[1]


def olasilik(adet: int, N: int) -> str:
    frac=100*adet*10**12//N
    yuzde = f"{frac//10**12},{frac%10**12:012}".rstrip("0").rstrip(",")
    if adet and not frac: return f"Kare toplam olasılığı = {adet}/{N} (< %0,000000000001)"
    return f"Eş olasılıklı bir n için kare toplam olasılığı = {adet}/{N} (%{yuzde})"


def tamsayi(text):
    import re
    m=re.fullmatch(r"([+-]?[0-9]{1,1001})(?:[eE]\+?([0-9]{1,4}))?",text)
    if not m or int(m[2] or 0)>1000: raise ValueError("Tam sayı gerekli")
    return int(m[1])*10**int(m[2] or 0)


def main() -> None:
    p = argparse.ArgumentParser(description="Aritmetik dizinin kare kısmi toplamlarını bul.")
    for ad in ("A", "d", "N"):
        p.add_argument(ad, type=tamsayi)
    p.add_argument("--terim", type=int, default=8, help="Ayrıca gösterilecek terimin indisi")
    p.add_argument("--sayfa", type=int, default=1, help="Sonuç sayfası (12 satır)")
    p.add_argument("--method", choices=("brute", "filter", "jump", "hybrid"), default="jump",
                   help="brute her indisi tarar, çok büyük N için uzun sürebilir")
    args = p.parse_args()
    A, d, N, i = args.A, args.d, args.N, args.terim
    if not 1 <= i <= N_SINIR or args.sayfa < 1:
        p.error("Terim indisi 1 ile 10^1000 arasında, sayfa pozitif olmalı.")
    try:
        ad, sonuc = ara(A, d, N, args.method)
    except ValueError as hata:
        p.error(str(hata))
    except KeyboardInterrupt:
        p.exit(130, "Tarama durduruldu.\n")
    print("İlk 7 terim", *(A+j*d for j in range(7)), sep="  ")
    isaret = "+" if d >= 0 else "−"
    print(f"aₙ = {A} {isaret} (n−1)·{abs(d)}     a({i}) = {A+(i-1)*d}")
    if d > 0:
        print(f"x² − {2*d}y² = {(2*A-d)**2}     x = {2*d}n {2*A-d:+d}     y = 2m")
    print(f"{ad}   1 ≤ n ≤ {N}")
    print(olasilik(adet(sonuc), N))
    if not sonuc:
        return
    sayfalar = (adet(sonuc) + SAYFA - 1)//SAYFA
    if args.sayfa > sayfalar:
        p.error(f"Son sayfa {sayfalar}.")
    bas = (args.sayfa-1)*SAYFA
    print("n\taₙ\tSₙ\tm" + ("\tx\ty" if d > 0 else ""))
    for n, m in sonuc[bas:bas+SAYFA]:
        satir = [n, A+(n-1)*d, m*m, m]
        if d > 0:
            satir.extend((2*d*n + 2*A-d, 2*m))
        print(*satir, sep="\t")
    if sayfalar > 1:
        print(f"Sayfa {args.sayfa}/{sayfalar}   Seçim için --sayfa kullanın.")


if __name__ == "__main__":
    main()
