// Ana sayfa ile aynı üretilen JS. Çiftleri onaltılık aktar, Number'a geçme.
import {readFileSync} from "node:fs"
import {createInterface} from "node:readline"
const src=["dizi","pell"].map(x=>readFileSync(new URL("../public/"+x+".js",import.meta.url),"utf8")).join("\n")
const {coz,satir}=Function(src+";return {coz,satir}")()
for await (const line of createInterface({input:process.stdin})){
  const [a,d,n]=JSON.parse(line)
  try {
    const N=BigInt(n)
    const r=coz(a,d,N)
    const size=r.adet
    const partial=!r.noktalar && size>10000n
    const indexes=partial?[0n,1n,size/3n,size/2n,size-2n,size-1n]:null
    const rows=[]
    for (let i=0n;i<(indexes?6n:size);i++) {
      const [j,m]=satir(r,indexes?indexes[i]:i)
      rows.push([j.toString(16),m.toString(16)])
    }
    console.log(JSON.stringify({count:String(size),rows,route:r.karar.tip}))
  }catch(e){console.log(JSON.stringify({error:e.message}))}
}
