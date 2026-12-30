from math import gcd, isqrt


class BudgetExceeded(Exception):
    pass


def roots(D, h):
    M = h*h
    for t in range(h):
        rhs, rem = divmod(D-t*t, h)
        if rem:
            continue
        w = gcd(2*t, h)
        if rhs % w:
            continue
        mod = h//w
        k = 0 if mod == 1 else rhs//w * pow(2*t//w, -1, mod) % mod
        for j in range(w):
            z = t+h*(k+j*mod)
            yield z-M if 2*z > M else z


def pqa(D, z, M, stats, limit):
    P, Q = z, M
    B0, B1, G0, G1 = 1, 0, -z, M
    seen = set()
    while (P,Q) not in seen:
        if stats['steps'] >= limit:
            raise BudgetExceeded
        stats['steps'] += 1
        seen.add((P,Q))
        a = (P+isqrt(D)+(Q < 0))//Q
        B0, B1 = B1, a*B1+B0
        G0, G1 = G1, a*G1+G0
        P = a*Q-P
        Q, rem = divmod(D-P*P,Q)
        if rem:
            raise ArithmeticError('PQa')
        if abs(Q) == 1:
            return G1,B1


def starts(D,q,B,end,unit,negative,mul,stats,limit, *, reduce=True):
    # reduce=False yalnızca karşılaştırmalı deney içindir.
    R = abs(q)//gcd(2,q) if reduce else abs(q)
    u,v = unit
    points = {(abs(q),0)}
    for h in range(2,R+1):
        if R%h:
            continue
        stats['H'] += h
        M = h*h
        for z in roots(D,h):
            stats['roots'] += 1
            point = pqa(D,z,M,stats,limit)
            if point is None:
                continue
            r,s = point
            if r*r-D*s*s == -M:
                if negative is None:
                    continue
                r,s = mul(point,negative,D)
            if r*r-D*s*s != M or gcd(r,s)!=1:
                raise ArithmeticError('İlkel norm')
            scale = abs(q)//h
            for y in (s*scale,-s*scale):
                x = r*scale
                if x < 0:
                    x,y = -x,-y
                while y < 0:
                    x,y = mul((x,y),unit,D)
                while u*y >= v*x:
                    x,y = mul((x,y),(u,-v),D)
                if x*x-D*y*y != q*q:
                    raise ArithmeticError('Norm')
                if y < B and x <= end:
                    points.add((x,y))
    return sorted(points,key=lambda p:p[1])


def cheb(point,unit,D,q,N,mul,valid):
    x,y = point
    u,v = unit
    even = valid(x,y,q,D)
    odd = valid(u*x,v*x+u*y,q,D)
    if not even and not odd:
        return
    if not even:
        x,y = mul(point,unit,D)
    if even != odd:
        unit = mul(unit,unit,D)
    n,m = (x-q)//D,y//2
    if n>N:
        return
    yield n,m
    x,y = mul((x,y),unit,D)
    j,k = (x-q)//D,y//2
    if j>N:
        return
    a = unit[0]
    C,rem = divmod(2*(a-1)*q,D)
    if rem:
        raise ArithmeticError('C')
    while j<=N:
        yield j,k
        n,j = j,2*a*j-n+C
        m,k = k,2*a*k-m
