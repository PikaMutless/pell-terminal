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
  await waitReady();
}
async function seek(fraction) {
  await byId("adim").evaluate((slider, value) => {
    slider.value = Math.round(value * slider.max);
    slider.dispatchEvent(new Event("input"));
  }, fraction);
}

let frames = 0;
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
  assert.match(await read("gerekce"),/B = 2 ≤ 256/);
  assert.match(await read("sure"),/× 10.* ms|çözünürlüğünün altında/);
  await click("sonuclar");
  await click("kesfet");
  assert.equal(await page.locator("#sunum input:not([type=range])").count(), 0);
  assert.equal(await page.locator("#ornek option").count(), 3);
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
        assert.equal(await page.locator("#yaris article").count(),4);
        assert.match(await read("yaris"), /2 çözüm/);
        assert.match(await read("yonerge"), /B = 2 ≤ 256/);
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
  assert.equal(await byId("adim").inputValue(),"2");
  await page.keyboard.press("ArrowLeft");
  assert.equal(await byId("adim").inputValue(),"1");
  const bars = () => page.locator("#yaris progress:visible").evaluateAll(items =>
    items.map(el=>({width:el.getBoundingClientRect().width, max:el.max, value:el.value})));
  await seek(0);
  const startBars = await bars();
  assert.deepEqual(startBars.map(b=>b.max),[1000,10,8,6]);
  assert.ok(startBars.every(b=>b.value===0));
  await seek(.5);
  const midBars = await bars();
  assert.deepEqual(midBars.map(b=>b.width),startBars.map(b=>b.width));
  assert.doesNotMatch(await read("yaris"),/Toplam iş belirsiz/);
  for (const row of await page.locator("#yaris article").all()) {
    const [value,max] = await row.locator("progress").evaluate(el=>[el.value,el.max]);
    assert.ok((await row.innerText()).includes(value.toLocaleString("tr-TR")+" / "+max.toLocaleString("tr-TR")+" işlem"));
    if ((await row.innerText()).includes("%100")) assert.equal(value,max);
  }
  const totals=await page.locator("#yaris small").allTextContents();
  await byId("hiz").selectOption("2");
  await seek(1);
  const finishedBars=await bars();
  assert.deepEqual(finishedBars.map(b=>b.width),startBars.map(b=>b.width));
  assert.ok(finishedBars.every(b=>b.value===b.max));
  assert.deepEqual((await page.locator("#yaris small").allTextContents()).map(s=>s.split("toplam ")[1]),totals.map(s=>s.split("toplam ")[1]));
  await click("buyut");
  await page.waitForFunction(() => !!document.fullscreenElement);
  await check("tam-ekran");
  await click("buyut");
  await page.waitForFunction(() => !document.fullscreenElement);
  await byId("ornek").selectOption("4,3,100000");
  await waitReady();
  assert.match(await read("yonerge"), /3 aile/);
  await check("aile");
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
  assert.match(await read("yaris"),/Tahmini/);
  assert.match(await read("yaris"),/9.947.880/);
  assert.match(await read("yaris"),/LMM/);
  assert.equal(await page.locator("#yaris article").count(),4);
  assert.equal((await read("yaris")).match(/Uygulanamadı/g)?.length,2);
  assert.match(await read("yaris"),/13 çözüm/);
  assert.equal(await page.locator("#yaris progress:visible").count(),2);
  assert.deepEqual((await bars()).map(b=>[b.value,b.max]),[[90000,90000],[253,253]]);
  await check("tahmin");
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
  for (const invalid of ["0", "-1", "1.2", "1,5", "1e9", "100000000001"]) {
    await fill("N", invalid);
    await page.locator("#form button").click();
    assert.match(await read("hata"), /tam sayı/);
  }
  await click("sifirla");
  await click("yontemler");
  await click("tara");
  await click("tara");
  assert.match(await read("bilgi"), /durduruldu/);
  await page.locator("#karsilastirma summary").click();
  assert.match(await read("aday"), /6 \/ 7/);
  await fill("N",1000000);
  await page.locator("#form button").click();
  await click("yontemler");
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
  console.log("Helium/Chromium", browser.version(), frames, "görünüm");
  assert.deepEqual(errors, []);
} finally {
  if (errors.length) console.error("UI ERROR", errors);
  await browser.close();
}
