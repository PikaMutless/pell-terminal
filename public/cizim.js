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

function noktalariCiz(noktalar, adim) {
  const { w, h, boy, ctx, kutu, yazi } = tuval();
  const sol = 2 * boy;
  const alt = h - 3 * boy;
  const son = noktalar.at(-1);
  // Eksenler ortak bir doğrusal ölçek yerine ayrı log(1 + değer) aralıkları kullanır.
  const oran = (a, b) => Math.log1p(Number(a)) / Math.max(1, Math.log1p(Number(b)));
  kutu(sol, boy * 2, 1, alt - 2 * boy, "#7a8a98");
  kutu(sol, alt, w - sol * 2, 1, "#7a8a98");
  yazi("y", sol, boy);
  yazi("x", w - boy, alt);
  yazi("Eksen ölçeği  log(1 + değer)", w / 2, h - boy);
  const yerler = noktalar.map(({ x, y }) => [
    sol + (w - 5 * boy) * oran(x, son.x),
    alt - (alt - 2 * boy) * oran(y, son.y)
  ]);
  ctx.beginPath();
  for (const [x, y] of yerler) ctx.lineTo(x, y);
  ctx.strokeStyle = "#b7c5d5";
  ctx.lineWidth = 2;
  ctx.stroke();
  yerler.forEach(([x, y], i) => {
    ctx.beginPath();
    ctx.arc(x, y, i === adim ? 8 : 4, 0, 2 * Math.PI);
    ctx.fillStyle = i > adim ? "#bbc7d3" : noktalar[i].gecerli ? "#16805c" : "#c06522";
    ctx.fill();
    if (i === adim) {
      ctx.strokeStyle = "#14395e";
      ctx.stroke();
      const etiketX = Math.min(w - 4 * boy, Math.max(4 * boy, x));
      yazi("j = " + noktalar[i].j, etiketX, y < 4 * boy ? y + 2 * boy : y - 2 * boy);
    }
  });
}

// İki sütunda aynı ölçekle farklı türdeki kontrol sayılarının büyüklüğünü göster.
function taramalariCiz(N, ad, adet, oran) {
  const { w, h, boy, kutu, yazi } = tuval();
  const ust = boy * 3;
  const yukseklik = h - 7 * boy;
  const en = w * .21;
  const enBuyuk = Math.max(N, adet);
  function sutun(x, sayac, isim) {
    const deger = Math.floor(sayac * oran);
    const boyut = yukseklik * Math.log1p(deger) / Math.log1p(enBuyuk);
    kutu(x - en / 2, ust, en, yukseklik, "#eef1f4");
    kutu(x - en / 2, ust + yukseklik - boyut, en, boyut, x < w / 2 ? "#778598" : "#2466ca");
    yazi(isim, x, boy * 1.4, w * .46);
    yazi(sayi(deger), x, h - 2.8 * boy, w * .46);
  }
  sutun(w / 4, N, "Tam tarama");
  sutun(3 * w / 4, adet, ad);
  yazi("Kontrol sayısı · log(1 + sayı)", w / 2, h - boy);
}
