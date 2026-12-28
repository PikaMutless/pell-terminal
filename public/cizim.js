"use strict";

// Canvas boyutunu her çizimde gerçek piksel yoğunluğuna uyarla.
function tuval() {
  const canvas = alan("cizim");
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  const oran = window.devicePixelRatio;
  canvas.width = Math.round(w * oran);
  canvas.height = Math.round(h * oran);
  const ctx = canvas.getContext("2d");
  ctx.scale(oran, oran);
  const boy = Math.max(13, Math.min(28, w / 26));
  ctx.font = boy + "px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  function yazi(metin, x, y, genislik = w - 18) {
    ctx.fillStyle = "#273c52";
    ctx.fillText(metin, x, y, genislik);
  }
  function kutu(x, y, en, yukseklik, renk) {
    ctx.fillStyle = renk;
    ctx.fillRect(x, y, en, yukseklik);
  }
  return { ctx, w, h, boy, yazi, kutu };
}

function kareCiz(A, d, n, S, kenar) {
  const { w, h, boy, yazi, kutu } = tuval();
  if (S <= 0n) {
    const sol = w * .14;
    const sifir = w * .8;
    const konum = S === 0n ? sifir : sol;
    kutu(16, h / 2, w - 32, 2, "#7a8a98");
    kutu(sifir, h / 2 - 7, 2, 16, "#273c52");
    kutu(konum - 4, h / 2 - 4, 9, 9, "#2466ca");
    yazi("0", sifir, h / 2 + 24);
    yazi("Sₙ = " + sayi(S), w / 2, h / 2 - 38);
    return;
  }
  const en = Math.min(w - 40, h - 3 * boy);
  const sol = (w - en) / 2;
  const ust = boy;
  const renkler = ["#2058ac", "#55adb8", "#eeab48", "#7e74b9", "#36856b", "#ce6b57", "#75a4e0", "#27476f"];
  kutu(sol, ust, en, en, "#e5eaf0");
  // Küçük toplamlar için bir kare bir birimdir. Negatif terimleri renklerle temsil etmeyiz.
  if (kenar <= 30n) {
    const k = Number(kenar);
    const hucre = en / k;
    let i = 1;
    const ayir = n <= 1000 && A > 0 && terim(A, d, n) > 0n;
    for (let j = 0; j < k * k; j++) {
      if (ayir) {
        while (i < n && toplam(A, d, i) <= j) i++;
      }
      const renk = j < S ? renkler[(i - 1) % renkler.length] : "#e5eaf0";
      kutu(sol + j % k * hucre, ust + Math.floor(j / k) * hucre, hucre, hucre, "#fff");
      kutu(sol + j % k * hucre, ust + Math.floor(j / k) * hucre, hucre - 1, hucre - 1, renk);
    }
  } else {
    const oran = Number(S) / Number(kenar ** 2n);
    kutu(sol, ust, en, en * oran, "#2466ca");
  }
  yazi(sayi(kenar) + " × " + sayi(kenar) + (kenar > 30n ? " · ölçekli" : ""), w / 2, h - boy);
}

// Her kutuda D taş vardır. Büyük sayılarda ilk kutuları ve kalanı çiz.
function kutulariCiz(tas, kapasite) {
  const { ctx, w, h, boy, yazi } = tuval();
  const dolu = tas / kapasite;
  const kalan = Number(tas % kapasite);
  const adet = Number(dolu > 8n ? 8n : dolu) + (kalan ? 1 : 0);
  const sutun = Math.min(4, adet);
  const satir = Math.ceil(adet / sutun);
  const aralik = Math.min(w / (sutun + 0.6), (h - 5 * boy) / satir, w * .34);
  const ilkY = (h - satir * aralik) / 2;
  yazi(sayi(tas) + " taş", w / 2, 1.35 * boy);
  for (let i = 0; i < adet; i++) {
    const sira = Math.floor(i / sutun);
    const uzunluk = Math.min(sutun, adet - sira * sutun);
    const x = (w - uzunluk * aralik) / 2 + (i % sutun + .5) * aralik;
    const y = ilkY + (sira + .5) * aralik;
    const eksik = kalan > 0 && i === adet - 1;
    const renk = eksik ? "#b65a14" : "#2161b2";
    ctx.beginPath();
    ctx.roundRect(x - .45 * aralik, y - .35 * aralik, .9 * aralik, .7 * aralik, 6);
    ctx.fillStyle = eksik ? "#fff5e9" : "#edf5ff";
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = renk;
    ctx.stroke();
    const kolon = Number(kapasite) / 2;
    for (let j = 0; j < Number(kapasite); j++) {
      const dx = (j % kolon - (kolon - 1) / 2) * aralik * .27;
      const dy = (Math.floor(j / kolon) - .5) * aralik * .3;
      ctx.beginPath();
      ctx.arc(x + dx, y + dy, aralik * .1, 0, 2 * Math.PI);
      ctx.fillStyle = eksik && j >= kalan ? "#fff" : renk;
      ctx.fill();
      ctx.stroke();
    }
  }
  const not = dolu > 8n ? " (ilk 8’i çizildi)" : "";
  yazi(sayi(dolu) + " dolu kutu" + not + (kalan ? " · " + kalan + " artan taş" : ""), w / 2, h - 1.3 * boy);
}

// İki sütunda aynı ölçekle farklı türdeki kontrol sayılarının büyüklüğünü göster.
function taramalariCiz(N, ad, adet, indis, aday) {
  const { w, h, boy, kutu, yazi } = tuval();
  const ust = boy * 3;
  const yukseklik = h - 7 * boy;
  const en = w * .21;
  const enBuyuk = Math.max(N, adet);
  function sutun(x, deger, isim) {
    const boyut = yukseklik * Math.log1p(deger) / Math.log1p(enBuyuk);
    kutu(x - en / 2, ust, en, yukseklik, "#eef1f4");
    kutu(x - en / 2, ust + yukseklik - boyut, en, boyut, x < w / 2 ? "#778598" : "#2466ca");
    yazi(isim, x, boy * 1.4, w * .46);
    yazi(sayi(deger), x, h - 2.8 * boy, w * .46);
  }
  sutun(w / 4, indis, "Tam tarama");
  sutun(3 * w / 4, aday, ad);
  yazi("Kontrol sayısı · log(1 + sayı)", w / 2, h - boy);
}
