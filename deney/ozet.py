"""Tamamlanmış uc_saat kaydını denetle, tek ham CSV'ye ve betimsel tablolara dönüştür."""
import argparse
import csv
import gzip
import hashlib
import io
import json
from array import array
from collections import Counter, defaultdict
from contextlib import contextmanager
from pathlib import Path
from statistics import fmean, median, stdev
from zipfile import ZIP_DEFLATED, ZipFile

from uc_saat import HERE, ROOT, FILES, FIELDS, GROUPS, TOP

ROUTES = {
    "constant": "Sabit dizi",
    "square": "Karesel toplam",
    "negative": "Negatif toplamları eleme",
    "factor": "Çarpan çiftleri",
    "decreasing": "Azalan · kısa tarama",
    "descendingFree": "Azalan · karesiz bölenler",
    "squarefree": "Artan · karesiz bölenler",
    "scan": "Çift y ve Chebyshev",
    "lmm": "LMM ve Chebyshev",
}
LABELS = {
    "cf": "Sürekli kesir adımı", "scan_y": "Çift y denemesi",
    "H": "LMM kalıntı denemesi", "roots": "LMM kökü", "pqa": "PQa adımı",
    "families": "Başlangıç ailesi", "modular": "Modüler denetim",
    "pell": "Pell çarpımı", "cheb": "Chebyshev adımı", "isqrt": "Tam sayı karekökü",
    "sum": "Toplam formülü", "checks": "Doğrudan indis kontrolü",
    "factors": "Çarpan denemesi", "candidates": "Üretici adayı",
}
FULL = {"sum", "index", "formula"}
STATS = ["Girdi", "Ortalama", "Medyan", "Örnek SS", "En küçük", "En büyük", "P95", "P99"]


def stats(values):
    xs = sorted(values)
    def percentile(f):
        i = (len(xs)-1)*f
        j = int(i)
        return xs[j] + (i-j)*(xs[min(len(xs)-1, j+1)]-xs[j])
    return (len(xs), fmean(xs), median(xs), stdev(xs) if len(xs)>1 else None,
            xs[0], xs[-1], percentile(.95), percentile(.99))


def table(path, header, rows):
    with path.open("w", encoding="utf-8-sig", newline="") as out:
        writer = csv.writer(out, lineterminator="\n")
        writer.writerow(header)
        for row in rows:
            if len(row) != len(header):
                raise ValueError("Sütun sayısı")
            writer.writerow(row)


def read_csv(stream):
    reader = csv.DictReader(stream)
    if reader.fieldnames != FIELDS:
        raise ValueError("Şema farklı")
    yield from reader


def source_rows(path, meta):
    if path.is_dir():
        for i in range(1, meta["parts"]+1):
            with gzip.open(path/f"ham-{i:04}.csv.gz", "rt", encoding="utf-8-sig", newline="") as src:
                yield from read_csv(src)
    else:
        with ZipFile(path) as z, z.open("ham.csv") as raw, io.TextIOWrapper(
                raw, encoding="utf-8-sig", newline="") as src:
            yield from read_csv(src)


@contextmanager
def pack(folder, meta):
    tmp = folder/"ham.zip.tmp"
    with ZipFile(tmp,"w",ZIP_DEFLATED,compresslevel=6) as z:
        z.writestr("durum.json",json.dumps(meta, ensure_ascii=False, indent=2)+"\n")
        with z.open("ham.csv","w") as buf, io.TextIOWrapper(
                buf, encoding="utf-8-sig", newline="") as stream:
            writer = csv.DictWriter(stream, fieldnames=FIELDS, lineterminator="\n")
            writer.writeheader()
            yield writer
    tmp.replace(folder/"ham.zip")


def profile(n):
    if n == TOP:
        return "N = 10^1000"
    if n > 10**308:
        return "10^308 < N < 10^1000"
    if n > 2**53-1:
        return "2^53 ≤ N ≤ 10^308"
    if n > 10**11:
        return "10^11 < N < 2^53"
    return "N ≤ 10^11"


def descending(folder):
    rows=[]
    for code,sample in [("", "İlk"), ("-kontrol", "Doğrulama")]:
        for suffix,language in [("", "Python"), ("-js","Node.js")]:
            with (HERE/f"azalan{code}{suffix}.csv").open(encoding="utf-8-sig") as f:
                records=list(csv.DictReader(f))
            for big in (False,True):
                group=[r for r in records if (int(r["T"])>=96)==big]
                full=[float(r["tüm indis ms"]) for r in group]
                short=[float(r["karesiz ms"]) for r in group]
                ratios=[x/y for x,y in zip(full,short)]
                rows.append([sample,language,"T ≥ 96" if big else "T < 96",len(group),
                             sum(x>1 for x in ratios),median(full),median(short),median(ratios),
                             min(ratios),max(ratios)])
    table(folder/"TUBITAK_azalan.csv",["Örneklem","Ortam","Koşul","Girdi","Karesiz daha kısa",
          "Doğrusal medyan ms","Karesiz medyan ms","Eşli medyan kat","En küçük kat","En büyük kat"],rows)


def summarize(src, folder, pilot=False):
    if src.is_dir():
        meta=json.loads((src/"durum.json").read_text())
    else:
        with ZipFile(src) as z:
            meta=json.loads(z.read("durum.json"))
    if not pilot and ("finished" not in meta or meta["elapsed"]<meta["seconds"]):
        raise ValueError("Zaman bütçesi tamamlanmadı")
    digest = hashlib.sha256(b"\n".join((ROOT/k).read_bytes() for k in FILES)).hexdigest()
    if digest!=meta["digest"]:
        raise ValueError("Motor veya deney kaynağı değişti. Ölçülen sürümü kullanın.")
    folder.mkdir(parents=True,exist_ok=True)
    by_time = defaultdict(lambda:array("d"))
    by_count = defaultdict(lambda:array("q"))
    statuses = Counter()
    validation = Counter()
    fixed, errors, slowest = [], [], {}
    seen = set()
    groups = calls = 0
    from contextlib import nullcontext
    with (pack(folder,meta) if src.is_dir() else nullcontext()) as sink:
        for index, r in enumerate(source_rows(src,meta)):
            if None in r or None in r.values() or int(r["id"])!=index:
                raise ValueError(f"Sıra veya satır hatası {index}")
            a,d,n = [int(r[k]) for k in ("A","d","N")]
            if int(r["D"])!=2*d or int(r["q"])!=2*a-d:
                raise ValueError("D veya q")
            seen.add((a,d,n))
            if sink:
                sink.writerow(r)
            status = r["status"]
            route = r["route"]
            statuses[status]+=1
            validation[status,r["reference"],route]+=1
            if index<meta["fixed"]:
                fixed.append(list(r.values()))
            if status in {"failed","timeout"}:
                errors.append(list(r.values()))
                continue
            if status=="rejected" and r["reference"]=="reject":
                continue
            if not (status=="ok" and r["reference"] in FULL or
                    status=="partial" and r["reference"]=="compact"):
                raise ValueError("Doğrulama kapsamı")
            t=[float(r[f"ms{i+1}"]) for i in range(GROUPS)]
            m=median(t)
            if min(t)<=0 or m!=float(r["median_ms"]) or int(r["batch"])<1:
                raise ValueError(f"Ölçüm hatası {index}")
            groups+=len(t)
            calls+=int(r["batch"])*len(t)
            scope="Tam" if status=="ok" else "Kısmi"
            name=ROUTES[route]
            for key in [("Yöntem",name),("Grup",r["group"]),("N",profile(n)),("Genel","Bütün girdiler")]:
                by_time[(*key,scope)].append(m)
            for key in LABELS:
                if key=="candidates" and route not in {"scan","lmm"}:
                    continue
                by_count[name,scope,key].append(int(r[key]))
            if (route,scope) not in slowest or m>slowest[route,scope][0]:
                slowest[route,scope]=(m,list(r.values()))
        if dict(statuses)!=meta["status"] or sum(statuses.values())!=meta["count"]:
            raise ValueError("Ham satırlar ile kayıt özeti uyuşmuyor")
    table(folder/"kapsam.csv",["Durum","Referans","Yol","Kayıt"],
          [(*k,v) for k,v in sorted(validation.items())])
    table(folder/"sabit.csv",FIELDS,fixed)
    table(folder/"sorunlar.csv",FIELDS,errors)
    table(folder/"uc-sureler.csv",FIELDS,[v[1] for k,v in sorted(slowest.items())])
    table(folder/"sure.csv",["Sınıflama","Koşul","Denetim","Girdi",*[x+" ms" for x in STATS[1:]]],
          [(*k,*stats(v)) for k,v in sorted(by_time.items())])
    table(folder/"islem.csv",["Yöntem","Denetim","İşlem",*STATS],
          [(name,scope,LABELS[k],*stats(v)) for (name,scope,k),v in sorted(by_count.items())])
    # Kısa tablo. Her satıra o yöntemin kendi ölçülen işlemi eklenir.
    unit={"constant":"isqrt","square":"isqrt","factor":"factors",
          "decreasing":"checks","descendingFree":"checks","squarefree":"checks",
          "scan":"scan_y","lmm":"pqa","negative":"sum"}
    simple=[]
    for route,name in ROUTES.items():
        for scope in ["Tam","Kısmi"]:
            values=by_time.get(("Yöntem",name,scope))
            if not values:
                continue
            size,mean,med,sd,_,_,p95,_=stats(values)
            key=unit[route]
            simple.append([name,scope,size,mean,med,sd,p95,LABELS[key],fmean(by_count[name,scope,key])])
    table(folder/"TUBITAK.csv",["Yöntem","Denetim","Girdi","Ort. ms","Medyan ms","SS ms",
                                "P95 ms","Sayaç","Ort. adet"],simple)
    data={"kayıt":meta["count"],"farklı_girdi":len(seen),"süre_grubu":groups,
          "zamanlı_çağrı":calls,"saniye":meta["elapsed"],**statuses}
    table(folder/"kosu.csv",list(data),[list(data.values())])
    descending(folder)
    print(data)


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, nargs="?", default=HERE/"sonuclar/ham.zip")
    parser.add_argument("--output", type=Path, default=HERE/"sonuclar")
    parser.add_argument("--pilot",action="store_true",help="Kısa deneyi ayrı bir klasörde özetle")
    args=parser.parse_args()
    if args.pilot and args.output.resolve()==(HERE/"sonuclar").resolve():
        parser.error("Pilot için ayrı bir --output kullanın.")
    summarize(args.source,args.output,args.pilot)
