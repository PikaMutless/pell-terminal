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
const waitReady = () => page.waitForFunction(() => !document.querySelector("#esitlik").textContent.includes("Hesaplanıyor"));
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
  await click("kesfet");
  for (const [width,height] of sizes) {
    await page.setViewportSize({ width, height });
    for (const n of [1, 2, 3]) {
      await demo(n);
      for (const f of [0,.5,1]) {
        await seek(f);
        await check(width + "-" + n + "-" + f);
      }
      if (n === 1) assert.match(await read("neden"), /10²/);
      if (n === 2) assert.match(await read("neden"), /800.*980/);
      if (width === 1024) {
        const box = await byId("oynat").boundingBox();
        assert.ok(box.y + box.height <= height, "Projektörde oynat düğmesi kesiliyor");
      }
      if (n === 3) {
        await page.waitForFunction(() => document.querySelector("#ozet").innerText.includes("eşleşti"));
        assert.match(await read("neden"), /3 aday/);
      }
    }
  }

  await page.setViewportSize({width:1024,height:768});
  await demo(2);
  await byId("atlama").selectOption("atla");
  assert.equal(await read("konum"), "1 / 3");
  await page.keyboard.press("Tab");
  await page.keyboard.press("ArrowRight");
  assert.match(await read("neden"), /n = 8,/);
  await click("buyut");
  await page.waitForFunction(() => !!document.fullscreenElement);
  await check("tam-ekran");
  await click("buyut");
  await page.waitForFunction(() => !document.fullscreenElement);
  await byId("ornek").selectOption("4,3,40");
  await waitReady();
  assert.ok(await byId("aile").locator("option").count() > 1);
  await byId("aile").selectOption({ index: 1 });
  await check("aile");
  await byId("ornek").selectOption("1,2,100");
  await waitReady();
  assert.ok(await byId("grafik").isHidden());
  const content = await byId("anlatim").boundingBox();
  const panel = await byId("sahne").boundingBox();
  assert.ok(content.width >= panel.width - 3, "Özel yöntemde boş sütun kaldı");
  await demo(1);
  await byId("hiz").selectOption("4");
  await click("oynat");
  await page.waitForFunction(() => document.querySelector("#adim").value !== "0");
  await click("oynat");
  await click("basa");
  assert.equal(await read("konum"), "1 / 8");
  await byId("ornek").selectOption("-1,1,10");
  await check("negatif");
  await seek(2/7);
  assert.match(await read("neden"), /0²/);
  await byId("ornek").selectOption("2,3,100000000000");
  await fill("hedef", 100000000000);
  await byId("hedef").press("Enter");
  await seek(1);
  await check("buyuk-kare");
  await demo(3);
  await page.waitForFunction(() => document.querySelector("#ozet").innerText.includes("tahmin"));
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
    await check("form-" + a + "-" + d);
    await click("kesfet");
    await click("aktar");
    for (const no of [1,2,3]) {
      await demo(no);
      await check("ozel-" + no + "-" + a + "-" + d);
    }
  }
  await byId("ornek").selectOption("2,3,1000");
  await waitReady();
  await page.evaluate(() => {
    for (let i=0;i<15;i++) document.querySelectorAll("[data-demo]")[i%3].click();
  });
  await waitReady();
  await seek(1);
  assert.match(await read("esitlik"), /2 çözüm/);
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
  console.log("Helium/Chromium", browser.version(), frames, "görünüm");
  assert.deepEqual(errors, []);
} finally {
  if (errors.length) console.error("UI ERROR", errors);
  await browser.close();
}
