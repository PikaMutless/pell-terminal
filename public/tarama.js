"use strict";

const ORNEK_ADEDI = 90000;

function tara(A, d, bas, son, sonuc) {
  let adet = 0;
  for (let n = bas; n <= son; n++) {
    const m = kareKoku(toplam(A, d, n));
    if (m === null) continue;
    if (sonuc) {
      if (adet >= sonuc.adet) throw Error("Tam taramada fazladan çözüm çıktı.");
      const [beklenenN, beklenenM] = satir(sonuc, adet);
      if (n !== beklenenN || m !== beklenenM) throw Error("Çözüm çiftleri farklı.");
    }
    adet++;
  }
  if (sonuc && adet !== sonuc.adet) throw Error("Çözüm sayıları farklı.");
  return adet;
}

function ornekBaslangiclari(N) {
  const blok=ORNEK_ADEDI/3;
  return [1,Math.floor((N-blok)/2)+1,N-blok+1];
}

function tahmin(A, d, N) {
  const blok = ORNEK_ADEDI / 3;
  const baslangiclar = ornekBaslangiclari(N);
  const basla = performance.now();
  for (const bas of baslangiclar) tara(A, d, bas, bas + blok - 1);
  return (performance.now() - basla) * N / ORNEK_ADEDI;
}

// Çok kısa işlemleri bir grupta tekrarla, üç grubun ortanca süresini al.
function medyan(islem, olcu) {
  const adim=olcu?saatAdimi():0;
  const sureler = [];
  for (let tur = 0; tur < 3; tur++) {
    const basla = performance.now();
    let tekrar = 0;
    do {
      islem();
      tekrar++;
    } while (performance.now() - basla < 5 && tekrar < 10000);
    if(olcu) olcu.adim=Math.max(olcu.adim||0,adim/tekrar);
    sureler.push((performance.now() - basla) / tekrar);
  }
  return sureler.sort((a, b) => a - b)[1];
}

// Süreler ms. Son anlamlı basamağı saat kuantumu ve dört basamakla sınırla.
function sureYaz(ms, hassasiyet = 0) {
  if (!(ms > 0) || ms < hassasiyet) return "Ölçüm çözünürlüğünün altında";
  const basamak = hassasiyet ? Math.min(3, Math.floor(Math.log10(ms/hassasiyet))) : 3;
  const [k, e] = ms.toExponential(Math.max(0,basamak)).split("e");
  const us = [...String(Number(e))].map(c => "⁰¹²³⁴⁵⁶⁷⁸⁹⁻"["0123456789-".indexOf(c)]).join("");
  return Number(k).toLocaleString("tr-TR",{maximumFractionDigits:3}) + " × 10" + us + " ms";
}

function saatAdimi() {
  const ilk=performance.now();
  let son=ilk;
  for(let i=0;i<100000 && son===ilk;i++) son=performance.now();
  return son-ilk;
}

function yontemBilgisi(r) {
  const {tip,A,d,N,q,D,t,son,B,sonX,mutlakQ,limit,generator,auto}=r.karar;
  const s=n=>n.toLocaleString("tr-TR");
  const dogrudan="Karesiz bölenler";
  const karar=r.karar.decision;
  const maliyet=karar?.R===undefined ? "" :
    "B = "+s(B)+", R = "+s(karar.R)+" için tahmini maliyet "+s(karar.cost)+
    (karar.cost>karar.bound?" > ":" ≤ ")+s(karar.bound)+" ("+s(karar.direct)+"⌊√N⌋)";
  switch(tip){
    case "constant": return ["Kapalı form", "d = 0 olduğu için Sₙ = "+A+"n eşitliği doğrudan çözüldü."];
    case "square": return ["Kapalı form", "q = 0 olduğu için Sₙ = "+A+"n² eşitliği doğrudan çözüldü."];
    case "decreasing": return ["Azalan dizi", "d = "+d+" olduğundan pozitif indislerde yalnız ilk "+s(Math.max(0,son))+" toplamın kontrolü gerekiyor."];
    case "negative": return ["Negatif toplamlar", "Son x = "+s(sonX)+" < |q| = "+s(mutlakQ)+" olduğu için aralıktaki tüm toplamlar negatif."];
    case "factor": return ["Çarpan çiftleri","D = "+s(D)+" = "+s(t)+"² olduğundan (x − "+t+"y)(x + "+t+"y) = "+s(q*q)+" denkleminin çarpanları denendi."];
    case "cost":
      if(maliyet) return [dogrudan,maliyet+" olduğu için "+s(r.aday)+" indis doğrudan sınandı."];
      return [dogrudan,"B = "+s(B)+" > 100.000, |q| = "+s(Math.abs(q))+" > 5.000 ve N = "+s(N)+" ≤ 100.000 olduğu için doğrudan "+s(r.aday)+" aday sınandı."];
    case "budget": return [dogrudan,"LMM için "+s(limit)+" PQa adımı sınırına ulaşıldı. Kısmi liste atılıp "+s(r.aday)+" aday doğrudan sınandı."];
    case "legacyLimit": return [dogrudan,"Eski yolda B = "+s(B)+" > 100.000 olduğu için doğrudan indisler sınandı."];
    case "blocked": return ["Uygulanamadı","B = "+s(B)+" tarama sınırını (100.000) aşıyor."];
    case "filter": return ["Pell + modüler filtre","B = "+s(B)+" başlangıç değeri tarandı ve her Pell noktası sınandı."];
    case "jump": return ["Pell + modüler atlama","B = "+s(B)+" başlangıç değeri tarandı ve uygun olmayan fazlar atlandı."];
    case "scan":
    case "lmm": {
      const lmm=tip==="lmm";
      const ad=(lmm?"LMM":"Çift y taraması")+" + modüler atlama"+(generator==="cheb"?" + Chebyshev":" + Pell");
      const neden=maliyet ? maliyet+" ve B "+(lmm?">":"≤")+" "+s(karar.weight)+"R olduğu" :
        "B = "+s(B)+(auto?(karar.small?" ≤ "+s(karar.small):lmm?" > 256":" ≤ 256"):" (zorlanmış seçim)");
      const is=lmm?s(r.stats.roots)+" kök ve "+s(r.stats.steps)+" PQa adımı":s(r.stats.scanned)+" çift y değeri";
      return [ad,neden+" için "+is+" incelendi. "+s(r.karar.families)+" aileden "+s(r.aday)+" aday üretildi."];
    }
    default: throw Error("Tanımsız çözüm yolu");
  }
}

function yaris(A,d,N,ref) {
  const satirlar=[];
  for(const mod of ["brute","filter","jump","auto"]){
    const brute=mod==="brute";
    const tahmini=brute && N>ORNEK_ADEDI;
    const options=mod==="auto"?{}:{classic:mod};
    const calis=()=>brute ? (tahmini?tahmin(A,d,N):tara(A,d,1,N)) : coz(A,d,N,null,options);
    const ilk=calis();
    const [isim,neden]=brute?["Brute force","Her indis sırayla sınanır."]:yontemBilgisi(ilk);
    const ad=mod==="filter"?"Pell + modüler filtre":mod==="jump"?"Pell + modüler atlama":isim;
    if(ilk.blocked || (!brute && mod!=="auto" && ilk.karar.tip!==mod)){
      satirlar.push({mod,ad,engel:ilk.blocked?neden:"Pell uygulanamaz. "+neden});
      continue;
    }
    if(brute && !tahmini) tara(A,d,1,N,ref);
    if(!brute){
      if(ilk.adet!==ref.adet) throw Error("Çözüm sayıları farklı.");
      for(let i=0;ilk.noktalar && i<ref.adet;i++){
        const [n,m]=satir(ilk,i),[j,k]=satir(ref,i);
        if(n!==j||m!==k) throw Error("Çözüm çiftleri farklı.");
      }
    }
    // Ölçümde iz, DOM, mesajlaşma ve referans kontrolü yok.
    const olcu={};
    const sure=tahmini?[calis(),calis(),calis()].sort((a,b)=>a-b)[1]:medyan(calis,olcu);
    const kayitlar=[];
    const bas=performance.now();
    // Her sayaç kendi aşamasında birikimlidir. Aşamalar iç içe geçebilir.
    const sayaclar = new Map();
    let tamamlanan = 0;
    function trace(asama, is, adet, tur) {
      if (tur) {
        const onceki = sayaclar.get(tur) ?? 0;
        if (is < onceki) throw Error("İş sayacı geriye gitti: " + tur);
        tamamlanan += is - onceki;
        sayaclar.set(tur, is);
      }
      kayitlar.push({asama, is, adet, tamamlanan, t: performance.now() - bas});
    }
    trace(brute?"indis kontrolü":"başlangıç kontrolü",0,0);
    if(brute){
      const son=tahmini?ORNEK_ADEDI:N;
      const ornek=ORNEK_ADEDI/3;
      const blok=tahmini?ornek/50:Math.max(1,Math.ceil(son/150));
      const ofsetler=ornekBaslangiclari(N).map((bas,i)=>bas-1-i*ornek);
      let adet=0;
      for(let i=1;i<=son;i+=blok){
        const j=Math.min(son,i+blok-1);
        const ofset = tahmini ? ofsetler[Math.floor((i-1)/ornek)] : 0;
        adet+=tara(A,d,i+ofset,j+ofset);
        trace(tahmini?"Örnek indis":"İndis kontrolü",j,adet,"indis");
      }
    }else{
      coz(A,d,N,null,{...options,trace});
    }
    const son=kayitlar.at(-1);
    trace(tahmini?"örnek indis tarandı":brute?"indis tarandı":"aday doğrulandı",brute?son.is:ilk.aday,tahmini?son.adet:ref.adet,brute?null:"aday");
    const toplam=kayitlar.at(-1).t;
    for(const k of kayitlar) k.t=toplam?sure*k.t/toplam:sure;
    kayitlar[0].t=0;
    kayitlar.at(-1).t=sure;
    const baslangic=brute?"Doğrudan tarama":ilk.karar.B===undefined?"Pell gerekmiyor":
      ilk.stats?.source==="squarefree"?"Doğrudan adaylar":"B = "+ilk.karar.B.toLocaleString("tr-TR");
    const ozet=brute?"":ilk.stats?.source==="lmm"
      ? ilk.stats.roots+" kök · "+ilk.stats.steps+" PQa adımı"
      : ilk.stats?.source==="scan"?ilk.stats.scanned+" çift y":ilk.karar.B===undefined||ilk.stats?.source==="squarefree"?"":ilk.karar.B+" başlangıç değeri";
    satirlar.push({mod,ad,neden,sure,adim:olcu.adim,tahmini,kayitlar,baslangic,ozet,toplamIs:tamamlanan});
  }
  return satirlar;
}

function demoVerisi(A,d,N,karsilastir) {
  const iz = {indisler:[]};
  const sonuc = coz(A,d,N,iz);
  postMessage({sonuc,iz});
  if (!karsilastir) return;
  const yollar=yaris(A,d,N,sonuc);
  postMessage({yollar,hizli:yollar[3].sure,dogrudan:yollar[0].sure,tahmini:yollar[0].tahmini});
}

function hesapla({ data }) {
  const { A, d, N, tam } = data;
  if (data.demo) return demoVerisi(A, d, N, data.demo >= 2);
  let sonuc = data.sonuc;
  if (!tam) {
    sonuc = coz(A,d,N);
    const olcu={};
    const sure = medyan(()=>coz(A,d,N),olcu);
    postMessage({ sonuc, sure,adim:olcu.adim });
  }
  if (!tam && N > ORNEK_ADEDI) {
    postMessage({ tarama: [tahmin(A,d,N),tahmin(A,d,N),tahmin(A,d,N)].sort((a,b)=>a-b)[1], tahmini: true });
    return;
  }
  tara(A,d,1,N,sonuc);
  const olcu={};
  const tarama=medyan(()=>tara(A,d,1,N),olcu);
  postMessage({tarama,adim:olcu.adim,tahmini:false});
}

// Dosyaya çift tıklayınca da çalışması için işçi kodunu bellekte oluştur.
// İşçi yalnızca hesaplama yapar. Sayfayı ana iş parçacığı günceller.
function isciOlustur() {
  const fonksiyonlar = [
    terim, toplam, tamKok, kareKoku, duzenliSonuc, satir,
    lifted, pqa, seedsLmm, chebFamily, kaynakSec, temelCozum, ilerle, uygun, aile, pellNoktalari, carpanCiftleri,
    karesizBolenler, karesizIndisler, indisleriTara, coz,
    ornekBaslangiclari, saatAdimi, cozumYolu, yontemBilgisi, yaris, tara, tahmin, medyan, demoVerisi, hesapla
  ];
  const kod = [
    '"use strict";',
    'const ORNEK_ADEDI = ' + ORNEK_ADEDI + ';',
    ...fonksiyonlar.map(f => f.toString()),
    'onmessage = hesapla;'
  ].join("\n");
  const adres = URL.createObjectURL(new Blob([kod], { type: "text/javascript" }));
  const isci = new Worker(adres);
  URL.revokeObjectURL(adres);
  return isci;
}
