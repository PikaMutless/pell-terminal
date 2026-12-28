const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const messages = [];
const context = vm.createContext({ performance, postMessage: data => messages.push(data) });
for (const file of ["dizi", "pell", "tarama"]) {
  const path = __dirname + "/../../public/" + file + ".js";
  vm.runInContext(fs.readFileSync(path, "utf8"), context, { filename: path });
}

function run(A, d, N) {
  messages.length = 0;
  context.hesapla({ data: { A, d, N, demo: 3 } });
  const [{ sonuc, iz }, olcum] = messages;
  assert.equal(olcum.tahmini, N > 90000);
  assert.ok(olcum.hizli >= 0 && olcum.dogrudan >= 0);
  assert.ok(iz.indisler.every(n => n <= N));
  return { sonuc, iz };
}

// x = 26, y = 12 noktası n = 4 verir. N = 1 iken sayaçta yer almamalı.
assert.deepEqual([...run(6, 2, 1).iz.indisler], [0]);
assert.deepEqual([...run(6, 2, 4).iz.indisler], [4, 0]);
const { sonuc, iz } = run(2, 3, 1000);
assert.deepEqual([...iz.indisler], [0, 8, 800]);
assert.equal(iz.sinir, 2n);
assert.equal(sonuc.adet, 2);
for (const n of [89999, 90000, 90001]) run(2, 3, n);
assert.equal(run(0, 0, 100000000000).sonuc.adet, 100000000000);
console.log("Aday, örnekleme sınırı ve yoğun sonuç kontrolleri geçti.");
