"use strict";

// A ve d küçük tam sayılardır. Büyük çarpımlardan önce BigInt'e geçiyoruz.
function terim(A, d, n) {
  return BigInt(A) + (BigInt(n) - 1n) * BigInt(d);
}

function toplam(A, d, n) {
  return BigInt(n) * (BigInt(A) + terim(A, d, n)) / 2n;
}

// Tam sayı Newton yöntemi. Başlangıç üst sınırı yalnız bit sayısına bağlı.
function tamKok(x) {
  if (x < 0n) throw new RangeError("Negatif kök");
  if (x < 2n) return x;
  let a = 1n << BigInt(Math.ceil(x.toString(2).length / 2));
  for (;;) {
    const b = (a + x / a) >> 1n;
    if (b >= a) return a;
    a = b;
  }
}

function kareKoku(sayi) {
  if (sayi < 0n) return null;
  const kok = tamKok(sayi);
  return kok * kok === sayi ? kok : null;
}

// d = 0 veya d = 2A olduğunda tüm satırları tek bir kuralla saklayabiliriz.
function duzenliSonuc(A, d, N) {
  const sifir=typeof N==='bigint'?0n:0;
  if (A < 0) return { adet: sifir };
  if (d === 2 * A) {
    const kok = kareKoku(BigInt(A));
    return { adet: kok === null ? sifir : N, kok };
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
  const adet=tamKok(BigInt(N)/BigInt(s));
  return { adet: typeof N==='bigint'?adet:Number(adet), s, r };
}

function satir(sonuc, indis) {
  if (typeof indis==="number" && !Number.isSafeInteger(indis)) throw RangeError("Kesin indis gerekli");
  if (indis<0 || indis>=sonuc.adet) throw RangeError("Satır aralık dışında");
  if (sonuc.noktalar) return sonuc.noktalar[Number(indis)];
  const k=BigInt(indis)+1n;
  const n=sonuc.s ? BigInt(sonuc.s)*k*k : k;
  const m=sonuc.s ? BigInt(sonuc.s*sonuc.r)*k : sonuc.kok*k;
  return [typeof sonuc.adet==="bigint"?n:Number(n),m];
}

// Kullanıcı metni bir tamsayı ya da tam sayılı onluk üs olabilir.
function tamGirdi(raw,alt,ust) {
  const text=raw.trim().replace("−","-");
  if (text.length>1350) throw RangeError("Giriş çok uzun");
  const p=text.match(/^([+-]?)([0-9]+|[0-9]{1,3}(?:\.[0-9]{3})+)(?:[eE]\+?(\d{1,4}))?$/);
  if(!p || BigInt(p[3]??0)>1000n)throw RangeError("Tam sayı gerekli");
  const x=BigInt(p[1]+p[2].replaceAll(".",""))*10n**BigInt(p[3]??0);
  if(x<alt||x>ust)throw RangeError("Aralık");
  return x;
}
