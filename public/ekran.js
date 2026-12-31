"use strict";

const alan = id => document.getElementById(id);
const sayi = deger => deger.toLocaleString("tr-TR");
const hazirVeri = JSON.parse(alan("hazirVeri").textContent);
const UST_SINIR=10n**1000n, KATSAYI=10000n;
const SATIR_ADEDI = 12n;
let dizi;
let sonuc;
let sayfa;
let isci;
let cozumSuresi;
let cozumAdimi;
let cozumBandi;
let etkinTablo = true;
let tahminBilgisi;
let zamanSiniri;

// Yazı tipi değişse de üstteki bütün rakamların taban çizgisi aynı.
function bilimBas(el,metin) {
  const parcalar=metin.split(/([⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)/);
  el.replaceChildren(...parcalar.map((s,i)=>{
    if(i%2===0)return s;
    const us=document.createElement("sup");
    us.textContent=[...s].map(c=>"0123456789−"["⁰¹²³⁴⁵⁶⁷⁸⁹⁻".indexOf(c)]).join("");
    return us;
  }));
}

function girdiMetni(n){
  const parcalar=String(n).match(/^([1-9]\d*?)(0{12,})$/);
  return parcalar ? parcalar[1]+"e"+parcalar[2].length : sayi(n);
}

function kisa(n){
  const s=String(n);
  if(s.length<=25)return sayi(n);
  if(/^10+$/.test(s))return "1e"+(s.length-1);
  return s.slice(0,7)+"…"+s.slice(-5)+" ("+s.length+" basamak)";
}

function tamHucre(td,icerik){
  if(icerik.length<=48){td.textContent=icerik;return;}
  const detay=document.createElement("details");
  const baslik=document.createElement("summary");
  baslik.textContent=icerik.slice(0,9)+"…"+icerik.slice(-6);
  baslik.title="Tam değeri göster";
  const deger=document.createElement("span");
  deger.textContent=icerik;
  detay.append(baslik,deger);
  td.append(detay);
}

function aileFormulu(r){
  if(r.noktalar || !r.adet)return null;
  return r.s ? {s:BigInt(r.s),r:BigInt(r.s*r.r),kareli:true}
    : {s:1n,r:r.kok,kareli:false};
}

function tamSayi(id, alt, ust) {
  try { return tamGirdi(alan(id).value,alt,ust); }
  catch { return null; }
}

function isaretli(deger) {
  return (deger < 0 ? " − " : " + ") + sayi(deger<0n?-deger:deger);
}

function terimiGoster() {
  const n = tamSayi("n", 1n, UST_SINIR);
  alan("toplamDegeri").textContent = n === null
    ? ""
    : "S(" + sayi(n) + ") = " + sayi(toplam(dizi.A, dizi.d, n));
  alan("n").style.width = Math.min(180, Math.max(68, alan("n").value.length * 10 + 20)) + "px";
  if(n===null)return bilimBas(alan("deger"),"1 ile 10¹⁰⁰⁰ arasında bir tam sayı gir.");
  alan("deger").textContent = "aₙ = " + sayi(terim(dizi.A, dizi.d, n));
}

function terimleriYaz() {
  const { A, d } = dizi;
  const son = dizi.son;
  const liste = [];
  for (let n = son - 6n; n <= son; n++) liste.push(sayi(terim(A, d, n)));
  alan("aralik").textContent = son === 7n ? "İlk 7 terim" : (son - 6n) + "–" + son + ". terimler";
  alan("dizi").textContent = liste.join(", ");
  alan("n").value = son + 1n;
  terimiGoster();
}

function diziyiYaz() {
  const { A, d, N } = dizi;
  terimleriYaz();
  alan("formul").textContent = d === 0n ? sayi(A) : sayi(A) + isaretli(d) + "(n − 1)";
  alan("toplamFormulu").textContent = d === 0n
    ? "Sₙ = " + sayi(A) + " · n"
    : "Sₙ = n [" + sayi(2n * A) + isaretli(d) + "(n − 1)] / 2";
  alan("donusum").hidden = d <= 0;
  if (d > 0) {
    const q = 2n * A - d;
    alan("denklem").textContent = "x² − " + sayi(2n * d) + "y² = " + sayi(q * q);
    alan("degisken").textContent = "x = " + sayi(2n * d) + "n" + isaretli(q) + "　 y = 2m";
  }
  alan("sinir").textContent = "1 ≤ n ≤ " + kisa(N);
  alan("sinir").title=sayi(N);
}

function sonSayfa(){return (sonuc.adet+SATIR_ADEDI-1n)/SATIR_ADEDI;}

function temsilYaz(){
  const f=aileFormulu(sonuc);
  const formula=f?"Tam aile · n = "+sayi(f.s)+(f.kareli?"j²":"j")+", m = "+sayi(f.r)+"j, 1 ≤ j ≤ "+kisa(sonuc.adet):"Tam liste · "+kisa(sonuc.adet)+" çözüm";
  alan("kapsam").textContent=sonuc.adet?formula+" · Sayfada en çok 12 satır":"Aralık tümüyle incelendi.";
  alan("indir").disabled=!sonuc.adet;
}

function sayfayiYaz(no) {
  const { A, d } = dizi;
  const son = sonSayfa();
  sayfa = no;
  alan("sayfa").value = sayi(no);
  alan("sayfa").style.width = Math.max(68, alan("sayfa").value.length * 10 + 20) + "px";
  alan("sonSayfa").textContent = "/ " + kisa(son);
  alan("sonSayfa").title=sayi(son);
  alan("adet").title=sayi(sonuc.adet);
  alan("sayfalar").hidden = son <= 1;
  alan("ilk").disabled=alan("geri").disabled = no === 1n;
  alan("son").disabled=alan("ileri").disabled = no === son;
  alan("xy").hidden = d <= 0;
  alan("bos").hidden = sonuc.adet > 0;
  alan("adet").textContent = "(" + kisa(sonuc.adet) + ")";
  alan("satirlar").replaceChildren();

  const bas = (no - 1n) * SATIR_ADEDI;
  const bitis = bas + SATIR_ADEDI < sonuc.adet ? bas+SATIR_ADEDI : sonuc.adet;
  for (let i = bas; i < bitis; i++) {
    const [n, m] = satir(sonuc, i);
    const satirEl = alan("satirlar").insertRow();
    function hucre(ad, icerik) {
      const td = satirEl.insertCell();
      td.dataset.ad = ad;
      tamHucre(td,icerik);
    }
    hucre("n", sayi(n));
    hucre("m", sayi(m));
    hucre("Sₙ", sayi(m * m));
    if (d > 0) {
      const x = 2n * d * n + 2n * A - d;
      hucre("(x, y)", "(" + sayi(x) + ", " + sayi(2n * m) + ")");
    }
  }
}

function sekmeSec(tablo) {
  etkinTablo=tablo;
  alan("sonuclar").setAttribute("aria-pressed", tablo);
  alan("yontemler").setAttribute("aria-pressed", !tablo);
  alan("tablo").hidden = !tablo || !sonuc;
  alan("karsilastirma").hidden = tablo || !sonuc;
}

function isabetYaz() {
  function oran(pay, payda) {
    const birim=10n**10n, x=100n*birim*pay/payda;
    const oran=x===0n && pay>0n ? "< %0,0000000001":
      (100n*birim*pay%payda?"≈ %":"%")+sayi(x/birim)+(x%birim?","+String(x%birim).padStart(10,"0").replace(/0+$/,""):"");
    return sayi(pay)+" / "+sayi(payda)+" "+oran;
  }
  alan("rastgele").textContent = "Eş olasılıkla seçilen bir n için " + oran(sonuc.adet, dizi.N);
  alan("aday").textContent = sonuc.aday
    ? "Son kontrole gelen adaylar için " + oran(sonuc.adet, BigInt(sonuc.aday))
    : "Bu hesaplamada son kontrole gelen aday yok.";
}

function sureleriYaz(veri) {
  const {tarama,us=0,tahmini,adim,bant,count,ornek,kuantum}=veri;
  if(tahmini)tahminBilgisi=veri;
  alan("tur").textContent=tahmini?"Tam tarama tahmini":"Tam tarama";
  bilimBas(alan("sure2"),sureYaz(tarama,adim,us));
  alan("kazancAd").textContent=tahmini?"Tahmini süre farkı":"Süre farkı";
  // Yalnız zaman ölçülerini ölçekle. Çok büyük bir üst sınır asla Number olmaz.
  const olcek=10**(-us);
  const fark=tarama-cozumSuresi*olcek;
  const metin=sureYaz(Math.abs(fark),Math.max(adim,cozumAdimi*olcek),us);
  bilimBas(alan("kazanc"),(fark<0 && metin.includes("×")?"−":"")+metin);
  alan("oranAd").textContent=(tahmini?"Tahmini hız oranı":"Hız oranı")+" · tarama / çözüm";
  const kat=tarama/cozumSuresi;
  bilimBas(alan("oran"),sureYaz(kat,kat*Math.max(adim/tarama,cozumAdimi/cozumSuresi),us).replace(/ ms$/," kat"));
  if(!tahmini && cozumBandi!==null && Math.abs(fark)<=cozumBandi+bant){
    alan("kazancAd").textContent="Karşılaştırma";
    alan("kazanc").textContent="Ölçüm belirsizliği içinde";
  }
  alan("tara").hidden=!tahmini || dizi.N>1_000_000n;
  alan("tara").textContent="Tam tara";
  const bilgi=tahmini?"İlk, orta ve son bloklarda "+sayi(count)+" indis ölçüldü. Örnek süresi "+
    sureYaz(ornek,kuantum)+". Tam tarama süresi doğrusal tahmindir.":
    "Tüm indisler tarandı. İki yöntemin bulduğu (n, m) çiftleri aynı.";
  bilimBas(alan("bilgi"),bilgi+(aileFormulu(sonuc)?" Çözücü aileyi formülle temsil eder.":""));
}

function bitir(){
  clearTimeout(zamanSiniri);
  isci?.terminate();
  isci=null;
  alan("iptal").hidden=true;
  alan("hesaplayici").style.minHeight="";
}

function kes(neden){
  bitir();
  alan("durum").textContent="";
  if(sonuc){
    if(tahminBilgisi)sureleriYaz(tahminBilgisi);
    else for(const id of ["sure2","kazanc","oran"])alan(id).textContent="—";
    alan("bilgi").prepend(neden+" Çözüm hazır, karşılaştırma tamamlanmadı. ");
  }else{
    alan("hata").textContent=neden+" Hesap tamamlanmadı. Kısmi liste gösterilmiyor.";
  }
}

function calistir(tam) {
  if(isci)isci.terminate();
  clearTimeout(zamanSiniri);
  const yeni=isciOlustur();
  isci=yeni;
  alan("iptal").hidden=false;
  zamanSiniri=setTimeout(()=>{if(isci===yeni)kes("İşçi süre sınırına ulaştı.");},30000);
  yeni.onerror=()=>{if(isci===yeni)kes("İşçi hatası.");};
  yeni.onmessage=({data})=>{
    if(isci!==yeni)return;
    if(data.error){kes((data.limit?"Kaynak sınırı · ":"Hata · ")+data.error);return;}
    if(data.sonuc){
      sonuc=data.sonuc;
      cozumSuresi=data.sure;
      cozumAdimi=data.adim;
      cozumBandi=data.bant;
      alan("durum").textContent="";
      sayfayiYaz(sayfa&&sayfa<=sonSayfa()?sayfa:1n);
      temsilYaz();
      sekmeSec(etkinTablo);
      const [ad,neden]=yontemBilgisi(sonuc);
      alan("yontem").textContent=ad;
      alan("gerekce").textContent=neden;
      const kayit=hazirVeri.cases.find(x=>BigInt(x.A)===dizi.A && BigInt(x.d)===dizi.d && BigInt(x.N)===dizi.N);
      const actual=yolKimligi(sonuc);
      alan("referansNotu").textContent=kayit&&kayit.auto.actual===actual?"Referans cihazında · "+demoSonucu(hazirVeri,kayit):"";
      bilimBas(alan("sure"),sureYaz(cozumSuresi,data.adim)+(data.tek?" · tek ölçüm":""));
      isabetYaz();
      alan("hesaplayici").style.minHeight="";
    }else{
      sureleriYaz(data);
      bitir();
    }
  };
  yeni.postMessage({...dizi,tam,sonuc});
}

function taramaBekle() {
  for (const id of ["sure2", "kazanc", "oran"]) alan(id).textContent = "…";
  alan("tur").textContent = "Doğrudan tarama";
  alan("kazancAd").textContent = "Süre kazancı";
  alan("oranAd").textContent = "Süre oranı";
  alan("bilgi").textContent = "Karşılaştırma sürüyor…";
}

function baslat() {
  if(alan("N").value.trim()==="muzhab"){
    alan("N").value=dizi?girdiMetni(dizi.N):alan("N").defaultValue;
    alan("hata").textContent="";
    dersAc();
    return;
  }
  const A = tamSayi("A", -KATSAYI, KATSAYI);
  const d = tamSayi("d", -KATSAYI, KATSAYI);
  const N = tamSayi("N", 1n, UST_SINIR);
  if (A === null || d === null || N === null) {
    bitir();
    sonuc=null;sekmeSec(etkinTablo);
    alan("adet").textContent=alan("durum").textContent="";
    bilimBas(alan("hata"),"A ve d için −10.000 ile 10.000, N için 1 ile 10¹⁰⁰⁰ arasında tam sayı gir.");
    return;
  }
  alan("hata").textContent = "";
  alan("N").value=girdiMetni(N);
  alan("N").title=sayi(N);
  dizi = { A, d, N, son: 7n };
  // İşçi sonucu beklerken açık panelin yüksekliğini koru.
  const panel=alan(etkinTablo?"tablo":"karsilastirma");
  const yukseklik=panel.offsetHeight;
  if(yukseklik) alan("hesaplayici").style.minHeight=alan("hesaplayici").offsetHeight+"px";
  sonuc = null;
  alan("adet").textContent = "";
  alan("durum").textContent = "Çözüm aranıyor…";
  sekmeSec(etkinTablo);
  for(const id of ["satirlar","sure","gerekce","referansNotu","yontem"]) alan(id).replaceChildren();
  tahminBilgisi=null;
  diziyiYaz();
  alan("tara").hidden = true;
  taramaBekle();
  calistir(false);
}

alan("iptal").onclick=()=>kes("İptal edildi.");
alan("ust").onclick=()=>{alan("N").value="1e1000";alan("N").focus();};
alan("tara").onclick=()=>{
  if(isci)kes("Tarama durduruldu.");
  else{
    taramaBekle();
    alan("tara").textContent="Durdur";
    calistir(true);
  }
};

alan("ilk").onclick=()=>sayfayiYaz(1n);
alan("son").onclick=()=>sayfayiYaz(sonSayfa());
alan("indir").onclick=()=>{
  if(!sonuc)return;
  const {A,d,N}=dizi;
  const rows=[];
  for(let i=(sayfa-1n)*SATIR_ADEDI;i<sayfa*SATIR_ADEDI&&i<sonuc.adet;i++){
    const [n,m]=satir(sonuc,i);
    rows.push({n,m,S:m*m});
  }
  const data=JSON.stringify({A,d,N,yol:yolKimligi(sonuc),adet:sonuc.adet,form:aileFormulu(sonuc),
    sayfa,toplamSayfa:sonSayfa(),kapsam:"Sayfa",rows},(_,x)=>typeof x==="bigint"?String(x):x,2);
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([data],{type:"application/json"}));
  a.download="kare-toplamlar-"+sayfa+".json"; a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};

alan("form").onsubmit = olay => {
  olay.preventDefault();
  baslat();
};
alan("sifirla").onclick = () => {
  alan("form").reset();
  baslat();
};
alan("sonraki").onclick = () => {
  dizi.son++;
  terimleriYaz();
};
alan("n").oninput = terimiGoster;
alan("geri").onclick = () => sayfayiYaz(sayfa - 1n);
alan("ileri").onclick = () => sayfayiYaz(sayfa + 1n);
alan("sayfa").onchange = () => {
  const son = sonSayfa();
  sayfayiYaz(tamSayi("sayfa", 1n, son) ?? sayfa);
};
alan("sayfa").onkeydown = olay => {
  if (olay.key === "Enter") olay.target.blur();
};
alan("sonuclar").onclick = () => sekmeSec(true);
alan("yontemler").onclick = () => sekmeSec(false);
alan("yardimAc").onclick = () => alan("yardim").showModal();
alan("kapat").onclick = () => alan("yardim").close();

baslat();
