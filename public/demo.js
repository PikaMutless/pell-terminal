"use strict";

const sunum = alan("sunum");
const konular = [...document.querySelectorAll("[data-demo]")];
let girdi;
let konu = 1;
let adim = 0;
let sonAdim = 7;
let zamanlayici;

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

function saatYaz(ms, hassasiyet) {
  if (ms === 0) return "Başlangıç";
  if (ms < hassasiyet) return "< " + sureYaz(hassasiyet);
  return sureYaz(ms, hassasiyet);
}

const yontemler=new Map(hazirVeri.methods.map(m=>[m.id,m]));
const kutular=[...alan("secici").querySelectorAll("input")];
const tercihAnahtari="pell.karsilastirma.2";
let secimler=[];
let tercihler={};
let ornekAnahtari;
let deney;
try {
  const t=JSON.parse(localStorage.getItem(tercihAnahtari));
  if(t?.ornekler && typeof t.ornekler==="object")tercihler=t.ornekler;
  if(["all","opt","log"].includes(t?.view))alan("gorunum").value=t.view;
  if(Object.hasOwn(hazirVeri.metrics,t?.metric))alan("metrik").value=t.metric;
}catch { /* Depolamaya izin verilmeyen file: sayfalarında bellek içi tercih sürer. */ }

function secimleriYaz() {
  for(const box of kutular){
    box.checked=secimler.includes(box.value);
    const row=deney.rows.find(y=>y.id===box.value);
    box.disabled=row.durum!=="ok";
    box.closest("label").hidden=box.disabled;
    if(box.disabled)continue;
    const tags=[];
    if(deney.auto.actual===box.value)tags.push("Otomatik");
    if(deney.winners.includes(box.value) && deney.rows.filter(y=>y.durum==="ok"&&!y.tahmini).length>1)
      tags.push(deney.winners.length>1?"En hızlı grupta":"En hızlı");
    if(row.tahmini)tags.push("Tahmin");
    box.nextElementSibling.querySelector("em").textContent=tags.join(" · ");
  }
  for(const grup of alan("secici").querySelectorAll("fieldset"))
    grup.hidden=!grup.querySelector("input:enabled");
  alan("seciliAdet").textContent=secimler.length+" / "+uygunYollar().length+" yöntem";
}

function uygunYollar(){
  return deney.rows.filter(y=>y.durum==="ok").map(y=>y.id);
}
function uygula(ids) {
  secimler=uygunYollar().filter(id=>ids.includes(id));
  tercihler[ornekAnahtari]=secimler;
  secimleriYaz();
  try {
    localStorage.setItem(tercihAnahtari,JSON.stringify({ornekler:tercihler,view:alan("gorunum").value,metric:alan("metrik").value}));
  } catch { alan("uyari").textContent="Tarayıcı kalıcı depolamaya izin vermiyor. Seçimler bu sayfada korunacak."; }
  dur();
  yarisKur();
  goster();
}
alan("duzenle").onclick=()=>{
  dur();
  secimleriYaz();
  alan("secici").showModal();
};
alan("secKapat").onclick=alan("secBitti").onclick=()=>alan("secici").close();
alan("hepsi").onclick=()=>uygula(uygunYollar());
alan("temizle").onclick=()=>uygula([]);
alan("otomatikYol").onclick=()=>uygula([deney.auto.actual,"brute"]);
for(const box of kutular)box.onchange=()=>uygula(box.checked?[...secimler,box.value]:secimler.filter(k=>k!==box.value));
alan("metrik").onchange=alan("gorunum").onchange=()=>uygula(secimler);

function yarisKur() {
  const liste=alan("yaris");
  const scroll=liste.scrollTop;
  liste.replaceChildren();
  const view=alan("gorunum").value;
  const metric=alan("metrik").value;
  olcum=karsilastir(deney,secimler,view!=="opt",view==="log",metric);
  const {yollar,enUzun}=olcum;
  alan("olcek").textContent=view==="log"?"Süre · logaritmik":view==="opt"?"Doğrusal · brute force ölçek dışı":"Doğrusal · tümü";
  for(const id of ["oynat","adim","basa"])alan(id).disabled=!enUzun;
  const ekle=metin=>{
    const p=document.createElement("p");
    p.textContent=metin;
    liste.append(p);
    return p;
  };
  if(!secimler.length)ekle("Yöntem seçilmedi. Yöntemleri düzenle ile karşılaştırmaya ekleyebilirsin.");
  else if(!enUzun)ekle("Referansın tamamını izlemek için Tüm yöntemler görünümüne geç.");
  if(!secimler.includes(deney.auto.actual) && !enUzun){
    const ek=document.createElement("button");
    ek.textContent="Otomatik seçilen yolu ekle";
    ek.onclick=()=>uygula([...secimler,deney.auto.actual]);
    liste.append(ek);
  }
  for(const yol of yollar){
    const el=alan("yarisSatiri").content.firstElementChild.cloneNode(true);
    const bul=s=>el.querySelector(s);
    const ad=yontemler.get(yol.id).ad;
    el.dataset.mod=yol.id;
    const secili=deney.auto.actual===yol.id;
    el.classList.toggle("otomatik",secili);
    bul(".ad").textContent=ad;
    if(secili)bul(".ad").append(Object.assign(document.createElement("span"),{textContent:"Otomatik"}));
    const kat=yol.oran===null?(yol.tahmini?"Tahmini":"Referans"):
      sureYaz(yol.oran,yol.oranAdimi).replace(/ ms$/," kat");
    bilimBas(bul(".kat"),(yol.benzer?"Benzer · ":"")+kat);
    const bar=(selector,width,val)=>{
      const b=bul(selector);
      bilimBas(b.querySelector("b"),val);
      b.querySelector(".cetvel").hidden=width===null;
      b.querySelector(".cetvel div").style.transform="scaleX("+(width??0)+")";
    };
    bar(".sureBar",yol.olcek,sureYaz(yol.sure,yol.adim));
    bar(".isBar",yol.is,yol.sayac===undefined?"—":yol.sayac===null?"Ölçülmedi":sayi(yol.sayac));
    bul(".isBar span").textContent=yol.tahmini?"Örnek": "İşlem";
    bul(".isBar").title=hazirVeri.metrics[metric]+(yol.sayac===undefined?" · Bu yolda bu işlem yok":"");
    bul(".sureBar").title="Ortalama "+sureYaz(yol.mean,yol.adim)+" · Belirsizlik ±"+sureYaz(yol.band,yol.adim);
    bul(".iz").setAttribute("aria-label",ad);
    bul(".faz span").textContent=yol.tahmini?"Tahmini süre ve ilerleme · 90.000 örnek indis":
      yol.baslangic+(yol.linear?" · Süre bazlı ilerleme":" · "+yol.label+" sayacı");
    liste.append(el);
  }
  liste.scrollTop=scroll;
}

function yarisAnlat() {
  const zaman=adim===sonAdim?olcum.enUzun:olcum.enUzun*adim/sonAdim;
  const sinir=olcum.yollar.find(y=>y.sure===olcum.enUzun && y.olcek!==null);
  const simdi=sinir?saatYaz(zaman,sinir.adim):"—";
  alan("saat").classList.toggle("tahmini",!!sinir?.tahmini);
  bilimBas(alan("gecen"),simdi);
  bilimBas(alan("konum"),olcum.enUzun?simdi+" / "+sureYaz(olcum.enUzun,sinir.adim):"—");
  const satirlar=alan("yaris").querySelectorAll("article");
  olcum.yollar.forEach((yol,i)=>{
    const el=satirlar[i];
    const {bitti,kayit,oran,gecen}=ilerleme(yol,zaman);
    const yuzde=oran===1?"%100":"%"+(Math.min(999,Math.floor(oran*1000+1e-9))/10).toFixed(1).replace(".",",");
    const iz=el.querySelector(".iz");
    iz.firstElementChild.style.transform="scaleX("+oran+")";
    iz.setAttribute("aria-valuenow",oran*100);
    iz.setAttribute("aria-valuetext",yuzde);
    el.querySelector(".yuzde").textContent=yuzde;
    el.querySelector(".asama").textContent=yol.tahmini?(bitti?"Tahmini bitiş":"Tahmini ilerleme"):bitti?"Tamamlandı":"İşlem devam ediyor";
    el.querySelector(".sayac").textContent=(yol.total?sayi(kayit.n)+" / "+sayi(yol.total)+" "+yol.label+" · ":"")+
      sayi(kayit.hits)+(yol.tahmini?" örnek isabet":" çözüm");
    el.querySelector(".faz span:last-child").textContent=yol.tahmini?"Süre bazlı ilerleme":kayit.phase;
    bilimBas(el.querySelector(".zaman"),saatYaz(gecen,yol.adim)+" / "+sureYaz(yol.sure,yol.adim));
  });
}

function goster() {
  if (sunum.hidden || (konu !== 1 && !olcum)) return;
  alan("grafik").hidden = konu!==1;
  alan("kumanda").hidden = sonAdim === 0;
  alan("adim").max = sonAdim;
  if(!zamanlayici) alan("oynat").textContent=adim===sonAdim?"Tekrar":"Başlat";
  alan("adim").value = adim;
  if (konu === 1) alan("konum").textContent = (adim + 1) + " / " + (sonAdim + 1);
  alan("once").disabled = (konu===2 && !olcum.enUzun) || adim === 0;
  alan("sonra").disabled = (konu===2 && !olcum.enUzun) || adim === sonAdim;
  if (konu === 1) kareAnlat();
  else yarisAnlat();
}

function dur() {
  clearInterval(zamanlayici);
  cancelAnimationFrame(zamanlayici);
  zamanlayici = null;
  alan("oynat").textContent = adim===sonAdim?"Tekrar":"Başlat";
}

function git(i) {
  dur();
  adim = Math.min(sonAdim, Math.max(0, i));
  goster();
}

function oynat() {
  if (zamanlayici) return dur();
  if (!sonAdim || (konu===2 && !olcum?.enUzun)) return;
  if (adim === sonAdim) git(0);
  alan("oynat").textContent = "Duraklat";
  if(konu===2){
    const ilk=adim, bas=performance.now(), hiz=Number(alan("hiz").value);
    function animasyon(t){
      adim=Math.min(sonAdim,ilk+Math.floor(Math.max(0,t-bas)*hiz*sonAdim/10000));
      if(adim===sonAdim)dur();
      else zamanlayici=requestAnimationFrame(animasyon);
      goster();
    }
    zamanlayici=requestAnimationFrame(animasyon);
    return;
  }
  const bekle = 1800;
  zamanlayici = setInterval(() => {
    adim++;
    if (adim === sonAdim) dur();
    goster();
  }, bekle / Number(alan("hiz").value));
}

// Üçüncü sekme yalnız bu sayfa açıkken eklenir. Formdaki sayısal girdi korunur.
function dersAc() {
  if(konular.length===2){
    const btn=document.createElement("button");
    btn.dataset.demo="3";
    btn.textContent="Algoritmanın adımları";
    btn.setAttribute("aria-controls","ders");
    btn.onclick=()=>baslaDemo(3);
    konular.push(btn);
    alan("konular").append(btn);
    alan("ders").append(alan("dersIcerik").content.cloneNode(true));
  }
  konu=3;
  if(sunum.hidden)sunumDegistir();
  else baslaDemo(3);
}

const sorular = ["", "Terimler ne zaman bir kare doldurur?", "Aynı çözümlere nasıl ulaşıyoruz?"];
function baslaDemo(no) {
  dur();

  konu = no;
  adim = 0;
  olcum = null;
  const { A, d, N } = girdi;
  alan("uyari").textContent = "";
  alan("parametre").textContent = "A = " + sayi(A) + "   ·   d = " + sayi(d) + "   ·   N = " + sayi(N);
  for (const btn of konular) btn.setAttribute("aria-pressed", Number(btn.dataset.demo) === konu);
  sunum.classList.toggle("karsilastirmaAcik",konu===2);
  alan("ders").hidden=konu!==3;
  sunum.querySelector(".ayar").hidden=konu===3;
  for(const id of ["ipucu","yonerge","kumanda"])alan(id).hidden=konu===3;
  alan("deney").hidden=konu!==2;
  alan("sahne").hidden=konu!==1;
  alan("soru").hidden=konu!==1;
  if(konu===3)return;
  alan("soru").textContent = sorular[konu];
  alan("ipucu").textContent=konu===2?"Hazır ölçüm · "+hazirVeri.info.cpu+" · "+hazirVeri.info.groups+" grup. Katlar, görünür en düşük ölçülmüş medyana göredir. — seçili işlemin bu yolda bulunmadığını gösterir.":"Adımları yön tuşlarıyla incele. Boşluk tuşuyla başlat veya duraklat.";
  alan("yaris").replaceChildren();
  for(const id of ["oynat","adim","basa"])alan(id).disabled=false;
  alan("kumanda").classList.toggle("karsilastir", konu===2);
  alan("adim").setAttribute("aria-label",konu===1?"Kare adımı":"Ortak ölçüm zamanı");
  alan("devam").textContent = konu===1?"Algoritmaları karşılaştır →":"Kare oluşumuna dön";
  if (konu === 1) {
    sonAdim = girdi.son - 1;
    alan("yonerge").textContent = "İlk " + girdi.son + " sayıyı sırayla topla. Her yeni sayı için kutucuklar ekle. Boş yer kalmazsa kare tamamlanır.";
    goster();
    return;
  }
  deney=hazirVeri.cases.find(x=>x.A===A && x.d===d && x.N===N);
  ornekAnahtari=[A,d,N].join(",");
  const kayit=tercihler[ornekAnahtari];
  secimler=uygunYollar().filter(id=>!Array.isArray(kayit)||kayit.includes(id));
  secimleriYaz();
  const otomatik=yontemler.get(deney.auto.actual);
  const bilgi=alan("yonerge");
  const ad=document.createElement("strong");
  ad.textContent="Otomatik · "+otomatik.ad+" · "+sayi(deney.auto.adet)+" çözüm";
  const hiz=document.createElement("span");
  hiz.textContent="Tüm yollar içinde · "+demoSonucu(hazirVeri,deney);
  hiz.title=deney.winners.map(id=>yontemler.get(id).ad).join(" / ");
  bilgi.replaceChildren(ad,document.createTextNode(deney.reasonAuto+" "),hiz);
  sonAdim=10000;
  yarisKur();
  goster();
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
alan("once").onclick = () => git(adim - (konu===2?100:1));
alan("sonra").onclick = () => git(adim + (konu===2?100:1));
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
  if (sunum.hidden || alan("secici").open || alan("kumanda").hidden || e.target.matches("input,select")) return;
  if (e.key === "ArrowRight") git(adim + (konu===2?100:1));
  else if (e.key === "ArrowLeft") git(adim - (konu===2?100:1));
  else if (e.code === "Space" && !e.target.matches("button")) oynat();
  else return;
  e.preventDefault();
});
new ResizeObserver(goster).observe(alan("grafik"));
