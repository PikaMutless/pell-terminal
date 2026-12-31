import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const output = process.env.SCREENSHOTS || "tests/visual/output";
await mkdir(output, { recursive: true });
const sizes = [[320,568], [390,844], [768,1024], [1366,768], [1024,768], [1920,1080], [3840,2160]];
const browser = await chromium.launch({ executablePath: process.env.BROWSER_BIN || "/usr/bin/helium-browser" });
const page = await browser.newPage({ reducedMotion: "reduce" });
page.setDefaultTimeout(10000);
const errors = [];
page.on("pageerror", e => errors.push(e.message));
page.on("request", r => {
  if (r.url().startsWith("http")) errors.push(r.url());
});
const byId = id => page.locator("#" + id);
const click = id => byId(id).click();
const read = id => byId(id).innerText();
const fill = (id, value) => byId(id).fill(String(value));
const waitReady = () => page.waitForFunction(() => !document.querySelector("#kumanda").hidden);
async function demo(n) {
  await page.locator("[data-demo='" + n + "']").click();
  if(n===2 || await page.evaluate(()=>girdi.son>1))await waitReady();
}
async function seek(fraction) {
  await byId("adim").evaluate((slider, value) => {
    slider.value = Math.round(value * slider.max);
    slider.dispatchEvent(new Event("input"));
  }, fraction);
}

let frames = 0;
async function geometry(label) {
  const result = await page.evaluate(async () => {
    const original = olcum, last = sonAdim, position = adim;
    const bars = [...document.querySelectorAll("#yaris .iz:not([hidden])")];
    const controls = document.querySelectorAll("#kumanda,#basa,#once,#oynat,#sonra,#adim,#hiz,#devam");
    const elements = [...controls, ...bars,...document.querySelectorAll("#yaris .cetvel:not([hidden])")];
    const rects = () => elements.map(el => {
      const {x,y,width,height} = el.getBoundingClientRect();
      return [x,y,width,height];
    });
    git(0);
    const initial = rects();
    let delta = 0;
    function measure() {
      rects().forEach((rect,i) => rect.forEach((value,j) => {
        delta = Math.max(delta, Math.abs(value - initial[i][j]));
      }));
      const first = bars[0].getBoundingClientRect();
      for (const bar of bars) {
        const {x,width,height} = bar.getBoundingClientRect();
        if (height < 14 || height > 18 || x !== first.x || width !== first.width)
          throw Error("Çubuk boyutları uyuşmuyor");
      }
      for (const el of document.querySelectorAll("#konum,#gecen,.sayac,.zaman,#oynat"))
        if (el.scrollWidth > el.clientWidth + 1) throw Error("Taşma: " + el.textContent);
    }
    try {
      const play = [alan("oynat").textContent];
      oynat();
      play.push(alan("oynat").textContent);
      measure();
      await new Promise(resolve => setTimeout(resolve, 120));
      measure();
      dur();
      for (const step of [0,1,15,150,299,300,2500,5000,9999,10000]) {
        git(step);
        measure();
      }
      play.push(alan("oynat").textContent);
      // Yalnızca görünüm testi. Gerçek kayıtlarda her basamak geçişi bulunmayabilir.
      const steps = [0,9,10,99,100,999,1000];
      sonAdim = 1000;
      const enUzun = 10.123;
      const kayitlar = steps.map(n => ({
        t: enUzun * n / sonAdim, n, hits:n, phase:"Test"
      }));
      olcum = {enUzun, yollar: original.yollar.map(y => ({
        ...y, sure:enUzun, total:1000, label:"indis", linear:false, adim:0.001, kayitlar
      }))};
      const frames = steps.map(n => {
        git(n);
        measure();
        const read = selector => document.querySelector("#yaris " + selector).textContent;
        return [read(".sayac").split(" ")[0], read(".yuzde"), read(".asama"), alan("gecen").querySelector("sup")?.textContent];
      });
      olcum=original;
      sonAdim=last;
      git(0);
      const initialIds=secimler.slice();
      const byMode=bars.map(el=>el.closest("article").dataset.mod);
      const beforeScroll=scrollY;
      alan("duzenle").click();
      measure();
      if(alan("secici").scrollWidth>alan("secici").clientWidth+1)throw Error("Seçim paneli taşıyor");
      function selectionMeasure(){
        for(const [i,id] of byMode.entries()){
          bars[i]=document.querySelector('[data-mod="'+id+'"] .iz');
          elements[controls.length+i]=bars[i];
        }
        elements.splice(controls.length+bars.length,Infinity,...document.querySelectorAll("#yaris .cetvel:not([hidden])"));
        elements.length=initial.length;
        measure();
      }
      uygula(initialIds.slice(0,-1));
      // Son satırı çıkarıp geri eklerken kalan satırları ve kumandayı ölç.
      const remaining=[...controls,...document.querySelectorAll("#yaris .iz")];
      if(remaining.length!==controls.length+initialIds.length-1)throw Error("Satır kaldırılmadı");
      remaining.forEach((el,i)=>{
        const {x,y,width,height}=el.getBoundingClientRect();
        [x,y,width,height].forEach((v,j)=>{delta=Math.max(delta,Math.abs(v-initial[i][j]));});
      });
      alan("hepsi").click();
      selectionMeasure();
      uygula(initialIds);
      selectionMeasure();
      alan("secBitti").click();
      selectionMeasure();
      if(scrollY!==beforeScroll)throw Error("Panel sayfayı kaydırdı");
      return {delta,frames,play};
    } finally {
      olcum = original;
      sonAdim = last;
      git(position);
    }
  });
  assert.deepEqual(result.play, ["Başlat","Duraklat","Tekrar"]);
  assert.deepEqual(result.frames.map(f=>f[0]), ["0","9","10","99","100","999","1.000"]);
  assert.deepEqual(result.frames.slice(3).map(f=>f[1]), ["%9,9","%10,0","%99,9","%100"]);
  assert.deepEqual(result.frames.slice(-2).map(f=>f[2]), ["İşlem devam ediyor","Tamamlandı"]);
  assert.match(result.frames[1][3], /^−2$/);
  assert.match(result.frames.at(-1)[3], /^1$/);
  console.log(label, "maksimum değişim", result.delta, "CSS px");
  assert.ok(result.delta <= 0.5);
}

async function check(name, capture = true) {
  await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
  const issues = await page.evaluate(() => {
    const problems = [];
    for (const el of document.querySelectorAll("body, main, #sunum *, #hesaplayici *")) {
      if (!el.clientWidth || el.matches("input, select, thead, thead *, canvas")) continue;
      if (el.scrollWidth > el.clientWidth + 2) problems.push(el.id || el.tagName);
    }
    const buttons = [...document.querySelectorAll("#sunum button, #sunum select, #sunum input")]
      .map(el => el.getBoundingClientRect()).filter(r => r.width);
    for (const [i, r] of buttons.entries()) {
      if (buttons.slice(i+1).some(b => Math.min(b.right,r.right) > Math.max(b.left,r.left)+1 &&
          Math.min(b.bottom,r.bottom) > Math.max(b.top,r.top)+1)) problems.push("çakışma");
    }
    const c = document.querySelector("canvas");
    if (c.clientWidth) {
      const pixels = c.getContext("2d").getImageData(0,0,c.width,c.height).data;
      if (!pixels.some((v,i) => i%4 === 3 && v)) problems.push("boş grafik");
      if (Math.abs(c.width - c.clientWidth * devicePixelRatio) > 1) problems.push("ölçek");
    }
    return problems;
  });
  if (capture || issues.length) await page.screenshot({ path: output + "/" + name + ".png", fullPage: true });
  if (issues.length) errors.push(name + " " + issues.join(","));
  frames++;
}

try {
  await page.goto(pathToFileURL(resolve("site/index.html")).href);
  await byId("satirlar").locator("tr").first().waitFor();
  assert.equal(await read("adet"), "(6)");
  assert.equal(await read("toplamFormulu"), "Sₙ = n [4 + 3(n − 1)] / 2");
  assert.equal(await read("toplamDegeri"), "S(8) = 100");
  await fill("n", 800);
  assert.equal(await read("toplamDegeri"), "S(800) = 960.400");
  await fill("n", 8);
  await check("hesaplayici");
  await click("yontemler");
  assert.match(await read("gerekce"),/B = 2 ≤ 32/);
  assert.match(await read("sure"),/× 10.* ms|çözünürlüğünün altında/);
  await click("sonuclar");
  await click("kesfet");
  assert.equal(await page.locator("#secici input").count(),15);
  assert.equal(await page.locator("[data-demo]").count(),2);
  assert.equal(await page.locator("#secici fieldset").count(),4);
  assert.equal(await page.locator("#ornek option").count(), 17);
  for (const [width,height] of sizes) {
    await page.setViewportSize({ width, height });
    for (const n of [1, 2]) {
      await demo(n);
      for (const f of [0,.5,1]) {
        await seek(f);
        await check(width + "-" + n + "-" + f);
      }
      if (n === 1) assert.match(await read("neden"), /10²/);
      if (n === 2) {
        await geometry(width);
        assert.equal(await page.locator("#yaris article").count(),8);
        assert.match(await read("yaris"), /2 çözüm/);
        assert.match(await read("yonerge"), /B = 2 ≤ 32/);
      }
      if (width === 1024) {
        const box = await byId("oynat").boundingBox();
        assert.ok(box.y + box.height <= height, "Projektörde oynat düğmesi kesiliyor");
      }
    }
  }
  await page.setViewportSize({width:1024,height:768});
  await demo(2);
  await click("sonra");
  await byId("oynat").focus();
  await page.keyboard.press("ArrowRight");
  assert.equal(await byId("adim").inputValue(),"200");
  await page.keyboard.press("ArrowLeft");
  assert.equal(await byId("adim").inputValue(),"100");
  const bars = () => page.locator("#yaris .iz:visible").evaluateAll(items =>
    items.map(el=>({width:el.getBoundingClientRect().width, max:Number(el.ariaValueMax), value:Number(el.ariaValueNow)})));
  await seek(0);
  const startBars = await bars();
  assert.deepEqual(startBars.map(b=>b.max),Array(8).fill(100));
  assert.ok(startBars.every(b=>b.value===0));
  await seek(.5);
  const midBars = await bars();
  assert.deepEqual(midBars.map(b=>b.width),startBars.map(b=>b.width));
  assert.doesNotMatch(await read("yaris"),/Toplam iş belirsiz/);
  const totals=()=>page.locator("#yaris .sureBar b").allTextContents();
  const times=await totals();
  assert.ok(times.every(t=>/× 10.* ms/.test(t)));
  await byId("hiz").selectOption("2");
  await seek(1);
  const finishedBars=await bars();
  assert.deepEqual(finishedBars.map(b=>b.width),startBars.map(b=>b.width));
  assert.ok(finishedBars.slice(0,-1).every(b=>b.value===b.max));
  assert.equal(finishedBars.at(-1).value,await page.evaluate(()=>100*ilerleme(olcum.yollar.at(-1),olcum.enUzun).oran));
  assert.deepEqual(await totals(),times);
  const choose=async id=>{await click("duzenle");await click(id);await click("secBitti")};
  await choose("temizle");
  assert.match(await read("yaris"),/Yöntem seçilmedi/);
  assert.match(await read("yonerge"),/B = 2/);
  assert.equal(await byId("oynat").isDisabled(),true);
  await click("duzenle");
  for (const checkbox of await page.locator(".secListe input:visible").all()){
    await checkbox.check();
    await checkbox.uncheck();
  }
  assert.ok(await page.locator(".secListe em").filter({hasText:"En hızlı"}).count()>=1);
  await page.locator(".secListe input[value=brute]").check();
  await click("secBitti");
  await byId("gorunum").selectOption("log");
  await byId("metrik").selectOption("pell");
  await click("don");
  await click("kesfet");
  assert.equal(await page.locator("#yaris article").count(),1);
  await page.reload();
  await click("kesfet");
  await demo(2);
  assert.equal(await page.locator("#secici input:checked").count(),1);
  assert.equal(await byId("metrik").inputValue(),"pell");
  assert.equal(await byId("gorunum").inputValue(),"log");
  assert.match(await read("olcek"),/logaritmik/);
  assert.equal(await page.locator(".isBar b").innerText(),"—");
  await choose("otomatikYol");
  assert.equal(await page.locator("#yaris article").count(),2);
  await choose("hepsi");
  await byId("gorunum").selectOption("opt");
  await byId("metrik").selectOption("sqrt");
  assert.deepEqual(await totals(),times);
  const widths=()=>page.locator("#yaris .sureBar .cetvel div").evaluateAll(list=>list.map(el=>el.style.transform));
  const first=await widths();
  await click("duzenle");
  await page.locator('.secListe input[value=squarefree]').uncheck();
  await click("secBitti");
  assert.notDeepEqual(await widths(),first.slice(1));
  assert.ok((await widths()).includes("scaleX(1)"));
  await choose("hepsi");
  await seek(1);
  await click("buyut");
  await page.waitForFunction(() => !!document.fullscreenElement);
  await check("tam-ekran");
  await geometry("tam-ekran");
  await click("buyut");
  await page.waitForFunction(() => !document.fullscreenElement);
  await byId("ornek").selectOption("4,3,100000");
  await waitReady();
  assert.match(await read("yonerge"), /3 aile/);
  await check("aile");
  await geometry("üç aile");
  await byId("ornek").selectOption("2,3,1000");
  await demo(1);
  await byId("hiz").selectOption("4");
  await click("oynat");
  await page.waitForFunction(() => document.querySelector("#adim").value !== "0");
  await click("oynat");
  await click("basa");
  assert.equal(await read("konum"), "1 / 8");
  await byId("ornek").selectOption("1,47,100000000");
  await demo(2);
  await seek(1);
  assert.match(await read("yonerge"),/9.947.880/);
  assert.match(await read("yaris"),/LMM/);
  await geometry("LMM");
  assert.equal(await page.locator("#yaris article").count(),4);
  assert.doesNotMatch(await read("yaris"),/Kaynak sınırı|Uygulanamaz|Ölçülmedi/);
  assert.match(await read("yaris"),/13 çözüm/);
  const opt=await page.evaluate(()=>olcum.enUzun);
  await choose("hepsi");
  await seek(1);
  assert.match(await read("yaris"),/Tahmini/);
  assert.match(await read("yaris"),/90.000 örnek/);
  assert.ok(await page.evaluate(()=>olcum.enUzun>=0 && olcum.yollar.find(y=>y.id==="brute").olcek===null));
  assert.ok((await bars()).at(-1).value<100);
  await byId("gorunum").selectOption("all");
  assert.ok(await page.evaluate(()=>olcum.enUzun)>opt);
  assert.ok((await bars()).every(b=>b.value===100));
  await check("tahmin");
  await byId("gorunum").selectOption("opt");
  await page.setViewportSize({width:320,height:568});
  for (const [a,d,n] of [[0,0,1],[2,4,100],[-10000,1,25],[10000,-1,100000000000],
                          [7,8,1000],[1,47,15000],[10000,10000,100000000000]]) {
    await click("don");
    await fill("A",a);
    await fill("d",d);
    await fill("N",n);
    await page.locator("#form button").click();
    await page.waitForFunction(() => document.querySelector("#adet").textContent);
    await click("yontemler");
    assert.ok((await read("gerekce")).length>10);
    if(d===47) assert.match(await read("gerekce"),/14 kök/);
    if(d===8) assert.match(await read("gerekce"),/16 = 4²/);
    await click("sonuclar");
    await check("form-" + a + "-" + d);
    await click("kesfet");
    assert.match(await read("parametre"), /100.000.000/);
  }
  for (const option of await page.locator("#ornek option").all()) {
    const value = await option.getAttribute("value");
    await byId("ornek").selectOption(value);
    for (const no of [1,2]) {
      await demo(no);
      if(no===2){
        const active=await page.evaluate(()=>deney.rows.filter(r=>r.durum==="ok").map(r=>r.id));
        assert.deepEqual(await page.locator("#yaris article").evaluateAll(els=>els.map(e=>e.dataset.mod)),active);
        await click("duzenle");
        assert.deepEqual(await page.locator("#secici input:visible:checked").evaluateAll(els=>els.map(e=>e.value).sort()),active.sort());
        assert.equal(await page.locator("#secici input:visible:disabled").count(),0);
        await click("secBitti");
      }
      await seek(1);
      await check("ozel-" + no + "-" + value);
    }
  }
  await byId("ornek").selectOption("2,3,1000");
  await waitReady();
  await page.evaluate(() => {
    for (let i=0;i<16;i++) document.querySelectorAll("[data-demo]")[i%2].click();
  });
  await waitReady();
  await seek(1);
  assert.match(await read("yaris"), /2 çözüm/);
  await click("don");
  for (const invalid of ["0", "-1", "1.2", "1,5", "1e-1", "1e1001","1"+"0".repeat(999)+"1"]) {
    await fill("N", invalid);
    await page.locator("#form button").click();
    assert.match(await read("hata"), /tam sayı/);
  }
  await click("sifirla");
  await click("yontemler");
  await page.waitForFunction(()=>!isci);
  assert.ok(await byId("tara").isHidden());
  assert.match(await read("bilgi"),/90.000 indis/);
  await page.locator("#karsilastirma summary").click();
  assert.match(await read("aday"), /6 \/ 7/);
  await fill("N",1000000);
  await page.locator("#form button").click();
  assert.equal(await byId("yontemler").getAttribute("aria-pressed"),"true");
  assert.ok(await page.locator("#karsilastirma details").evaluate(e=>e.open));
  await click("tara");
  await click("tara");
  assert.match(await read("bilgi"), /durduruldu/);
  await click("tara");
  await page.waitForFunction(() => document.querySelector("#bilgi").innerText.includes("aynı"));
  await click("sonuclar");
  assert.equal(await read("adet"), "(3)");
  await fill("A", 0);
  await fill("d", 0);
  await fill("N", 100000000000);
  await page.locator("#form button").click();
  await click("ileri");
  await fill("sayfa",8333333334);
  await byId("sayfa").press("Enter");
  assert.match(await read("satirlar"), /100.000.000.000/);
  await click("geri");
  await click("yardimAc");
  await click("kapat");
  await fill("A",1);
  await fill("d",47);
  await fill("N",100000);
  await page.locator("#form button").click();
  await page.waitForFunction(() => document.querySelector("#yontem").textContent.includes("LMM"));
  assert.match(await byId("gerekce").textContent(), /14 kök/);
  assert.equal(await read("adet"), "(8)");
  await fill("d",9999);
  await fill("N",100001);
  await page.locator("#form button").click();
  await page.waitForFunction(() => document.querySelector("#yontem").textContent.includes("Karesiz"));
  assert.match(await read("gerekce"),/29\.991 > 3\.792/);
  assert.match(await read("gerekce"),/712 indis/);
  assert.equal(await read("adet"), "(1)");
  assert.equal(await byId("sonuclar").getAttribute("aria-pressed"),"true");
  await click("yontemler");
  await page.evaluate(()=>{
    for(const [a,d,n] of [[1,47,100000000],[1,2,100],[1,9999,100000],[-9041,7442,10]]){
      for(const [id,v] of [["A",a],["d",d],["N",n]]) alan(id).value=v;
      alan("form").requestSubmit();
    }
  });
  await page.waitForFunction(()=>alan("bilgi").textContent.includes("aynı"));
  assert.match(await read("gerekce"),/14.884/);
  assert.match(await read("referansNotu"),/Brute force/);
  assert.equal(await byId("yontemler").getAttribute("aria-pressed"),"true");
  console.log("Helium/Chromium", browser.version(), frames, "görünüm");
  assert.deepEqual(errors, []);
} finally {
  if (errors.length) console.error("UI ERROR", errors);
  await browser.close();
}
