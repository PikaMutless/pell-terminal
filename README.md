# Aritmetik dizilerde kare kısmi toplamlar

TÜBİTAK 2204-A projemizde şu soruyu inceliyoruz. İlk terimi **A**, ortak farkı **d** olan dizinin ilk **n** terimi hangi indislerde bir tam kareye eşit olur?

[Hesaplayıcıyı aç](https://karetoplam.ukbk1100.workers.dev/) · [Matematiksel türetim](KODU_OKU.md) · [Adım adım değişiklikler](https://github.com/PikaMutless/pell-terminal/commits/main/)

## Astro ile çalıştırma

Node.js sürümü `.node-version` dosyasında, Astro sürümü `package.json` içinde kayıtlıdır. İlk kurulumda proje klasöründe şu komutları çalıştırın.

```bash
npm ci
npm run dev
```

Terminalde gösterilen yerel adresi açın. Astro, [ana sayfa](src/pages/index.astro) ile [yardım bileşenini](src/components/Yardim.astro) birleştirir. `public/` içindeki JS ve CSS dosyalarını doğrudan sunar. Betikler `is:inline` ile klasik betik olarak korunur ve `defer` sırasıyla çalışır.

Yayın sürümünü üretmek için `npm run build`, yerel bir sunucuda denemek için `npm run preview` kullanın. [Astro ayarları](astro.config.mjs) çıktı klasörünü `site/` olarak belirler. Bu klasör her derlemede yeniden oluşturulur. Düzenlemeleri `src/` ve `public/` içinde yapın.

Çevrimdışı kullanım için derlenen `site/` klasörünü tüm içeriğiyle kopyalayın ve `index.html` dosyasına çift tıklayın. Hesaplama tarayıcıda yapılır. Hazır çıktıyı açmak için internet veya Node.js gerekmez.

## İlk deneme

**Yöntemi keşfet** bölümünde 16 örnek var. Kare oluşumunu izleyin veya **Algoritmaları karşılaştır** ekranında 15 yoldan istediklerinizi seçin. [Deney raporu](DEMO_BENCHMARK_RAPORU.md) ölçümleri, [karar ağacı](YONTEM_SECIM_RAPORU.md) seçim koşullarını açıklar.

[Jüri rehberi](JURI_REHBERI.md) · [Test sonuçları](TEST_RAPORU.md) · [Düzeltmeler ve ekran görüntüleri](HATA_RAPORU.md)

1. A = 2, d = 3, N = 1.000 yazıp **Hesapla** düğmesine basın. A ve d için −10.000 ile 10.000, N için 1 ile 100.000.000.000 arasında tam sayılar kabul edilir. Nokta binlik ayırıcıdır.
2. **Sonraki terim** ile yedi terimlik pencereyi bir adım kaydırın. Genel terimin yanındaki küçük **n** alanına 8 yazınca sekizinci terimin 23 olduğunu görürsünüz. Bu alan tek bir terimi sorgular. Büyük **N** ise arama sınırıdır.
3. İlk sekiz terimi toplayın. 2 + 5 + 8 + 11 + 14 + 17 + 20 + 23 = 100 = 10². İkinci çözümde 800 terimi tek tek yazmak yerine toplam formülünü kullanabilirsiniz.
4. **Yöntem karşılaştırması** sekmesini açın. Bu örnekte 1.000 indisin tamamı ayrıca taranır ve bulunan çiftler sırayla karşılaştırılır.

| İndis n | Kök m | Toplam Sₙ | (x, y) |
| ---: | ---: | ---: | ---: |
| 8 | 10 | 100 | (49, 20) |
| 800 | 980 | 960.400 | (4.801, 1.960) |

Kökü negatif olmayan tam sayı olarak tanımlıyoruz. 0 = 0² geçerli bir sonuçtur. N = 1.000.000 için üçüncü çözüm (78.408, 96.030) olur. Açılıştaki 100 milyar sınırında altı çözüm vardır.

## Kod hangi sırayla çalışıyor?

| Dosya | İlk bakılacak yer | Görevi |
| --- | --- | --- |
| [index.astro](src/pages/index.astro) | `form`, `satirlar` | Girdileri ve sonuçların yerleşeceği tabloyu tanımlar. |
| [stil.css](public/stil.css) | `.satir`, `@media` | Masaüstü ve telefon düzenini ayarlar. |
| [ekran.js](public/ekran.js) | `baslat`, `calistir`, `sayfayiYaz` | Girdileri doğrular, işi başlatır ve sonuçları ekrana aktarır. |
| [tarama.js](public/tarama.js) | `isciOlustur`, `hesapla`, `tara` | Hesaplamayı arka planda yürütür, ölçer ve karşılaştırır. |
| [dizi.js](public/dizi.js) | `terim`, `toplam`, `kareKoku` | Terimi ve toplamı bulur, toplamın kare olup olmadığını sınar. |
| [pell.js](public/pell.js) | `coz`, `temelCozum`, `aile` | Girdiye göre yöntemi seçer ve çözüm çiftlerini üretir. |
| [Kesfet.astro](src/components/Kesfet.astro) | `sunum`, `kumanda` | İki bölümü, seçim panelini ve sabit kontrol alanını tanımlar. |
| [karsilastir.js](public/karsilastir.js) | `karsilastir`, `ilerleme` | Görünen satırları, ölçekleri ve ortak saatteki kaydı belirler. |
| [demo.js](public/demo.js) | `baslaDemo`, `goster`, `yarisAnlat` | Oynatma durumunu, örnek seçimini ve açıklamaları yönetir. |
| [cizim.js](public/cizim.js) | `kareCiz` | Matematiksel verilerden Canvas çizimlerini üretir. |

HTML içindeki `defer` sayesinde dosyalar sayfadaki elemanlar oluşturulduktan sonra yazıldıkları sırada çalışır. Açılışta ve form gönderildiğinde `baslat()` çağrılır. `tamSayi` binlik ayırıcıları doğrular ve siler. Geçerli A, d, N değerleri `dizi` nesnesine kaydedilir.

`calistir(false)` bir Web Worker başlatır. Bu, tarayıcının hesaplama sırasında düğmelere yanıt verebilmesini sağlar. Yerel dosyadan da açılabilmesi için `isciOlustur` gerekli fonksiyonların kaynak metinlerini bellekte bir Blob içinde birleştirir. Hesaplama koduna yeni bir yardımcı fonksiyon eklerseniz onu da `fonksiyonlar` listesine ekleyin.

İşçi önce `coz` sonucunu ve süresini, ardından karşılaştırma sonucunu `postMessage` ile gönderir. Ana sayfa her defasında en fazla 12 satır oluşturur. Yeni bir hesaplama başladığında önceki işçi sonlandırılır. **Tam tara** seçilirse mevcut sonuçlar yeni işçiye gönderilir. **Durdur** işçiyi kapatır ve önceki tahmini gösterir.

## Kâğıttaki eşitlikten programa

Genel terim ve ilk n terimin toplamı şöyledir.

```text
aₙ = A + (n − 1)d
Sₙ = n(A + aₙ)/2 = n[2A + (n − 1)d]/2
```

`toplam` çarpmadan önce değerleri `BigInt` türüne çevirir. Örneğin son varsayılan çözümün toplamı 8.163.923.913.326.692.803.600'dür. JavaScript'in normal `Number` türü bu büyüklükte ardışık tam sayıları ayıramaz. `tamKok` ilk tahmini `Math.sqrt` ile alır, ardından k² ≤ S < (k + 1)² olana kadar tam sayılarla düzeltir. `kareKoku` eşitlik varsa k, yoksa `null` verir. Kodda `0n` sıfır değerli bir BigInt'tir.

### Pell dönüşümü

q = 2A − d ve D = 2d yazalım. Sₙ = m² eşitliğini düzenleyip iki tarafı 4d ile çarpar, sonra q² ekleriz.

```text
dn² + qn = 2m²
(2dn + q)² − 2d(2m)² = q²
x² − Dy² = q²         x = Dn + q, y = 2m
```

A = 2 ve d = 3 için q = 1 ve D = 6. `temelCozum` sürekli kesirlerle u² − 6v² = 1 denkleminin en küçük pozitif çözümünü (5, 2) bulur. `ilerle` aşağıdaki kuralı uygular.

```text
yeni x = ux + Dvy
yeni y = vx + uy
```

Bu kural x² − Dy² değerini korur. (1, 0) noktasından başlayan aileyi izleyin.

| Adım | (x, y) | n = (x − 1)/6 | Karar |
| --- | --- | --- | --- |
| 0 | (1, 0) | 0 | Aralık dışında |
| 1 | (5, 2) | 4/6 | Kesirli |
| 2 | (49, 20) | 8 | m = 10 |
| 3 | (485, 198) | 484/6 | Kesirli |
| 4 | (4801, 1960) | 800 | m = 980 |

`uygun` iki koşulu sınar. x − q sayısı D'ye bölünmeli ve y çift olmalı. İki adımın çarpanı (1 + 2Dv², 2uv) olduğundan x'in D ile bölümünden kalan ve y'nin çiftliği iki adım sonra tekrarlanır. `aile` ilk iki konumdan hangilerinin uygun olduğuna bakar. Bu örnekte doğrudan çift adımlara gider. `coz` ayrıca 1 ≤ n ≤ N ve Sₙ = m² koşullarını denetler.

### Yöntem neden bazen değişiyor?

- **Kapalı form** — d = 0 ise Sₙ = nA. A pozitifken A = s·r² ve s karesiz yazılır. Çözümler n = s·k² ve m = s·r·k olur. d = 2A ise Sₙ = A·n². A tam kareyse her n uygundur. `satir` gerektiğinde tek çifti üretir. Böylece A = d = 0 için 100 milyar satır belleğe yüklenmez.
- **Azalan dizi** — d < 0 için n > 1 + 2A/|d| olduğunda toplam negatiftir. Yalnızca önceki indisler sınanır.
- **Çarpan çiftleri** — D = t² olduğunda (x − ty)(x + ty) = q² eşitliğinin pozitif çarpan çiftleri denenir.
- **Pell** — Pozitif, kare olmayan D için başlangıçlar 0 ≤ y < v|q| aralığındadır. Daha büyük y değerleri ters adımla azaltılabilir. Ayrıca y² ≤ 4S_N sınırı kullanılır. S_N < 0 ise pozitif d için aralıkta çözüm yoktur.
- **Karesiz bölenler** — Eski jump yolunda başlangıç taraması 100.000 değeri aşacaksa n = s·k² biçiminde yazılır. (2m)² = 2n(dn + q) olduğundan s'nin her tek asal böleni q'yu bölmelidir. Böylece s için |2q| sayısının karesiz bölenlerini denemek yeterlidir.

Başlangıç sınırının ispatı ve Python karşılıkları [KODU_OKU.md](KODU_OKU.md) dosyasındadır.

## Ölçümleri nasıl yorumlarız?

**Yöntemleri düzenle** panelinde ilk açılıştaki beş yol, kapsamlı Python deneyindeki seçim sıklıklarından gelir. Seçimler, görünüm ve sayaç tarayıcı izin verdiğinde yerel olarak saklanır. Otomatik karar bu tercihlerden bağımsızdır. Süre çubuğu görünür medyanları, işlem çubuğu tek bir sayacı karşılaştırır. Optimize edilmiş görünümde brute force referans olarak kalır. Tüm yöntemler görünümünde doğrusal veya logaritmik süre ölçeği kullanılabilir.

Hazır örneklerin [JavaScript ölçümleri](src/data/demo-benchmarks.json) Astro derlemesinde HTML içine alınır. Yerel dosya açıldığında ağ isteği gerekmez. Ölçülen kaynakları Git'e kaydettikten sonra `BROWSER_BIN=/usr/bin/helium-browser bun run benchmark:demo` ve `bun run build` çalıştırın. Tarayıcı yolunu sisteminize göre ayarlayın. [Jüri rehberi](JURI_REHBERI.md) sunum sırasını açıklar.

Ana hesaplayıcıda **Tam tara** 1'den N'ye kadar çiftleri doğrudan sınar. N ≤ 90.000 için kendiliğinden çalışır. Daha büyük aralıklarda ilk, orta ve son 30.000 indisin süresi N / 90.000 ile ölçeklenir. Çözücü tüm aralığı kapsar. Hazır örneklerde tam ölçüm sınırı 200.000'dir. Tahminler en hızlı yöntem hesabına katılmaz.

Canlı hesaplayıcı 15, hazır deneyler 17 grubun çağrı başına sürelerinin medyanını kullanır. Süreler bilimsel gösterimli ms birimindedir. İz ve sayaçlar ayrı koşulardan gelir. Ortak zaman ekseninde güvenilir ara sayım bulunmadığında süre bazlı ilerleme belirtilir. Seçilen sayaçların birbirinden farklı matematiksel maliyetleri tek bir işlem puanına dönüştürülmez.

**İsabet oranları** iki farklı soruyu yanıtlar. N = 1.000, A = 2, d = 3 örneğinde eş olasılıkla bir indis seçersek başarı olasılığı 2/1.000'dir. Pell ailesinde son kontrole gelen indisler 0, 8 ve 800'dür. 0 elenir, dolayısıyla aday isabeti 2/3 olur. Bu iki oranın paydaları farklıdır.

## Doğrulama ve yayın

Proje klasöründe aşağıdaki komutları çalıştırabilirsiniz. Tarayıcı kodunun testleri Node.js, terminal örnekleri Python 3.10 veya üzerini kullanır.

```bash
node test.cjs
python3 -m unittest discover -s python
python3 python/pell.py 2 3 1000 --terim 8
python3 python/karsilastir.py 2 3 1000000 --tam
python3 python/aileler.py 6 25 --adim 2 --q 5
```

[test.cjs](test.cjs) küçük dizilerde terimleri tek tek toplar ve sonucu çözücüyle karşılaştırır. Ayrıca büyük tam karelerin komşularını ve son sayfayı sınar. Python uygulaması ayrı bir referanstır. Python için örnekleme sınırları [BASLA.txt](BASLA.txt) dosyasındadır.

Cloudflare Pages, GitHub'daki `main` dalına gönderilen değişikliklerde `npm run build` komutunu çalıştırır ve üretilen `site/` klasörünü yayımlar. Python kaynakları ve çalışma notları yayın klasörünün dışındadır. Dağıtım tamamlandıktan sonra GitHub Actions içindeki [doğrulama iş akışını](https://github.com/PikaMutless/pell-terminal/actions/workflows/dogrula.yml) `main` dalında **Run workflow** ile başlatabilirsiniz. Testlerin ardından canlı dosyaları aynı commit için üretilen Astro çıktısıyla bayt bayt karşılaştırır.

[Workers adresi](https://karetoplam.ukbk1100.workers.dev/) her istekte [Pages yayınının](https://karetoplam.pages.dev/) ilgili statik dosyasını getirir. Böylece main dalındaki site güncellemeleri Pages dağıtımı tamamlanınca iki adresten de açılır. [Worker](cloudflare-worker/index.js) yalnızca GET ve HEAD isteklerini kabul eder. Hesaplama tarayıcıda gerçekleşir. Worker kodunu veya adres ayarlarını değiştirirseniz proje kökünde `npx wrangler deploy --config cloudflare-worker/wrangler.jsonc` komutuyla ayrıca yayımlayın.

## Hybrid

Web otomatik olarak hybrid çalıştırır. Python'da `python3 python/pell.py 1 47 100000 --method hybrid` kullanın.
Özel durumlar önce çözülür. B ≤ 32 ise çift y taranır. Aksi halde R = |q|/gcd(2,q) için B ≤ 3R ve B ≤ 100000 olduğunda tarama, diğer durumlarda LMM 3 planlanır. Bu planın tahmini maliyeti (tarama için B, LMM için 3R) 12⌊√N⌋ değerini aşarsa karesiz bölenler doğrudan indis üretir. Otomatik modda 200000 PQa adımı yetmezse kısmi liste atılır ve karesiz bölenler denenir. Pell ailelerinde Chebyshev 1 kullanılır. Bu deneysel katsayılar sürüm 2 içindir. Karşılaştırma için Python’da rule=selection.V1 ve JS’de version: 1 kullanılabilir. [Ölçümler](TEST_RAPORU.md) ve [türetim](KODU_OKU.md) ayrıntıları açıklar.

Bun 1.5.0 ile `bun install --frozen-lockfile`, `bun run typecheck`, `bun run generate`, `bun run test`, `python3 tests/hybrid.py` ve `bun run build` çalıştırın. generate, pell-base.js ile hybrid.ts dosyalarını tek klasik public/pell.js kaynağına dönüştürür. Bu dosyayı elle düzenlemeyin. İşçi aynı fonksiyonları Blob'a ekler.

## Taşınabilir deney paketi

[Dağıtım ZIP’i](Pell_Terminal_Benchmark.zip) Python 3.10 ve üzeriyle çevrimdışı çalışır. [Kılavuz](benchmark/HOW_TO_TEST.md) menüyü, kontrol noktalarını ve donanım karşılaştırmasını anlatır. Depoda `cd benchmark` ardından `python3 run_benchmark.py` komutunu kullanın. Başka bilgisayarlarla aynı iş yükünü ölçmek için `--profile hardware` seçin.

[Optimizasyon raporu](YONTEM_SECIM_OPTIMIZASYON_RAPORU.md) sürüm 2'nin nereden geldiğini, [kapsamlı deney](KAPSAMLI_TEST_RAPORU.md) sabitlenen kuralın farklı girdilerdeki sonuçlarını gösterir. Deney ZIP'leri yerel results dizinindedir. Program bunları yüklemez.
