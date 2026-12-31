"""Azalan dizide aynı çiftleri üreten iki mevcut yolu karşılaştır."""
import argparse
import csv
import sys
import time
from math import isqrt
from pathlib import Path
from random import Random
from statistics import median

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "python"))
from pell import dogrudan_tara, karesiz_bolenler, karesiz_tara

def cases(check):
    if check:
        # Eşik seçiminden sonra kilitli kural için yeni katsayılar.
        rng = Random(960031)
        with (HERE/"azalan.csv").open(encoding="utf-8-sig") as f:
            seen = {(int(r["A"]), int(r["d"])) for r in csv.DictReader(f)}
        for t in [32,64,94,95,96,97,98,128,256,1024,4096,8192]:
            for _ in range(16):
                while True:
                    b = rng.randint(1, min(20000//(t-1), 10000))
                    a = rng.randint(((t-1)*b+1)//2,10000)
                    if (a,-b) not in seen:
                        break
                seen.add((a,-b))
                yield a,-b,t
        return
    for target in [4,8,16,24,32,48,64,96,128,192,256,512,1024,2048,4096,8192,16000,20001]:
        for b in [1,2,3,7,15,31,63,127,251,997,1999]:
            a=((target-1)*b+1)//2
            if a<=10000:
                yield a,-b,1+2*a//b


def run(check):
    path=HERE/("azalan-kontrol.csv" if check else "azalan.csv")
    with path.open("w",encoding="utf-8-sig",newline="") as f:
        out=csv.writer(f,lineterminator="\n")
        out.writerow(["A","d","N","T","K","tüm indis ms","karesiz ms","grup","tekrar","çözüm"])
        for a,d,t in cases(check):
            calls=(lambda:dogrudan_tara(a,d,t),lambda:karesiz_tara(a,d,t,2*a-d))
            if calls[0]()!=calls[1]():
                raise ArithmeticError((a,d,t))
            k=sum(isqrt(t//s) for s in karesiz_bolenler(2*(2*a-d)))
            times=[[],[]]
            repeat=max(1,min(100,1500//t))
            for g in range(15):
                for i in (g%2,1-g%2):
                    fn=calls[i]
                    start=time.perf_counter_ns()
                    for _ in range(repeat):
                        x=fn()
                    times[i].append((time.perf_counter_ns()-start)/1e6/repeat)
            out.writerow([a,d,t,t,k,*map(median,times),15,repeat,len(x)])


if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--kontrol",action="store_true")
    run(parser.parse_args().kontrol)
