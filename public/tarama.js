"use strict";

const ORNEK_ADEDI = 90000;

function tara(A, d, bas, son, sonuc, liste) {
  let adet = 0;
  for (let n = bas; n <= son; n++) {
    const m = kareKoku(toplam(A, d, n));
    if (m === null) continue;
    if (liste) liste.push([n,m]);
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
  for (const bas of baslangiclar) tara(A, d, bas, bas + blok - 1);
}

// Canlı hesap için ısınma, saat çözünürlüğüne göre gruplama ve 15 medyan grubu.
function medyan(islem, olcu) {
  const adim=saatAdimi();
  const sureler = [];
  islem();
  for (let tur = 0; tur < 15; tur++) {
    const basla = performance.now();
    let tekrar = 0;
    do {
      islem();
      tekrar++;
    } while (performance.now() - basla < Math.max(1, 20*adim) && tekrar < 50000);
    if(olcu) olcu.adim=Math.max(olcu.adim||0,adim/tekrar);
    sureler.push((performance.now() - basla) / tekrar);
  }
  sureler.sort((a,b)=>a-b);
  if(olcu) olcu.bant=Math.max(olcu.adim,2*sureler.map(x=>Math.abs(x-sureler[7])).sort((a,b)=>a-b)[7]);
  return sureler[7];
}

// Süreler ms. Son anlamlı basamağı saat kuantumu ve dört basamakla sınırla.
function sureYaz(ms, hassasiyet = 0) {
  if (!Number.isFinite(ms) || !(ms > 0) || ms < hassasiyet) return "Ölçüm çözünürlüğünün altında";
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

// Hazır deneylerin planı. Seçim ile ölçüm farklıdır. Özel dalların önceliği
// doğrudan çözücünün yapılandırılmış kararından gelir.
function yaris(ref) {
  const {tip,B,q}=ref.karar;
  const pell=B!==undefined;
  const rows=[];
  function ekle(id,options={},uygun=true,limit=false,neden="Bu girdi farklı bir matematiksel dalda.") {
    const durum=!uygun?"inapplicable":limit?"limit":"pending";
    rows.push({id,options,durum,engel:durum==="pending"?null:neden});
  }
  for(const key of ["constant","square","decreasing","negative","factor"])
    ekle(key,{},tip===key);
  for(const mod of ["filter","jump"])
    ekle(mod,{classic:mod},pell,B>100000n,pell?"B, 100.000 tarama sınırını aşıyor.":"Pell dalı gerekmiyor.");
  for(const source of ["scan","lmm"])
    for(const generator of ["pair","cheb"])
      ekle(source+"+"+generator,{source,generator},pell,source==="scan" && B>100000n,
        pell?"B, 100.000 tarama sınırını aşıyor.":"Pell dalı gerekmiyor.");
  ekle("squarefree",{source:"squarefree"},pell);
  ekle("standard",{source:"lmm",generator:"cheb",experiment:"standard"},pell && q%2===0,false,
    pell?"Tek q için indirgemeli LMM ile aynı yol.":"Pell dalı gerekmiyor.");
  ekle("wide",{source:"scan",generator:"cheb",experiment:"wide"},pell && B>100000n,B>1000000n,
    !pell?"Pell dalı gerekmiyor.":B<=100000n?"Normal çift y taramasıyla aynı yol.":"B, deney sınırı 1.000.000 değerini aşıyor.");
  ekle("brute");
  return rows;
}

function yolKimligi(r) {
  if (r.karar.experiment) return r.karar.experiment;
  if (!r.stats) return r.karar.tip;
  return r.stats.source==="squarefree" ? "squarefree" : r.stats.source+"+"+r.stats.generator;
}

function hesapla({ data }) {
  const { A, d, N, tam } = data;
  let sonuc = data.sonuc;
  if (!tam) {
    sonuc = coz(A,d,N);
    const olcu={};
    const sure = medyan(()=>coz(A,d,N),olcu);
    postMessage({ sonuc, sure,...olcu });
  }
  if (!tam && N > ORNEK_ADEDI) {
    const olcu={};
    const oran=N/ORNEK_ADEDI;
    const tarama=medyan(()=>tahmin(A,d,N),olcu)*oran;
    postMessage({tarama,adim:olcu.adim*oran,bant:olcu.bant*oran,tahmini:true});
    return;
  }
  tara(A,d,1,N,sonuc);
  const olcu={};
  const tarama=medyan(()=>tara(A,d,1,N),olcu);
  postMessage({tarama,...olcu,tahmini:false});
}

// Dosyaya çift tıklayınca da çalışması için işçi kodunu bellekte oluştur.
// İşçi yalnızca hesaplama yapar. Sayfayı ana iş parçacığı günceller.
function isciOlustur() {
  const fonksiyonlar = [
    terim, toplam, tamKok, kareKoku, duzenliSonuc, satir,
    lifted, pqa, seedsLmm, chebFamily, kaynakSec, temelCozum, ilerle, uygun, aile, pellNoktalari, carpanCiftleri,
    karesizBolenler, karesizIndisler, indisleriTara, coz,
    ornekBaslangiclari, saatAdimi, cozumYolu, tara, tahmin, medyan, hesapla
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
