// Aynı kontrolleri çevrimdışı dosyada ve istendiğinde stabil yayında çalıştır.
import {chromium} from "playwright-core";
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {readFile} from "node:fs/promises";
import {pathToFileURL} from "node:url";
import {resolve} from "node:path";
const site=process.argv[2]||pathToFileURL(resolve("site/index.html")).href;
const browser=await chromium.launch({executablePath:process.env.BROWSER_BIN||"/usr/bin/helium-browser"});
const page=await browser.newPage({viewport:{width:390,height:844}});
const errors=[];
page.on("pageerror",e=>errors.push(e.message));
page.on("request",r=>{if(site.startsWith("file:") && /^https?:/.test(r.url()))errors.push(r.url());});
const $=id=>page.locator("#"+id);
const TOP=10n**1000n;
async function submit(a,d,n){
  for(const [key,value] of Object.entries({A:a,d,N:n}))await $(key).fill(String(value));
  await page.locator("#form button").click();
  await page.waitForFunction(()=>!isci);
  assert.equal(await $("hata").innerText(),"");
  assert.equal(await page.evaluate(()=>!!sonuc),true);
}
async function overflow(){
  const issues=await page.evaluate(()=>[...document.querySelectorAll("body,main,main *")].filter(el=>
    el.clientWidth>0 && !el.matches("input,select,thead,thead *,canvas") && el.scrollWidth>el.clientWidth+1
  ).map(el=>[el.id||el.nodeName,el.clientWidth,el.scrollWidth]));
  assert.deepEqual(issues,[]);
}
async function download(){
  const ready=page.waitForEvent("download");
  await $("indir").click();
  const file=await ready;
  return JSON.parse(await readFile(await file.path(),"utf8"));
}
try{
  await page.goto(site);
  await page.waitForFunction(()=>!isci && sonuc);
  assert.equal(await page.locator("[data-demo]").count(),2);
  assert.equal(await page.locator("#ders details").count(),0);
  await submit(4,8,"1e1000");
  assert.equal(await $("N").inputValue(),"1e1000");
  await $("son").click();
  const last=await download();
  assert.equal(last.adet,String(TOP));
  assert.equal(last.N,String(TOP));
  assert.equal(last.sayfa,String((TOP+11n)/12n));
  assert.deepEqual(last.rows.at(-1),{n:String(TOP),m:String(2n*TOP),S:String(4n*TOP*TOP)});
  assert.equal(last.rows.length,4);
  assert.equal(last.form.r,"2");
  await overflow();
  await page.locator("#satirlar tr:last-child td:first-child summary").click();
  const exact=await page.locator("#satirlar tr:last-child td:first-child details span").innerText();
  assert.equal(exact.replaceAll(".",""),String(TOP));
  await overflow();
  await $("ilk").click();
  await $("sayfa").fill("1e500");
  await $("sayfa").press("Enter");
  assert.equal((await download()).rows[0].n,String(12n*10n**500n-11n));
  await $("yontemler").click();
  assert.match(await $("bilgi").innerText(),/192 indis/);
  assert.match(await $("oran").innerText(),/kat/);
  assert.ok(Number(await page.locator("#oran sup").innerText())>990);
  assert.doesNotMatch(await $("karsilastirma").innerText(),/Infinity|NaN|undefined/);
  await overflow();
  // Değişen üslere karşın rakamların aynı taban çizgisini ve sabit satır yüksekliğini denetle.
  const exponent=await page.evaluate(()=>{
    const el=alan("oran");
    const rect=node=>{const {y,height}=node.getBoundingClientRect();return [y,height];};
    const r=[];
    for(const exp of [-999,-10,-1,0,1,9,10,99,100,999,1000]){
      bilimBas(el,sureYaz(1,0,exp));
      const sup=el.querySelector("sup");
      r.push([sup.textContent,...rect(el),...rect(sup)]);
    }
    return r;
  });
  assert.deepEqual(exponent.map(x=>x[0]),["−999","−10","−1","0","1","9","10","99","100","999","1000"]);
  const delta=Math.max(...exponent.flatMap(x=>x.slice(1).map((v,i)=>Math.abs(v-exponent[0][i+1]))));
  assert.ok(delta<=.5);
  for(const [a,d,n,tip] of [[10000,-1,95n,"decreasing"],[10000,-1,96n,"descendingFree"],
    [10000,-1,TOP,"descendingFree"],[1,9999,TOP,"lmm"],[2,3,TOP,"scan"],
    [4,1,2n**53n+1n,"scan"],[10000,10000,TOP,"lmm"],[-10000,-10000,TOP,"decreasing"]]){
    await submit(a,d,n);
    assert.equal(await $("yontemler").getAttribute("aria-pressed"),"true");
    assert.equal(await page.evaluate(()=>sonuc.karar.tip),tip);
    const expected=JSON.parse(execFileSync("python3",["-c",`
from deney.referans import expected
import json
print(json.dumps([[str(x),str(y)] for x,y in expected(${a},${d},${n})[2]]))`],{encoding:"utf8",maxBuffer:32*1024*1024}));
    assert.deepEqual(await page.evaluate(()=>sonuc.noktalar.map(row=>row.map(String))),expected);
    await overflow();
  }
  for(const invalid of ["1e1001",String(TOP+1n),"2.0.0","1.000e999"]){
    await $("N").fill(invalid);
    await page.locator("#form button").click();
    assert.match(await $("hata").innerText(),/tam sayı/);
    assert.ok(await $("karsilastirma").isHidden());
  }
  await submit(2,3,1000);
  for(let i=0;i<2;i++){
    await $("N").fill("muzhab");
    await page.locator("#form button").click();
    assert.equal(await page.locator("[data-demo]").count(),3);
    assert.ok(await $("ders").isVisible());
    assert.ok(await page.locator("#ders details").count()>=18);
    assert.ok(await $("kumanda").isHidden());
    await page.evaluate(()=>document.querySelectorAll("#ders details").forEach(d=>d.open=true));
    await overflow();
    await page.locator('[data-demo="2"]').click();
    assert.ok(await $("ders").isHidden());
    assert.ok(await $("kumanda").isVisible());
    await $("don").click();
    assert.equal(await $("adet").innerText(),"(2)");
  }
  await page.reload();
  assert.equal(await page.locator("[data-demo]").count(),2);
  assert.deepEqual(errors,[]);
  console.log("Gerçek işçi, son sayfa, JSON, büyük çiftler ve koşullu sekme doğrulandı. Üs kayması",delta,"CSS px");
} finally {await browser.close();}
