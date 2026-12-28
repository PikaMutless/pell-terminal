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

function tahmin(A, d, N) {
  const blok = ORNEK_ADEDI / 3;
  const baslangiclar = [1, Math.floor((N - blok) / 2) + 1, N - blok + 1];
  const basla = performance.now();
  for (const bas of baslangiclar) tara(A, d, bas, bas + blok - 1);
  return (performance.now() - basla) * N / ORNEK_ADEDI;
}

function hesapla({ data }) {
  const { A, d, N, tam } = data;
  let sonuc = data.sonuc;
  if (!tam) {
    const basla = performance.now();
    sonuc = coz(A, d, N);
    const sure = performance.now() - basla;
    postMessage({ sonuc, sure });
  }
  if (!tam && N > ORNEK_ADEDI) {
    postMessage({ tarama: tahmin(A, d, N), tahmini: true });
    return;
  }
  const basla = performance.now();
  tara(A, d, 1, N, sonuc);
  postMessage({ tarama: performance.now() - basla, tahmini: false });
}

// Dosyaya çift tıklayınca da çalışması için işçi kodunu bellekte oluştur.
// İşçi yalnızca hesaplama yapar. Sayfayı ana iş parçacığı günceller.
function isciOlustur() {
  const fonksiyonlar = [
    terim, toplam, tamKok, kareKoku, duzenliSonuc, satir,
    temelCozum, ilerle, uygun, aile, pellNoktalari, carpanCiftleri,
    karesizBolenler, karesizIndisler, indisleriTara, coz,
    tara, tahmin, hesapla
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
