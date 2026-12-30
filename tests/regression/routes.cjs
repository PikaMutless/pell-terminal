const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const {execFileSync} = require("node:child_process");
const ctx = vm.createContext({performance});
for (const f of ["dizi","pell","tarama"]) {
  vm.runInContext(fs.readFileSync("public/"+f+".js","utf8"),ctx);
}
for (const [ms, formatted] of [
  [.005014, "5,014 × 10⁻³ ms"],
  [.000123, "1,23 × 10⁻⁴ ms"],
  [22.536, "2,254 × 10¹ ms"],
  [1500, "1,5 × 10³ ms"],
  [.005123, "5,123 × 10⁻³ ms"],
  [.000147, "1,47 × 10⁻⁴ ms"],
  [21.553, "2,155 × 10¹ ms"],
  [1600, "1,6 × 10³ ms"],
]) {
  assert.equal(ctx.sureYaz(ms),formatted);
}
assert.match(ctx.sureYaz(0),/altında/);
assert.match(ctx.sureYaz(.001,.01),/altında/);
const cases=[
  [9,0,100,"constant"],[1,2,100,"square"],[4,-1,100,"decreasing"],
  [-5,1,3,"negative"],[7,8,1000,"factor"],[2,3,1000,"scan"],
  [4,3,100000,"scan"],[1,47,100000000,"lmm"],
  [1,47,100000000,"legacyLimit",{legacy:true}],
  [1,9999,100000,"cost"],[1,47,100000000,"budget",{limit:0}],
  [2,3,1000,"filter",{classic:"filter"}],[2,3,1000,"jump",{classic:"jump"}],
  [2,3,1000,"lmm",{source:"lmm"}],[2,3,1000,"scan",{generator:"pair"}],
  [4,3,100000,"jump",{classic:"jump"}],[4,3,100000,"filter",{classic:"filter"}],
  [1,47,100000,"lmm"],[1,9999,100001,"lmm",{version:1}],[1,9999,100001,"cost"],[100,1,10000,"scan"],[1,9999,100000,"lmm",{source:"lmm"}],
  [1,47,100000000,"lmm",{generator:"pair"}],[1,47,100000,"legacyLimit",{legacy:true}],
  [4,3,100000,"scan",{generator:"pair"}],[1,9999,100000,"legacyLimit",{legacy:true}],
  [2,3,1000,"lmm",{source:"lmm",generator:"pair"}]
];
const oracle=JSON.parse(execFileSync("python3",["-c",`
import sys,json
sys.path.insert(0,"tests")
from oracle.reference import expected
print(json.dumps([expected(a,d,n) for a,d,n in json.load(sys.stdin)]))
`],{input:JSON.stringify(cases.map(c=>c.slice(0,3)))}));
const report=fs.readFileSync("YONTEM_SECIM_RAPORU.md","utf8");
for(const [i,[A,d,N,tip,opt={}]] of cases.entries()){
  const run=()=>ctx.coz(A,d,N,null,opt);
  const r=run();
  assert.equal(r.karar.tip,tip);
  assert.deepEqual(Array.from({length:r.adet},(_,i)=>Array.from(ctx.satir(r,i),Number)),oracle[i]);
  const [ad,neden]=ctx.yontemBilgisi(r);
  assert.ok(neden.length>10);
  if(r.karar.B && tip!=="budget") assert.ok(neden.includes(r.karar.B.toLocaleString("tr-TR")));
  if(!process.argv.includes("--measure")){
    const actual=report.split("\n").some(line=>line.startsWith("| "+tip+":") &&
      line.includes("| "+[A,d,N].join(", ")+" | "+r.adet+" |") &&
      line.includes(neden.replaceAll("|","&#124;")));
    assert.ok(actual,"Açıklama veya örnek farklı "+[tip,A,d,N]);
  }
  if(process.argv.includes("--measure")){
    console.log("|",tip+":"+ (opt.generator||"default"),"|",ad,"|",[A,d,N].join(", "),"|",r.adet,"|",ctx.sureYaz(ctx.medyan(run)),"|",neden.replaceAll("|","&#124;"),"|");
  }
}
const data=require("../../src/data/demo-benchmarks.json");
for(const {A,d,N,rows,auto} of data.cases.slice(0,3)){
  const ref=ctx.coz(A,d,N);
  const plan=ctx.yaris(ref);
  assert.equal(plan.length,15);
  const by=id=>rows.find(r=>r.id===id);
  if(N===1000){
    assert.equal(by("brute").counts.index,1000);
    assert.deepEqual(["filter","jump","scan+cheb"].map(id=>by(id).counts.seed),[2,2,1]);
    assert.deepEqual(["filter","jump","scan+cheb"].map(id=>by(id).counts.skipped),[0,2,2]);
    assert.equal(auto.counts.pell,2);
  }
  if(d===47){
    const c=auto.counts;
    assert.deepEqual([c.residues,c.roots,c.pqa,c.families,c.modular,c.verify],[77,14,119,15,30,13]);
    assert.equal(by("brute").kayitlar.at(-1).n,90000);
  }
  assert.equal(auto.actual,ctx.yolKimligi(ref));
  assert.equal(by("brute").tahmini,N>data.info.estimateAbove);
  for(const mod of ["filter","jump"])assert.equal(!!by(mod).engel,d===47);
  for(const row of rows.filter(r=>!r.engel)){
    assert.ok(row.sure>0);
    assert.equal(row.kayitlar[0].n,0);
    assert.equal(row.kayitlar.at(-1).n,row.total);
    assert.ok(row.kayitlar.every((k,i)=>!i||k.n===null||k.n>=row.kayitlar[i-1].n));
    assert.ok(row.kayitlar.every((k,i)=>!i||k.t>=row.kayitlar[i-1].t));
    if(!row.tahmini)assert.equal(row.kayitlar.at(-1).hits,ref.adet);
  }
}
if(process.argv.includes("--measure")){
  console.log("| brute:default | Brute force | 2, 3, 1000 |",ctx.tara(2,3,1,1000),"|",ctx.sureYaz(ctx.medyan(()=>ctx.tara(2,3,1,1000))),"| Her indis sırayla sınanır. |");
}

assert.equal(ctx.coz(1,47,100000000).karar.B,9947880n);
assert.equal(ctx.coz(1,47,100000000).stats.steps,119);
assert.equal(ctx.coz(1,9999,100000).karar.tip,"cost");
assert.equal(ctx.coz(1,9999,100001,null,{version:1}).karar.tip,"lmm");
assert.equal(ctx.coz(2,3,1000,null,{classic:"filter"}).karar.tip,"filter");
console.log("Karar tablosu, bağımsız çiftler, zaman ve iz denetimleri geçti.");
