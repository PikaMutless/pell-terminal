// Filtre ve gösterimden bağımsız gerçek gruplar. Örnekler için yalnız ölçülen
// blok süresini yaz. Tam N'ye genişletilmiş bir süre CSV'ye girmez.
import {readFileSync,writeFileSync} from "node:fs"
import {hash} from "./demo-source.mjs"

const {info,cases,metrics,methods}=JSON.parse(readFileSync("src/data/demo-benchmarks.json","utf8"))
if(info.hash!==hash())throw Error("Ölçüm kaynağı değişti")
const names=new Map(methods.map(m=>[m.id,m.ad]))
const cell=v=>'"'+String(v??"").replaceAll('"','""')+'"'
function csv(file,rows){
  const data=rows.map(row=>row.map(cell).join(",")).join("\n")
  writeFileSync("deney/"+file,"\uFEFF"+data+"\n")
}

const ids=["Örnek","A","d","N","Ölçülen yol","Gerçek yöntem","Çıktı"]
const time=[ids.concat(["Grup","Çağrı/grup","Çözüm","Ortalama ms","Medyan ms","En küçük ms",
  "En büyük ms","SS ms","P05 ms","P95 ms","± bant ms","Saat adımı ms"])]
const counts=[ids.concat(Object.values(metrics))]
for(const [index,s] of cases.entries()){
  for(const r of [...s.rows,s.auto]){
    if(r.durum!=="ok")continue
    if(r.tahmini && r.id!=="brute")throw Error("Beklenmeyen tahmin")
    const id=[index+1,s.A,s.d,s.N,r.id,names.get(r.actual),
      r.tahmini?info.sampleSize+" indis örneği":r.scope==="compact"?"Kapalı form":"Bütün çiftler"]
    time.push([...id,r.times.length,r.loops,r.adet,
      ...["mean","sure","min","max","sd","p05","p95","band","adim"].map(k=>r[k]/r.multiplier)])
    counts.push([...id,...Object.keys(metrics).map(k=>r.counts[k])])
  }
}
csv("tarayici-sure.csv",time)
csv("tarayici-islem.csv",counts)
