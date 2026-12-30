import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'

export const files=["public/dizi.js","public/pell.js","public/tarama.js"]
export const inputs=[...files,"pell-base.js","hybrid.ts","generate.ts","scripts/demo-cases.mjs",
  "scripts/demo-source.mjs","scripts/generate_demo_benchmarks.mjs","scripts/demo-measure.mjs"]
export const source=files.map(f=>readFileSync(f,"utf8")).join("\n")
export const hash=()=>createHash("sha256").update(inputs.map(name=>name+"\n"+readFileSync(name,"utf8").replaceAll("\r\n","\n")).join("\n")).digest("hex")

// Python yalnız doğru çiftleri sağlar. Süreler ve sayaçlar JS'den gelir.
export function oracle(cases) {
  return JSON.parse(execFileSync("python3",["-c",`
import sys,json
sys.path.insert(0,"benchmark")
from core import oracle
print(json.dumps([oracle((c["A"],c["d"],c["N"])) for c in json.load(sys.stdin)]))
`],{input:JSON.stringify(cases),encoding:"utf8"}))
}
