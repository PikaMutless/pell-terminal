// Geliştirme deneyi. Taşınabilir Python dağıtımı bu betiğe bağlı değildir.
import {chromium} from 'playwright-core'
import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
const output = process.argv[2] ?? "benchmark/results/web"
mkdirSync(output,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.BROWSER_BIN,headless:true})
const python=(code,input="")=>execFileSync("python3",["-c",code],{cwd:"benchmark",encoding:"utf8",input,maxBuffer:16*1024*1024})
try {
  const page=await browser.newPage()
  await page.addScriptTag({content:["dizi","pell"].map(s=>readFileSync("public/"+s+".js","utf8")).join("\n")})
  const summary={browser:browser.version(),rules:[1,2]}
  for(const split of ["doğrulama","nihai"]){
    const cases=JSON.parse(python(`
import json
from optimize_selection import holdout
from core import oracle
print(json.dumps([[c,oracle(c)[1]] for _,c in holdout("${split}",3)]))`))
    const rows=[]
    for(const [args,ref] of cases){
      const result=await page.evaluate(({args,ref})=>{
        const test=version=>coz(...args,null,{version})
        const stats=[1,2].map(version=>{
          const res=test(version)
          const pairs=Array.from({length:res.adet},(_,i)=>satir(res,i).map(Number))
          if(JSON.stringify(pairs)!==JSON.stringify(ref))throw Error("Çiftler "+args)
          let loops=1,dt
          do {
            const t=performance.now()
            for(let j=0;j<loops;j++) test(version)
            dt=performance.now()-t
            if(dt>=4 || loops>=65536)break
            loops*=2
          }while(true)
          return {version,route:res.stats.source,loops,groups:[]}
        })
        for(let i=0;i<7;i++){
          for(const s of i%2?[...stats].reverse():stats){
            const t=performance.now()
            for(let j=0;j<s.loops;j++)test(s.version)
            s.groups.push((performance.now()-t)/s.loops)
          }
        }
        return stats
      },{args,ref})
      for(const r of result){
        const medyan_ms=[...r.groups].sort((a,b)=>a-b)[3]
        if(!medyan_ms)throw Error("Çözünürlük "+args)
        rows.push({A:args[0],d:args[1],N:args[2],istenen:r.version===1?"old":"new",gercek:r.route,durum:"OK",medyan_ms,tekrar:r.loops,...Object.fromEntries(r.groups.map((x,i)=>["tur"+i+"_ms",x]))})
      }
    }
    const csv=[Object.keys(rows[0]),...rows.map(r=>Object.values(r))].map(r=>r.join(",")).join("\r\n")
    writeFileSync(output+"/"+split+".csv","\uFEFF"+csv+"\r\n")
    summary[split]=JSON.parse(python(`
import json,sys
from optimize_selection import gate,select
rows=json.load(sys.stdin)
print(json.dumps(dict(gate=gate(rows,'new'),means=select(rows,['old','new'])[1])))`,JSON.stringify(rows)))
    console.log(split,summary[split])
    writeFileSync(output+"/browser.json",JSON.stringify(summary,null,2))
  }
} finally {await browser.close()}
