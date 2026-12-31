import {parse} from "@babel/parser"

// Ölçülen kaynağa dokunma. Sayaç koşusu için aynı kaynakta yalnız işlem
// ifadelerini ve seçili fonksiyon girişlerini ayrı bir kapsamda sar.
export function instrument(source) {
  const edits=[]
  function insert(pos,text) { edits.push({pos,text}) }
  function visit(node,fn) {
    if(!node || typeof node!=="object")return
    if(node.type==="FunctionDeclaration") {
      fn=node.id.name
      const key={ilerle:"pell",uygun:"modular",tamKok:"sqrt"}[fn]
      if(key)insert(node.body.start+1,"counts."+key+"++;")
    }
    if(node.type==="WhileStatement" && ["temelCozum","chebFamily"].includes(fn))
      insert(node.body.start+1,fn==="temelCozum"?"counts.cf++;":"counts.cheb++;")
    const key=node.type==="BinaryExpression" && ({"*":"mul","/":"div","%":"mod"})[node.operator]
    if(key)insert(node.start,'op("'+key+'",(')
    for(const v of Object.values(node))visit(v,fn)
    if(key)insert(node.end,"))")
  }
  visit(parse(source))
  let last=0,out=""
  for(const e of edits.sort((a,b)=>a.pos-b.pos)){
    out+=source.slice(last,e.pos)+e.text
    last=e.pos
  }
  return out+source.slice(last)
}

// Bu kod sayfada, gerçek tarayıcı motorunda çalışır. Zamanlanan yol için
// global kaynaklar, sayaç koşusu için ayrı bir kopya kullanılır.
export function measure({sample,ref,counted,rounds}) {
  const {A,d,N}=sample
  const clock=()=>performance.now()
  const counts={sqrt:0,mul:0,div:0,mod:0,cf:0,pell:0,modular:0,cheb:0}
  const op=(key,x)=>{if(typeof x==="bigint")counts[key]++;return x}
  const instrumented=Function("counts","op",counted+"\nreturn {coz,tara,satir}")(counts,op)
  const api={coz,tara,satir}
  // Katalog ve beklenen çiftler JSON üzerinden gelir. Ana işçiyle aynı BigInt yolunu ölç.
  function safe(x){
    const n=Number(x)
    if(!Number.isSafeInteger(n) || BigInt(n)!==BigInt(x))throw RangeError("Hazır örnek sayı sınırı")
    return n
  }
  const [a0,d0,n0]=[A,d,N].map(x=>BigInt(safe(x)))
  const auto=coz(a0,d0,n0)
  const plan=yaris(auto)
  const actual=yolKimligi(auto)
  const compact=ref[0]==="kısmi"
  const estimated=N>200000
  const starts=estimated?ornekBaslangiclari(N):[1]
  const size=estimated?ORNEK_ADEDI/3:N
  const range=n=>starts.some(a=>n>=a && n<a+size)
  const resolution=Math.min(...Array.from({length:16},()=>saatAdimi()).filter(x=>x>0))
  if (!Number.isFinite(resolution))throw Error("Saat çözünürlüğü")
  function compute(row,engine=api,trace,iz){
    if(row.id==="brute"){
      const noktalar=[]
      const stride=trace?Math.ceil(size/60):size
      let done=0
      for(const start of starts){
        for(let i=0;i<size;i+=stride){
          const n=Math.min(size-i,stride)
          engine.tara(a0,d0,BigInt(start+i),BigInt(start+i+n-1),null,noktalar)
          done+=n
          trace?.("İndis kontrolü",done,noktalar.length,"indis")
        }
      }
      return {noktalar,adet:noktalar.length}
    }
    const opts=trace?{...row.options,trace}:row.options
    const result=engine.coz(a0,d0,n0,iz,opts)
    if(!compact && !result.noktalar){
      result.noktalar=Array.from({length:safe(result.adet)},(_,i)=>engine.satir(result,i))
    }
    return result
  }
  function verify(row,r) {
    if(row.id!=="brute" && (r.blocked || yolKimligi(r)!==(row.id==="auto"?actual:row.id)))
      throw Error("Farklı yola geçildi "+row.id)
    const sampled=row.id==="brute" && estimated
    if(compact && !sampled){
      if(safe(r.adet)!==ref[1][0])throw Error("Kapalı form uzunluğu")
      for(const [i,[n,m]] of Object.entries(ref[1][1])){
        const [j,k]=satir(r,Number(i))
        if(j!==BigInt(n) || k!==BigInt(m))throw Error("Kapalı form satırı")
      }
      return
    }
    const expected=compact?starts.flatMap(a=>Array.from({length:size},(_,i)=>{
      const root=kareKoku(BigInt(A))
      if(d!==2*A || root===null)throw Error("Örnek için bağımsız formül gerekli")
      return [a+i,safe(root*BigInt(a+i))]
    }))
      :sampled?ref[1].filter(([n])=>range(n)):ref[1]
    if(safe(r.adet)!==expected.length)throw Error("Adet "+row.id)
    r.noktalar.forEach(([n,m],i)=>{
      if(n!==BigInt(expected[i][0])||m!==BigInt(expected[i][1])||n<1||n>N||m<0n||toplam(A,d,n)!==m*m)
        throw Error("Çift "+row.id)
    })
  }
  const running=[]
  const adaptive={id:"auto",options:{},durum:"pending"}
  for(const row of [...plan,adaptive]){
    if(row.durum!=="pending")continue
    try{
      const first=compute(row)
      verify(row,first)
      row.actual=row.id==="brute"?"brute":yolKimligi(first)
      row.adet=safe(first.adet)
      row.tahmini=row.id==="brute" && estimated
      row.scope=row.tahmini?"sample":compact?"compact":"pairs"
      row.multiplier=row.tahmini?N/ORNEK_ADEDI:1
      row.durum="ok"
      row.times=[]
      row.loops=1
      running.push(row)
    }catch(e){
      if(e instanceof RangeError && e.message==="PQa bütçesi"){
        row.durum="limit";row.engel=e.message
      }else throw e
    }
  }
  let last
  function batch(row){
    const t=clock()
    for(let i=0;i<row.loops;i++)last=compute(row)
    return clock()-t
  }
  for(const r of running){
    for(let i=0;i<6;i++)compute(r)
    for(;;){
      const elapsed=batch(r)
      if(elapsed>=Math.max(8,resolution*400)||r.loops>=131072)break
      r.loops*=2
    }
  }
  for(let i=0;i<rounds;i++){
    for(let j=0;j<running.length;j++){
      const r=running[(i+(i%2?-j:j)+running.length)%running.length]
      const time=batch(r)/r.loops*r.multiplier
      if(!(time>0))throw Error("Saat sınırı")
      r.times.push(time)
      verify(r,last)
    }
  }
  const median=xs=>[...xs].sort((a,b)=>a-b)[Math.floor(xs.length/2)]
  for(const row of running){
    const sorted=[...row.times].sort((a,b)=>a-b)
    row.sure=median(sorted)
    row.mean=sorted.reduce((a,b)=>a+b,0)/sorted.length
    row.min=sorted[0];row.max=sorted.at(-1)
    row.sd=Math.sqrt(sorted.reduce((s,x)=>s+(x-row.mean)**2,0)/(sorted.length-1))
    const p=f=>{const i=f*(sorted.length-1),j=Math.floor(i);return sorted[j]+(i-j)*(sorted[j+1]-sorted[j])}
    row.p05=p(.05);row.p95=p(.95)
    row.adim=resolution/row.loops*row.multiplier
    row.band=Math.max(row.adim,2*median(sorted.map(x=>Math.abs(x-row.sure))))
    for(const k in counts)counts[k]=0
    const iz={indisler:[]}
    const r=compute(row,instrumented,null,iz)
    verify(row,r)
    const key=row.actual
    const stats=r.stats
    const c=row.counts={mul:counts.mul,div:counts.div,mod:counts.mod,sqrt:counts.sqrt}
    if(["brute","squarefree","decreasing"].includes(key)){
      c.index=key==="brute"?(estimated?ORNEK_ADEDI:N):r.aday
      c.verify=c.index
    }else if(key==="factor"){
      c.factor=Math.abs(2*A-d)
      c.modular=counts.modular
      c.verify=safe(r.adet)
    }
    if(r.karar?.B!==undefined)c.cf=counts.cf
    if(iz.aileler){
      c.families=iz.aileler.length
      c.modular=counts.modular
      c.pell=counts.pell
      c.verify=safe(r.adet)
      c.skipped=0
      if(key!=="filter"){
        for(let [x,y] of iz.aileler){
          while(x<=iz.sonX){
            if(!uygun(x,y,iz.D,iz.q))c.skipped++
            ;[x,y]=ilerle(x,y,iz.u,iz.v,iz.D)
          }
        }
      }
      if(stats?.generator==="cheb")c.cheb=counts.cheb
      if(stats?.source==="lmm"){
        c.residues=stats.H;c.roots=stats.roots;c.pqa=stats.steps
        row.R=Math.abs(2*A-d)/(key==="standard"||d%2?1:2)
      } else c.seed=stats?.scanned??safe(iz.sinir)
    }
    if(row.id==="auto")continue
    // Ayrı geçiş, zaman örneklerinin hiçbiri iz kaydı içermez.
    const log=[]
    const start=clock()
    const trace=(phase,n,hits,kind)=>log.push({phase,n,hits,kind,t:clock()-start})
    const traced=compute(row,api,trace)
    const duration=clock()-start
    verify(row,traced)
    const unit=c.index!=null?"index":c.factor!=null?"factor":c.seed!=null?"seed":c.pqa?"pqa":null
    row.unit=unit
    row.total=c[unit]??null
    const keyOf={index:["indis","aday"],factor:["bolen"],seed:["baslangic","tarama"],pqa:["pqa"]}
    const labels={index:"indis",factor:"çarpan",seed:"y",pqa:"PQa"}
    row.label=labels[unit]
    row.baslangic=unit==="seed"?"B = "+safe(auto.karar.B).toLocaleString("tr-TR"):
      c.pqa!==undefined?c.roots+" kök · "+c.pqa+" PQa":"Doğrudan"
    let done=0,hits=0
    const entries=[{t:0,n:0,hits:0,phase:"Başlangıç"}]
    let stride=Math.max(1,Math.ceil(log.length/100))
    for(const [i,event] of log.entries()){
      if(keyOf[unit]?.includes(event.kind))done=event.n
      if(event.hits!==null && event.kind!=="baslangic")hits=Math.max(hits,event.hits)
      if(i%stride===0 || i===log.length-1 || event.kind!==log[i+1]?.kind)
        entries.push({t:duration?row.sure*(event.t/duration):row.sure,n:done,hits,phase:event.phase})
    }
    entries.push({t:row.sure,n:row.total,hits:row.adet,phase:"Sonuç"})
    // Sayılan aşama erken bitiyorsa toplam ilerleme için ortak süreyi kullan.
    row.linear=row.tahmini || !row.total || entries.some(k=>k.n===row.total&&k.t<row.sure)
      || !entries.some(k=>k.t>0&&k.t<row.sure&&k.n>0&&k.n<row.total)
    row.kayitlar=entries
  }
  const eligible=plan.filter(r=>r.durum==="ok" && !r.tahmini)
  const best=eligible.reduce((x,y)=>x.sure<y.sure?x:y)
  const winners=eligible.filter(r=>r.sure-r.band<=best.sure+best.band).map(r=>r.id)
  const {D,q,B}=auto.karar
  return {...sample,D,q,B:B===undefined?null:safe(B),R:B===undefined?null:Math.abs(q)/(q%2?1:2),
    auto:adaptive,reasonAuto:yontemBilgisi(auto)[1],resolution,verification:ref[0],winners,rows:plan}
}
