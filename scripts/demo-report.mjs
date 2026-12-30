import {readFileSync,writeFileSync} from "node:fs"
import {hash,source} from "./demo-source.mjs"

const data=JSON.parse(readFileSync("src/data/demo-benchmarks.json","utf8"))
if(hash()!==data.info.hash)throw Error("Ölçüm kaynağı değişti")
const {info,methods,defaults,frequency,cases,metrics}=data
const ms=Function(source+";return sureYaz")()
const lines=[]
const add=(...values)=>lines.push(...values,"")
const cell=x=>String(x??"—").replaceAll("|","∣")
const row=values=>"| "+values.map(cell).join(" | ")+" |"
const table=(headers,rows)=>add(row(headers),row(headers.map(()=>"---")),...rows.map(row))
const id=r=>r.id+(r.tahmini?" (tahmin)":r.scope==="compact"?" (kompakt)":"")
const exact=s=>s.rows.filter(r=>r.durum==="ok"&&!r.tahmini)
const result=s=>exact(s).length<2?"Sıralama yok":s.winners.join(", ")
const available=s=>s.rows.filter(r=>r.durum==="ok")
const show=r=>ms(r.sure,r.adim)
const all=cases.flatMap(s=>s.rows)
const missing=(s,status)=>s.rows.filter(r=>r.durum===status).map(r=>r.id).join(", ")||"—"
const total=Object.values(frequency).reduce((a,b)=>a+b)
const f=n=>n.toLocaleString("tr-TR")
add("# Yöntemi keşfet · JavaScript deney raporu",
  "", "Bu sürümde "+cases.length+" örnek ve "+methods.length+" tam çözüm yolu bulunuyor. "+
  all.filter(r=>r.durum==="ok"&&!r.tahmini).length+" yöntem ve örnek birleşimi tam aralıkta ölçüldü. "+
  all.filter(r=>r.tahmini).length+" tam tarama süresi örneklerden tahmin edildi. "+
  all.filter(r=>r.durum==="limit").length+" satır kaynak sınırında kaldı. "+
  all.filter(r=>r.durum==="inapplicable").length+" satır girdiye uygulanamıyor veya zaten ölçülen bir yolla aynı. Adaptif karar her örnekte ayrıca çalıştırıldı.")
add("## Yollar ve varsayılanlar",
  "", "[Kapsamlı Python koşusundaki](benchmark/evidence/03_Kosullara_Gore_Yontem_Secimi.csv) "+f(total)+" tam doğrulanmış otomatik seçimi saydık. be4ca1539243 koşusunda closed satırlarını d = 0 ve q = 0 koşullarıyla ayırdık. En sık beş seçim ilk açılışta işaretli. Dağılım deney tasarımına bağlıdır. Kullanıcı trafiği hakkında bilgi vermez.")
table(["Kod","Yöntem","Sınıf","Otomatik seçim","Varsayılan","İşlev"],methods.map(m=>[m.id,m.ad,data.groups[m.group],frequency[m.id],defaults.includes(m.id)?"Evet":"Hayır",m.description]))
add("Yalnız Pell dalında filter ve jump bütün y değerlerini, scan yolları yalnız çift y değerlerini tarar. Bunlarda B üst sınırı 100.000. wide aynı işlemi 100.000 < B ≤ 1.000.000 için açar. standard çift q için indirgemesiz R kullanır. Tek q için aynı yol ikinci kez ölçülmez. LMM’nin 200.000 PQa adımı bütçesi zorlanmış deneyde aşılırsa yol durur. Otomatik seçimde gerçek yedek yol ve geçiş öncesi maliyet korunur. [Matematiksel koşullar ve eşikler](YONTEM_SECIM_RAPORU.md).")
add("## Örneklerin seçimi ve sonuçlar",
  "", "İlk üç sunum örneği korunarak sekiz otomatik dal, kısa ve uzun aralık, üç aile, parite, maliyet kararı ve geniş tarama eklendi. Tabloda birden fazla kod, en düşük medyanla ayırt edilemeyen yöntemleri gösterir. Yalnız tam kapsamlı sabit yolların süreleri sıralamaya girer. Otomatik sütunundaki süre seçimi içeren uçtan uca medyandır.")
table(["No","Başlık","A, d, N","D, q","B","R","Çift","Otomatik","Seçim dahil","En hızlı grup","Denetim","Neden"],cases.map((s,i)=>[i+1,s.title,[s.A,s.d,s.N].join(", "),[s.D,s.q].join(", "),s.B,s.R,s.auto.adet,s.auto.actual,show(s.auto),result(s),s.verification,s.reason]))
table(["No","Uygulanamaz veya aynı hesap","Kaynak sınırı","Ölçülmedi","Kararın gerekçesi"],cases.map((s,i)=>[i+1,missing(s,"inapplicable"),missing(s,"limit"),missing(s,"pending"),s.reasonAuto]))
add("## Eşleştirilmiş gözlemler",
  "", "Aşağıdaki karşılaştırmalarda tek değişen aşama başlıkta belirtilir. Her iki sütunda uçtan uca süre ölçülür. Birim başına süre veya yalnız o aşamanın süresi çıkarılamaz.")
for(const [title,a,b] of [
  ["Aynı klasik başlangıçta faz seçimi","filter","jump"],
  ["Aynı Chebyshev üreticisiyle başlangıç araması","scan+cheb","lmm+cheb"],
  ["Geniş aralıkta başlangıç araması","wide","lmm+cheb"],
  ["Parite indirgemesi","standard","lmm+cheb"],
  ["Çift y ailelerinde üretici","scan+pair","scan+cheb"],
  ["LMM ailelerinde üretici","lmm+pair","lmm+cheb"],
  ["Pell yolu ve doğrudan indis taraması","lmm+cheb","squarefree"]
]){
  add("### "+title)
  table(["No",a,b,"Bantlara göre daha kısa süre"],cases.flatMap((s,i)=>{
    const [x,y]=[a,b].map(k=>exact(s).find(r=>r.id===k))
    return x&&y?[[i+1,show(x),show(y),Math.abs(x.sure-y.sure)<=x.band+y.band?"Ayırt edilemedi":x.sure<y.sure?a:b]]:[]
  }))
}
add("İlk örnekte atlama iki uygunsuz konumu eler. İki fazın da uygun olduğu uzun ailede atlanacak konum yoktur. 7. örnekte çift y başlangıcı sabitken Pell çarpımı sayısı 13’ten 1’e düşer ve 11 bağıntı adımı çalışır. Hazırlık, sıralama ve doğrulama devam ettiği için işlem azalması tek başına süre üstünlüğü göstermez. 11. örnekte küçük N için çarpan aramasının maliyeti ayrıca görülür.")
add("## Süre ölçümleri",
  "", "Ortalama, medyan, en küçük ve en büyük süre, örnek standart sapması, doğrusal ara değerli %5 ve %95 dilimleri ve ± bant milisaniyedir. Son sütun bir gruptaki gerçek çağrı sayısıdır. auto satırları seçim maliyetini içerir, ayrı bir algoritma olarak yarıştırılmaz. Seçicinin tek başına süresi ölçülmedi.")
const timed=cases.flatMap((s,i)=>[...available(s),s.auto].map(r=>[i+1,r]))
table(["No","Yol","Ortalama","Medyan","Min","Maks","SS","P05","P95","± bant","Tekrar"],timed.map(([n,r])=>[n,id(r),...["mean","sure","min","max","sd","p05","p95","band"].map(k=>ms(r[k],r.adim)),r.loops]))
add("## İşlem sayaçları",
  "", "Sıfır gözlenen bir değerdir. Çizgi ilgili sayacın uygulanmadığını veya kaydedilmediğini gösterir. Tahmini brute satırlarındaki sayaçlar yalnız örnek içindir. Ayrı JavaScript kopyasında tamKok, uygun, ilerle çağrıları ve sürekli kesir ile Chebyshev döngüleri sayılır. BigInt sayaçları kaynakta sonucu BigInt olan ikili *, / ve % ifadelerini sayar. Üs alma, sayı türündeki çarpımlar ve tarayıcının iç işlemleri kapsam dışıdır. Atlanan konumlar ayrı tek adımlı yürüyüşle sayılır. Son doğrulama doğrudan taramada sınanan indis, Pell ve çarpan yollarında pozitif sonuç kontrolüdür.")
const keys=Object.keys(metrics)
for(let i=0;i<keys.length;i+=6){
  const ks=keys.slice(i,i+6)
  table(["No","Yol",...ks.map(k=>metrics[k])],timed.map(([n,r])=>[n,id(r),...ks.map(k=>r.counts[k])]))
}
add("## Ölçüm protokolü ve sınırlar",
  "", info.cpu+" · "+info.os+" · Helium/Chromium "+info.browser+" · "+info.timestamp+". Deney biçimi v"+info.version+". [Ölçülen kaynak](https://github.com/PikaMutless/pell-terminal/commit/"+info.commit+") `"+info.commit+"`. Kaynak SHA-256 özeti `"+info.hash+"`.",
  "", "Playwright izole bir belgede gerçek tarayıcı JavaScript’ini çalıştırır. performance.now saat kuantumu yaklaşık "+ms(cases[0].resolution)+". Dört ısınma çağrısından sonra grup süresi en az "+ms(5)+" ve 200 saat kuantumu olana kadar tekrar sayısı ikiye katlanır. Üst sınır 131.072 çağrı. "+info.groups+" grupta sıra döndürülür ve yön değiştirilir. Her grup süresi çağrı sayısına bölünür. Bant, etkin saat kuantumu ile medyandan mutlak sapmaların medyanının iki katından büyük olanıdır. Bu betimleyici bant istatistiksel güven aralığı değildir. Tek cihaz, JIT, bellek temizleme ve işletim sistemi gürültüsü sıralamayı etkiler.",
  "", "Ölçümde seçilen yola ait temel birim, başlangıç, üretim ve çözücünün denetimleri dahildir. Normal çift listeleri zamanlayıcı içinde üretilir. Sayaç, iz, çizim, dosya yazma ve Python referansı dışarıdadır. N ≤ 200.000 için terimler bağımsız toplanır. Büyük Pell örneklerinde karesiz bölen özelliğini paylaşan referans tüm çiftlerle çapraz kontrol sağlar. 100 milyar satırlık kompakt çıktıda adet ve altı satır denetlenir. N > 200.000 için brute süresi ilk, orta ve son 30.000 indisin sürelerinden N/90.000 ile ölçeklenir. Bant örnekleme yanlılığını kapsamaz. Ana hesaplayıcının canlı örnekleme sınırı 90.000 olarak korunur.",
  "", "Önceki dört satırlı canlı yarışın yerini çevrimdışı karşılaştırma aldı. Ortak saat, görünür en uzun medyanı 1× hızda "+ms(10000)+" görsel süreye taşır. Optimize görünümde brute ölçeğin dışındadır. Süre uzunluğu t/maks(t), isteğe bağlı logaritmik değer log(1+t/min)/log(1+maks/min) olur. Oranlar ham ölçülmüş medyanlardan gelir. İşlem çubuğu yalnız seçilen sayacı normalize eder. Ayrı iz koşusundaki zaman damgaları medyana ölçeklenir. Ara aşama sayacı erken tamamlanırsa, güvenilir ara nokta yoksa veya süre tahminse ilerleme süreye dayanır. İzleme ek maliyeti aşama oranlarını etkileyebilir.",
  "", "## Yeniden üretim",
  "", "Ölçülen kaynak dosyalarının Git kaydı ve bağımlılıkların kurulumu gerekir. Depo kökünde Chromium uyumlu tarayıcı yolunu ayarlayın. Python yalnız denetim çiftlerini üretir.",
  "", "```sh", "BROWSER_BIN=/usr/bin/helium-browser bun run benchmark:demo", "bun run build", "bun run test", "```",
  "", "[Ham ölçümler](src/data/demo-benchmarks.json) Astro tarafından HTML içine gömülür. [Üretici](scripts/generate_demo_benchmarks.mjs) ve [ölçüm kodu](scripts/demo-measure.mjs) örnekleri, gerçek yöntem kimliğini, grup sürelerini, sayaçları ve aşama izlerini birlikte kaydeder. Kaynak veya tarayıcı değişirse ölçümler de değişebilir.")
writeFileSync("DEMO_BENCHMARK_RAPORU.md",lines.join("\n"))
