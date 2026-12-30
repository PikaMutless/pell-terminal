"""Sürüm 1 karşılaştırma için sabit. Diğer kurallar deneyde kalibre edilir."""

from math import isqrt

V1 = ("v1", 256, 5000, 100000)
# V2: B ≤ 32 hızlı yol. Aksi halde B ile 3R kıyaslanır, daha ucuz
# başlangıç bile 12⌊√N⌋ üstündeyse karesiz taranır. db7463bbdf3b
# koşusunun doğrulama ve nihai karşılaştırmalarında sınandı.
V2 = ("mixed", 32, 3, 12)
ACTIVE = V2
SCAN_LIMIT = 100_000
PQA_LIMIT = 200_000


def choose(B, q, N, rule):
    kind, floor, weight, direct = rule
    if kind in ("v1", "tree"):
        if B > SCAN_LIMIT and abs(q) > weight and N <= direct:
            return "squarefree", f"B > {SCAN_LIMIT}, |q| > {weight}, N ≤ {direct}"
        return ("scan", f"B ≤ {floor}") if B <= floor else ("lmm", f"B > {floor}")
    if B <= floor:
        return "scan", f"B ≤ {floor}"
    if kind == "single":
        return "lmm", f"B > {floor}"
    # R belirli bölenleri tek tek bulmadan LMM işini, √N ise K'yi yaklaşıklar.
    R = abs(q) // (1 if q % 2 else 2)
    scan = B <= SCAN_LIMIT and B <= weight * R
    cost = B if scan else weight * R
    if cost > direct * isqrt(N):
        return "squarefree", f"{cost} > {direct}·⌊√N⌋"
    return (
        ("scan", f"B ≤ {weight}R, R={R}")
        if scan
        else ("lmm", f"B > {weight}R veya B > {SCAN_LIMIT}, R={R}")
    )
