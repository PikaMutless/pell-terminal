// Çalıştırmak için: node test.cjs
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const ortam = vm.createContext({});
for (const dosya of ["dizi", "pell", "tarama"]) {
  const yol = __dirname + "/public/" + dosya + ".js";
  vm.runInContext(fs.readFileSync(yol, "utf8"), ortam, { filename: yol });
}
const { coz, satir, toplam, kareKoku, tara } = ortam;

// Küçük dizilerde formülden bağımsız olarak terimleri tek tek topla.
for (let A = -12; A <= 12; A++) {
  for (let d = -12; d <= 32; d++) {
    const sonuc = coz(A, d, 500);
    let birikim = 0;
    let adet = 0;
    for (let n = 1; n <= 500; n++) {
      birikim += A + (n - 1) * d;
      const m = Math.sqrt(birikim);
      if (Number.isInteger(m)) {
        assert.deepEqual([...satir(sonuc, adet)], [n, BigInt(m)], A + ", " + d);
        adet++;
      }
    }
    assert.equal(sonuc.adet, adet);
  }
}

for (const [A, d] of [[2, 3], [-10000, 1], [9999, 0], [10000, -1], [1, 2], [1, 9999]]) {
  const sonuc = coz(A, d, 100000);
  assert.equal(tara(A, d, 1, 100000, sonuc), sonuc.adet);
}

const N = 100000000000;
const ornek = coz(2, 3, N);
assert.equal(ornek.adet, 6);
assert.deepEqual([...satir(ornek, 5)], [73774087200, 90354434940n]);
assert.equal(coz(1, 9999, N).yontem, "Karesiz bölenler");
assert.deepEqual([...satir(coz(0, 0, N), N - 1)], [N, 0n]);
assert.deepEqual([...satir(coz(4, 8, N), N - 1)], [N, 200000000000n]);
const kare = toplam(4, 8, N);
assert.equal(kareKoku(kare - 1n), null);
assert.equal(kareKoku(kare), 200000000000n);
assert.equal(kareKoku(kare + 1n), null);
console.log("1.125 küçük dizi, tam tarama karşılaştırmaları ve sınır örnekleri geçti.");
