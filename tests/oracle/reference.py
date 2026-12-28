from math import isqrt


def direct(a, d, limit):
    """Bağımsız denetim: terimleri sırayla ekle, tam sayı kareköküyle kontrol et."""
    term = a
    total = 0
    for n in range(1, limit + 1):
        total += term
        term += d
        if total >= 0:
            root = isqrt(total)
            if root * root == total:
                yield [n, root]


def expected(a, d, limit):
    # Tüm çiftler küçük ve orta aralıklarda karşılaştırılır.
    if limit <= 1000000:
        return list(direct(a, d, limit))
    # Büyük aralık için n'nin karesiz kısmı 2(2A-d)'yi böler.
    from math import prod
    from itertools import combinations
    value = abs(2 * (2 * a - d))
    assert value > 0
    primes = []
    p = 2
    while p <= value:
        if value % p == 0:
            primes.append(p)
            while value % p == 0:
                value //= p
        p += 1
    pairs = []
    for size in range(len(primes) + 1):
        for factors in combinations(primes, size):
            s = prod(factors)
            for k in range(1, isqrt(limit // s) + 1):
                n = s * k * k
                total = a * n + d * n * (n - 1) // 2
                if total >= 0 and isqrt(total) ** 2 == total:
                    pairs.append([n, isqrt(total)])
    return sorted(pairs)
