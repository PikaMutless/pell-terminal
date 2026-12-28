"use strict";

// A ve d küçük tam sayılardır. Büyük çarpımlardan önce BigInt'e geçiyoruz.
function terim(A, d, n) {
  return BigInt(A) + (BigInt(n) - 1n) * BigInt(d);
}

function toplam(A, d, n) {
  return BigInt(n) * (BigInt(A) + terim(A, d, n)) / 2n;
}

// Math.sqrt hızlı bir başlangıç verir. Son kararı tam sayılarla veriyoruz.
function tamKok(sayi) {
  let kok = BigInt(Math.floor(Math.sqrt(Number(sayi))));
  while (kok * kok > sayi) kok--;
  while ((kok + 1n) ** 2n <= sayi) kok++;
  return kok;
}

function kareKoku(sayi) {
  if (sayi < 0n) return null;
  const kok = tamKok(sayi);
  return kok * kok === sayi ? kok : null;
}

// d = 0 veya d = 2A olduğunda tüm satırları tek bir kuralla saklayabiliriz.
function duzenliSonuc(A, d, N) {
  if (A < 0) return { adet: 0 };
  if (d === 2 * A) {
    const kok = kareKoku(BigInt(A));
    return { adet: kok === null ? 0 : N, kok };
  }

  // A = s · r². s karesizse nA ancak n = s · k² için karedir.
  let s = A;
  let r = 1;
  for (let p = 2; p * p <= s; p++) {
    while (s % (p * p) === 0) {
      s /= p * p;
      r *= p;
    }
  }
  return { adet: Math.floor(Math.sqrt(N / s)), s, r };
}

function satir(sonuc, indis) {
  if (sonuc.noktalar) return sonuc.noktalar[indis];
  const k = indis + 1;
  if (sonuc.s) return [sonuc.s * k * k, BigInt(sonuc.s * sonuc.r * k)];
  return [k, sonuc.kok * BigInt(k)];
}
