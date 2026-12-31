import {chromium} from 'playwright-core'
import {writeFileSync,renameSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import os from 'node:os'
import {cases,frequency,groups,methods,metrics} from './demo-cases.mjs'
import {hash,inputs,oracle,source} from './demo-source.mjs'
import {instrument,measure} from './demo-measure.mjs'

const git=(...args)=>execFileSync("git",args,{encoding:"utf8"}).trim()
if(git("status","--porcelain","--",...inputs))throw Error("Ölçüm kaynağı için önce sürüm kaydı oluşturun.")
const refs=oracle(cases)
const counted=instrument(source)
const browser=await chromium.launch({executablePath:process.env.BROWSER_BIN,headless:true})
try{
  const info={version:2,commit:git("rev-parse","HEAD"),hash:hash(),groups:31,
    cpu:os.cpus()[0].model,os:os.platform()+" "+os.arch(),browser:browser.version(),
    timestamp:new Date().toISOString(),sampleSize:90000,estimateAbove:200000}
  const defaults=Object.keys(frequency).sort((a,b)=>frequency[b]-frequency[a]).slice(0,5)
  const data={info,frequency,defaults,methods,groups,metrics,cases:[]}
  const page=await browser.newPage()
  // Sanal belge yanıtı Playwright içinde üretilir. Ağ ve uygulama sunucusu yok.
  await page.route("**/*",r=>r.fulfill({contentType:"text/html",body:"<!doctype html>",
    headers:{"Cross-Origin-Opener-Policy":"same-origin","Cross-Origin-Embedder-Policy":"require-corp"}}))
  await page.goto("https://demo.invalid/")
  await page.addScriptTag({content:source})
  for(const [i,sample] of cases.entries()){
    const result=await page.evaluate(measure,{sample,ref:refs[i],counted,rounds:info.groups})
    console.log(sample.title,result.auto.actual,result.winners)
    data.cases.push(result)
  }
  if(info.hash!==hash())throw Error("Ölçüm sırasında kaynak değişti")
  const dest="src/data/demo-benchmarks.json"
  writeFileSync(dest+".tmp",JSON.stringify(data)+"\n")
  renameSync(dest+".tmp",dest)
}finally{await browser.close()}
