const timeLabel = ms => {
  if (ms <= 0) return "—";
  const [mantissa, e] = ms.toExponential(3).split("e");
  const exponent = [...String(Number(e))].map(c=>"⁰¹²³⁴⁵⁶⁷⁸⁹⁻"["0123456789-".indexOf(c)]).join("");
  return Number(mantissa).toLocaleString("tr-TR")+" × 10"+exponent+" ms";
};
const fs=require("fs");
const vm=require("vm");
const solve=vm.runInThisContext(["dizi","pell"].map(f=>fs.readFileSync("public/"+f+".js","utf8")).join("\n")+"\ncoz");
for(const [A,d,N] of [[1,47,1e5],[1,9999,1e5],[1,47,1e11],[1,9999,1e11],[2,3,1e11],[4,3,1e11]]){
  const modes=["jump","auto","lmm/pair","lmm/cheb"];
  if(d<47)modes.push("scan/cheb","scan/pair");
  let families; const times={},ref=solve(A,d,N,null,{source:"lmm"});
  for(let i=0;i<8;i++){
    for(const mode of modes){
      const [source,generator]=mode.split("/");
      let mid;
      const opt={source,generator,legacy:mode==="jump",ready(size){families=size;mid=performance.now()}};
      const count=mode==="jump"&&N>1e5&&d>=47?1:20;
      let prep=0,total=0,result;
      for(let j=0;j<count;j++){
        mid=undefined;
        const start=performance.now();
        result=solve(A,d,N,null,opt);
        total+=performance.now()-start;
        if(mid)prep+=mid-start;
      }
      require("assert").deepStrictEqual(result.noktalar,ref.noktalar);
      if(i)(times[mode]??=[]).push([prep/count,(total-prep)/count,total/count]);
    }
    modes.push(modes.shift());
  }
  for(const [mode,data] of Object.entries(times)){
    console.log(A,d,N,mode,ref.aday,families??"-", ...[0,1,2].map(k=>timeLabel(data.map(r=>r[k]).sort((a,b)=>a-b)[3])));
  }
}
