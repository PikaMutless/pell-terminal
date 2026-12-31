type Point = [bigint,bigint]
type Stats = {H:number, roots:number, steps:number, trace?:(phase:string,count:number,hits:number,kind:string)=>void}
declare function tamKok(x:bigint):bigint
declare function ilerle(x:bigint,y:bigint,u:bigint,v:bigint,D:bigint):Point
declare function uygun(x:bigint,y:bigint,D:bigint,q:bigint):boolean

function* lifted(D:bigint,h:bigint) {
  const M=h*h
  for(let t=0n;t<h;t++){
    if((D-t*t)%h) continue
    const rhs=(D-t*t)/h
    let w=2n*t, mod=h, inv=1n, next=0n
    while(mod){
      const a=w/mod
      ;[w,mod]=[mod,w%mod]
      ;[inv,next]=[next,inv-a*next]
    }
    if(rhs%w) continue
    mod=h/w
    const k=((rhs/w*inv)%mod+mod)%mod
    for(let j=0n;j<w;j++){
      const z=t+h*(k+j*mod)
      yield 2n*z>M?z-M:z
    }
  }
}

function pqa(D:bigint,z:bigint,M:bigint,stats:Stats,limit:number):Point|null {
  let P=z,Q=M,B0=1n,B1=0n,G0=-z,G1=M
  const seen=new Set<string>(), root=tamKok(D)
  while(true){
    const key=P+","+Q
    if(seen.has(key)) return null
    seen.add(key)
    if(stats.steps>=limit) throw new RangeError("PQa bütçesi")
    stats.steps++
    if(stats.trace && stats.steps%16===0) stats.trace("PQa adımı",stats.steps,0,"pqa")
    const num=P+root+(Q<0n?1n:0n)
    const a=num/Q-(num%Q && (num<0n)!=(Q<0n)?1n:0n)
    ;[B0,B1]=[B1,a*B1+B0]
    ;[G0,G1]=[G1,a*G1+G0]
    P=a*Q-P
    if((D-P*P)%Q) throw Error("PQa")
    Q=(D-P*P)/Q
    if(Q===1n||Q===-1n) return [G1,B1]
  }
}

function seedsLmm(D:bigint,Q:bigint,B:bigint,end:bigint,u:bigint,v:bigint,
                  negative:Point[],stats:Stats,limit:number,reduce=true){
  // İndirgemesiz sürüm yalnızca sabit deney yolunda çalışır.
  const R=!reduce || Q%2n ? Q : Q/2n
  const points=new Map<bigint,Point>([[0n,[Q,0n]]])
  for(let h=2n;h<=R;h++){
    if(R%h) continue
    stats.H+=Number(h)
    const M=h*h
    for(const z of lifted(D,h)){
      stats.roots++
      stats.trace?.("Kök sınandı",stats.roots,0,"kok")
      const point=pqa(D,z,M,stats,limit)
      if(!point) continue
      let [r,s]=point
      if(r*r-D*s*s===-M){
        if(!negative.length) continue
        ;[r,s]=ilerle(r,s,...negative[0],D)
      }
      let c=r,e=s
      while(e) [c,e]=[e,c%e]
      if(r*r-D*s*s!==M || (c!==1n && c!==-1n)) throw Error("İlkel norm")
      for(const sign of [1n,-1n]){
        let x=r*(Q/h),y=sign*s*(Q/h)
        if(x<0n) [x,y]=[-x,-y]
        while(y<0n) [x,y]=ilerle(x,y,u,v,D)
        while(u*y>=v*x) [x,y]=ilerle(x,y,u,-v,D)
        if(x*x-D*y*y!==Q*Q) throw Error("Norm")
        if(y<B && x<=end) points.set(y,[x,y])
      }
    }
  }
  stats.trace?.("Kalıntı sınandı",stats.H,0,"kalinti")
  return [...points.values()].sort((a,b)=>a[1]<b[1]?-1:1)
}

function* chebFamily(x:bigint,y:bigint,u:bigint,v:bigint,D:bigint,q:bigint,end:bigint,phase?:(even:boolean,odd:boolean)=>void):Generator<Point>{
  const even=uygun(x,y,D,q),odd=uygun(u*x,v*x+u*y,D,q)
  phase?.(even,odd)
  if(!even&&!odd) return
  if(!even) [x,y]=ilerle(x,y,u,v,D)
  if(even!==odd) [u,v]=ilerle(u,v,u,v,D)
  if(x>end) return
  let n=(x-q)/D,m=y/2n
  yield [n,m]
  ;[x,y]=ilerle(x,y,u,v,D)
  if(x>end) return
  let j=(x-q)/D,k=y/2n
  const pay=2n*(u-1n)*q
  if(pay%D) throw Error("C")
  const C=pay/D,N=(end-q)/D
  while(j<=N){
    yield [j,k]
    ;[n,j]=[j,2n*u*j-n+C]
    ;[m,k]=[k,2n*u*k-m]
  }
}

// Sürüm 1 eski karşılaştırma kuralıdır. Sürüm 2'nin katsayıları Python
// kalibrasyonunda kilitlendi. Tarayıcıdaki eşleştirilmiş deney ayrıca yapılır.
function kaynakSec(B:bigint,Q:bigint,N:number|bigint,version=2) {
  if (version===1) {
    if (B>100000n && Q>5000n && N<=100000)
      return {source:"squarefree",reason:"B > 100000, |q| > 5000, N ≤ 100000"}
    return B<=256n ? {source:"scan",reason:"B ≤ 256"} : {source:"lmm",reason:"B > 256"}
  }
  if (version!==2) throw Error("Seçim sürümü")
  const small=32n, weight=3n, direct=12n
  if (B<=small) return {source:"scan",reason:"B ≤ "+small,small}
  const R=Q%2n ? Q : Q/2n
  const scan=B<=100000n && B<=weight*R
  const cost=scan ? B : weight*R
  const bound=direct*tamKok(BigInt(N))
  const source=cost>bound ? "squarefree" : scan ? "scan" : "lmm"
  return {source,reason:cost+(cost>bound?" > ":" ≤ ")+bound,R,weight,cost,bound,direct}
}
