"use strict";

// Tam ölçümlerle tahminler aynı sıralamaya sokulmaz. Boş listede ölçek yok.
function karsilastir(deney, secim, tumu, log, metrik) {
  const yollar=secim.map(id=>deney.rows.find(r=>r.id===id)).filter(Boolean);
  const hazir=yollar.filter(y=>y.durum==="ok");
  const ortak=hazir.filter(y=>tumu || y.id!=="brute");
  const kesin=ortak.filter(y=>!y.tahmini);
  const enUzun=Math.max(0,...ortak.map(y=>y.sure));
  const enKisa=Math.min(Infinity,...kesin.map(y=>y.sure));
  const taban=kesin.find(y=>y.sure===enKisa);
  const yakin=taban ? kesin.filter(y=>y.sure-y.band<=taban.sure+taban.band) : [];
  const enCok=Math.max(0,...ortak.map(y=>y.counts[metrik]??0));
  const alt=Math.min(Infinity,...ortak.map(y=>y.sure));
  const satirlar=hazir.map(y=>{
    const dahil=ortak.includes(y);
    const oran=dahil && !y.tahmini ? y.sure/enKisa : null;
    const oranAdimi=oran===null?null:oran*Math.max(y.adim/y.sure,taban.adim/enKisa);
    const olcek=dahil ? (tumu && log ? Math.log1p(y.sure/alt)/Math.log1p(enUzun/alt) : y.sure/enUzun) : null;
    const sayac=y.counts[metrik];
    const is=dahil && Number.isFinite(sayac) ? (enCok?sayac/enCok:0) : null;
    return {...y,oran,oranAdimi,olcek,is,sayac,benzer:yakin.length>1 && yakin.includes(y)};
  });
  return {yollar:satirlar,enUzun};
}

function ilerleme(y,zaman) {
  const bitti=zaman>=y.sure;
  const kayit=bitti ? y.kayitlar.at(-1) : zaman===0 ? y.kayitlar[0]
    : y.kayitlar.findLast(k=>k.t<=zaman);
  // Birim sayacının son değeri doğrulamadan önce görülebilir. Sonuç
  // gelmeden önce çubuğu tamamlanmış göstermek için kullanma.
  const oran=bitti?1:y.linear?zaman/y.sure:kayit.n/y.total;
  return {bitti,kayit,oran,gecen:Math.min(zaman,y.sure)};
}

function demoSonucu(veri,deney) {
  const ad=id=>veri.methods.find(m=>m.id===id).ad;
  const ids=deney.winners;
  if (deney.rows.filter(y=>y.durum==="ok" && !y.tahmini).length<2)
    return "Yalnız kompakt çıktı ölçüldü. Hız sıralaması yapılamaz.";
  if(ids.length===1)
    return ids[0]===deney.auto.actual ? "Seçilen yol ölçümde de en hızlı." : "Ölçümde en hızlı yol farklı. "+ad(ids[0])+".";
  return (ids.includes(deney.auto.actual)?"Seçilen yol en hızlı grupta. ":"En hızlı grup seçimden farklı. ")+
    ids.length+" yöntem ölçüm belirsizliği içinde.";
}
