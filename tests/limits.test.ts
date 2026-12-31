import {expect, test} from "bun:test"
import {readFileSync} from "node:fs"

type Output = {adet: bigint, karar:{tip:string}, noktalar?:[bigint,bigint][]}
const source=["dizi","pell","tarama"].map(file=>readFileSync("public/"+file+".js","utf8")).join("\n")
const {coz, satir, tamKok, tamGirdi, sureYaz} = Function(source+";return {coz,satir,tamKok,tamGirdi,sureYaz}")() as {
  coz:(a:number,d:number,n:bigint|string|number,iz?:null,opt?:object)=>Output,
  satir:(r:Output,index:bigint)=>[bigint,bigint],
  tamKok:(x:bigint)=>bigint,
  tamGirdi:(text:string,alt:bigint,ust:bigint)=>bigint,
  sureYaz:(ms:number,h:number,e:number)=>string
}
const N=10n**1000n

test("Metin girişinin tamamını denetle ve güvensiz Number değerini reddet",()=>{
  for(const x of ["1e1000","10e999","1E+1000",String(N),N.toLocaleString("tr-TR")])
    expect(tamGirdi(x,1n,N)).toBe(N)
  for(const x of [String(N+1n),"1e1001","1e-1","2.50","0","+","Ⅲ","-1","1e00001"])
    expect(()=>tamGirdi(x,1n,N)).toThrow()
  for(const n of [0n,N+1n,2**53,Number.POSITIVE_INFINITY,NaN])expect(()=>coz(1,2,n)).toThrow()
  expect(sureYaz(2,0,1000)).toBe("2 × 10¹⁰⁰⁰ ms")
})
test("Newton karekökü tam kare komşularını ayırır",()=>{
  for(const r of [2n,2n**53n-1n,2n**53n+1n,10n**309n,N-1n,N]){
    expect(tamKok(r*r-1n)).toBe(r-1n)
    expect(tamKok(r*r)).toBe(r)
    expect(tamKok(r*r+1n)).toBe(r)
  }
  expect(()=>tamKok(-1n)).toThrow()
})
test("Kompakt ailede son sıra ve hane sınırları",()=>{
  const r=coz(4,8,"1E1000")
  expect(r.adet).toBe(N)
  expect(r.noktalar).toBeUndefined()
  expect(satir(r,N-1n)).toEqual([N,2n*N])
  expect(()=>satir(r,N)).toThrow()
  expect(()=>satir(r,-1n)).toThrow()
  const c=coz(12,0,N)
  const k=tamKok(N/3n)
  expect(c.adet).toBe(k)
  expect(satir(c,k-1n)).toEqual([3n*k*k,6n*k])
  expect(coz(0,0,N).adet).toBe(N)
})
test("Azalan aralıkta 95, 96 ve 97, negatif ve sıfır son toplam",()=>{
  for(const d of [-1,-2,-3,-7,-94,-95,-10000]){
    for(const a of [-4,0,1,48,95,100,10000]){
      for(const n of [95n,96n,97n,N]){
        const r=coz(a,d,n)
        const rows=coz(a,d,n,null,{linear:true}).noktalar
        expect(r.noktalar).toEqual(rows)
        expect(coz(a,d,n,null,{source:"squarefree"}).noktalar).toEqual(rows)
        if(a===10000 && d===-1) expect(r.karar.tip).toBe(n<96n?"decreasing":"descendingFree")
      }
    }
  }
  expect(coz(10000,-1,N).noktalar?.at(-1)).toEqual([20001n,0n])
  expect(coz(4,-1,100n).noktalar).toEqual([[1n,2n],[3n,3n],[6n,3n],[8n,2n],[9n,0n]])
})
test("Üst sınırdaki Pell çiftinin iki yanı ve üreticiler",()=>{
  for(const [a,d] of [[2,3],[1,1],[1,47],[1,9999],[4,3],[-2,1]] as const){
    const r=coz(a,d,N)
    const [n,m]=satir(r,r.adet-1n)
    expect(n>2n**53n).toBe(true)
    expect(coz(a,d,n-1n).adet).toBe(r.adet-1n)
    expect(coz(a,d,n).adet).toBe(r.adet)
    expect(coz(a,d,n+1n).adet).toBe(r.adet)
    expect(n*(2n*BigInt(a)+(n-1n)*BigInt(d))).toBe(2n*m*m)
    expect(coz(a,d,N,null,{source:"lmm",generator:"pair"}).noktalar).toEqual(r.noktalar)
  }
},30000)
