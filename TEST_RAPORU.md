# Doğrulama raporu

## Hazır karşılaştırma ve arayüz · 31 Aralık 2026

Ölçülen JavaScript kaynağı `672c0e80b1328aa8976066b507c61ec281476ceb`. [Deney raporu](DEMO_BENCHMARK_RAPORU.md) ile [ham veriler](src/data/demo-benchmarks.json) aynı koşuyu gösteriyor. Önceki süreler ve deney sayıları aşağıda kendi sürümleriyle korunmuştur.

Linux x64 üzerinde Helium/Chromium 151.0.7922.71 ile iki tam yerel test turu çalıştı. Aşağıdaki sayılar tek tura aittir. İki turda aynı girdiler kullanıldı.

| Kontrol | Her iki turda sonuç |
|---|---|
| `bun run generate`, `git diff --exit-code public/pell.js`, `bun run typecheck`, `bun run build` | Üretilen matematik kodu değişmedi. TypeScript ve Astro geçti. |
| `bun run test` | 1.125 küçük dizi, sınırlar, seçim tablosu, sıklıklar, çiftler, süre biçimi, sayaçlar, zaman damgaları, kaynak özeti, oran ve ölçekler geçti. |
| `python3 -m unittest discover -s python`, benchmark dizininde `python3 -m unittest` | 21 çözücü ve 6 benchmark testi geçti. |
| `python3 tests/judge.py` ve `python3 tests/judge.py --full` | Sırasıyla 18.080 ve 27.788 karşılaştırma geçti. Kümeler örtüşür. |
| `python3 tests/hybrid.py` ve `python3 tests/benchmark_cross.py` | Hybrid denetimi ve 400 girdide 2.170 yol karşılaştırması geçti. |
| `BROWSER_BIN=/usr/bin/helium-browser bun run test:browser` | Her turda 85 görünüm, iki bölüm, 16 örnek, çevrimdışı Worker ve form geçişleri geçti. |
| `BROWSER_BIN=/usr/bin/helium-browser node tests/browser/selection.mjs /tmp/pell-v2` | Her iki turda doğrulama ve nihai çift kontrolleri ile sürüm 2 performans koşulu geçti. Seçici katsayıları değiştirilmedi. |
| `git diff --check` | Geçti. |

**Yerleşim değişimi iki turda da en fazla 0 CSS px** oldu. Kabul sınırı 0,5 CSS px. 320×568, 390×844, 768×1024, 1024×768, 1366×768, 1920×1080 ve 3840×2160 görünüm alanlarında, ayrıca tam ekranda getBoundingClientRect ile x, y, genişlik ve yükseklik ölçüldü. Kontrol alanı, başa dön, ileri, geri, oynatma, sürgü, hız seçimi ve ortak kalan satırların çubukları karşılaştırıldı. Başlat, Duraklat, Tekrar, işlem durumu, başlangıç, orta, bitiş, yöntem ekleme ve çıkarma, seçim panelini açıp kapama denendi. 9 → 10, 99 → 100, 999 → 1.000, %9,9 → %10,0, %99,9 → %100 ve üs geçişleri için yalnız görünüm testinde sabit kayıt kullanıldı. Bu kayıt ölçümlere dahil edilmedi.

**Deneyin sınırları.** 240 yöntem ve örnek birleşiminin 74’ü tam aralıkta zamanlandı. Bunların birinde kompakt gösterimin uzunluğu ve altı satırı denetlendi. 3 brute force süresi tahmin, 13 satır kaynak sınırı, 150 satır uygulanamaz veya aynı işlem yolu olarak ayrıldı. Bu satırlar tam karşılaştırma başarısı sayılmadı. Büyük Pell örneklerinin karesiz referansla ortak varsayımı vardır. Fiziksel telefon ve projektör denenmedi.

**Düzeltmeler.** Canlı tam tarama tahmininde örneğin medyanı ve çözünürlüğü N / 90.000 ile ölçeklendi. Ayrı izdeki zaman önce süreye bölündü, ardından medyanla çarpıldı. Böylece yuvarlama son kaydın zamanını aşmadı. Erken biten başlangıç aşaması için süre bazlı ilerleme etiketlendi. Yeni hesaplama açık sekmeyi ve geçerli sayfayı koruyor. Hızlı isteklerde yalnız son işçinin sonucu gösteriliyor.

## Geçmiş sürümlerin sonuçları

28 Aralık 2026 · [Test edilen sürüm](https://github.com/PikaMutless/pell-terminal/commit/3c8e9a8) · Linux, Node.js 26.15.1, Python 3.14.10, Helium 0.15.1.1 (Chromium 151.0.7922.71)

## Matematiksel doğruluk

**27.788 vaka geçti.** Her vakada beklenen ve hesaplanan (n, m) çiftleri sıralarıyla karşılaştırıldı. Yanlış sonuç, süre aşımı, bellek sınırı veya çalışma zamanı hatası gözlenmedi. Ayrı test paketlerinin örtüşen vakaları bu toplama eklenmedi.

| Grup | Vaka | Kapsam |
|---|---:|---|
| Küçük alanın tamamı | 17.640 | −10 ≤ A,d ≤ 10 ve 1 ≤ N ≤ 40 |
| Sınırlar | 140 | 14 dizi, her biri için 1, 7, 8, 9, 799, 800, 801, 89.999, 90.000 ve 90.001 |
| Rastgele | 10.000 | Tohum 2204, A,d ∈ [−10.000, 10.000], N ∈ [1, 500] |
| 100 milyar | 5 | (2,3), (4,1), (4,3), (1,47), (10000,−1) |
| Büyük çözüm eşiği | 3 | A = 2, d = 3, N = 73.774.087.200 ve iki komşusu |

Yöntem dağılımı 13.122 azalan dizi, 1.282 kapalı form, 378 negatif toplam, 11.412 Pell, 1.578 çarpan çiftleri ve 16 karesiz bölenler vakasıdır.

[Bağımsız denetleyici](tests/judge.py) bir Node sürecinde tarayıcıdaki matematik dosyalarını yükler. [Python referansı](tests/oracle/reference.py) küçük ve orta aralıklarda terimleri sırasıyla ekler ve tam sayı kareköküyle sınar. Sekiz büyük vakada n = s·k² adaylarını |2q|’nun karesiz bölenlerinden türetir. Büyük aralıklarda bu kontrol de karesiz bölen özelliğine dayanır. Özellikle JavaScript aynı yöntemi seçtiğinde ortak matematiksel varsayım vardır.

Son yerel koşu **41,84 saniye** sürdü. JS çözücüsünün vaka başına medyanı 0,01422 ms, en uzun ölçüm 796,52 ms idi. Toplam süreye referans hesaplama ve işlemler arası iletişim dahildir. Medyan çoğunlukla küçük vakaları yansıtır. Tarayıcıdaki iki yöntemin hız oranı için kullanılan ölçüm ayrıdır.

## Ek kontroller

- 1.125 küçük dizinin bağımsız toplam kontrolü, altı tam tarama karşılaştırması, büyük tam karenin iki komşusu, son satır ve yoğun dizi kontrolleri geçti.
- Adayların üst sınırı, 89.999 / 90.000 / 90.001 geçişi, 100 milyar satırın kapalı formda gösterimi ve medyan ölçümleri geçti.
- Mevcut 16 Python referans testi geçti. Python, bağımsız denetim sürecinde çalışır. Astro derlemesi ve yayımlanan hesaplayıcı JavaScript kullanır.

## Kutu oyunu güncellemesi

Yeni sürümde 95 görünüm geçti. Yedi boyutta 63 demo karesi, altı hazır örneğin üçer son ekranı ve 14 ek görünüm incelendi. Testler S(8) = 100 ile S(800) = 960.400 değerlerini, serbest demo girişlerinin kaldırıldığını, eksik kutuları, 8 ve 800 dolu kutuyu, üç ayrı çözümü ve çözüm bulunmayan aralığı doğruluyor. Ana hesaplayıcıdaki farklı girdiler sunum örneğini değiştirmiyor.

## Önceki sürümün Helium sonuçları

**96 görünüm geçti.** Yedi boyut × üç demo × başlangıç, orta ve son durum = 63 görünüm. Ek 33 görünüm tam ekran, aile değişimi, negatif toplam, ölçekli kare, süre tahmini ve yedi özel girdinin form ile üç demo görünümlerinden oluşur.

Ekran boyutları 320×568, 390×844, 768×1024, 1024×768, 1366×768, 1920×1080 ve 3840×2160. Yatay taşma, kumanda çakışması, boş Canvas ve piksel ölçeği otomatik olarak denetlendi. Seçili ekran görüntüleri ayrıca gözle incelendi. Farklı ekran boyutları aynı tarayıcıda taklit edildi.

Oynatma, duraklatma, adımlama, tam ekran, aile seçimi, normal ve atlamalı ilerleme, 15 hızlı demo değişimi, hatalı girdiler, taramayı durdurma, son sayfaya gitme ve yardım penceresi kontrol edildi. Bir milyon indiste tam tarama ile çözüm çiftleri eşleşti. Yerel dosyadan çalıştırmada HTTP isteği ve tarayıcı betiği hatası gözlenmedi.

[Bulunan sorunlar ve önce/sonra görüntüleri](HATA_RAPORU.md)

## Tekrar çalıştırma

Cloudflare Pages dağıtımı başarılı oldu. GitHub üzerinden [hızlı kontrol](https://github.com/PikaMutless/pell-terminal/actions/runs/52286912644) ve [tam kontrol](https://github.com/PikaMutless/pell-terminal/actions/runs/52286986466) geçti. Tam kontrolde canlı HTML, CSS ve JavaScript dosyaları Astro çıktısıyla bayt bayt eşleşti. Yerel ağda canlı adrese yapılan istek zaman aşımına uğradı. Helium’da yerel yayın çıktısı kullanıldı.

Linux ortamında depo kökünde aşağıdaki komutları kullanın.

```bash
npm ci
npm run build
npm test
python3 -m unittest discover -s python
python3 tests/judge.py --full
npm run test:browser
```

Tarayıcı varsayılan olarak `/usr/bin/helium-browser` konumundan açılır. Başka bir Chromium yürütülebilir dosyası için `BROWSER_BIN` ayarlanabilir. Ekran görüntüleri `tests/visual/output/` altında üretilir.

Her GitHub gönderiminde 18.080 vakalık hızlı kontrol ve tarayıcı paketi çalışır. [Elle başlatılan koşu](https://github.com/PikaMutless/pell-terminal/actions/runs/52286986466) geniş paketi ve canlı dosya karşılaştırmasını çalıştırır. Python testleri site çıktısına kopyalanmaz.

Denetleyici ilk başarısız vakada durur. WA durumunda aynı A ve d ile ilk 1.000 sınır içinde daha küçük karşı örnek arar. RE çalışma hatasını, TLE 15 saniyelik tek Node yanıtı sınırını, MLE Node bellek taşması tanısını, UI ERROR görsel denetim hatasını belirtir. 256 MiB sınırı Node eski nesil belleğine uygulanır. Toplam sistem belleği ayrıca ölçülmedi.

Bu sonuçlar belirtilen test kümesi için geçerlidir. 100 milyar indisin tamamının tek tek taranması, tüm girdi uzayının tüketilmesi ve her cihazda çizimin birebir aynı görünmesi sınanmadı.

## Hybrid çalışma ağacı ölçümü

Arch Linux x86_64, Node 26.15.1, Python 3.14.10, Bun 1.5.0. Önceki tablolar eski sürüme aittir.
Bir ısınma ve sırası dönen yedi grubun medyanı, grup başına 20 çağrı, büyük N ve d≥47 için eski jump tek çağrı. Eşitlik zaman dışında sınandı. Süreler µs. Hazırlık ilk aileden önce biter. Üretim doğrulama ve sıralamayı içerir. Ayrı sayaç bağlanmayan jump ve doğrudan karesiz yollarda ilk sütundaki 0 yer tutucudur ve yalnız toplam yorumlanır. Her sütunun medyanı bağımsızdır.

JS için node tests/bench.cjs çıktısı. A d N yol, zorlanmış LMM aday ve aile sayıları, hazırlık üretim toplam.

~~~
1 47 100000 auto 8 13 70 9 82
1 47 100000 lmm/pair 8 13 71 8 77
1 47 100000 lmm/cheb 8 13 75 7 82
1 47 100000 jump 8 13 0 284 284
1 9999 100000 auto 1 5 0 135 135
1 9999 100000 lmm/pair 1 5 508 5 512
1 9999 100000 lmm/cheb 1 5 508 4 512
1 9999 100000 jump 1 5 0 134 134
1 47 100000000000 auto 17 15 53 13 66
1 47 100000000000 lmm/pair 17 15 52 11 64
1 47 100000000000 lmm/cheb 17 15 50 13 62
1 47 100000000000 jump 17 15 0 335385 335385
1 9999 100000000000 auto 3 5 492 6 498
1 9999 100000000000 lmm/pair 3 5 498 6 503
1 9999 100000000000 lmm/cheb 3 5 493 6 499
1 9999 100000000000 jump 3 5 0 195753 195753
2 3 100000000000 auto 7 1 1 4 6
2 3 100000000000 lmm/pair 7 1 1 4 5
2 3 100000000000 lmm/cheb 7 1 1 4 5
2 3 100000000000 scan/cheb 7 1 1 4 5
2 3 100000000000 scan/pair 7 1 1 4 6
2 3 100000000000 jump 7 1 0 6 6
4 3 100000000000 auto 18 3 2 11 13
4 3 100000000000 lmm/pair 18 3 4 11 15
4 3 100000000000 lmm/cheb 18 3 4 12 16
4 3 100000000000 scan/cheb 18 3 2 11 13
4 3 100000000000 scan/pair 18 3 2 11 13
4 3 100000000000 jump 18 3 0 12 12
~~~

Python için python3 python/bench.py çıktısı. A d N yol hazırlık üretim toplam.

~~~
1 47 100000 auto 82 14 96
1 47 100000 lmm/pair 81 16 97
1 47 100000 lmm/cheb 80 13 94
1 47 100000 jump 0 256 256
1 9999 100000 auto 0 162 162
1 9999 100000 lmm/pair 1365 8 1375
1 9999 100000 lmm/cheb 1334 6 1340
1 9999 100000 jump 0 159 159
1 47 100000000000 auto 85 23 107
1 47 100000000000 lmm/pair 82 26 108
1 47 100000000000 lmm/cheb 80 21 101
1 47 100000000000 jump 0 488171 488171
1 9999 100000000000 auto 1292 9 1301
1 9999 100000000000 lmm/pair 1263 10 1274
1 9999 100000000000 lmm/cheb 1264 9 1273
1 9999 100000000000 jump 0 296924 296924
2 3 100000000000 auto 4 4 8
2 3 100000000000 lmm/pair 4 6 10
2 3 100000000000 lmm/cheb 4 4 8
2 3 100000000000 scan/cheb 3 4 8
2 3 100000000000 scan/pair 3 6 9
2 3 100000000000 jump 0 9 9
4 3 100000000000 auto 5 12 17
4 3 100000000000 lmm/pair 13 18 31
4 3 100000000000 lmm/cheb 13 14 26
4 3 100000000000 scan/cheb 5 12 16
4 3 100000000000 scan/pair 5 16 21
4 3 100000000000 jump 0 19 19
~~~

Kalibrasyonda N=100000 için d=47 (H=77) ile d=9999 (H=10779) ayrıştı. İkinci durumda kısa doğrudan tarama kök hazırlığından ucuzdu. N=10¹¹ doğrulamasında her ikisinde de LMM avantajlıydı. (2,3) ve (4,3) küçük B örneklerinde tarama ucuzdu. Bu sınırlı örnekler 256 ve 5000 eşiklerini kesinleştirmez. Kısa ailelerde Chebyshev'in sabit hazırlığı JS'de (4,3) LMM üretiminde 11 yerine 12 µs aldı. Python'da aynı ailelerde 18 yerine 14 µs ölçüldü.

21 Python testi, 18080 ve tam koşuda 27788 JS karşılaştırması geçti. tests/hybrid.py her çifti iki dilde de karşılaştırır. Küçük aralıkta terimler toplanır. Büyük referans eski karesiz yedekle aynı bölünebilme özelliğine dayanır. Helium 151 ile file:// üzerinde 95 görünüm ve LMM işçisi kontrol edildi.

## Python yöntemlerinin süre karşılaştırması

Linux x86_64, Python 3.14.10. Süreler bir çağrı için mikrosaniye (µs) cinsindendir. Her yöntem bir kez ısıtıldı. Dokuz grupta çalışma sırası döndürüldü. Isınması 2 ms altında kalan yöntemlerde grup başına 20, diğerlerinde bir çağrı yapıldı. Tablolar grup ortalamalarının medyanını gösterir. Her çağrının sıralı çiftleri süre dışında tests/oracle/reference.py ile karşılaştırıldı. N = 100.000 için referans terimleri tek tek toplar. N = 10¹¹ için referans ile eski yedek aynı karesiz bölen özelliğini kullanır.

### Uçtan uca süreler (µs)

| (A, d, N) | Çift | Tam tarama | Filtre | Atlama | Otomatik | Otomatik seçim | Atlama / otomatik |
|---|---:|---:|---:|---:|---:|---|---:|
| (1, 47, 100000) | 8 | 17.388,46 | 238,00 | 235,63 | 87,30 | LMM | 2,70× |
| (1, 9999, 100000) | 1 | 18.120,65 | 145,78 | 143,94 | 146,73 | karesiz bölenler | 0,98× |
| (1, 47, 100000000000) | 17 | — | 510.609,88 | 512.278,11 | 103,16 | LMM | 4.965,98× |
| (1, 9999, 100000000000) | 3 | — | 300.829,68 | 300.118,39 | 1.326,25 | LMM | 226,29× |
| (2, 3, 100000000000) | 6 | — | 9,15 | 8,21 | 7,58 | tarama | 1,08× |
| (4, 3, 100000000000) | 17 | — | 19,78 | 16,80 | 14,23 | tarama | 1,18× |

Oran 1’in üzerindeyse otomatik yol daha kısa sürmüştür. İlk dört satırda filtre ve atlama aynı karesiz bölen yordamına geçer. Bu satırlardaki süre farkı modüler atlamanın etkisini ölçmez.

### Başlangıç bulma ve aile üretme seçenekleri (µs)

| (A, d, N) | Tarama + Pell | Tarama + Chebyshev | LMM + Pell | LMM + Chebyshev |
|---|---:|---:|---:|---:|
| (1, 47, 100000) | — | — | 92,61 | 87,44 |
| (1, 9999, 100000) | — | — | 1.256,83 | 1.255,45 |
| (1, 47, 100000000000) | — | — | 113,84 | 105,79 |
| (1, 9999, 100000000000) | — | — | 1.351,33 | 1.338,67 |
| (2, 3, 100000000000) | 8,82 | 7,14 | 9,14 | 7,41 |
| (4, 3, 100000000000) | 18,01 | 13,98 | 28,81 | 24,18 |

Satır içinde aynı üreticiyle başlangıç yöntemini, aynı başlangıç yöntemiyle üreticiyi karşılaştırın. Tüm süreler hazırlığı ve son doğrulamayı içerir. Çizgi, büyük N için tam taramanın veya B > 100.000 için başlangıç taramasının atlandığını gösterir.

- (1, 47, 100000) için LMM + Chebyshev 87,44 µs, karesiz bölenler 235,63 µs sürdü. LMM + Chebyshev bu girdide daha kısa sürdü.
- (1, 9999, 100000) için LMM + Chebyshev 1.255,45 µs, karesiz bölenler 143,94 µs sürdü. LMM + Chebyshev bu girdide daha uzun sürdü.
- (1, 47, 100000000000) için LMM + Chebyshev 105,79 µs, karesiz bölenler 512.278,11 µs sürdü. LMM + Chebyshev bu girdide daha kısa sürdü.
- (1, 9999, 100000000000) için LMM + Chebyshev 1.338,67 µs, karesiz bölenler 300.118,39 µs sürdü. LMM + Chebyshev bu girdide daha kısa sürdü.

Tekrar sayıları grup başınadır.

- (1, 47, 100000) için Tam tarama birer çağrı, kalanlar 20 çağrı.
- (1, 9999, 100000) için Tam tarama birer çağrı, kalanlar 20 çağrı.
- (1, 47, 100000000000) için Filtre, Atlama birer çağrı, kalanlar 20 çağrı.
- (1, 9999, 100000000000) için Filtre, Atlama birer çağrı, kalanlar 20 çağrı.
- (2, 3, 100000000000) için tüm yollar 20 çağrı.
- (4, 3, 100000000000) için tüm yollar 20 çağrı.

Yeniden üretmek için depo kökünde `python3 python/rapor.py` çalıştırın.

### Bulgular

- **Başlangıç yönteminin etkisi.** (4, 3, 10¹¹) için Chebyshev sabit tutulduğunda başlangıç taraması 13,98 µs, LMM 24,18 µs sürdü. Bu girdide yalnızca 20 çift y değeri denenir.
- **Üreticinin etkisi.** Aynı girdide başlangıç taraması sabitken Pell çarpımı 18,01 µs, Chebyshev 13,98 µs sürdü. (1, 9999, 100000) için LMM sonrasında 1.256,83 ve 1.255,45 µs ölçüldü. Tek sonuç veren bu örnekte iki süre birbirine çok yakındır. Küçük farklar için ölçüm belirsizliği ayrıca hesaplanmadı.
- **Üst sınırın etkisi.** A = 1 ve d = 9999 için N = 100.000 iken karesiz bölenler daha kısa sürdü. N = 10¹¹ olduğunda LMM + Chebyshev daha kısa sürdü. Karesiz bölenlerde her s için denenen k sayısı N ile artarken LMM’nin kök arama modülleri aynı kaldı.

## Önceki iki bölümlü arayüz ve yöntem karşılaştırması

Önceki ölçümler kendi dönemlerine aittir. [Yöntem seçim raporu](YONTEM_SECIM_RAPORU.md) güncel JS medyanlarını ve yol kimliklerini verir. `tests/regression/routes.cjs` biçimi, çözünürlük altı süreleri, karar ve gerekçe verilerini, dört yolun izlerini ve referans çiftlerini denetler. `tests/browser/demo.mjs` üç seçenek, iki bölüm, ileri/geri, hız, karşılaştırma, tahmin, çevrimdışı Worker, hesaplayıcı, yoğun çıktı ve geçersiz girişleri Helium'da kontrol eder. B > 100.000 olan üçüncü örnekte filtre ve atlama süreleri ölçülmez. Önceki üç bölümlü görsel test sayıları bu yapıyla karşılaştırılmamalıdır.

## Önceki karşılaştırma paneli · 30 Aralık 2026

Helium/Chromium 151.0.7922.71 ile çevrimdışı `file://` testinde Playwright, kontrol panelinin, düğmelerin, kaydırıcının, hız seçicinin ve çubukların dış sınırlarını `getBoundingClientRect()` ile ölçtü. Her ekran boyutunda başlangıca göre x, y, genişlik ve yükseklik farklarının en büyüğü **0 CSS piksel** oldu. Kabul sınırı 0,5 CSS pikseldi.

| Görünüm | En büyük fark (CSS px) |
|---|---:|
| Mobil 320×568 ve 390×844 | 0 |
| Tablet 768×1024 | 0 |
| Projektör 1024×768 ve aynı boyutta tam ekran | 0 |
| Masaüstü 1366×768, 1920×1080 ve 3840×2160 | 0 |

Gerçek oynatma, duraklatma ve zaman çizelgesinde başa, ortaya ve sona geçişler üç örnekte de denendi. Her sayaç değerinin gerçek kayıtlarda bulunması garanti edilmediğinden ayrıca yalnız test sırasında 1.000 işlemlik bir kayıt kullanıldı. Bu kayıtta 9 → 10, 99 → 100, 999 → 1.000, %9,9 → %10,0, %99,9 → %100, durum metni ve bilimsel gösterimin üs değişimleri sınandı. Bu kayıt performans ölçümüne katılmadı.

Çubuklar 16 px yüksekliğinde. Ortak saat ölçülen medyan sürelere göre ilerler. Doluluk, o ana kadar kaydedilen işlem sayısının ilgili yöntemin kendi toplamına oranıdır. Büyük örnekte brute force süresi tahmindir ve sayaç 90.000 örnek indisi kapsar. Kaynak sınırını aşan yöntemler tamamlanmış gibi gösterilmez.

## Sürüm 2 deneyleri · 30 Aralık 2026

Yukarıdaki performans tabloları önceki koşulara aittir. [Seçim optimizasyonu](YONTEM_SECIM_OPTIMIZASYON_RAPORU.md) ve [bir saatlik doğrulama](KAPSAMLI_TEST_RAPORU.md) güncel kaynakları, karar kapılarını, ölçüm sayısını ve dışarıda kalan denemeleri açıklar. Çalıştırma için [benchmark kılavuzunu](benchmark/HOW_TO_TEST.md) kullanın.

Doğrulanan motor `dc60e89` sürümüdür. `python3 tests/judge.py --full` 27.788 bağımsız referans vakasını geçti. `python3 tests/hybrid.py` ve `python3 tests/benchmark_cross.py` geçti. İkinci betik 400 girdide 2.170 farklı çalıştırmayı kontrol etti. Python'da 21 matematik ve 6 deney paketi testi, Bun tip denetimi, klasik JS üretimi, statik derleme, JS testleri ve çevrimdışı Playwright denetimleri iki tur geçti. Helium 151.0.7922.71 her turda 59 görünüm açtı. Kontrol çubuğu ve ilerleme çubuklarında ölçülen azami değişim 0 CSS piksel oldu.
