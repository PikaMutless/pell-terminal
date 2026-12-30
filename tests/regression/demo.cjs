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
  const iz = {indisler:[]};
  const sonuc = context.coz(A,d,N,iz);
  context.hesapla({ data: { A, d, N } });
  const [canli, olcum] = messages;
  assert.equal(messages.length,2);
  assert.deepEqual(canli.sonuc,sonuc);
  assert.equal(olcum.tahmini, N > 90000);
  assert.ok(canli.sure > 0 && olcum.tarama > 0 && olcum.adim >= 0);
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

// Zamanlayıcıyı belirgin bir sabitle değiştirerek ölçek çarpanını bağımsız sına.
context.medyan=(_,olcu)=>{olcu.adim=.05;olcu.bant=.1;return 2};
context.hesapla({data:{A:2,d:3,N:900000}});
assert.equal(messages.at(-1).tarama,20);
assert.equal(messages.at(-1).adim,.5);
