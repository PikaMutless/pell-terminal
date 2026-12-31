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
    const oran = Number(S * 1_000_000n / (kenar ** 2n)) / 1_000_000;
    kutu(sol, ust, en, en * oran, "#2466ca");
  }
  yazi(sayi(kenar) + " × " + sayi(kenar) + (kenar > 30n ? " · ölçekli" : ""), w / 2, h - boy);
}
