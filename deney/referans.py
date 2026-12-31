"""Independent bounded reference. Factor the index, not the Pell norm q²."""
from itertools import product
from math import gcd, isqrt, prod

TOP = 10**1000
CEILING = 10**4


def factor(n):
    assert n > 0
    p = 2
    while p*p <= n:
        if n % p == 0:
            v = 0
            while n % p == 0:
                v += 1
                n //= p
            yield p, v
        p += 1 if p == 2 else 2
    if n > 1:
        yield n, 1


def prime_roots(a, p):
    """Small primes by enumeration, larger odd primes via a quadratic extension."""
    a %= p
    if p < 80:
        return [z for z in range(p) if z*z % p == a]
    if not a:
        return [0]
    if pow(a, (p-1)//2, p) != 1:
        return []
    for x in range(p):
        w = (x*x-a) % p
        if pow(w, (p-1)//2, p) == p-1:
            break
    r, s = 1, 0
    for bit in bin((p+1)//2)[2:]:
        r, s = (r*r + s*s*w) % p, 2*r*s % p
        if bit == "1":
            r, s = (x*r + w*s) % p, (r+x*s) % p
    if r*r % p != a:
        raise ArithmeticError("Kök")
    return [r, p-r]


def roots(d, m):
    parts = []
    for p, e in factor(m):
        rs = prime_roots(d, p)
        size = p
        for _ in range(1, e):
            branches = []
            for z in rs:
                target = (d-z*z)//size % p
                if 2*z % p:
                    branches.append(z+size*(target*pow(2*z, -1, p) % p))
                elif target == 0:
                    branches.extend(range(z, size*p, size))
            rs = branches
            size *= p
        if not rs:
            return
        basis = (m//size)*pow(m//size, -1, size)
        parts.append([basis*z for z in rs])
    for terms in product(*parts):
        yield sum(terms) % m


def norm_pairs(D, value, bound):
    """x² − D y² = value, x≥0, 1≤y≤bound. No fundamental unit needed."""
    root = isqrt(D)
    if root*root == D:
        for fac in product(*(range(e+1) for _, e in factor(abs(value)))):
            lower = prod(p**v for v, (p, _) in zip(fac, factor(abs(value))))
            other = value//lower
            for a, b in ((lower, other), (-lower, -other)):
                if (a+b) % 2 == 0 and (b-a) % (2*root) == 0:
                    x, y = (a+b)//2, (b-a)//(2*root)
                    if x >= 0 and 1 <= y <= bound:
                        yield x, y
        return
    # Legendre bound needs x/y+sqrt(D)>2. For D=2 and x<y test the
    # finite exceptional region explicitly. This includes x=0.
    if D == 2 and value < 0:
        for y in range(1, min(isqrt(-value), bound)+1):
            x2 = value + D*y*y
            if x2 >= 0 and isqrt(x2)**2 == x2:
                yield isqrt(x2), y
    for fs in product(*([p**j for j in range(v//2+1)] for p, v in factor(abs(value)))):
        f = prod(fs)
        norm = value//(f*f)
        m = abs(norm)
        for z in roots(D, m):
            # Ordinary convergents of (z+√D)/m. Use a different index decomposition and
            # accumulate the numerator and denominator independently.
            a, b = z, m
            p0, p1, q0, q1 = 0, 1, 1, 0
            while True:
                c = (a+root+(b < 0))//b
                p0, p1 = p1, c*p1+p0
                q0, q1 = q1, c*q1+q0
                if q1*f > bound:
                    break
                x = m*p1-z*q1
                if x >= 0 and x*x-D*q1*q1 == norm:
                    yield f*x, f*q1
                a = c*b-a
                b, r = divmod(D-a*a, b)
                if r:
                    raise ArithmeticError("Bölme")


def families(A, d, N):
    q = 2*A-d
    assert q and d
    hits = set()
    for ss in product(*([1, p] for p, _ in factor(abs(2*q)))):
        s = prod(ss)
        last = min(N, max(0, q//(-d))) if d < 0 else N
        bound = isqrt(last//s)
        if not bound:
            continue
        val = 2*q//s
        if d < 0:
            points = ((isqrt(val+2*d*k*k), k) for k in range(1, bound+1)
                      if isqrt(val+2*d*k*k)**2 == val+2*d*k*k)
        else:
            points = norm_pairs(2*d, val, bound)
        for t, k in points:
            if s*k*t % 2 == 0:
                hits.add((s*k*k, s*k*t//2))
    return sorted(hits)


def expected(a, d, n, *, additive=True):
    if not 1 <= n <= TOP or abs(a) > CEILING or abs(d) > CEILING:
        return "reject", 0, []
    if additive and n <= 10**6 and (n <= 10**4 or (d and d != 2*a)):
        out, total, term = [], 0, a
        for j in range(1, n+1):
            total += term
            term += d
            if total >= 0:
                k = isqrt(total)
                if k*k == total:
                    out.append((j, k))
        return "sum", len(out), out
    if d == 0 or d == 2*a:
        if a < 0:
            return "formula", 0, []
        if d or not a:
            r = isqrt(a)
            count = n if r*r == a else 0
            def at(j):
                return j, j*r
        else:
            # Find the largest square divisor by descending integer trials.
            r = next(j for j in range(isqrt(a), 0, -1) if a % (j*j) == 0)
            s = a//(r*r)
            count = isqrt(n//s)
            def at(j):
                return s*j*j, s*j*r
        if count > 10**4:
            return "compact", count, [at(i) for i in (1, 2, count//3+1, count//2+1, count-1, count)]
        return "formula", count, [at(i) for i in range(1, count+1)]
    out = families(a, d, n)
    return "index", len(out), out


def check(a, d, n, count, pairs, reference):
    method, length, truth = reference
    if length != count or pairs != truth:
        raise ValueError(f"Beklenen {length}, bulunan {count}, {method}")
    previous = 0
    for j, m in pairs:
        if not previous < j <= n or m < 0 or 2*m*m != j*(2*a+(j-1)*d):
            raise ValueError("Denklem, sıra veya sınır")
        if (2*d*j+2*a-d)**2 - 2*d*(2*m)**2 != (2*a-d)**2:
            raise ValueError("Pell normu")
        previous = j
