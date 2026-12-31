"""Negatif ortak fark için karar eşiği. Her satır eşleştirilmiş bir deney."""
from pathlib import Path
import sys,csv,time
from statistics import median
ROOT=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT.parent/"python"))
from pell import dogrudan_tara,karesiz_tara

def run():
    with (ROOT/"azalan.csv").open("w",encoding="utf-8-sig",newline="") as f:
        out=csv.writer(f,lineterminator="\n")
        out.writerow(["A","d","N","T","K","tüm indis ms","karesiz ms","grup","tekrar","çözüm"])
        for target in [4,8,16,24,32,48,64,96,128,192,256,512,1024,2048,4096,8192,16000,20001]:
            for b in [1,2,3,7,15,31,63,127,251,997,1999]:
                a=((target-1)*b+1)//2
                if a>10000:continue
                t=1+2*a//b
                calls=(lambda:dogrudan_tara(a,-b,t),lambda:karesiz_tara(a,-b,t,2*a+b))
                assert calls[0]()==calls[1]()
                from pell import karesiz_bolenler
                from math import isqrt
                k=sum(isqrt(t//s) for s in karesiz_bolenler(2*(2*a+b)))
                times=[[],[]]
                repeat=max(1,min(100,1500//t))
                for g in range(15):
                    for i in (g%2,1-g%2):
                        fn=calls[i]
                        start=time.perf_counter_ns()
                        for _ in range(repeat): x=fn()
                        times[i].append((time.perf_counter_ns()-start)/1e6/repeat)
                out.writerow([a,-b,t,t,k,*map(median,times),15,repeat,len(x)])

if __name__=="__main__":run()
