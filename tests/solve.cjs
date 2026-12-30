// Her satır tek bir deneydir. Tarayıcıdaki kaynakları doğrudan çalıştır.
const fs = require("node:fs");
const vm = require("node:vm");
const readline = require("node:readline");
const { performance } = require("node:perf_hooks");
const source = ["dizi", "pell"].map(name =>
  fs.readFileSync(__dirname + "/../public/" + name + ".js", "utf8")
);
const { coz, satir } = vm.runInThisContext(source.join("\n") + "\n({coz,satir})");
const lines = readline.createInterface({ input: process.stdin });
lines.on("line", line => {
  try {
    const start = performance.now();
    const args = JSON.parse(line);
    const result = coz(...args);
    const elapsed = performance.now() - start;
    if(result.adet>10000 && args[4]?.sampleLarge){
      const count=result.adet;
      const samples=[0,1,Math.floor(count/3),Math.floor(count/2),count-2,count-1].map(i=>[i,satir(result,i).map(Number)]);
      console.log(JSON.stringify({count,samples,elapsed,method:result.yontem}));
      return;
    }
    const pairs = Array.from({ length: result.adet }, (_, i) => {
      const [n, m] = satir(result, i);
      // Girdi sınırlarında kök ve indis güvenli tam sayıdır.
      if (!Number.isSafeInteger(Number(m))) throw Error("Kök sınır dışında");
      return [n, Number(m)];
    });
    console.log(JSON.stringify({ pairs, elapsed, method: result.yontem, source: result.stats?.source }));
  } catch (error) {
    console.log(JSON.stringify({ error: error.message }));
  }
});
