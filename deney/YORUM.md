# Kare toplamlar için üç saatlik sınır deneyinin yorumu

**450.808 kaydın 438.973’ünde iki uygulamanın ürettiği bütün çözüm çiftleri referansla eşleşti.** 11.812 kayıtta büyük bir kapalı ailenin kesin adedi ve altı satırı denetlendi. 23 sınır dışı giriş her iki uygulamada reddedildi. Uyuşmazlık ve zaman aşımı kaydedilmedi. Bu sonuçlar denenmiş girdileri kapsar. Her olası katsayı ve üst sınır için deneysel bir garanti vermez.

[Ham CSV ve koşu bilgileri](sonuclar/ham.zip) · [TÜBİTAK tablosu](sonuclar/TUBITAK.csv) · [Süreler](sonuclar/sure.csv) · [İşlem sayaçları](sonuclar/islem.csv) · [Referans ayrımı](sonuclar/kapsam.csv) · [Yöntemler](../yontem_fark.md)

## Rapor için betimsel istatistikler

**Tablo 1. Python otomatik çözücüsünün tüm çiftleri karşılaştırılan girdilerdeki süre dağılımı.** Süreler ms cinsindedir. Her gözlem bir girdi kaydının yedi ölçüm grubu içindeki medyanıdır. SS örnek standart sapmasını, P95 ve P99 sırasıyla yüzde 95 ve 99 dilimlerini gösterir. Girdilerin özellikleri yöntemler arasında farklıdır. En küçük satır ortalamasıyla genel bir hız sıralaması yapılamaz.

| Otomatik yol | Kayıt | Ortalama | Medyan | SS | P95 | P99 |
|---|---:|---:|---:|---:|---:|---:|
| Artan · karesiz bölenler | 68.464 | 1,772 × 10⁻¹ | 9,643 × 10⁻² | 1,925 × 10⁻¹ | 5,895 × 10⁻¹ | 8,736 × 10⁻¹ |
| Azalan · karesiz bölenler | 24.608 | 2,436 × 10⁻² | 2,056 × 10⁻² | 1,551 × 10⁻² | 5,292 × 10⁻² | 7,992 × 10⁻² |
| Azalan · kısa tarama | 25.802 | 1,606 × 10⁻³ | 1,199 × 10⁻³ | 1,466 × 10⁻³ | 3,350 × 10⁻³ | 9,726 × 10⁻³ |
| Karesel toplam | 29.118 | 1,677 × 10⁻³ | 1,577 × 10⁻³ | 4,423 × 10⁻⁴ | 2,591 × 10⁻³ | 3,269 × 10⁻³ |
| LMM ve Chebyshev | 176.142 | 1,237 × 10⁰ | 8,050 × 10⁻¹ | 1,724 × 10⁰ | 3,637 × 10⁰ | 6,588 × 10⁰ |
| Negatif toplamları eleme | 25.024 | 7,485 × 10⁻⁴ | 7,202 × 10⁻⁴ | 1,169 × 10⁻⁴ | 9,194 × 10⁻⁴ | 1,144 × 10⁻³ |
| Sabit dizi | 13.509 | 7,486 × 10⁻² | 1,521 × 10⁻³ | 2,597 × 10⁻¹ | 6,988 × 10⁻¹ | 1,315 × 10⁰ |
| Çarpan çiftleri | 28.122 | 7,849 × 10⁻¹ | 7,349 × 10⁻¹ | 5,655 × 10⁻¹ | 1,770 × 10⁰ | 2,156 × 10⁰ |
| Çift y ve Chebyshev | 48.184 | 3,504 × 10⁰ | 9,370 × 10⁻¹ | 9,413 × 10⁰ | 2,149 × 10¹ | 6,333 × 10¹ |
| Bütün girdiler | 438.973 | 9,628 × 10⁻¹ | 1,385 × 10⁻¹ | 3,468 × 10⁰ | 3,296 × 10⁰ | 1,100 × 10¹ |

**Sözel yorum.** Tam kontrol yapılan 438.973 kayıtta ortalama süre 9,628 × 10⁻¹ ms, medyan 1,385 × 10⁻¹ ms ölçüldü. Yüksek maliyetli az sayıdaki girdi ortalamayı yukarı çekti. Tam olarak N = 10¹⁰⁰⁰ olan 25.186 tam kontrolde medyan 6,521 × 10⁻¹ ms, ortalama 4,139 × 10⁰ ms, P95 2,209 × 10¹ ms, P99 6,534 × 10¹ ms oldu. Aynı N’de 1.260 kapalı aile kısmi denetimle ayrı tutuldu.

5 × 10¹ ms’yi aşan 497 vaka medyanı görüldü. Bunların 496’sı çift y, biri LMM yolundaydı. 328’i tam üst sınırdaydı. Bunlar zaman aşımı değildir. En uzun vaka medyanı 2,252 × 10² ms oldu. Bu bulgular Python’a aittir. Tarayıcı için ayrı [ölçüm](tarayici-sure.csv) ve [işlem tabloları](tarayici-islem.csv) kullanılır.

## Hangi uç durum neden oluşuyor?

| Girdi ya da kayıt | Neden | Denetim ve sonuç |
|---|---|---|
| A = 2, d = 3, N = 10¹⁰⁰⁰ | 2⁵³ sonrasında kayan noktalı indisler komşu tamsayıları ayıramayabilir. 10¹⁰⁰⁰ bir sonlu JavaScript Number olarak temsil edilemez. | Giriş ve geri dönüş tamsayı aritmetiğiyle işlendi. 502 çiftin tamamı karşılaştırıldı. |
| A = 1, d = 47, N = 10¹⁰⁰⁰ | Büyük bir y üst sınırını tek tek gezmek pahalıdır. Başlangıçlar bütün ilkel sınıflardan toplanmalıdır. | 14 modüler kök ve 119 PQa adımıyla bulunan ailelerden 1.508 çift çıktı. Hepsi referansla eşleşti. |
| A = −2, d = 1, N = 4 ve 5 | Üst x değeri önce mutlak q’dan küçük, sonra ona eşit olur. Negatif toplamı sıfırla karıştıran bir sınır n = 5’i kaybeder. | İlk aralık boştur. İkincide (5,0) korunur. Bu ayrımın tarayıcı açıklaması ders bölümündedir. |
| A = 4, d = −1, N = 100 | İlk negatif terim toplamı hemen negatif yapmaz. Altıncı terim −1 iken toplam 9’dur. | İndisler 1, 3, 6, 8 ve 9’dur. Dokuzuncu toplam 0, sonrakiler negatiftir. |
| A = 10.000, d = −1, N = 10¹⁰⁰⁰ | Pozitif veya sıfır toplamlı ön bölüm en çok 20.001 indis içerir. | Karesiz bölenlerle 464 indis sınandı ve 27 çözüm bulundu. Son çift (20.001,0) korundu. |
| A = 4, d = 8, N = 10¹⁰⁰⁰ | Sₙ = 4n². Her indis çözümdür. Python’un yerleşik dizi uzunluğu da bellek de tüm satırları taşıyamaz. | Kesin adet N, son çift (N,2N). Adet ve altı satır kontrol edildi. Tüm satırlar üretilmedi. |
| Kayıt 91.131, A = −7.703, d = 1, N = 10¹⁰⁰⁰ | 27 aile, 35.143 çözüm ve 35.116 bağıntı adımı vardır. Büyük çarpımlar ile bütün çıktıların doğrulanması zaman alır. | 15.407 çift y denemesi ve 2,252 × 10² ms medyan. Sayaçlardan tek tek işlemlerin süre payı çıkarılamaz. |
| Kayıt 358.465, A = −8.951, d = 9.818, N = 9.007.199.254.741.047 | Az sonuç, aramanın kısa olmasını gerektirmez. 944 kök ve 115.674 PQa adımı ölçüldü. | 25 çözüm ve 5,443 × 10¹ ms medyan. Bu örnekte Chebyshev yinelemesi çalışmadı. |

Uç kayıtlar [sabit adaylar](sonuclar/sabit.csv), [her yolun en uzun gözlemi](sonuclar/uc-sureler.csv), [Bun sınır testleri](../tests/limits.test.ts) ve [tarayıcı kontrolleri](../tests/browser/limits.mjs) ile incelenebilir. Eski N üst sınırı 10¹¹ idi. Yeni sınır 10¹⁰⁰⁰, yani eskisinin 10⁹⁸⁹ katıdır. Girdi aralığındaki artış bir süre kazancı değildir. A ve d sınırları ±10.000 olarak kaldı.

## Azalan dizilerde yöntem değişikliği

T = min(N, max(0, 1 + ⌊2A/|d|⌋)) son olası indisi verir. 2Sₙ = n(dn+q) ve n pozitif olduğundan dn+q sıfıra eşitken de çözüm mümkündür. Mevcut karesiz bölenler kuralı d’nin işaretinden bağımsızdır. n = sk² için s karesizse her çözümde s, |2q|’yu böler. Böylece kalan adayların dışında çözüm olamaz. q = 0 önce kapalı formda çözülür.

İlk 120 girdide iki mevcut yolu eşleştirdik. T ≥ 96 olan 52 girdinin tamamında iki ortamda da karesiz bölenlerin medyanı daha küçüktü. Bu gözleme dayanarak geçişi 96’da sabitledik. Daha sonra farklı A ve d çiftleriyle, tohum 960031 kullanarak 192 ek kontrol yaptık. T ≥ 96 olan 128 girdinin tamamında gözlenen süre sırası korundu. T &lt; 96 için Python’da 64 vakadan 52’sinde, Node.js’te 64’ünde karesiz yol daha kısa sürdü. 96 her makine ve her girdi için en iyi kesim noktası olarak yorumlanamaz.

**Tablo 2. Yeni katsayılarla karşılaştırma, T ≥ 96.** Her girdi için 15 grup medyanı kullanıldı. Eşli hız oranı aynı girdide doğrusal tarama süresinin karesiz tarama süresine bölümüdür. Son sütun bu 128 oranın medyanıdır. Sütun medyanlarını birbirine bölmek farklı bir özet verir.

| Ortam | Kayıt | Doğrusal medyan, ms | Karesiz medyan, ms | Eşli medyan oran |
|---|---:|---:|---:|---:|
| Python | 128 | 3,335 × 10⁻² | 1,146 × 10⁻² | 3,021 × 10⁰ kat |
| Node.js | 128 | 1,029 × 10⁻¹ | 1,962 × 10⁻² | 4,464 × 10⁰ kat |

[İlk Python](azalan.csv) · [İlk Node.js](azalan-js.csv) · [Kontrol Python](azalan-kontrol.csv) · [Kontrol Node.js](azalan-kontrol-js.csv) · [Özet](sonuclar/TUBITAK_azalan.csv)

Python deneyi iki tarama işlevini, Node.js deneyi zorlanmış iki çözücü çağrısını ölçer. Sıra gruplar arasında değiştirilir. Bu ayrı deneylerde saklanan süreler girdi başına medyanlardır. Tek tek grupların süreleri bu dört CSV’de bulunmaz. Ortamlar arasında mutlak hız kıyaslaması veya istatistiksel anlamlılık iddiası yapılmaz.

Tarayıcıdaki 17. örnekte (10.000, −1, 100.000) doğrusal ve karesiz yolların medyanları sırasıyla 7,765 × 10⁰ ve 1,830 × 10⁻¹ ms oldu. Oran yaklaşık 4,242 × 10¹ kattır. Bu sonuç yalnız bu örnek ve referans bilgisayar içindir. (1,1,100.000.000) örneğinde aynı çift y başlangıcıyla Chebyshev, Pell çarpımı sayısını 13’ten 1’e indirdi. Buna karşılık 11 bağıntı adımı çalıştı ve süre bantları örtüştü. Bu örnekte belirgin süre kazancı çıkaramayız.

## Yöntem ve yeniden üretim

- [Ölçülen sürüm](https://github.com/PikaMutless/pell-terminal/commit/ee5f18c74190e822d3ccbada855ddce5ecc96e6a) üzerinde Python 3.14.10, Node.js 26.15.1, Linux x86-64 ve Intel Core Ultra 7 155U kullanıldı. Ayrı [tarayıcı ölçümü](../src/data/demo-benchmarks.json) Chromium 151.0.7922.71 üzerinde [fa049f8](https://github.com/PikaMutless/pell-terminal/commit/fa049f80c88f87d5e3fc46dab92b58c4eb28739c) kaynaklarıyla alındı. Bun 1.5.0 ile derleme ve sınır testleri yapıldı.
- Önce 640 kayıtlık kısa deneme yapıldı. Bu kayıtlar üç saatin sonuçlarına katılmadı. Ana koşu 31 Aralık 2026 15.41.12 ile 18.42.22 arasında Türkiye saatine göre kaydedildi. Süre sınırını yöneten monoton sayaç 10.800,444 saniye, Python sürecinin işlemci sayacı 10.297,165 saniye ölçtü. Takvim süresiyle monoton sayaç farklıdır. Koşu süresi referans, aktarım ve kayıt işlerini de kapsar.
- İlk 586 girdi sabit sınır ve komşuluk kontrolleridir. Ardından 18 koşul grubu sırayla işlenir. Her kayıtta tohum 31122026 + kayıt numarasıdır. 450.808 kayıtta **400.424 farklı (A,d,N)** vardır. Tekrarlanan girdiler dahil her ölçüm kaydı özet içinde eşit ağırlık alır. Bu örneklem site trafiğini temsil etmez.
- Yalnız Python otomatik çözüm süresi için `perf_counter_ns` kullanıldı. Seçici, aritmetik ve üretim içi denetimler dahildir. Isınma ve toplu tekrar sayısının belirlenmesi, Python ve JavaScript sonuçlarının referansla karşılaştırılması, sayaçlar ve dosya yazımı süre dışındadır. Grup denemesi 3 × 10⁻¹ ms’yi bulana veya 2.048 çağrıya ulaşana kadar grup büyür. 3.155.495 zamanlı grupta toplam 251.159.657 çağrı yapıldı. Her kayıtta yedi grup süresi çağrı sayısına bölünerek ms cinsinden saklandı.
- Sayaçlar ayrı bir Python geçişinde toplandı. `cf` temel birim yakınsaklarını, `scan_y` çift y denemelerini, `H` ilk kalıntıları, `roots` kökleri, `pqa` durum adımlarını, `families` başlangıçları sayar. `pell` ileri veya geri çarpım işlevi çağrılarını, `modular` uygunluk testlerini, `cheb` bağıntı güncellemelerini gösterir. `checks` doğrudan sınanan indisleri, `factors` çarpan denemelerini, `sum` kısmi toplam işlevini, `isqrt` izlenen tam kök çağrılarını sayar. `candidates` ailelerde iç n = 0’ı da içerebilir. Farklı iş türleri toplu puana dönüştürülmedi.
- [Referans](referans.py) 100.491 kayıtta terimleri sırayla topladı. 42.622 kayıtta formülün bütün çiftleri üretildi. 295.860 kayıtta n = sk² üzerinden t² − 2dk² = 2q/s denklemiyle ayrı üretim yapıldı. Referansın karesiz ayrışım ve sürekli kesir dayanakları ana çözücüyle kısmen ortaktır. Bu sonuçlar matematiksel çapraz kontroldür. Her tam karşılaştırmada sayı, sıra, tekrar, sınırlar, asıl denklem ve norm denetlendi.
- Kısmi ailelerde adet ve sıfır tabanlı 0, 1, ⌊adet/3⌋, ⌊adet/2⌋, adet−2, adet−1 sıraları karşılaştırıldı. 23 ret ve kısmi kontroller tam başarı oranının dışında tutuldu. Kayıt başına süre sınırı 45 saniyeydi. [Sorunlar tablosu](sonuclar/sorunlar.csv) yalnız başlık içeriyor. İşçi tarayıcıda iptal edilebilir. Kesinti boş çözüm kümesi sayılmaz.
- Örnek ekranında her yol için 31 grubun medyanı kullanılır. Bant, çağrı başına saat çözünürlüğü ile medyandan mutlak sapmaların medyanının iki katından büyük olanıdır. Bant bir güven aralığı değildir. Üç brute force satırında 90.000 indis örneklenmiştir. CSV’de yalnız bu blokların süresi vardır. Başka yöntemlerin süreleri örnekle büyütülmez. Başka işlemlerle aynı bilgisayarı paylaşmak, saat frekansı ve çalışma sırası ölçümleri etkileyebilir.

### Dosyaların kullanımı

[Koşu sayıları](sonuclar/kosu.csv) ve [TÜBİTAK tablosu](sonuclar/TUBITAK.csv) Word’e doğrudan aktarılabilecek başlıklara sahiptir. CSV’ler UTF-8 BOM ve virgül ayırıcısı kullanır. Uzun sayıların elektronik tabloda yuvarlanmaması için N, B ve solutions sütunlarını **metin** olarak içe aktarın. Ham arşivde `durum.json` ve `ham.csv` bulunur. Boş bir dizinde tabloları yeniden üretmek için depo kökünde çalıştırın.

```sh
python3 deney/ozet.py deney/sonuclar/ham.zip --output yeniden
```

Yeni koşu ve doğrulama komutları [README](../README.md) içindedir. Azalan diziyi tekrar ölçmek için önce `python3 deney/azalan.py`, sonra `node deney/azalan.mjs` çalıştırın. Doğrulama kümesi için aynı iki komuta `--kontrol` ekleyin. Bu komutlar ilgili ölçüm dosyalarını yeniler. Arşivdeki ölçümleri korumak için ayrı bir çalışma kopyası kullanın.
