"use strict";

// √D'nin sürekli kesrindeki yakınsakları u/v olarak sırayla hesapla.
// Yalnızca pozitif ve tam kare olmayan D için çağrılır.
function temelCozum(D, negative) {
  const kok = tamKok(D);
  let a = kok;
  let kalan = 0n;
  let bolen = 1n;
  let eskiU = 0n, u = 1n;
  let eskiV = 1n, v = 0n;
  while (true) {
    [eskiU, u] = [u, a * u + eskiU];
    [eskiV, v] = [v, a * v + eskiV];
    if (negative && u*u-D*v*v===-1n) negative.push([u,v]);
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

function* pellNoktalari(D, q, u, v, sinir, sonX, iz, mod="jump", kayit) {
  let adim=0, bulunan=0;
  for (let y = 0n; y < sinir; y++) {
    if(kayit && (sinir<=128n || y%128n===0n)) kayit("Başlangıç taraması",Number(y),bulunan,"baslangic");
    const x = kareKoku(q * q + D * y * y);
    if (x === null) continue;
    if (iz) iz.aileler.push([x, y]);
    if(mod==="filter"){
      let j=x,k=y;
      while(j<=sonX){
        if(uygun(j,k,D,q)){
          if(j>q) bulunan++;
          yield [j,k];
        }
        if(kayit) kayit("Pell noktası sınandı",++adim,bulunan,"pel");
        [j,k]=ilerle(j,k,u,v,D);
      }
    } else {
      for(const nokta of aile(x,y,u,v,D,q,sonX)){
        if(nokta[0]>q) bulunan++;
        yield nokta;
        if(kayit) kayit("atlamalı Pell noktası",++adim,bulunan,"pel");
      }
    }
  }
  if(kayit) kayit("başlangıç değeri sınandı",Number(sinir),bulunan,"baslangic");
}

function* carpanCiftleri(t, q, kayit) {
  // D = t² olduğunda (x − ty)(x + ty) = q².
  for (let a = 1n; a * a <= q * q; a++) {
    if(kayit && (a<=32n || a%128n===0n)) kayit("Çarpan deneniyor",Number(a-1n),null,"bolen");
    if (q * q % a !== 0n) continue;
    const b = q * q / a;
    if ((a + b) % 2n === 0n && (b - a) % (2n * t) === 0n) {
      yield [(a + b) / 2n, (b - a) / (2n * t)];
    }
  }
}

function karesizBolenler(sayi) {
  const liste = [1];
  for (let p = 2; p*p <= sayi; p++) {
    if (sayi % p !== 0) continue;
    liste.push(...liste.map(s => s * p));
    while (sayi % p === 0) sayi /= p;
  }
  if (sayi>1) liste.push(...liste.map(s=>s*sayi));
  return liste;
}

function* karesizIndisler(q, N) {
  // n = s · k² için karesiz kısım s, 2q'yu bölmelidir.
  // Bu yöntem yalnız kontrollü, tam taranabilir aralıklarda kullanılabilir.
  if (N > 100000000000n) throw RangeError("Karesiz tarama sınırı");
  const son=Number(N);
  for (const s of karesizBolenler(Math.abs(2 * Number(q)))) {
    for (let k = 1; s * k * k <= son; k++) yield s * k * k;
  }
}

function indisleriTara(A, d, indisler, yontem, kayit) {
  const noktalar = [];
  let aday = 0;
  for (const n of indisler) {
    aday++;
    const m = kareKoku(toplam(A, d, n));
    if (m !== null) noktalar.push([n, m]);
    if(kayit && (aday<=32 || aday%128===0)) kayit("İndis kontrolü",aday,noktalar.length,"aday");
  }
  noktalar.sort((a, b) => a[0]<b[0]?-1:a[0]>b[0]?1:0);
  return { yontem, noktalar, adet: noktalar.length, aday };
}

function coz(A, d, N, iz, options = {}) {
  if (typeof N==="string") N=tamGirdi(N,1n,10n**1000n);
  if (typeof N!=="bigint" && !Number.isSafeInteger(N)) throw RangeError("Kesin N gerekli");
  if (N<1 || N>10n**1000n) throw RangeError("N sınırı");
  for (const x of [A,d]) {
    if(typeof x!=="bigint" && !Number.isSafeInteger(x) || x < -10000 || x > 10000) throw RangeError("Katsayı sınırı");
  }
  A=Number(A); d=Number(d);
  const karar = { A, d, N, D:2*d, q:2*A-d };
  const sonuc = cozumYolu(A,d,N,iz,options,karar);
  if (typeof N==="bigint" && !sonuc.blocked) {
    sonuc.adet=BigInt(sonuc.adet);
    if(sonuc.noktalar)for(const p of sonuc.noktalar) p[0]=BigInt(p[0]);
  }
  return {...sonuc, karar};
}

function cozumYolu(A,d,N,iz,options,karar) {
  const kayit = options.trace;
  const D = BigInt(2 * d);
  const q = BigInt(2 * A - d);
  if (d === 0 || q === 0n) {
    karar.tip = d === 0 ? "constant" : "square";
    return { yontem: "Kapalı form", ...duzenliSonuc(A, d, N) };
  }
  if (d < 0) {
    const t = Math.max(0,1+Math.floor(2*A / -d));
    const son = N<t ? Number(N) : t;
    // T ≤ 20.001. Sıfır toplamlı son indis de dahildir.
    if(options.source==="squarefree" || (son>=96 && !options.linear)){
      Object.assign(karar,{tip:"descendingFree",son});
      return indisleriTara(A,d,karesizIndisler(q,son),"Karesiz bölenler",kayit);
    }
    Object.assign(karar,{tip:"decreasing",son});
    const indisler = Array.from({ length: son }, (_, i) => i + 1);
    return indisleriTara(A, d, indisler, "Azalan dizi",kayit);
  }

  const sonX = D * BigInt(N) + q;
  const mutlakQ = q < 0n ? -q : q;
  if (sonX < mutlakQ) {
    Object.assign(karar,{tip:"negative",sonX,mutlakQ});
    return { yontem: "Negatif toplamlar", adet: 0, aday: 0 };
  }

  let yontem, kaynak;
  const t = kareKoku(D);
  if (t !== null) {
    Object.assign(karar,{tip:"factor",t});
    yontem = "Çarpan çiftleri";
    kaynak = carpanCiftleri(t, q,kayit);
  } else {
    const negative = [];
    const [u, v] = temelCozum(D, negative);
    const ters=v*mutlakQ;
    // Y² < 4S(N)+1. Ters adım zaten daha sıkıysa dev bir karekök gerekmez.
    const kare=4n*toplam(A,d,N);
    const sinir=ters*ters<=kare ? ters : tamKok(kare)+1n;
    Object.assign(karar,{B:sinir,limit:options.limit??200000});
    if (options.classic && sinir>100000n) {
      karar.tip="blocked";
      return {karar,blocked:true};
    }
    if (!options.legacy && !options.classic) {
      const auto = !options.source || options.source === "auto";
      const decision = auto ? kaynakSec(sinir,mutlakQ,N,options.version) : {source:options.source,reason:"forced"};
      const source = decision.source;
      karar.decision=decision;
      const generator = options.generator ?? "cheb";
      const stats = { source, generator, B:sinir, H:0, roots:0, steps:0, scanned:0,
        reason:decision.reason };
      const aileler = [];
      function direct(reason) {
        karar.tip=reason==="PQa bütçesi"?"budget":"cost";
        delete stats.trace;
        stats.source="squarefree";
        stats.reason=reason;
        const result=indisleriTara(A,d,karesizIndisler(q,N),"Karesiz bölenler",kayit);
        if (iz) Object.assign(iz,{sinir,stats});
        return {...result,stats};
      }
      if (source==="squarefree") {
        return direct(decision.reason);
      }
      if (source === "scan") {
        if (sinir > (options.experiment==="wide" && !auto ? 1000000n : 100000n)) throw Error("Tarama sınırı");
        for (let y=0n; y<sinir; y+=2n) {
          stats.scanned++;
          if(kayit && (stats.scanned<=16 || stats.scanned%128===0)) kayit("Çift y taraması",stats.scanned,0,"tarama");
          const x=kareKoku(q*q+D*y*y);
          if (x!==null) aileler.push([x,y]);
        }
      } else if (source === "lmm") {
        try {
          if(kayit) stats.trace=kayit;
          aileler.push(...seedsLmm(D,mutlakQ,sinir,sonX,u,v,negative,stats,auto && N>100000000000n ? Number.MAX_SAFE_INTEGER : options.limit??200000,auto || options.experiment!=="standard"));
        } catch (err) {
          if (!auto || !(err instanceof RangeError) || err.message!=="PQa bütçesi") throw err;
          if(N>100000000000n)throw err;
          return direct(err.message);
        }
      } else throw Error("source");
      delete stats.trace;
      Object.assign(karar,{tip:source,generator,auto,families:aileler.length});
      if (!auto && options.experiment) karar.experiment=options.experiment;
      if(kayit) kayit(source==="scan"?"Çift y kontrolü":"PQa adımı",stats.scanned||stats.steps,0,source==="scan"?"tarama":"pqa");
      if (iz) Object.assign(iz,{u,v,D,q,sonX,sinir,aileler,stats});
      if (options.ready) options.ready(aileler.length);
      const rows=new Map();
      let aday=0;
      let fazSayisi=0;
      function faz(cift,tek){
        fazSayisi+=2;
        kayit("faz kontrolü ("+Number(cift)+" + "+Number(tek)+" uygun)",fazSayisi,rows.size,"faz");
      }
      for (const [x,y] of aileler) {
        const pair=generator==="pair";
        if (!pair && generator!=="cheb") throw Error("generator");
        const family=pair ? aile : chebFamily;
        for (const [j,k] of family(x,y,u,v,D,q,sonX,kayit?faz:undefined)) {
          const index=pair?(j-q)/D:j;
          const m=pair?k/2n:k;
          if(index<0n || index>BigInt(N) || m<0n) throw Error("Aralık");
          const n=typeof N==="bigint"?index:Number(index);
          aday++;
          if(iz) iz.indisler.push(n);
          if(!n) {
            if(kayit) kayit("İç başlangıç kontrolü",aday,rows.size,"aday");
            continue;
          }
          if(toplam(A,d,n)!==m*m || (rows.has(n)&&rows.get(n)!==m)) throw Error("Aday");
          rows.set(n,m);
          if(kayit) kayit("Üretim ve doğrulama",aday,rows.size,"aday");
        }
      }
      const noktalar=[...rows].sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);
      return {yontem:"Pell",stats,noktalar,adet:noktalar.length,aday};
    }
    if (sinir > 100000n) {
      if(N>100000000000n) return cozumYolu(A,d,N,iz,{generator:"pair"},karar);
      karar.tip="legacyLimit";
      return indisleriTara(A, d, karesizIndisler(q, N), "Karesiz bölenler");
    }
    yontem = "Pell";
    if (iz) Object.assign(iz, { u, v, D, q, sonX, sinir, aileler: [] });
    karar.tip=options.classic || "jump";
    kaynak = pellNoktalari(D, q, u, v, sinir, sonX, iz, karar.tip, kayit);
  }

  const noktalar = [];
  let aday = 0;
  for (const [x, y] of kaynak) {
    if (x > sonX || !uygun(x, y, D, q)) continue;
    aday++;
    const index=(x-q)/D;
    if (index<0n || index>BigInt(N)) continue;
    const n=typeof N==="bigint"?index:Number(index);
    if (iz) iz.indisler.push(n);
    const m = y / 2n;
    if (n < 1 || n > N) continue;
    if (toplam(A, d, n) !== m * m) throw Error("Pell dönüşümü doğrulanamadı.");
    noktalar.push([n, m]);
    if(kayit) kayit("Son doğrulama",noktalar.length,noktalar.length,"dogrulama");
  }
  noktalar.sort((a, b) => a[0]<b[0]?-1:a[0]>b[0]?1:0);
  return { yontem, noktalar, adet: noktalar.length, aday };
}

function* lifted(D, h) {
  const M = h * h;
  for (let t = 0n;t < h; t++) {
    if ((D - t * t) % h)
      continue;
    const rhs = (D - t * t) / h;
    let w = 2n * t, mod = h, inv = 1n, next = 0n;
    while (mod) {
      const a = w / mod;
      [w, mod] = [mod, w % mod];
      [inv, next] = [next, inv - a * next];
    }
    if (rhs % w)
      continue;
    mod = h / w;
    const k = (rhs / w * inv % mod + mod) % mod;
    for (let j = 0n;j < w; j++) {
      const z = t + h * (k + j * mod);
      yield 2n * z > M ? z - M : z;
    }
  }
}
function pqa(D, z, M, stats, limit) {
  let P = z, Q = M, B0 = 1n, B1 = 0n, G0 = -z, G1 = M;
  const seen = new Set, root = tamKok(D);
  while (true) {
    const key = P + "," + Q;
    if (seen.has(key))
      return null;
    seen.add(key);
    if (stats.steps >= limit)
      throw new RangeError("PQa bütçesi");
    stats.steps++;
    if (stats.trace && stats.steps % 16 === 0)
      stats.trace("PQa adımı", stats.steps, 0, "pqa");
    const num = P + root + (Q < 0n ? 1n : 0n);
    const a = num / Q - (num % Q && num < 0n != Q < 0n ? 1n : 0n);
    [B0, B1] = [B1, a * B1 + B0];
    [G0, G1] = [G1, a * G1 + G0];
    P = a * Q - P;
    if ((D - P * P) % Q)
      throw Error("PQa");
    Q = (D - P * P) / Q;
    if (Q === 1n || Q === -1n)
      return [G1, B1];
  }
}
function seedsLmm(D, Q, B, end, u, v, negative, stats, limit, reduce = true) {
  const R = !reduce || Q % 2n ? Q : Q / 2n;
  const points = new Map([[0n, [Q, 0n]]]);
  for (let h = 2n;h <= R; h++) {
    if (R % h)
      continue;
    stats.H += Number(h);
    const M = h * h;
    for (const z of lifted(D, h)) {
      stats.roots++;
      stats.trace?.("Kök sınandı", stats.roots, 0, "kok");
      const point = pqa(D, z, M, stats, limit);
      if (!point)
        continue;
      let [r, s] = point;
      if (r * r - D * s * s === -M) {
        if (!negative.length)
          continue;
        [r, s] = ilerle(r, s, ...negative[0], D);
      }
      let c = r, e = s;
      while (e)
        [c, e] = [e, c % e];
      if (r * r - D * s * s !== M || c !== 1n && c !== -1n)
        throw Error("İlkel norm");
      for (const sign of [1n, -1n]) {
        let x = r * (Q / h), y = sign * s * (Q / h);
        if (x < 0n)
          [x, y] = [-x, -y];
        while (y < 0n)
          [x, y] = ilerle(x, y, u, v, D);
        while (u * y >= v * x)
          [x, y] = ilerle(x, y, u, -v, D);
        if (x * x - D * y * y !== Q * Q)
          throw Error("Norm");
        if (y < B && x <= end)
          points.set(y, [x, y]);
      }
    }
  }
  stats.trace?.("Kalıntı sınandı", stats.H, 0, "kalinti");
  return [...points.values()].sort((a, b) => a[1] < b[1] ? -1 : 1);
}
function* chebFamily(x, y, u, v, D, q, end, phase) {
  const even = uygun(x, y, D, q), odd = uygun(u * x, v * x + u * y, D, q);
  phase?.(even, odd);
  if (!even && !odd)
    return;
  if (!even)
    [x, y] = ilerle(x, y, u, v, D);
  if (even !== odd)
    [u, v] = ilerle(u, v, u, v, D);
  if (x > end)
    return;
  let n = (x - q) / D, m = y / 2n;
  yield [n, m];
  [x, y] = ilerle(x, y, u, v, D);
  if (x > end)
    return;
  let j = (x - q) / D, k = y / 2n;
  const pay = 2n * (u - 1n) * q;
  if (pay % D)
    throw Error("C");
  const C = pay / D, N = (end - q) / D;
  while (j <= N) {
    yield [j, k];
    [n, j] = [j, 2n * u * j - n + C];
    [m, k] = [k, 2n * u * k - m];
  }
}
function kaynakSec(B, Q, N, version = 2) {
  if (version === 1) {
    if (B > 100000n && Q > 5000n && N <= 1e5)
      return { source: "squarefree", reason: "B > 100000, |q| > 5000, N ≤ 100000" };
    return B <= 256n ? { source: "scan", reason: "B ≤ 256" } : { source: "lmm", reason: "B > 256" };
  }
  if (version !== 2)
    throw Error("Seçim sürümü");
  const small = 32n, weight = 3n, direct = 12n;
  if (B <= small)
    return { source: "scan", reason: "B ≤ " + small, small };
  const R = Q % 2n ? Q : Q / 2n;
  const scan = B <= 100000n && B <= weight * R;
  const cost = scan ? B : weight * R;
  const bound = direct * tamKok(BigInt(N));
  const source = cost > bound ? "squarefree" : scan ? "scan" : "lmm";
  return { source, reason: cost + (cost > bound ? " > " : " ≤ ") + bound, R, weight, cost, bound, direct };
}
