"use strict";

// √D'nin sürekli kesrindeki yakınsakları u/v olarak sırayla hesapla.
// Yalnızca pozitif ve tam kare olmayan D için çağrılır.
function temelCozum(D) {
  const kok = tamKok(D);
  let a = kok;
  let kalan = 0n;
  let bolen = 1n;
  let eskiU = 0n, u = 1n;
  let eskiV = 1n, v = 0n;
  while (true) {
    [eskiU, u] = [u, a * u + eskiU];
    [eskiV, v] = [v, a * v + eskiV];
    if (u * u - D * v * v === 1n) return [u, v];
    kalan = a * bolen - kalan;
    bolen = (D - kalan * kalan) / bolen;
    a = (kok + kalan) / bolen;
  }
}

function ilerle(x, y, u, v, D) {
  return [u * x + D * v * y, v * x + u * y];
}

function uygun(x, y, D, q) {
  return (x - q) % D === 0n && y % 2n === 0n;
}

function* aile(x, y, u, v, D, q, sonX) {
  // İki adımda x mod D ve y mod 2 eski değerlerine döner.
  const cift = uygun(x, y, D, q);
  const [sonrakiX, sonrakiY] = ilerle(x, y, u, v, D);
  const tek = uygun(sonrakiX, sonrakiY, D, q);
  if (!tek && !cift) return;
  if (!cift) [x, y] = [sonrakiX, sonrakiY];
  if (cift !== tek) [u, v] = ilerle(u, v, u, v, D);

  while (x <= sonX) {
    yield [x, y];
    [x, y] = ilerle(x, y, u, v, D);
  }
}

function* pellNoktalari(D, q, u, v, sinir, sonX, iz) {
  for (let y = 0n; y < sinir; y++) {
    const x = kareKoku(q * q + D * y * y);
    if (x === null) continue;
    if (iz) iz.aileler.push([x, y]);
    yield* aile(x, y, u, v, D, q, sonX);
  }
}

function* carpanCiftleri(t, q) {
  // D = t² olduğunda (x − ty)(x + ty) = q².
  for (let a = 1n; a * a <= q * q; a++) {
    if (q * q % a !== 0n) continue;
    const b = q * q / a;
    if ((a + b) % 2n === 0n && (b - a) % (2n * t) === 0n) {
      yield [(a + b) / 2n, (b - a) / (2n * t)];
    }
  }
}

function karesizBolenler(sayi) {
  const liste = [1];
  for (let p = 2; p <= sayi; p++) {
    if (sayi % p !== 0) continue;
    liste.push(...liste.map(s => s * p));
    while (sayi % p === 0) sayi /= p;
  }
  return liste;
}

function* karesizIndisler(q, N) {
  // n = s · k² için karesiz kısım s, 2q'yu bölmelidir.
  for (const s of karesizBolenler(Math.abs(2 * Number(q)))) {
    for (let k = 1; s * k * k <= N; k++) yield s * k * k;
  }
}

function indisleriTara(A, d, indisler, yontem) {
  const noktalar = [];
  let aday = 0;
  for (const n of indisler) {
    aday++;
    const m = kareKoku(toplam(A, d, n));
    if (m !== null) noktalar.push([n, m]);
  }
  noktalar.sort((a, b) => a[0] - b[0]);
  return { yontem, noktalar, adet: noktalar.length, aday };
}

function coz(A, d, N, iz) {
  const D = BigInt(2 * d);
  const q = BigInt(2 * A - d);
  if (d === 0 || q === 0n) {
    return { yontem: "Kapalı form", ...duzenliSonuc(A, d, N) };
  }
  if (d < 0) {
    const son = Math.min(N, Math.floor(1 + 2 * A / -d));
    const indisler = Array.from({ length: son }, (_, i) => i + 1);
    return indisleriTara(A, d, indisler, "Azalan dizi");
  }

  const sonX = D * BigInt(N) + q;
  const mutlakQ = q < 0n ? -q : q;
  if (sonX < mutlakQ) return { yontem: "Negatif toplamlar", adet: 0, aday: 0 };

  let yontem, kaynak;
  const t = kareKoku(D);
  if (t !== null) {
    yontem = "Çarpan çiftleri";
    kaynak = carpanCiftleri(t, q);
  } else {
    const [u, v] = temelCozum(D);
    const ust = tamKok(4n * toplam(A, d, N)) + 1n;
    const sinir = v * mutlakQ < ust ? v * mutlakQ : ust;
    if (sinir > 100000n) {
      return indisleriTara(A, d, karesizIndisler(q, N), "Karesiz bölenler");
    }
    yontem = "Pell";
    if (iz) Object.assign(iz, { u, v, D, q, sonX, sinir, aileler: [] });
    kaynak = pellNoktalari(D, q, u, v, sinir, sonX, iz);
  }

  const noktalar = [];
  let aday = 0;
  for (const [x, y] of kaynak) {
    if (x > sonX || !uygun(x, y, D, q)) continue;
    aday++;
    const n = Number((x - q) / D);
    if (iz) iz.indisler.push(n);
    const m = y / 2n;
    if (n < 1 || n > N) continue;
    if (toplam(A, d, n) !== m * m) throw Error("Pell dönüşümü doğrulanamadı.");
    noktalar.push([n, m]);
  }
  noktalar.sort((a, b) => a[0] - b[0]);
  return { yontem, noktalar, adet: noktalar.length, aday };
}
