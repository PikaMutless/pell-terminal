// Ön ölçüm. Negatif d için aynı son indis, aynı sonuçlar ve değişen sıra.
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const src=['dizi','pell'].map(x=>readFileSync('public/'+x+'.js','utf8')).join('\n')
const run=Function(src+';return coz')()
const lines=readFileSync("deney/azalan.csv","utf8").trim().split('\n').slice(1)
const out=['A,d,N,T,K,tüm indis ms,karesiz ms,grup,tekrar,çözüm']
for(const line of lines){
 const [a,d,n,t,k]=line.split(',').map(Number)
 const args=[a,d,BigInt(n),null],opt=[{linear:true},{source:"squarefree"}]
 const call=i=>run(...args,opt[i])
 assert.deepEqual(call(0).noktalar,call(1).noktalar)
 for(let i=0;i<5;i++){call(0);call(1)}
 const times=[[],[]],repeat=Math.max(1,Math.min(256,Math.floor(2500/n)))
 let result
 for(let group=0;group<15;group++){
  for(const i of [group%2,1-group%2]){
   const start=process.hrtime.bigint()
   for(let j=0;j<repeat;j++)result=call(i)
   times[i].push(Number(process.hrtime.bigint()-start)/1e6/repeat)
  }
 }
 out.push([a,d,n,t,k,...times.map(x=>x.sort((a,b)=>a-b)[7]),15,repeat,result.adet].join(","))
}
writeFileSync("deney/azalan-js.csv","\uFEFF"+out.join("\n")+"\n")
