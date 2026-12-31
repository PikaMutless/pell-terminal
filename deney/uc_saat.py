"""Zamanlı Python deneyi. Çıktı ve sayaçlar ayrı koşulardan gelir."""
from collections import Counter
from pathlib import Path
from datetime import datetime,timezone
from random import Random
from statistics import median
from time import perf_counter_ns,monotonic,process_time
import argparse,csv,gzip,hashlib,io,json,os,platform,signal,subprocess,sys,inspect
from referans import TOP,expected,check

HERE=Path(__file__).resolve().parent
ROOT=HERE.parent
sys.path.insert(0,str(ROOT/"python"))
import pell
import hybrid

SEED=31122026
GROUPS=7
FIELDS=["id","group","A","d","N","D","q","status","reference","route","js","solutions","batch",
        *[f"ms{i+1}" for i in range(GROUPS)],"median_ms","B","H","roots","pqa","families","scan_y",
        "candidates","cf","pell","modular","cheb","isqrt","sum","checks","factors","error"]
FILES=["python/pell.py","python/selection.py","python/hybrid.py","public/dizi.js","public/pell.js",
       "deney/referans.py","deney/uc_saat.py","deney/kopru.mjs"]

def fixed():
    for a,d in [(0,0),(1,2),(4,8),(12,0),(-1,0),(-2,1),(7,8),(2,3),(1,47),(1,9999),
                (-10000,10000),(10000,10000),(9999,9999),(1,1),(10000,-1),(9999,-2),(1,-10000)]:
        for n in [1,10**11+1,2**53-1,2**53,2**53+1,10**308,10**309,TOP-1,TOP,TOP+1]:
            yield "sınır",a,d,n
    for x in [0,1,2,3,8,9,12,13,47,48,49,63,64,95,96,97,5000,9999,10000]:
        for d in [-1,-2,-3,-7,-9999]:
            t=1+2*x//(-d)
            for n in {max(1,t-1),t,t+1,TOP}:
                yield "azalan son",x,d,n
    for a in [33,36,40]:
        yield "B eşiği",a,23,14743
    for n in [95,96,97]:
        yield "T eşiği",10000,-1,n
    for a,d,n in [(2,3,0),(-10001,2,1),(10001,2,1),(1,-10001,2),(1,10001,1),(1,2,-1)]:
        yield "ret",a,d,n
    for a,d in [(1,1),(2,3),(1,47),(4,3),(-2,1),(1,6),(1,5),(4,1)]:
        for n,m in expected(a,d,10**40)[2][-2:]:
            for k in [-1,0,1]:
                yield "isabet komşusu",a,d,n+k

FIXED=list(fixed())

def case(i):
    if i<len(FIXED):return FIXED[i]
    r=Random(SEED+i)
    a=r.randint(-10000,10000)
    d=r.randint(1,10000)
    n=r.choice([10**11,2**53,10**50,10**100,10**309,10**500,TOP])
    n=min(TOP,n+r.choice([-1,0,1]))
    k=i%18
    if k==0:return "sabit",a,0,n
    if k==1:return "karesel",a//2,2*(a//2),n
    if k==2:return "negatif",-abs(a)-1 if abs(a)<10000 else -10000,1,max(1,abs(a))
    if k==3:return "kare D",a,2*r.randint(1,70)**2,n
    if k==4:return "azalan",a,-d,n
    if k==5:return "azalan uzun",abs(a),-r.randint(1,10),n
    if k==6:return "küçük",a,d,r.randint(1,20000)
    if k==7:return "büyük q",a,r.choice([9949,9999,9973,7560]),r.randint(1000,30000)
    if k==8:return "çok aile",r.choice([4,7,16,22,100,136]),r.choice([1,3,5,6,7]),n
    if k==9:return "sıfır",0,d,n
    if k==10:return "birim",r.randint(1,100),r.randint(1,48),n
    if k==11:return "uzun periyot",a,r.choice([9949,9999,8371,9919,9859]),n
    if k==12:return "q yakın",d//2+r.choice([-1,0,1]),d,n
    if k==13:return "2 üzeri 53",a,d,2**53+r.randint(-100,100)
    if k==14:return "güvenli aralık",a,d,r.randint(1,10**6)
    if k==15:return "tam sıfır", -r.randint(1,10000),1,n
    if k==16:return "büyük N",a,d,TOP-r.randint(0,10**8)
    return "rastgele",a,d,r.randint(1,10**r.randint(1,1000))

def mark(fn,needle):
    lines,num=inspect.getsourcelines(fn)
    return (fn.__code__,num+next(i for i,line in enumerate(lines) if needle in line))

# Ek maliyet yalnız sayaç geçişinde. Ana süreye settrace girmez.
MARKS={
 mark(pell.temel_cozum,"eski_u, u = u,"):"cf",mark(pell.ilerle,"x, y = nokta"):"pell",
 mark(pell.uygun_mu,"return (x - q)"):"modular",mark(hybrid.cheb,"n,j = j,"):"cheb",
 mark(pell.kismi_toplam,"return n *"):"sum",mark(pell.karesiz_tara,"S = kismi_toplam"):"checks",
 mark(pell.kokler,"S = kismi_toplam"):"checks",mark(pell.carpan_ciftleri,"b, kalan"):"factors"}
CODES={k for k,_ in MARKS}

def count(a,d,n):
    c=Counter()
    def trace(frame,event,arg):
        if event=="call" and frame.f_code not in CODES:return None
        if event=="line":
            key=MARKS.get((frame.f_code,frame.f_lineno))
            if key:c[key]+=1
        return trace
    sqrt=pell.isqrt
    def isqrt(x):
        c["isqrt"]+=1
        return sqrt(x)
    info={}
    try:
        pell.isqrt=hybrid.isqrt=pell.selection.isqrt=isqrt
        sys.settrace(trace)
        name,res=pell.ara(a,d,n,"hybrid",stats=info)
    finally:
        sys.settrace(None)
        pell.isqrt=hybrid.isqrt=pell.selection.isqrt=sqrt
    route=info.get("source",name)
    if name=="Kapalı form":route="constant" if not d else "square"
    route={"Tüm toplamlar negatif":"negative","Azalan dizi":"decreasing",
           "Azalan dizi · Karesiz bölenler":"descendingFree","Çarpan çiftleri":"factor"}.get(route,route)
    data={k:c[k] for k in ["isqrt",*MARKS.values()]}
    data.update(route=route,B=info.get("B"),H=info.get("H",0),roots=info.get("roots",0),
                pqa=info.get("steps",0),families=len(info.get("families",[])),
                scan_y=info.get("scanned",0),candidates=info.get("candidates",c["checks"]))
    return res,data

def measured(a,d,n):
    def batch(k):
        start=perf_counter_ns()
        for _ in range(k):
            result=pell.ara(a,d,n,"hybrid")[1]
        return (perf_counter_ns()-start),result
    loops=1
    while batch(loops)[0]<300000 and loops<2048:loops*=2
    series=[]
    for _ in range(GROUPS):
        elapsed,res=batch(loops)
        series.append(elapsed/1e6/loops)
    return res,dict(batch=loops,median_ms=median(series),**{f"ms{i+1}":t for i,t in enumerate(series)})

def begin():
    return subprocess.Popen(["node","--max-old-space-size=384",str(HERE/"kopru.mjs")],text=True,
                            stdin=subprocess.PIPE,stdout=subprocess.PIPE)

def test(i,proc,row):
    group,a,d,n=case(i)
    row.update(id=i,group=group,A=a,d=d,N=n,q=2*a-d,D=2*d)
    ref=expected(a,d,n)
    row["reference"]=ref[0]
    proc.stdin.write(json.dumps([a,d,str(n)])+"\n")
    proc.stdin.flush()
    js=json.loads(proc.stdout.readline())
    if ref[0]=="reject":
        try:pell.ara(a,d,n,"hybrid")
        except ValueError:
            if js.get("error") in ("Katsayı sınırı","N sınırı"):
                row.update(status="rejected")
                return
        raise AssertionError("Beklenen ret yok")
    if "error" in js:raise ArithmeticError(js["error"])
    row.update(js=js["route"])
    check(a,d,n,int(js["count"]),[(int(x,16),int(y,16)) for x,y in js["rows"]],ref)
    sol,ms=measured(a,d,n)
    replay,fields=count(a,d,n)
    if sol!=replay:raise ArithmeticError("Sayaç geçişi")
    if {"cost":"squarefree","budget":"squarefree"}.get(js["route"],js["route"])!=fields["route"]:
        raise ArithmeticError("Yol uyuşmazlığı")
    total=pell.adet(sol)
    pairs=[sol[k] for k in (0,1,total//3,total//2,total-2,total-1)] if ref[0]=="compact" else list(sol)
    check(a,d,n,total,pairs,ref)
    row.update(**fields,**ms,solutions=total,status="partial" if ref[0]=="compact" else "ok")

def stamp():return datetime.now(timezone.utc).isoformat()

def timeout(*_):raise TimeoutError("Vaka süresi")

def run(dest,seconds,limit,resume):
    dest.mkdir(parents=True,exist_ok=True)
    path=dest/"durum.json"
    digest=hashlib.sha256(b"\n".join((ROOT/k).read_bytes() for k in FILES)).hexdigest()
    if resume:
        state=json.loads(path.read_text())
        if state["digest"]!=digest:raise ValueError("Kaynak değişti")
        seconds=state["seconds"]
    else:
        if path.exists():raise ValueError("Yeni dizin veya --resume gerekli")
        state=dict(digest=digest,seed=SEED,started=stamp(),elapsed=0,cpu=0,count=0,seconds=seconds,
                   fixed=len(FIXED),status={},parts=0,python=platform.python_version(),os=platform.system(),
                   arch=platform.machine(),node=subprocess.check_output(["node","-v"],text=True).strip(),
                   commit=subprocess.check_output(["git","rev-parse","HEAD"],cwd=ROOT,text=True).strip())
    base,cpu=state["elapsed"],state["cpu"]
    start,cpu0=monotonic(),process_time()
    elapsed=lambda:base+monotonic()-start
    last=base
    buf=io.StringIO()
    writer=csv.DictWriter(buf,fieldnames=FIELDS,lineterminator="\n")
    def save():
        nonlocal last
        if buf.tell():
            target=dest/f"ham-{state['parts']+1:04}.csv.gz"
            tmp=target.with_suffix(".tmp")
            tmp.write_bytes(gzip.compress(buf.getvalue().encode("utf-8-sig"),mtime=0))
            tmp.replace(target)
            state["parts"]+=1
            buf.seek(0);buf.truncate()
        last=elapsed()
        state.update(elapsed=last,cpu=cpu+process_time()-cpu0,updated=stamp())
        tmp=path.with_suffix(".tmp")
        tmp.write_text(json.dumps(state,indent=2)+"\n")
        tmp.replace(path)
        print(f"{last:.2f} s | {state['count']} | {state['status']}",flush=True)
    proc=begin()
    signal.signal(signal.SIGALRM,timeout)
    try:
        while elapsed()<seconds and (not limit or state["count"]<limit):
            row={}
            try:
                signal.alarm(45)
                test(state["count"],proc,row)
            except Exception as exc:
                signal.alarm(0)
                row.update(status="timeout" if isinstance(exc,TimeoutError) else "failed",
                           error=type(exc).__name__+" "+str(exc)[:160])
                print("Sorun",row["id"],row["error"],flush=True)
                proc.kill();proc.wait();proc=begin()
            finally:signal.alarm(0)
            if not buf.tell():writer.writeheader()
            writer.writerow(row)
            state["count"]+=1
            key=row["status"]
            state["status"][key]=state["status"].get(key,0)+1
            if elapsed()-last>=60 or buf.tell()>=8_000_000:save()
        state["finished"]=stamp()
    except KeyboardInterrupt:print("Kesildi")
    finally:
        proc.terminate();proc.wait()
        save()

if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("--seconds",type=int,default=3*3600)
    p.add_argument("--limit",type=int,default=0)
    p.add_argument("--resume",action="store_true")
    p.add_argument("--output",type=Path,default=HERE/"ham")
    a=p.parse_args()
    run(a.output,a.seconds,a.limit,a.resume)
