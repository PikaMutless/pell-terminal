"use strict";

const sunum = alan("sunum");
const konular = [...document.querySelectorAll("[data-demo]")];
let girdi;
let konu = 1;
let adim = 0;
let sonAdim = 7;
let zamanlayici;
let demoIsci;
let veri;
let olcum;
let noktalar = [];
let duraklar = [];

function acikla(esitlik, neden, ozet) {
  alan("esitlik").textContent = esitlik;
  alan("neden").textContent = neden;
  alan("ozet").textContent = ozet;
}

function kareAnlat() {
  const { A, d } = girdi;
  const n = adim + 1;
  const S = toplam(A, d, n);
  const onceki = toplam(A, d, n - 1);
  const ek = terim(A, d, n);
  const kok = kareKoku(S);
  const kenar = S <= 0n ? 0n : kok ?? tamKok(S) + 1n;
  kareCiz(A, d, n, S, kenar);
  const esitlik = "n = " + sayi(n) + "\n" + sayi(onceki) +
    (ek < 0n ? " − " + sayi(-ek) : " + " + sayi(ek)) + " = " + sayi(S);
  let neden;
  if (S < 0n) neden = "Toplam negatif. Bir tam sayının karesi negatif olamaz.";
  else if (kok !== null) neden = "Tam kare! Sₙ = " + sayi(kok) + "². Bu yüzden n = " + sayi(n) + " bir çözümdür.";
  else neden = sayi(kenar) + "² için " + sayi(kenar ** 2n - S) + " birim eksik. Bu toplam kare değil.";
  const ozet = n < girdi.N
    ? "Sıradaki terim " + sayi(terim(A, d, n + 1)) + ". Yeni toplam " + sayi(toplam(A, d, n + 1)) + " olacak."
    : "Aramanın son indisine ulaştın.";
  acikla(esitlik, neden, ozet);
}

// Seçili örneklerde y her zaman çift. x − q tane taşı D'li kutulara
// ayırmak, n = (x − q) / D bir tam sayı mı sorusunu görselleştirir.
function kutuYolu() {
  const { iz } = veri;
  const { D, q, u, v, sonX } = iz;
  noktalar = [];
  for (const baslangic of iz.aileler) {
    let [x, y] = baslangic;
    while (x <= sonX) {
      if (x > q && (alan("atlama").value === "normal" || uygun(x, y, D, q))) {
        noktalar.push({ x, y });
      }
      [x, y] = ilerle(x, y, u, v, D);
    }
  }
  noktalar.sort((a, b) => Number(a.x - b.x));
  sonAdim = noktalar.length - 1;
}

function pellAnlat() {
  const { iz } = veri;
  if (!iz.aileler) {
    // 1, 3, 5, ... dizisinde eklenen her tek sayı kareye bir kenar ekler.
    const n = adim + 1;
    const S = toplam(girdi.A, girdi.d, n);
    kareCiz(girdi.A, girdi.d, n, S, BigInt(n));
    acikla(sayi(S) + " = " + n + " × " + n,
      "İlk " + n + " sayıyı topladık. Hepsi bir kareye sığdı.",
      "1, 3, 5, 7 diye giderken her yeni sayı karenin bir alt sırasını ve bir yanını tamamlar. Burada her adım kazanır!");
    return;
  }

  const { x, y } = noktalar[adim];
  const { D, q, u, v } = iz;
  const tas = x - q;
  const n = tas / D;
  const kalan = tas % D;
  const m = y / 2n;
  kutulariCiz(tas, D);
  const detay = "D = " + D + ", q = " + q + ". Kareyi tamamlayınca x² − Dy² = q² olur. " +
    "Her başlangıçtan (x, y) → (ux + Dvy, vx + uy) kuralıyla ilerliyoruz. u = " + u + ", v = " + v + ". " +
    "Bu adımda (x, y) = (" + sayi(x) + ", " + sayi(y) + "). Taş sayısı x − q = " + sayi(tas) + ". " +
    "Kutu sayısı n = (x − q)/D, karenin kenarı m = y/2. Bu örneklerde y hep çift. " +
    "Her ailede iki adım sonra bölme kalanı tekrar eder. Bu yüzden eksik kutu verecek adımları atlayabiliriz.";
  alan("donusumMetni").textContent = detay;
  const son = adim === sonAdim;
  if (kalan) {
    acikla(sayi(kalan) + " taş arttı",
      "Son kutuda " + sayi(D - kalan) + " boş yer var. Yarım kutu sayamayız. Bu denemeyi geçiyoruz.",
      son ? "Arama burada bitti. İlk 7 sayı içinde kare bulamadık. 8. sayıyı eklersek ne olacağını ilk örnekte görebilirsin."
          : "İleri tuşuna bas. Bakalım sonraki taşların hepsi kutulara tam sığacak mı?");
    return;
  }
  const once = noktalar.slice(0, adim).filter(p => uygun(p.x, p.y, D, q)).at(-1);
  let ipucu = "Dolu kutu sayısı bize baştan kaç sayı toplayacağımızı söyler.";
  if (m === 0n) ipucu = "Hiç taş kalmadı. Sıfır da bir karedir çünkü 0 × 0 = 0.";
  else if (once) {
    const eski = (once.x - q) / D;
    ipucu = sayi(eski) + ". sayıdan " + sayi(n) + ". sayıya sıçradık. Aradaki " +
      sayi(n - eski - 1n) + " toplamı tek tek denememize gerek kalmadı.";
  }
  acikla(sayi(n) + " kutu tam doldu!",
    "İlk " + sayi(n) + " sayının toplamı " + sayi(toplam(girdi.A, girdi.d, n)) +
    ". Bu bir kare çünkü " + sayi(m) + " × " + sayi(m) + " = " + sayi(m * m) + ".", ipucu);
}

// İki yöntemi aynı üst sınıra kadar, indis sırasına göre karşılaştır.
// Çözümlerin hemen öncesini ve kendisini özellikle göster.
function karsilastirmaYolu(N, sonuc) {
  const yol = new Set([1, N]);
  for (let i = 1; i < 16; i++) yol.add(Math.round(N ** (i / 16)));
  for (let i = 0; i < Math.min(sonuc.adet, 12); i++) {
    const [n] = satir(sonuc, i);
    if (n > 1) yol.add(n - 1);
    yol.add(n);
  }
  return [...yol].sort((a, b) => a - b);
}

function adaySayisi(n, iz) {
  return iz.indisler.filter(i => i <= n).length;
}

function karsilastirAnlat() {
  const { N } = girdi;
  const { sonuc, iz } = veri;
  const n = duraklar[adim];
  const aday = sonuc.aday ?? 0;
  const kontrol = adaySayisi(n, iz);
  taramalariCiz(N, sonuc.yontem, aday, n, kontrol);
  const bulunan = sonuc.yontem === "Kapalı form"
    ? duzenliSonuc(girdi.A, girdi.d, n).adet
    : (sonuc.noktalar ?? []).filter(([i]) => i <= n).length;
  const ilk = Array.from({ length: Math.min(bulunan, 5) }, (_, i) => sayi(satir(sonuc, i)[0]));
  const es = "n ≤ " + sayi(n) + "  ·  " + sayi(bulunan) + " çözüm" + (ilk.length ? "\nn = " + ilk.join(", ") : "") +
    (bulunan > 5 ? ", …" : "");
  let neden = "Tüm aralıkta tam tarama " + sayi(N) + " indisi tek tek sınar. ";
  if (iz.aileler) {
    neden += "Pell önce " + sayi(iz.sinir) + " başlangıç değerini tarar. " +
      sayi(iz.aileler.length) + " aileden " + sayi(aday) + " aday son kontrole gelir";
    neden += aday ? " (" + iz.indisler.slice(0, 5).map(sayi).join(", ") + (aday > 5 ? ", …" : "") + ")." : ".";
  } else {
    neden += "Bu dizide ilk n tek sayının toplamı n × n olur. Hepsini bu kuralla buluruz.";
  }
  let mesaj = "Cihazında süreler ölçülüyor…";
  if (olcum) {
    const sure = ms => ms > 0 && ms < 1 ? sayi(ms * 1000) + " µs" : sureYaz(ms);
    mesaj = "Üç ölçümün medyanı\n" + sonuc.yontem + "  " + sure(olcum.hizli) +
      "\nTam tarama " + (olcum.tahmini ? "(tahmin) " : "") + sure(olcum.dogrudan) +
      (olcum.tahmini ? "\n90.000 indis örneklendi. Tüm çiftler karşılaştırılmadı." : "\nİki yöntemin tüm çözüm çiftleri eşleşti.");
  }
  acikla(es, neden, mesaj);
}

function goster() {
  if (sunum.hidden || (konu !== 1 && !veri)) return;
  alan("grafik").hidden = false;
  alan("kumanda").hidden = sonAdim === 0;
  alan("adim").max = sonAdim;
  alan("adim").value = adim;
  alan("konum").textContent = (adim + 1) + " / " + (sonAdim + 1);
  alan("once").disabled = adim === 0;
  alan("sonra").disabled = adim === sonAdim;
  if (konu === 1) kareAnlat();
  if (konu === 2) pellAnlat();
  if (konu === 3) karsilastirAnlat();
}

function dur() {
  clearInterval(zamanlayici);
  zamanlayici = null;
  alan("oynat").textContent = "Oynat";
}

function git(i) {
  dur();
  adim = Math.min(sonAdim, Math.max(0, i));
  goster();
}

function oynat() {
  if (zamanlayici) return dur();
  if (!sonAdim) return;
  if (adim === sonAdim) git(0);
  alan("oynat").textContent = "Duraklat";
  const bekle = [0, 1800, 3800, 300][konu];
  zamanlayici = setInterval(() => {
    adim++;
    if (adim === sonAdim) dur();
    goster();
  }, bekle / Number(alan("hiz").value));
}

const sorular = ["", "Terimler ne zaman bir kare doldurur?", "Kaç kutu tam doluyor?", "Aynı çözümlere nasıl ulaşıyoruz?"];

function baslaDemo(no) {
  dur();
  demoIsci?.terminate();
  demoIsci = null;
  konu = no;
  adim = 0;
  veri = null;
  olcum = null;
  const { A, d, N } = girdi;
  alan("uyari").textContent = "";
  alan("parametre").textContent = "A = " + sayi(A) + "   ·   d = " + sayi(d) + "   ·   N = " + sayi(N);
  for (const btn of konular) btn.setAttribute("aria-pressed", Number(btn.dataset.demo) === konu);
  alan("soru").textContent = sorular[konu];
  alan("yontemSec").hidden = true;
  alan("turetim").hidden = true;
  alan("turetim").open = false;
  alan("devam").textContent = ["", "Kutu oyununa geç →", "Yöntemleri karşılaştır →", "Kare oluşumuna dön"][konu];
  if (konu === 1) {
    sonAdim = girdi.son - 1;
    alan("yonerge").textContent = "İlk " + girdi.son + " sayıyı sırayla topla. Her yeni sayı için kutucuklar ekle. Boş yer kalmazsa kare tamamlanır.";
    goster();
    return;
  }
  alan("yonerge").textContent = konu === 2
    ? "Pell kuralı bize kaç taş deneyeceğimizi söyler. Her kutuya " + (2 * d) +
      " taş koy. Hiç taş artmazsa kutuları say. Dizinin başından o kadar sayı topla."
    : "Oynat’a bas. Solda brute force her sayıyı dener. Sağda yalnız son kontrole gelen adayları aynı yere kadar sayıyoruz. Çubuklar işlem süresini göstermez.";
  alan("grafik").hidden = true;
  alan("kumanda").hidden = true;
  acikla("Hesaplanıyor…", "", "");
  const is = isciOlustur();
  demoIsci = is;
  is.onerror = () => {
    if (demoIsci !== is) return;
    alan("uyari").textContent = "Hesaplama tamamlanamadı. Başka bir örnek seçerek yeniden dene.";
    if (!veri) acikla("", "", "");
    else alan("ozet").textContent = "Karşılaştırma başarısız.";
    is.terminate();
  };
  is.onmessage = ({ data }) => {
    if (demoIsci !== is) return;
    if (data.sonuc) {
      veri = data;
      if (konu === 2 && !data.iz.aileler) {
        alan("soru").textContent = "Her seferinde bir kare yapabilir misin?";
        alan("yonerge").textContent = "Bu kez 1, 3, 5 diye gidelim. Yeni taşları karenin altına ve sağına diz. Kutulara ayırmadan da sonucu görebilirsin.";
      }
      sonAdim = girdi.son - 1;
      if (konu === 3) {
        duraklar = karsilastirmaYolu(N, data.sonuc);
        sonAdim = duraklar.length - 1;
      }
      if (konu === 2 && data.iz.aileler) {
        alan("turetim").hidden = false;
        alan("yontemSec").hidden = data.sonuc.adet === 0 || d === 1;
        alan("atlama").value = "normal";
        kutuYolu();
      }
    } else olcum = data;
    if (konu === 2 || olcum) is.terminate();
    goster();
  };
  is.postMessage({ ...girdi, demo: konu });
}

function sec() {
  const ornek = alan("ornek").selectedOptions[0];
  const [A, d, N] = ornek.value.split(",").map(Number);
  girdi = { A, d, N, son: Number(ornek.dataset.son) };
  baslaDemo(konu);
}

function sunumDegistir() {
  const ac = sunum.hidden;
  sunum.hidden = !ac;
  alan("hesaplayici").hidden = ac;
  alan("kesfet").setAttribute("aria-expanded", ac);
  if (ac) {
    sec();
    konular[konu - 1].focus();
  } else {
    dur();
    demoIsci?.terminate();
    demoIsci = null;
    if (document.fullscreenElement) document.exitFullscreen();
    alan("kesfet").focus();
  }
  window.scrollTo(0, 0);
}

alan("kesfet").onclick = alan("don").onclick = sunumDegistir;
alan("ornek").onchange = sec;
for (const btn of konular) btn.onclick = () => baslaDemo(Number(btn.dataset.demo));
alan("atlama").onchange = () => {
  kutuYolu();
  git(0);
};
alan("devam").onclick = () => baslaDemo(konu % 3 + 1);
alan("adim").oninput = e => git(Number(e.target.value));
alan("oynat").onclick = oynat;
alan("basa").onclick = () => git(0);
alan("once").onclick = () => git(adim - 1);
alan("sonra").onclick = () => git(adim + 1);
alan("hiz").onchange = () => {
  if (zamanlayici) {
    dur();
    oynat();
  }
};
alan("buyut").hidden = !document.fullscreenEnabled;
alan("buyut").onclick = () => document.fullscreenElement ? document.exitFullscreen() : sunum.requestFullscreen();
document.onfullscreenchange = () => {
  alan("buyut").textContent = document.fullscreenElement ? "Küçült" : "Tam ekran";
};
document.addEventListener("keydown", e => {
  if (sunum.hidden || alan("kumanda").hidden || e.target.matches("input,select")) return;
  if (e.key === "ArrowRight") git(adim + 1);
  else if (e.key === "ArrowLeft") git(adim - 1);
  else if (e.code === "Space" && !e.target.matches("button")) oynat();
  else return;
  e.preventDefault();
});
new ResizeObserver(goster).observe(alan("grafik"));
