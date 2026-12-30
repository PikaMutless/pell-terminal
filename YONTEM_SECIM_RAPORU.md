# Pell Terminal · Çözüm yöntemi seçimi

| Yol | Koşul ya da çalışma biçimi | Ölçek (aritmetik işlem) | Temel ödünleşim |
|---|---|---|---|
| Sabit dizi | d = 0 | O(√∣A∣) | Kare çarpan ayrıştırması gerekir, satırlar doğrudan üretilir |
| Karesel toplam | d ≠ 0 ve q = 0 | O(1) | A kare ise bütün indisler, aksi halde boş |
| Azalan dizi | Önceki dallar geçildi, d < 0 | O(L) | Negatif kuyruğu eler, ilk L toplamı sınar |
| Negatif toplamlar | d > 0, X < ∣q∣ | O(1) | Sonuç doğrudan boş |
| Çarpan çiftleri | D = t² | O(∣q∣) | Sonlu çarpan denemeleri, yalnız kare D |
| Çift y taraması | B ≤ 32 veya maliyet seçimi | O(B) | Kök hazırlığı az, büyük B pahalı |
| LMM 3 | B > 32 ve maliyet seçimi | O(R + H + P + W) | Büyük B’yi taramaz, kök ve büyük sayı maliyeti var |
| Karesiz bölenler | Maliyet kuralı, PQa bütçesi veya eski sınır | O(∣q∣ + K) | Tam yedek, N ile büyür |
| Klasik Pell + modüler filtre | Yarış, B ≤ 100.000 | O(B + F) | Her noktayı gösterir, uygunsuzları da üretir |
| Pell + modüler atlama | Yarış, B ≤ 100.000 | O(B + a + J) | İki fazı sınar, tek uygun fazda sıçrar |
| Çift y + atlama + Pell | Zorlanmış, B ≤ 100.000 | O(B + a + J) | Parite taramayı kısaltır, tam çarpımlar sürer |
| LMM + atlama + Pell | Zorlanmış, PQa bütçesi içinde | O(R + H + P + W + a + J) | Tarama yerine kök arar, tam çarpımlar sürer |
| Çift y veya LMM + atlama + Chebyshev | Otomatik Pell aileleri | Başlangıca ek O(a + J) | Aile başına hazırlık, devamında iki skaler bağıntı |
| Standart LMM + atlama + Chebyshev | Deney, çift q | LMM maliyeti R = ∣q∣ ile | Parite etkisini ayırır, ek kökler çıkabilir |
| Geniş çift y + atlama + Chebyshev | Deney, 100.000 < B ≤ 1.000.000 | O(B + a + J) | Normal sınırın ötesini ölçer, daha çok kök sınar |
| Brute force | Karşılaştırma | O(N) | Basit referans, büyük aralıkta örnekleme |

Bu raporda “çift y” ifadesi 0, 2, 4, … değerlerini anlatır. “Aday” son kontrole giren indis, “aile” aynı başlangıçtan ardışık birim çarpımlarıyla üretilen dizidir. Chebyshev 1 ailenin **üretim** adımıdır. Bu adım LMM dışında küçük aralık taramasıyla da kullanılabilir.

## Karar ağacı

Web için sıralama `pell-base.js` içindeki `coz → cozumYolu` fonksiyonlarını izler. Girdi alanı |A|, |d| ≤ 10.000 ve 1 ≤ N ≤ 10¹¹. Sₙ = n(dn + q)/2, q = 2A − d, D = 2d, x = Dn + q, y = 2m, X = DN + q. Böylece x² − Dy² = q². Sıfır geçerli bir karedir.

1. d = 0 veya q = 0 ise kapalı form. İkisi de sıfırsa karar etiketi sabit dizidir.
2. d < 0 ise azalan dizi.
3. X < ∣q∣ ise negatif toplamlar.
4. D kare ise çarpan çiftleri.
5. Kalan dalda u² − Dv² = 1 temel birimi ve B = min(v∣q∣, ⌊√(4Sₙ)⌋ + 1) hesaplanır. Burada karekökün içindeki toplam N’inci toplamdır.
   - Yarışta zorlanan klasik filtre ve atlama için B > 100.000 ise o satırı durdur. Eski legacy kipinde aynı eşik karesiz bölenlere götürür.
   - Adaptif sürüm 2 önce B ≤ 32 ise tarama yapar. Diğer durumlarda R = ∣q∣/gcd(2,q) hesaplanır. B ≤ 100.000 ve B ≤ 3R ise tarama (maliyet B), aksi halde LMM (maliyet 3R) planlanır. Maliyet > 12⌊√N⌋ ise başlangıç üretmeden karesiz bölenlere dönülür. Sürüm 1 deney seçeneği B ≤ 256 tarama, B > 100.000 ve ∣q∣ > 5.000 ve N ≤ 100.000 karesiz kuralını korur.
   - Çift y taramasını ya da LMM’yi çalıştır. Bir sonraki PQa adımı 200.000 bütçesini aşacaksa otomatik kipte eksik aileleri at ve karesiz bölenlerle baştan çöz. Zorlanmış LMM hatayı bildirir.
   - Her aileye modüler atlama uygula. Varsayılan üretici Chebyshev, deney seçeneği doğrudan Pell çarpımıdır. Son çiftleri doğrula ve sırala.

Sıfır, işaret, kare ve norm koşulları matematikseldir. 32, 3 ve 12 deneysel katsayılardır. Tarama üst sınırı ile PQa bütçesi kaynak korumasıdır. Tek bir makinedeki ölçüm bu sabitleri evrensel olarak en iyi yapmaz. Web ve Python hybrid aynı karar sırasını kullanır. Python komut satırında varsayılan jump korunur. Python brute özel yoğun dizilerde belleği sınırlamak için sonuçları aritmetik temsille karşılaştırır.

## Doğrulanan seçimler ve ekrandaki gerekçeler

Bu bölümdeki süreler sürüm 2’nin önceki Node.js deneyinden korunmuştur. Yeni tarayıcı ölçümleri [demo raporundadır](DEMO_BENCHMARK_RAPORU.md). Karar, örnekler ve açıklamalar güncel kodla yeniden sınanır. (1,9999,100001) için LMM satırı version=1 seçeneğidir. default üretici seçeneğinin atlandığını gösterir. filter, jump, legacyLimit, pair ve küçük B’de LMM satırları deney kipleridir. budget için sınır testte sıfıra indirilmiştir.

| Karar | Gerçek yol | A, d, N | Çift | Medyan | Kısa açıklama |
|---|---|---|---:|---:|---|
| constant:default | Kapalı form | 9, 0, 100 | 10 | 8,637 × 10⁻⁴ ms | d = 0 olduğu için Sₙ = 9n eşitliği doğrudan çözüldü. |
| square:default | Kapalı form | 1, 2, 100 | 100 | 1,455 × 10⁻³ ms | q = 0 olduğu için Sₙ = 1n² eşitliği doğrudan çözüldü. |
| decreasing:default | Azalan dizi | 4, -1, 100 | 5 | 1,481 × 10⁻² ms | d = -1 olduğundan pozitif indislerde yalnız ilk 9 toplamın kontrolü gerekiyor. |
| negative:default | Negatif toplamlar | -5, 1, 3 | 0 | 8,133 × 10⁻⁴ ms | Son x = -5 < &#124;q&#124; = 11 olduğu için aralıktaki tüm toplamlar negatif. |
| factor:default | Çarpan çiftleri | 7, 8, 1000 | 0 | 2,765 × 10⁻³ ms | D = 16 = 4² olduğundan (x − 4y)(x + 4y) = 36 denkleminin çarpanları denendi. |
| scan:default | Çift y taraması + modüler atlama + Chebyshev | 2, 3, 1000 | 2 | 1,142 × 10⁻² ms | B = 2 ≤ 32 için 1 çift y değeri incelendi. 1 aileden 3 aday üretildi. |
| scan:default | Çift y taraması + modüler atlama + Chebyshev | 4, 3, 100000 | 8 | 2,348 × 10⁻² ms | B = 10 ≤ 32 için 5 çift y değeri incelendi. 3 aileden 9 aday üretildi. |
| lmm:default | LMM + modüler atlama + Chebyshev | 1, 47, 100000000 | 13 | 2,28 × 10⁻¹ ms | B = 9.947.880, R = 45 için tahmini maliyet 135 ≤ 120.000 (12⌊√N⌋) ve B > 3R olduğu için 14 kök ve 119 PQa adımı incelendi. 15 aileden 13 aday üretildi. |
| legacyLimit:default | Karesiz bölenler | 1, 47, 100000000 | 13 | 5,322 × 10¹ ms | Eski yolda B = 9.947.880 > 100.000 olduğu için doğrudan indisler sınandı. |
| cost:default | Karesiz bölenler | 1, 9999, 100000 | 1 | 9,938 × 10⁻¹ ms | B = 699.790, R = 9.997 için tahmini maliyet 29.991 > 3.792 (12⌊√N⌋) olduğu için 712 indis doğrudan sınandı. |
| budget:default | Karesiz bölenler | 1, 47, 100000000 | 13 | 5,256 × 10¹ ms | LMM için 0 PQa adımı sınırına ulaşıldı. Kısmi liste atılıp 38.966 aday doğrudan sınandı. |
| filter:default | Pell + modüler filtre | 2, 3, 1000 | 2 | 1,166 × 10⁻² ms | B = 2 başlangıç değeri tarandı ve her Pell noktası sınandı. |
| jump:default | Pell + modüler atlama | 2, 3, 1000 | 2 | 8,801 × 10⁻³ ms | B = 2 başlangıç değeri tarandı ve uygun olmayan fazlar atlandı. |
| lmm:default | LMM + modüler atlama + Chebyshev | 2, 3, 1000 | 2 | 9,43 × 10⁻³ ms | B = 2 (zorlanmış seçim) için 0 kök ve 0 PQa adımı incelendi. 1 aileden 3 aday üretildi. |
| scan:pair | Çift y taraması + modüler atlama + Pell | 2, 3, 1000 | 2 | 1,009 × 10⁻² ms | B = 2 ≤ 32 için 1 çift y değeri incelendi. 1 aileden 3 aday üretildi. |
| jump:default | Pell + modüler atlama | 4, 3, 100000 | 8 | 2,406 × 10⁻² ms | B = 10 başlangıç değeri tarandı ve uygun olmayan fazlar atlandı. |
| filter:default | Pell + modüler filtre | 4, 3, 100000 | 8 | 2,275 × 10⁻² ms | B = 10 başlangıç değeri tarandı ve her Pell noktası sınandı. |
| lmm:default | LMM + modüler atlama + Chebyshev | 1, 47, 100000 | 8 | 1,926 × 10⁻¹ ms | B = 969.532, R = 45 için tahmini maliyet 135 ≤ 3.792 (12⌊√N⌋) ve B > 3R olduğu için 14 kök ve 119 PQa adımı incelendi. 13 aileden 8 aday üretildi. |
| lmm:default | LMM + modüler atlama + Chebyshev | 1, 9999, 100001 | 1 | 7,462 × 10⁻¹ ms | B = 699.790 > 256 için 8 kök ve 64 PQa adımı incelendi. 5 aileden 1 aday üretildi. |
| cost:default | Karesiz bölenler | 1, 9999, 100001 | 1 | 1,016 × 10⁰ ms | B = 699.790, R = 9.997 için tahmini maliyet 29.991 > 3.792 (12⌊√N⌋) olduğu için 712 indis doğrudan sınandı. |
| scan:default | Çift y taraması + modüler atlama + Chebyshev | 100, 1, 10000 | 9 | 1,536 × 10⁻¹ ms | B = 398, R = 199 için tahmini maliyet 398 ≤ 1.200 (12⌊√N⌋) ve B ≤ 3R olduğu için 199 çift y değeri incelendi. 3 aileden 10 aday üretildi. |
| lmm:default | LMM + modüler atlama + Chebyshev | 1, 9999, 100000 | 1 | 6,059 × 10⁻¹ ms | B = 699.790 (zorlanmış seçim) için 8 kök ve 64 PQa adımı incelendi. 5 aileden 1 aday üretildi. |
| lmm:pair | LMM + modüler atlama + Pell | 1, 47, 100000000 | 13 | 1,768 × 10⁻¹ ms | B = 9.947.880, R = 45 için tahmini maliyet 135 ≤ 120.000 (12⌊√N⌋) ve B > 3R olduğu için 14 kök ve 119 PQa adımı incelendi. 15 aileden 13 aday üretildi. |
| legacyLimit:default | Karesiz bölenler | 1, 47, 100000 | 8 | 1,711 × 10⁰ ms | Eski yolda B = 969.532 > 100.000 olduğu için doğrudan indisler sınandı. |
| scan:pair | Çift y taraması + modüler atlama + Pell | 4, 3, 100000 | 8 | 2,019 × 10⁻² ms | B = 10 ≤ 32 için 5 çift y değeri incelendi. 3 aileden 9 aday üretildi. |
| legacyLimit:default | Karesiz bölenler | 1, 9999, 100000 | 1 | 9,647 × 10⁻¹ ms | Eski yolda B = 699.790 > 100.000 olduğu için doğrudan indisler sınandı. |
| lmm:pair | LMM + modüler atlama + Pell | 2, 3, 1000 | 2 | 9,098 × 10⁻³ ms | B = 2 (zorlanmış seçim) için 0 kök ve 0 PQa adımı incelendi. 1 aileden 3 aday üretildi. |
| brute:default | Brute force | 2, 3, 1000 | 2 | 1,278 × 10⁰ ms | Her indis sırayla sınanır. |


## Önceki Node.js ölçümünde farklar

**Üçüncü örnek** için eski otomatik yol 5,322 × 10¹ ms, adaptif LMM + Chebyshev 2,28 × 10⁻¹ ms sürdü. İkisinde de aynı 13 çift çıktı. Bu, karesiz bölenlerden LMM’ye geçişi ve üretici değişimini birlikte ölçer. Başlangıç yöntemi LMM’de sabitken doğrudan Pell çarpımı 1,768 × 10⁻¹ ms sürdü. Dolayısıyla bu ölçümde Chebyshev eklemek daha uzun sürdü. Tek çalıştırma dizisiyle küçük farklara istatistiksel anlam yüklenemez.

**İkinci örnekte** B = 10. Klasik filtre 2,275 × 10⁻² ms, klasik atlama 2,406 × 10⁻² ms, adaptif yol 2,348 × 10⁻² ms sürdü. Tamamı sekiz çift buldu. Bu örneğin amacı üç ayrı ailenin korunmasıdır.

**Maliyet kuralı** (1, 9999, 100000) girdisinde doğrudan yolu seçti. Bu koşuda zorlanmış LMM daha kısa sürdü. Eşiklerin yeniden kalibrasyonunda bu örnek dikkate alınmalıdır.

## Yöntemlerin işleyişi

Aşağıdaki maliyetler bir tamsayı aritmetiği, kök, bölme ve karşılaştırmayı birim maliyetle, sözlük işlemlerini beklenen sabit maliyetle sayar. Çıktının sıralanması gerekiyorsa k çift için O(k log k) eklenir. Pell yollarına temel birim için sürekli kesir adımı sayısı U eklenir. Büyük tamsayıların bit maliyeti özellikle büyük birimlerde artar. Bu nedenle adım sayıları süreye bire bir çevrilemez.

### Doğrudan dallar

- **Sabit dizi**. d = 0 ve A > 0 için A = sr², s karesiz. n = sj² ve m = srj. Kare çarpan ayırma O(√∣A∣), satır erişimi O(1). A = 0 için tüm indisler, A < 0 için boş liste elde edilir. Büyük çıktı sayfalanır. Webde public/dizi.js içindeki duzenliSonuc ve satir, Python’da sabit_veya_kare karşılığı kullanılır.
- **q = 0**. Sₙ = An². A kareyse m = n√A, diğer durumlarda pozitif n çözümü yoktur. Tek kök testi yeterlidir. Her iki kapalı formda Pell hazırlığı gereksizdir.
- **Azalan dizi**. d < 0 için L = max(0,min(N,⌊1 + 2A/(−d)⌋)). Daha sonra toplam negatiftir. indisleriTara ilk L terimi tek tek sınar. Sınırdaki sıfır korunur. L büyükse her testin maliyeti ödenir.
- **Negatif toplamlar**. d > 0 iken dn + q artar. X < ∣q∣ son toplamın negatif olduğunu gösterir. Eşitlikte sıfır mümkün olduğu için karşılaştırma katıdır. cozumYolu burada boş döner.
- **Çarpan çiftleri**. D = t² için (x−ty)(x+ty) = q². carpanCiftleri küçük çarpanı 1’den ∣q∣ değerine kadar dener. Toplamın çift ve farkın 2t ile bölünebilir olması gerekir. Sonsuz birim aramaz. d = 0 ve q = 0 daha önce ayrılmıştır.

### Başlangıç noktaları

Pozitif kare olmayan D için temelCozum sürekli kesirle u,v bulur. T(x,y) = (ux+Dvy,vx+uy). T tersinde y′ = uy−vx. Norm eşitliğinden y ≥ v∣q∣ iken y′ ≥ 0 elde edilir. İleri yönde x büyür. Bu iki özellik B sınırını ve X kesmesini verir.

**Tarama.** scan seçilince 0 ≤ y < B aralığındaki çift y değerlerinde q²+Dy² kare mi diye bakılır. q çiftse x ve y çift olan geçerli noktayı ters Pell adımı da çift tutar. q tekse D ≡ 2 mod 4 ve norm y’yi çift olmaya zorlar. Klasik pellNoktalari karşılaştırması ise her y’yi tarar. Zorlanan scan B > 100.000 için hata verir.

**LMM 3.** hybrid.ts içinde seedsLmm, lifted ve pqa, Python’da python/hybrid.py kullanılır. g = gcd(2,q), R = ∣q∣/g. Ölçeklenmiş çiftin ortak böleni f, R’yi böler. h = R/f için ilkel norm h² olur. h = 1 başlangıcı (∣q∣,0) korunur. Diğer h değerlerinde t² ≡ D mod h sınanır. z = t + hj açılımıyla 2tj ≡ (D−t²)/h mod h elde edilir. Ortak bölen sağ tarafı bölüyorsa tüm sınıflar üretilir. Her kökte PQa, ±1 payda veya tekrarlanan tam durum görülene kadar ilerler. Negatif norm varsa negatif birimle düzeltilir. Eşlenikler ayrı indirgenip sınırdan geçirilir. H, h > 1 bölenlerinin toplamı, P gerçek PQa adımı sayısı, W kök kaldırma, ortak bölen, indirgeme ve aileleri sıralama işidir. B büyük ve bu maliyetler küçükse avantaj beklenir. Küçük B’de hazırlık baskın olabilir.

**Karesiz bölenler.** n = sk² ve s karesiz olsun. 4m² = 2n(dn+q) gereği s’nin her tek asal böleni q’yu böler, dolayısıyla s | 2q. karesizBolenler ve karesizIndisler her s için k ≤ ⌊√(N/s)⌋ değerlerini üretir. K bu sınırların toplamıdır. Çarpan araması basit denemeyle O(∣q∣), sınama O(K). Büyük N’de K büyür. Bu yol doğrudan indis üretir ve Pell fazlarını kullanmaz. Bütçe aşımında yalnız adlandırılmış PQa sınır hatası yakalanır.

### Üretim ve karşılaştırma

- **Brute force**. `public/tarama.js` içindeki tara her indisi sınar. Canlı hesapta N > 90.000, hazır karşılaştırmada N > 200.000 ise üç ayrı 30.000’lik örnekten tahmin alınır. Ana ekrandaki elle tam tarama ayrıca çalıştırılabilir.
- **Klasik filtre**. pellNoktalari her ailede x ≤ X olduğu sürece T ile tek adım ilerler. Her noktada x ≡ q mod D ve y ≡ 0 mod 2 kontrol edilir. F ziyaret edilen nokta sayısıdır. Anlatımı kolaydır, geçersiz fazlarda da çarpım yapar.
- **Modüler atlama**. aile ve chebFamily iki fazı sınar. T² birimi (1+2Dv²,2uv) olduğu için uygunluk iki adımda tekrarlanır. İki faz da geçersizse aile elenir. İkisi uygunsa T, tek faz uygunsa ilk uygun noktadan T² seçilir. a başlangıç ailesi, J üretilen uygun nokta sayısıdır. İki faz da geçerliyse atlama kazancı sınırlıdır. filtersiz atlama Chebyshev ile de Pell ile de çalışır.
- **Chebyshev 1**. Seçilen birim (w,z) için matrisin determinantı 1, izi 2w’dir. Her ailenin ilk iki uygun çiftinden sonra n₂ = 2wn₁ − n₀ + 2(w−1)q/D ve m₂ = 2wm₁ − m₀ kullanılır. Bu, matrisin karakteristik eşitliğinden gelir. Sabit tam bölünmeyle doğrulanır. Tek noktalı ailede yinelemeye gerek kalmaz. İki skaler bağıntı tam Pell çarpımının devam maliyetini azaltabilir. pair seçeneği aynı fazlardan tam çarpımla ilerler. Her iki başlatıcıyla zorlanabilir. Sınır ötesine geçince aile durur.
- **Tam doğrulama**. İç durum n = 0 olabilir. Çıktıda 1 ≤ n ≤ N, m ≥ 0 ve Sₙ = m² gerekir. Hybrid aynı indis için çelişkili kökleri reddeder. Ana hesapta BigInt, Python’da int kullanılır. Bağımsız referans küçük girdilerde terimleri toplar. Büyük girdilerde karesiz bölen yedeğiyle aynı özelliği kullandığı için bağımsızlık sınırlıdır.

### Kaynak ve kip eşlemesi

| Karar | JavaScript | Python |
|---|---|---|
| Kapalı form | public/dizi.js, duzenliSonuc, satir | python/pell.py, sabit_veya_kare |
| Azalan, negatif, çarpan | pell-base.js, cozumYolu, indisleriTara, carpanCiftleri | ara, dogrudan_tara, carpan_ciftleri |
| Yedek | karesizBolenler, karesizIndisler | karesiz_bolenler, karesiz_tara |
| Filtre ve atlama | pellNoktalari, aile, uygun, ilerle | baslangiclar, aileyi_tara, uygun_mu, ilerle |
| Hybrid | cozumYolu, hybrid.ts, kaynakSec, seedsLmm ve chebFamily | ara, python/selection.py, python/hybrid.py |
| Tam tarama | public/tarama.js, tara ve tahmin | kokler, python/karsilastir.py |

## Sekiz karar sorusunun sonuçları

1. Pell atlaması pozitif kare olmayan D ve sıfır olmayan q ile çalışır. Özel durumlarda doğrudan formüller yeterlidir.
2. Büyük B için kökler ve PQa az iş gerektirdiğinde LMM avantaj sağlayabilir. Üçüncü örnekte 9.947.880 değerlik klasik sınır için 14 kök ve 119 PQa adımı işlendi. Karşılaştırılan eski yol karesiz bölenlerdir. Sınırı aşan klasik taramaya süre atanmadı.
3. Küçük B, doğrudan koşulu, özel dallar ve kaynak bütçesi LMM’yi devre dışı bırakır. Testte limit = 0 bütçe geçişini denetler. Varsayılan 200.000 adımın doğal biçimde aşıldığı ileri sürülmüyor.
4. Karesiz bölenler indis kümesini daraltır. Modüler atlama bir Pell ailesinde geçersiz fazları eler.
5. Chebyshev yalnız tarama veya LMM sonrasındaki uygun ailelerde varsayılandır. Klasik yarış yolları ile doğrudan çözümlerde kullanılmaz.
6. Norm, tamsayı bölme, iki faz ve son eşitlik çözümleri korur. Farklı yolların tüm çiftleri ölçüm dışında karşılaştırılır.
7. Sürekli kesir, Pell birimi, LMM ve matris bağıntıları literatür yöntemleridir. Çift y taraması, h üzerinden kök kaldırma, işaretli q sabiti, bütçe, seçim ve animasyon bu projedeki uygulama kararlarıdır.
8. Faz elemesi ve iki başlangıçtan sonra tam çarpım gerekmemesi cebirsel özelliklerdir. Duvar saati kazancı girdiye ve çalışma ortamına bağlıdır. Küçük girdide filtre bazen atlamadan, kısa ailede pair bazen Chebyshev’den daha hızlıdır.

## Ölçüm ve tekrarlama

Önceki tablonun ortamı Node.js 26.15.1, Linux x86_64, Intel Core Ultra 7 155U ve üç ölçüm grubuydu. Güncel `node tests/regression/routes.cjs --measure` canlı ölçümle aynı 15 gruplu yardımcıyı kullanır. Kaynak bütçesi testi limit=0 ile hata dalını tetikler.

Hazır karşılaştırmada `public/tarama.js` içindeki yaris, 15 yolun seçeneklerini ve sınırlarını hazırlar. `scripts/demo-measure.mjs` gerçek JS çözücüsünü 17 grupta ölçer. `pell-base.js` içindeki cozumYolu zorlanmış scan ve lmm kaynaklarını aile veya `hybrid.ts` içindeki chebFamily ile birleştirir. Deneyde wide yalnız tarama korumasını genişletir. standard, seedsLmm için parite indirgemesini kapatır. Normal otomatik çözücüde bu iki seçenek açılmaz. Tek q ya da küçük B için eşdeğer seçenek ikinci kez çalıştırılmaz.

`public/karsilastir.js` yalnız görünür, kullanılabilir satırları ölçekler. İşlem türleri ayrı karşılaştırılır. Otomatik karar ve gerekçe, görünür satırlardan bağımsızdır. Seçimi içeren otomatik süre ayrıca kaydedilir. [Örnekler, işlem sayaçları, belirsizlikler ve kaynak sürümü](DEMO_BENCHMARK_RAPORU.md) ayrı raporlanır.

## Kaynaklar ve sürüm

- [K. Matthews, 2002, §4–5](https://www.numdam.org/item/JTNB_2002__14_1_257_0/) · İlkel sınıflar ve sürekli kesirler. Bu projede diskriminant 4D.
- [J. P. Robertson, teknik not, PQa ve LMM](https://cjhb.site/Files.php/Books/math/B3.4/pell.pdf) · Görevde verilen teknik kaynak.
- [P. Brandi ve P. E. Ricci, 2020, §2](https://doi.org/10.3390/sym12050746) · Matris kuvvetleri ve Chebyshev.
- Sürüm 2 karar kodu `dc60e89f6b6778f471de41f57f836ec47cdff9bc`. [Kalibrasyon ve bağımsız tarayıcı deneyi](YONTEM_SECIM_OPTIMIZASYON_RAPORU.md) ayrı ölçümlerdir.
