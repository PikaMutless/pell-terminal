"use strict";

const alan = id => document.getElementById(id);
const sayi = deger => deger.toLocaleString("tr-TR");
const UST_SINIR = 100000000000;
const SATIR_ADEDI = 12;
let dizi;
let sonuc;
let sayfa;
let isci;

function tamSayi(id, alt, ust) {
  const metin = alan(id).value.trim().replace("−", "-");
  if (!/^[+-]?(\d+|\d{1,3}(\.\d{3})+)$/.test(metin)) return null;
  const deger = Number(metin.replaceAll(".", ""));
  return deger >= alt && deger <= ust ? deger : null;
}

function isaretli(deger) {
  return (deger < 0 ? " − " : " + ") + sayi(Math.abs(deger));
}

function terimiGoster() {
  const n = tamSayi("n", 1, UST_SINIR);
  alan("n").style.width = Math.min(180, Math.max(68, alan("n").value.length * 10 + 20)) + "px";
  alan("deger").textContent = n === null
    ? "1 ile 100 milyar arasında bir tam sayı gir."
    : "aₙ = " + sayi(terim(dizi.A, dizi.d, n));
}

function terimleriYaz() {
  const { A, d } = dizi;
  const son = dizi.son;
  const liste = [];
  for (let n = son - 6; n <= son; n++) liste.push(sayi(terim(A, d, n)));
  alan("aralik").textContent = son === 7 ? "İlk 7 terim" : (son - 6) + "–" + son + ". terimler";
  alan("dizi").textContent = liste.join(", ");
  alan("n").value = son + 1;
  terimiGoster();
}

function diziyiYaz() {
  const { A, d, N } = dizi;
  terimleriYaz();
  alan("formul").textContent = d === 0 ? sayi(A) : sayi(A) + isaretli(d) + "(n − 1)";
  alan("donusum").hidden = d <= 0;
  if (d > 0) {
    const q = 2 * A - d;
    alan("denklem").textContent = "x² − " + sayi(2 * d) + "y² = " + sayi(q * q);
    alan("degisken").textContent = "x = " + sayi(2 * d) + "n" + isaretli(q) + "　 y = 2m";
  }
  alan("sinir").textContent = "1 ≤ n ≤ " + sayi(N);
}

function sayfayiYaz(no) {
  const { A, d } = dizi;
  const son = Math.ceil(sonuc.adet / SATIR_ADEDI);
  sayfa = no;
  alan("sayfa").value = sayi(no);
  alan("sayfa").style.width = Math.max(68, alan("sayfa").value.length * 10 + 20) + "px";
  alan("sonSayfa").textContent = "/ " + sayi(son);
  alan("sayfalar").hidden = son <= 1;
  alan("geri").disabled = no === 1;
  alan("ileri").disabled = no === son;
  alan("xy").hidden = d <= 0;
  alan("bos").hidden = sonuc.adet > 0;
  alan("adet").textContent = "(" + sayi(sonuc.adet) + ")";
  alan("satirlar").replaceChildren();

  const bas = (no - 1) * SATIR_ADEDI;
  const bitis = Math.min(bas + SATIR_ADEDI, sonuc.adet);
  for (let i = bas; i < bitis; i++) {
    const [n, m] = satir(sonuc, i);
    const satirEl = alan("satirlar").insertRow();
    function hucre(ad, icerik) {
      const td = satirEl.insertCell();
      td.dataset.ad = ad;
      td.textContent = icerik;
    }
    hucre("n", sayi(n));
    hucre("m", sayi(m));
    hucre("Sₙ", sayi(m * m));
    if (d > 0) {
      const x = 2 * d * n + 2 * A - d;
      hucre("(x, y)", "(" + sayi(x) + ", " + sayi(2n * m) + ")");
    }
  }
}

function sekmeSec(tablo) {
  alan("sonuclar").setAttribute("aria-pressed", tablo);
  alan("yontemler").setAttribute("aria-pressed", !tablo);
  alan("tablo").hidden = !tablo || !sonuc;
  alan("karsilastirma").hidden = tablo || !sonuc;
}

function baslat() {
  const A = tamSayi("A", -10000, 10000);
  const d = tamSayi("d", -10000, 10000);
  const N = tamSayi("N", 1, UST_SINIR);
  if (A === null || d === null || N === null) {
    alan("hata").textContent = "A ve d için −10.000 ile 10.000, N için 1 ile 100 milyar arasında tam sayı gir.";
    return;
  }
  alan("hata").textContent = "";
  alan("N").value = sayi(N);
  dizi = { A, d, N, son: 7 };
  sonuc = null;
  alan("adet").textContent = "";
  alan("durum").textContent = "Hesaplanıyor…";
  sekmeSec(true);
  diziyiYaz();
  isci?.terminate();
  isci = isciOlustur();
  isci.onmessage = ({ data }) => {
    if (data.sonuc) {
      sonuc = data.sonuc;
      alan("durum").textContent = "";
      sayfayiYaz(1);
      sekmeSec(true);
    }
  };
  isci.postMessage(dizi);
}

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
alan("geri").onclick = () => sayfayiYaz(sayfa - 1);
alan("ileri").onclick = () => sayfayiYaz(sayfa + 1);
alan("sayfa").onchange = () => {
  const son = Math.ceil(sonuc.adet / SATIR_ADEDI);
  sayfayiYaz(tamSayi("sayfa", 1, son) ?? sayfa);
};
alan("sayfa").onkeydown = olay => {
  if (olay.key === "Enter") olay.target.blur();
};
alan("sonuclar").onclick = () => sekmeSec(true);
alan("yontemler").onclick = () => sekmeSec(false);
alan("yardimAc").onclick = () => alan("yardim").showModal();
alan("kapat").onclick = () => alan("yardim").close();

baslat();
