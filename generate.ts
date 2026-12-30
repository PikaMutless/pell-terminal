const source = await Bun.file("hybrid.ts").text()
const output = new Bun.Transpiler({loader:"ts",target:"browser"}).transformSync(source)
await Bun.write("public/pell.js", await Bun.file("pell-base.js").text()+"\n"+output)
