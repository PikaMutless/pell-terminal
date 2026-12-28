"use strict";

const sunum = alan("sunum");
const konular = [...document.querySelectorAll("[data-demo]")];
let girdi = { A: 2, d: 3, N: 1000 };
let konu = 1;
let adim = 0;
let sonAdim = 7;
let hedef = 8;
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
  // Çok uzun dizilerde ilk ve son indis dahil 100 konum göster.
  const n = hedef <= 100 ? adim + 1 : 1 + Math.round(adim * (hedef - 1) / sonAdim);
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

const ozel = {
  "Kapalı form": "d = 0 ise Sₙ = A·n, d = 2A ise Sₙ = A·n². Çözümler doğrudan formülle bulunur.",
  "Azalan dizi": "Ortak fark negatif. Toplamın artık hep negatif kaldığı sınırdan sonrasını eleyebiliriz.",
  "Negatif toplamlar": "Bu aralıkta bütün toplamlar negatif kaldığı için tam kare yok.",
  "Çarpan çiftleri": "2d tam kare. t = √(2d) alıp (x − ty)(x + ty) = (2A − d)² eşitliğinin çarpanlarını deneriz.",
  "Karesiz bölenler": "Başlangıç araması 100.000 değeri aşıyor. n = s·k² biçiminde, s karesiz ve 2(2A − d) sayısının böleni olan indisleri deneriz."
};

function aileYolu() {
  const { iz } = veri;
  const { D, q, u, v, sonX } = iz;
  let [x, y] = iz.aileler[Number(alan("aile").value)];
  noktalar = [];
  for (let j = 0; x <= sonX; j++) {
    const tam = uygun(x, y, D, q);
    const gecerli = tam && x > q;
    if (alan("atlama").value === "normal" || tam) noktalar.push({ x, y, j, gecerli });
    [x, y] = ilerle(x, y, u, v, D);
  }
  sonAdim = Math.max(0, noktalar.length - 1);
}

function pellAnlat() {
  const { iz, sonuc } = veri;
  if (!iz.aileler || !noktalar.length) {
    alan("grafik").hidden = true;
    acikla(sonuc.yontem, ozel[sonuc.yontem] ?? "Bu ailede iki konum da elenir. Başka bir aile seç veya normal ilerlemeye dön.",
      "Toplam çözüm sayısı " + sayi(sonuc.adet) + ". Pell adımlarını görmek için “İlk iki çözüm” örneğini seç.");
    return;
  }
  const { x, y, j, gecerli } = noktalar[adim];
  const { D, q, u, v } = iz;
  noktalariCiz(noktalar, adim);
  let karar;
  if ((x - q) % D !== 0n) karar = "n = " + sayi(x - q) + "/" + sayi(D) + " tam sayı olmadığı için bu nokta elenir.";
  else if (y % 2n) karar = "y tek olduğundan m = y/2 tam sayı çıkmaz.";
  else if (!gecerli) karar = "n = 0 aralığın dışında. Arama 1 ile başlar.";
  else karar = "Çözüm bulundu. n = " + sayi((x - q) / D) + ", m = " + sayi(y / 2n) + ".";
  const form = "x² − " + sayi(D) + "y² = " + sayi(q * q) +
    "\nj = " + j + "   (x, y) = (" + sayi(x) + ", " + sayi(y) + ")";
  const adimKural = "Bir adım (x, y) → (ux + Dvy, vx + uy). u = " + sayi(u) + ", v = " + sayi(v) + ".";
  acikla(form, karar, adimKural + " İki adım sonra x’in D ile bölümünden kalan ve y’nin çiftliği tekrarlanır. Atlamalı mod kesirli sonuçları geçer.");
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

function adaySayisi(n, sonuc, iz) {
  if (sonuc.yontem === "Azalan dizi") return Math.min(n, sonuc.aday);
  if (sonuc.yontem === "Karesiz bölenler") {
    const q = 2 * girdi.A - girdi.d;
    return karesizBolenler(Math.abs(2 * q)).reduce((adet, s) => adet + Math.floor(Math.sqrt(n / s)), 0);
  }
  return iz.indisler.filter(i => i <= n).length;
}

function karsilastirAnlat() {
  const { N } = girdi;
  const { sonuc, iz } = veri;
  const n = duraklar[adim];
  const aday = sonuc.aday ?? 0;
  const kontrol = adaySayisi(n, sonuc, iz);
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
    neden += ozel[sonuc.yontem] + " Son kontrol sayısı " + sayi(aday) + ".";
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
  const bekle = konu === 3 ? 240 : 1800;
  zamanlayici = setInterval(() => {
    adim++;
    if (adim === sonAdim) dur();
    goster();
  }, bekle / Number(alan("hiz").value));
}

const sorular = ["", "Terimler ne zaman bir kare doldurur?", "Hangi Pell noktaları çözüm verir?", "Aynı çözümlere nasıl ulaşıyoruz?"];

function baslaDemo(no) {
  dur();
  demoIsci?.terminate();
  konu = no;
  adim = 0;
  veri = null;
  olcum = null;
  const { A, d, N } = girdi;
  alan("uyari").textContent = "";
  alan("parametre").textContent = "A = " + sayi(A) + "   ·   d = " + sayi(d) + "   ·   N = " + sayi(N);
  for (const btn of konular) btn.setAttribute("aria-pressed", Number(btn.dataset.demo) === konu);
  alan("soru").textContent = sorular[konu];
  alan("indisSec").hidden = konu !== 1;
  alan("yontemSec").hidden = true;
  alan("turetim").hidden = true;
  alan("turetim").open = false;
  alan("devam").textContent = ["", "Pell adımları →", "Yöntemleri karşılaştır →", "Kare oluşumuna dön"][konu];
  if (konu === 1) {
    hedef = Math.min(N, hedef);
    alan("hedef").value = sayi(hedef);
    sonAdim = Math.min(100, hedef) - 1;
    alan("yonerge").textContent = "Oynat’a bas. Her adımda önceki toplama yeni terimi ekle. Küçük pozitif dizilerde renkler terimleri, boş hücreler eksik birimleri gösterir." +
      (hedef > 100 ? " İlk ve son indis arasında 100 örnek gösteriliyor." : "");
    goster();
    return;
  }
  if (konu === 2) {
    const D = 2 * d;
    const q = 2 * A - d;
    alan("donusumMetni").textContent = "D = " + sayi(D) + ", q = " + sayi(q) +
      ". Önce Sₙ = m² eşitliğini 2 ile çarp. Böylece dn² + qn = 2m² olur. " +
      "Her iki tarafı 4d ile çarpıp q² ekleyince (2dn + q)² − 2d(2m)² = q² elde edilir. " +
      "Bir aile, aynı başlangıçtan ilerleyen noktalardır. j başlangıçtan itibaren adım sayısıdır. " +
      "Turuncu noktalar elenir, yeşiller çözüm verir.";
  }
  alan("yonerge").textContent = konu === 2
    ? "Sₙ = n[2A + (n − 1)d]/2 = m² eşitliğinde kareyi tamamla. D = 2d, q = 2A − d, x = Dn + q ve y = 2m al. Her noktada n = (x − q)/D ve m = y/2 değerlerini kontrol et."
    : "Oynat’a bas. Solda brute force her indisi dener. Sağda yalnız son kontrole gelen adayları aynı indise kadar sayıyoruz. Çubuklar işlem süresini göstermez.";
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
        alan("yonerge").textContent = "Bu dizinin özel yapısı daha doğrudan bir yöntem seçmemizi sağlıyor.";
      }
      sonAdim = 0;
      if (konu === 3) {
        duraklar = karsilastirmaYolu(N, data.sonuc);
        sonAdim = duraklar.length - 1;
      }
      if (konu === 2 && data.iz.aileler) {
        alan("turetim").hidden = false;
        alan("yontemSec").hidden = false;
        const aileler = data.iz.aileler.map(([x, y], i) => new Option("(" + sayi(x) + ", " + sayi(y) + ")", i));
        alan("aile").replaceChildren(...aileler);
        alan("atlama").value = "normal";
        aileYolu();
      }
    } else olcum = data;
    if (konu === 2 || olcum) is.terminate();
    goster();
  };
  is.postMessage({ ...girdi, demo: konu });
}

function sec() {
  const ornek = alan("ornek").value;
  if (ornek === "kendi") {
    const A = tamSayi("A", -10000, 10000);
    const d = tamSayi("d", -10000, 10000);
    const N = tamSayi("N", 1, UST_SINIR);
    if ([A, d, N].includes(null)) {
      alan("uyari").textContent = "Girdiler aktarılamadı. Hesaplayıcıdaki değerleri düzelt.";
      return;
    }
    girdi = { A, d, N };
  } else {
    const [A, d, N] = ornek.split(",").map(Number);
    girdi = { A, d, N };
  }
  hedef = 8;
  baslaDemo(konu);
}

function sunumDegistir() {
  const ac = sunum.hidden;
  sunum.hidden = !ac;
  alan("hesaplayici").hidden = ac;
  alan("kesfet").setAttribute("aria-expanded", ac);
  if (ac) {
    baslaDemo(konu);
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
alan("aktar").onclick = () => {
  alan("ornek").value = "kendi";
  sec();
};
alan("hedef").onchange = () => {
  const n = tamSayi("hedef", 1, girdi.N);
  if (!n) {
    alan("uyari").textContent = "Son indis 1 ile " + sayi(girdi.N) + " arasında olmalı.";
    alan("hedef").value = sayi(hedef);
    return;
  }
  hedef = n;
  baslaDemo(1);
};
alan("hedef").onkeydown = e => {
  if (e.key === "Enter") e.target.blur();
};
for (const btn of konular) btn.onclick = () => baslaDemo(Number(btn.dataset.demo));
alan("aile").onchange = alan("atlama").onchange = () => {
  aileYolu();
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
