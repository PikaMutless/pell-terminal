from statistics import median
from time import perf_counter_ns
from pell import solve
from karsilastir import sure

for A,d,N in [(1,47,10**5),(1,9999,10**5),(1,47,10**11),(1,9999,10**11),
              (2,3,10**11),(4,3,10**11)]:
    modes = ['jump','auto','lmm/pair','lmm/cheb']
    if d<47:
        modes.extend(['scan/cheb','scan/pair'])
    times = {}
    ref = solve(A,d,N,'hybrid')
    for i in range(8):
        for mode in modes:
            source,_,generator = mode.partition('/')
            mid = []
            stats = {}
            count = 1 if mode=='jump' and N>10**5 and d>=47 else 20
            prep = total = 0
            options = dict(source=source,generator=generator or 'cheb',stats=stats,
                           ready=lambda:mid.append(perf_counter_ns()))
            for _ in range(count):
                mid.clear()
                start = perf_counter_ns()
                result = solve(A,d,N,'jump' if mode=='jump' else 'hybrid',**options)
                total += perf_counter_ns()-start
                if mid:
                    prep += mid[0]-start
            assert result==ref
            if i:
                times.setdefault(mode,[]).append((prep,total-prep,total))
        modes.append(modes.pop(0))
    for mode,data in times.items():
        count = 1 if mode=="jump" and N>10**5 and d>=47 else 20
        print(A,d,N,mode,*(sure(median(col)/count) for col in zip(*data)),flush=True)
