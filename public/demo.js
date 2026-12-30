"use strict";

const sunum = alan("sunum");
const konular = [...document.querySelectorAll("[data-demo]")];
let girdi;
let konu = 1;
let adim = 0;
let sonAdim = 7;
let zamanlayici;
let demoIsci;
let olcum;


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

function yarisAnlat(){
  const zaman=olcum.enUzun*adim/sonAdim;
  const liste=alan("yaris");
  if(!liste.children.length){
    for(const yol of olcum.yollar){
      const sat=document.createElement("article");
      sat.innerHTML="<strong></strong><span></span><progress max='100'></progress><small></small>";
      sat.children[0].textContent=(yol.mod==="auto"?"Adaptif · ":"")+yol.ad;
      sat.title=yol.neden||yol.engel;
      liste.append(sat);
    }
  }
  olcum.yollar.forEach((yol,i)=>{
    const [,durum,cubuk,bilgi]=liste.children[i].children;
    if(yol.engel){
      cubuk.hidden=true;
      durum.textContent="Uygulanamadı · "+yol.engel;
      return;
    }
    const bitti=zaman>=yol.sure || adim===sonAdim;
    // Kısa aşamalar aynı saat değerine yuvarlansa da başa dönünce ilk kaydı göster.
    const kayit = adim === 0 ? yol.kayitlar[0]
      : bitti ? yol.kayitlar.at(-1)
      : yol.kayitlar.findLast(k => k.t <= zaman) || yol.kayitlar[0];
    const etiket=yol.tahmini?"Tahmini · ":"";
    const tamamlanan = kayit.tamamlanan;
    const toplam = yol.toplamIs;
    const yuzde = Math.floor(100 * tamamlanan / toplam);
    cubuk.max = toplam;
    cubuk.value = tamamlanan;
    cubuk.setAttribute("aria-label", yol.ad + " · işlem ilerlemesi");
    const sayac = sayi(tamamlanan) + " / " + sayi(toplam) + " işlem";
    cubuk.setAttribute("aria-valuetext", sayac + " · %" + yuzde);
    const ornek = yol.tahmini ? "Örnekte " : "";
    durum.textContent = ornek + sayac + " · %" + yuzde + " · " + sayi(kayit.adet) + " çözüm · " + kayit.asama;
    bilgi.textContent=yol.baslangic+(bitti&&yol.ozet?" · "+yol.ozet:"")+" · "+etiket+"Geçen "+sureYaz(Math.min(zaman,yol.sure),yol.adim)+" / toplam "+sureYaz(yol.sure,yol.adim);
  });
  alan("konum").textContent=(olcum.tahmini?"Tahmini · ":"")+(adim===0?"Başlangıç":sureYaz(zaman));
}

function goster() {
  if (sunum.hidden || (konu !== 1 && !olcum)) return;
  alan("grafik").hidden = konu!==1;
  alan("kumanda").hidden = sonAdim === 0;
  alan("adim").max = sonAdim;
  if(!zamanlayici) alan("oynat").textContent=adim===sonAdim?"Yeniden başlat":"Başlat";
  alan("adim").value = adim;
  alan("konum").textContent = (adim + 1) + " / " + (sonAdim + 1);
  alan("once").disabled = adim === 0;
  alan("sonra").disabled = adim === sonAdim;
  if (konu === 1) kareAnlat();
  else yarisAnlat();
}

function dur() {
  clearInterval(zamanlayici);
  zamanlayici = null;
  alan("oynat").textContent = adim===sonAdim?"Yeniden başlat":"Başlat";
}

function git(i) {
  dur();
  adim = Math.min(sonAdim, Math.max(0, i));
  goster();
}

function oynat() {
  if (zamanlayici) return dur();
  if (!sonAdim || (konu===2 && !olcum)) return;
  if (adim === sonAdim) git(0);
  alan("oynat").textContent = "Duraklat";
  const bekle = konu===1?1800:40;
  zamanlayici = setInterval(() => {
    adim++;
    if (adim === sonAdim) dur();
    goster();
  }, bekle / Number(alan("hiz").value));
}

const sorular = ["", "Terimler ne zaman bir kare doldurur?", "Aynı çözümlere nasıl ulaşıyoruz?"];
function baslaDemo(no) {
  dur();
  demoIsci?.terminate();
  demoIsci = null;
  konu = no;
  adim = 0;
  olcum = null;
  const { A, d, N } = girdi;
  alan("uyari").textContent = "";
  alan("parametre").textContent = "A = " + sayi(A) + "   ·   d = " + sayi(d) + "   ·   N = " + sayi(N);
  for (const btn of konular) btn.setAttribute("aria-pressed", Number(btn.dataset.demo) === konu);
  alan("soru").textContent = sorular[konu];
  alan("yaris").replaceChildren();
  alan("yaris").hidden=konu===1;
  alan("adim").setAttribute("aria-label",konu===1?"Kare adımı":"Ortak ölçüm zamanı");
  alan("sahne").hidden=konu!==1;
  alan("devam").textContent = konu===1?"Algoritmaları karşılaştır →":"Kare oluşumuna dön";
  if (konu === 1) {
    sonAdim = girdi.son - 1;
    alan("yonerge").textContent = "İlk " + girdi.son + " sayıyı sırayla topla. Her yeni sayı için kutucuklar ekle. Boş yer kalmazsa kare tamamlanır.";
    goster();
    return;
  }
  alan("yonerge").textContent="Üç grubun medyanı ölçülüyor…";
  alan("kumanda").hidden=true;
  const is = isciOlustur();
  demoIsci = is;
  is.onerror = () => {
    if (demoIsci !== is) return;
    alan("uyari").textContent = "Hesaplama tamamlanamadı. Başka bir örnek seçerek yeniden dene.";
    alan("yonerge").textContent = "Karşılaştırma başarısız.";
    is.terminate();
  };
  is.onmessage=({data})=>{
    if(demoIsci!==is || !data.yollar) return;
    olcum=data;
    olcum.enUzun=Math.max(...data.yollar.map(y=>y.sure||0));
    sonAdim=300;
    const hibrit=data.yollar[3];
    alan("yonerge").textContent=hibrit.neden+" "+(data.tahmini?"Brute force süresi tahmini, sayaçlar 90.000 örnek indise ait. ":"Tüm çiftler eşleşti. ")+"Her çubuk kendi işlem sayısını gösterir. Ortak saat ayrı ölçülen medyan sürelere göre ilerler.";
    is.terminate();
    goster();
  };
  is.postMessage({...girdi,demo:konu});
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
alan("devam").onclick = () => baslaDemo(konu % 2 + 1);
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
