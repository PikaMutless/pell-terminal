import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {hash,oracle,source} from "../../scripts/demo-source.mjs";
import {cases,methods} from "../../scripts/demo-cases.mjs";

const data=JSON.parse(readFileSync("src/data/demo-benchmarks.json"));
const {coz,satir,tara,ornekBaslangiclari,yaris,yolKimligi,yontemBilgisi,karsilastir,ilerleme}=
  Function(source+"\n"+readFileSync("public/karsilastir.js","utf8")+
    ";return {coz,satir,tara,ornekBaslangiclari,yaris,yolKimligi,yontemBilgisi,karsilastir,ilerleme}")();
assert.equal(hash(),data.info.hash,"Ölçüm kaynakları değişti. benchmark:demo çalıştırın.");
assert.match(data.info.commit,/^[a-f0-9]{40}$/);
assert.deepEqual(methods,data.methods);
assert.deepEqual([0,1,2,3].map(g=>methods.filter(m=>m.group===g).length),[8,4,1,2]);
assert.equal(data.cases.length,cases.length);
const ids=methods.map(m=>m.id);
const frequency=JSON.parse(execFileSync("python3",["-c",`
import csv,json,glob,collections
c=collections.Counter()
with open(glob.glob("benchmark/evidence/03_*")[0], encoding="utf-8-sig") as f:
    rows=csv.reader(f)
    next(rows)
    for r in rows:
        c[({"d=0":"constant","q=0":"square"}[r[0]] if r[2]=="closed" else r[2])]+=int(r[4])
print(json.dumps(c))
`]));
assert.deepEqual(data.frequency,frequency);
assert.deepEqual(data.defaults,Object.keys(frequency).sort((a,b)=>frequency[b]-frequency[a]).slice(0,5));
const refs=oracle(cases);
const measured=new Set(), automatic=new Set();
let ok=0,limits=0,na=0,estimates=0;
for(const [i,s] of data.cases.entries()){
  const {A,d,N}=s;
  for(const k in cases[i]) assert.equal(s[k],cases[i][k]);
  const auto=coz(A,d,N);
  automatic.add(yolKimligi(auto));
  assert.equal(s.auto.actual,yolKimligi(auto));
  assert.equal(s.reasonAuto,yontemBilgisi(auto)[1]);
  assert.equal(s.D,2*d);
  assert.equal(s.q,2*A-d);
  assert.equal(s.B,auto.karar.B===undefined?null:Number(auto.karar.B));
  assert.equal(s.R,s.B===null?null:Math.abs(s.q)/(s.q%2?1:2));
  const [scope,ref]=refs[i];
  assert.equal(scope,s.verification);
  assert.deepEqual(new Set(s.rows.map(r=>r.id)),new Set(ids));
  const plan=yaris(auto);
  for(const r of [...s.rows,s.auto]){
    const p=r.id==="auto"?{options:{},durum:"pending"}:plan.find(p=>p.id===r.id);
    assert.deepEqual(r.options,p.options);
    if(p.durum!=="pending"){
      assert.equal(r.durum,p.durum);
      assert.equal(r.engel,p.engel);
      assert.equal(r.sure,undefined);
      if(r.durum==="limit")limits++;else na++;
      continue;
    }
    assert.equal(r.durum,"ok");
    assert.equal(r.actual,r.id==="auto"?s.auto.actual:r.id);
    const t=[...r.times].sort((a,b)=>a-b);
    assert.ok(r.loops>=1&&t.length>=15&&r.adim>0&&r.min>=r.adim);
    assert.equal(t.length,data.info.groups);
    assert.equal(r.min,t[0]);
    assert.equal(r.max,t.at(-1));
    assert.equal(r.sure,t[t.length>>1]);
    assert.equal(r.mean,t.reduce((a,b)=>a+b)/t.length);
    assert.equal(r.band,Math.max(r.adim,2*t.map(x=>Math.abs(x-r.sure)).sort((a,b)=>a-b)[t.length>>1]));
    assert.ok(r.sd>=0&&r.min<=r.p05&&r.p05<=r.sure&&r.sure<=r.p95&&r.p95<=r.max);
    if(r.id==="brute"){
      const rows=[];
      const sample=N>data.info.estimateAbove;
      assert.equal(r.tahmini,sample);
      if(sample)estimates++;
      const starts=sample?ornekBaslangiclari(N):[1],len=sample?30000:N;
      for(const n of starts)tara(A,d,n,n+len-1,null,rows);
      assert.equal(r.counts.index,starts.length*len);
      assert.equal(r.adet,rows.length);
      if(scope==="kısmi"){
        assert.equal(rows.length,90000);
        rows.forEach(([n,m])=>assert.equal(m,2n*BigInt(n)));
      }else assert.deepEqual(rows.map(p=>p.map(Number)),ref.filter(([n])=>starts.some(a=>a<=n&&n<a+len)));
    }else{
      const x=coz(A,d,N,null,p.options);
      assert.equal(yolKimligi(x),r.actual);
      assert.equal(r.adet,x.adet);
      if(scope==="kısmi"){
        assert.equal(x.adet,ref[0]);
        for(const [k,pair] of Object.entries(ref[1]))assert.deepEqual(satir(x,Number(k)).map(Number),pair);
      }else assert.deepEqual(Array.from({length:x.adet},(_,i)=>satir(x,i).map(Number)),ref);
      if(x.stats?.source==="lmm")assert.equal(r.counts.pqa,x.stats.steps);
    }
    if(r.id==="auto")continue;
    ok++;measured.add(r.id);
    assert.equal(ilerleme(r,0).oran,0);
    assert.equal(ilerleme(r,r.sure).oran,1);
    for(const [j,k] of r.kayitlar.entries()){
      if(j>0)assert.ok(k.t>=r.kayitlar[j-1].t && k.hits>=r.kayitlar[j-1].hits);
      if(k.t<r.sure)assert.ok(ilerleme(r,k.t).oran<1);
    }
  }
  const exact=s.rows.filter(r=>r.durum==="ok"&&!r.tahmini);
  const best=exact.reduce((a,b)=>a.sure<b.sure?a:b);
  assert.deepEqual(s.winners,exact.filter(r=>r.sure-r.band<=best.sure+best.band).map(r=>r.id));
  for(const selection of [[],["brute"],data.defaults,ids,ids.slice(8,12)]){
    for(const metric of Object.keys(data.metrics)){
      for(const mode of ["opt","all","log"]){
        const {yollar,enUzun}=karsilastir(s,selection,mode!=="opt",mode==="log",metric);
        const pool=yollar.filter(y=>mode!=="opt"||y.id!=="brute");
        assert.equal(enUzun,Math.max(0,...pool.map(y=>y.sure)));
        const max=Math.max(0,...pool.map(y=>y.counts[metric]??0));
        const min=Math.min(...pool.filter(y=>!y.tahmini).map(y=>y.sure));
        for(const y of yollar){
          if(!pool.includes(y)){assert.deepEqual([y.olcek,y.oran,y.is],[null,null,null]);continue}
          assert.equal(y.oran,y.tahmini?null:y.sure/min);
          assert.ok(y.olcek>0&&y.olcek<=1);
          if(mode!=="log")assert.equal(y.olcek,y.sure/enUzun);
          assert.equal(y.is,y.counts[metric]==null?null:max?y.counts[metric]/max:0);
        }
      }
    }
  }
}
assert.deepEqual(measured,new Set(ids));
assert.deepEqual(automatic,new Set(Object.keys(frequency)));
console.log(data.cases.length,"örnek,",measured.size,"yol,",ok,"kayıt (",estimates,"tahmin dahil),",limits,"sınır,",na,"uygulanamaz / aynı yol");
