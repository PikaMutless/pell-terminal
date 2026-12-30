# Yöntemi keşfet · JavaScript deney raporu

Bu sürümde 16 örnek ve 15 tam çözüm yolu bulunuyor. 74 yöntem ve örnek birleşimi tam aralıkta ölçüldü. 3 tam tarama süresi örneklerden tahmin edildi. 13 satır kaynak sınırında kaldı. 150 satır girdiye uygulanamıyor veya zaten ölçülen bir yolla aynı. Adaptif karar her örnekte ayrıca çalıştırıldı.

## Yollar ve varsayılanlar

[Kapsamlı Python koşusundaki](benchmark/evidence/03_Kosullara_Gore_Yontem_Secimi.csv) 5.670 tam doğrulanmış otomatik seçimi saydık. be4ca1539243 koşusunda closed satırlarını d = 0 ve q = 0 koşullarıyla ayırdık. En sık beş seçim ilk açılışta işaretli. Dağılım deney tasarımına bağlıdır. Kullanıcı trafiği hakkında bilgi vermez.

| Kod | Yöntem | Sınıf | Otomatik seçim | Varsayılan | İşlev |
| --- | --- | --- | --- | --- | --- |
| scan+cheb | Çift y + modüler atlama + Chebyshev | Otomatik çözüm yöntemleri | 775 | Evet | Çift y değerlerinden aileleri bulur ve geçerli fazlarda bağıntı kullanır. |
| lmm+cheb | LMM + modüler atlama + Chebyshev | Otomatik çözüm yöntemleri | 1505 | Evet | Kökler ve PQa ile aileleri bulur, uygun fazlarda bağıntıyla devam eder. |
| squarefree | Karesiz bölenler | Otomatik çözüm yöntemleri | 1533 | Evet | n = sk² ve s ∣ 2q koşuluyla doğrudan indisleri sınar. |
| factor | Çarpan çiftleri | Otomatik çözüm yöntemleri | 363 | Evet | Kare D için q² değerini iki çarpana ayırır. |
| negative | Negatif toplamlar | Otomatik çözüm yöntemleri | 431 | Evet | Son x sınırıyla bütün toplamların negatif olduğunu belirler. |
| constant | Kapalı form · Sabit dizi | Otomatik çözüm yöntemleri | 351 | Hayır | d = 0 için Sₙ = An eşitliğini doğrudan çözer. |
| square | Kapalı form · Karesel toplam | Otomatik çözüm yöntemleri | 358 | Hayır | q = 0 için Sₙ = An² biçimini kullanır. |
| decreasing | Azalan dizi taraması | Otomatik çözüm yöntemleri | 354 | Hayır | d < 0 için toplamın negatifleştiği kuyruğu eler. |
| filter | Klasik Pell + modüler filtreleme | Klasik ve geliştirilmiş Pell yöntemleri | — | Hayır | Her Pell konumunu üretir ve sınar. |
| jump | Pell + modüler atlama | Klasik ve geliştirilmiş Pell yöntemleri | — | Hayır | İki fazı sınar, geçersiz fazları atlar. |
| scan+pair | Çift y + modüler atlama + Pell | Klasik ve geliştirilmiş Pell yöntemleri | — | Hayır | Çift y taramasından sonra tam Pell çarpımı kullanır. |
| lmm+pair | LMM + modüler atlama + Pell | Klasik ve geliştirilmiş Pell yöntemleri | — | Hayır | LMM ailelerinden tam Pell çarpımıyla devam eder. |
| brute | Brute force | Referans yöntemler | — | Hayır | Her indisi sınar. Çok büyük N için üç örnek bloktan tahmin yapılır. |
| standard | Standart LMM + atlama + Chebyshev | Deneysel yöntemler | — | Hayır | Çift q için parite indirgemesi yapmadan R = ∣q∣ ile çalışır. |
| wide | Geniş çift y + atlama + Chebyshev | Deneysel yöntemler | — | Hayır | Deneyde başlangıç taramasını B = 1.000.000 sınırına kadar genişletir. |

Yalnız Pell dalında filter ve jump bütün y değerlerini, scan yolları yalnız çift y değerlerini tarar. Bunlarda B üst sınırı 100.000. wide aynı işlemi 100.000 < B ≤ 1.000.000 için açar. standard çift q için indirgemesiz R kullanır. Tek q için aynı yol ikinci kez ölçülmez. LMM’nin 200.000 PQa adımı bütçesi zorlanmış deneyde aşılırsa yol durur. Otomatik seçimde gerçek yedek yol ve geçiş öncesi maliyet korunur. [Matematiksel koşullar ve eşikler](YONTEM_SECIM_RAPORU.md).

## Örneklerin seçimi ve sonuçlar

İlk üç sunum örneği korunarak sekiz otomatik dal, kısa ve uzun aralık, üç aile, parite, maliyet kararı ve geniş tarama eklendi. Tabloda birden fazla kod, en düşük medyanla ayırt edilemeyen yöntemleri gösterir. Yalnız tam kapsamlı sabit yolların süreleri sıralamaya girer. Otomatik sütunundaki süre seçimi içeren uçtan uca medyandır.

| No | Başlık | A, d, N | D, q | B | R | Çift | Otomatik | Seçim dahil | En hızlı grup | Denetim | Neden |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 8’den 800’e sıçrama | 2, 3, 1000 | 6, 1 | 2 | 1 | 2 | scan+cheb | 1,315 × 10⁻³ ms | filter, jump, scan+pair, lmm+pair | bağımsız | İç n = 0 ile geçerli ve geçersiz fazları ayırır. |
| 2 | Üç başlangıç ailesi | 4, 3, 100000 | 6, 5 | 10 | 5 | 8 | scan+cheb | 3,315 × 10⁻³ ms | filter, jump, scan+pair, scan+cheb | bağımsız | Birden fazla ailenin ayrı ayrı üretilmesini gösterir. |
| 3 | Büyük aralıkta LMM | 1, 47, 100000000 | 94, -45 | 9947880 | 45 | 13 | lmm+cheb | 4,023 × 10⁻² ms | lmm+pair, lmm+cheb | çapraz | Klasik tarama koruması ve LMM kökleri birlikte incelenir. |
| 4 | Karesiz bölenlerle daraltma | 1, 9999, 100000 | 19998, -9997 | 699790 | 9997 | 1 | squarefree | 1,683 × 10⁻¹ ms | squarefree | bağımsız | Yüksek R ve sınırlı doğrudan indis sayısı. |
| 5 | Maliyet modeliyle çift y | 100, 1, 10000 | 2, 199 | 398 | 199 | 9 | scan+cheb | 1,509 × 10⁻² ms | lmm+pair, lmm+cheb | bağımsız | B > 32 iken 3R karşılaştırması taramayı seçer. |
| 6 | Parite indirgemesi | 1, 6, 1000 | 12, -4 | 8 | 2 | 3 | scan+cheb | 1,854 × 10⁻³ ms | filter, jump, scan+pair, scan+cheb | bağımsız | Çift q, kare çarpanlı D ve geçersiz bir aile. |
| 7 | Uzun ailede Chebyshev | 1, 1, 100000000 | 2, 1 | 2 | 1 | 11 | scan+cheb | 3,201 × 10⁻³ ms | filter, jump | çapraz | İki faz da geçerli. Tam çarpımla bağıntıyı karşılaştırır. |
| 8 | Geniş tarama ve LMM | 1, 47, 100000 | 94, -45 | 969532 | 45 | 8 | lmm+cheb | 3,639 × 10⁻² ms | lmm+pair, lmm+cheb | bağımsız | Normal sınır ile deneysel bir milyon sınırı arasındadır. |
| 9 | Modüler atlama | 2, 3, 78408 | 6, 1 | 2 | 1 | 3 | scan+cheb | 1,487 × 10⁻³ ms | filter, jump, scan+pair, scan+cheb, lmm+pair, lmm+cheb | bağımsız | Geçersiz konumların atlanmasını ve sınırdaki çözümü gösterir. |
| 10 | Kare D ve çarpanlar | 7, 8, 1000 | 16, 6 | — | — | 0 | factor | 4,233 × 10⁻⁴ ms | factor | bağımsız | D = 16 için sonlu çarpan çiftleri yeter. |
| 11 | Kısa aralıkta tam tarama | -9041, 7442, 10 | 14884, -25524 | — | — | 0 | factor | 4,766 × 10⁻¹ ms | brute | bağımsız | Önceki Python deneyinde küçük N ve büyük ∣q∣ yüzünden doğrudan tarama avantajlıydı. |
| 12 | Sabit dizi | 9, 0, 100 | 0, 18 | — | — | 10 | constant | 8,289 × 10⁻⁴ ms | constant | bağımsız | Sₙ = 9n. Yalnız kare indisler geçerli. |
| 13 | Her toplam bir kare | 1, 2, 100 | 4, 0 | — | — | 100 | square | 5,977 × 10⁻³ ms | square | bağımsız | Sₙ = n² için 100 çiftin tamamını denetler. |
| 14 | 100 milyar çözüm | 4, 8, 100000000000 | 16, 0 | — | — | 100000000000 | square | 3,043 × 10⁻⁴ ms | Sıralama yok | kısmi | Bütün satırları saklamadan n ve 2n üreten kapalı form. |
| 15 | Azalan dizi ve sıfır | 4, -1, 100 | -2, 9 | — | — | 5 | decreasing | 2,469 × 10⁻³ ms | decreasing | bağımsız | Dokuzuncu toplam sıfır, ardından toplamlar negatif. |
| 16 | Negatif toplamlar | -5, 1, 3 | 2, -11 | — | — | 0 | negative | 3,11 × 10⁻⁴ ms | negative | bağımsız | Aralıktaki her toplam negatif. Boş sonuç geçerlidir. |

| No | Uygulanamaz veya aynı hesap | Kaynak sınırı | Ölçülmedi | Kararın gerekçesi |
| --- | --- | --- | --- | --- |
| 1 | constant, square, decreasing, negative, factor, standard, wide | — | — | B = 2 ≤ 32 için 1 çift y değeri incelendi. 1 aileden 3 aday üretildi. |
| 2 | constant, square, decreasing, negative, factor, standard, wide | — | — | B = 10 ≤ 32 için 5 çift y değeri incelendi. 3 aileden 9 aday üretildi. |
| 3 | constant, square, decreasing, negative, factor, standard | filter, jump, scan+pair, scan+cheb, wide | — | B = 9.947.880, R = 45 için tahmini maliyet 135 ≤ 120.000 (12⌊√N⌋) ve B > 3R olduğu için 14 kök ve 119 PQa adımı incelendi. 15 aileden 13 aday üretildi. |
| 4 | constant, square, decreasing, negative, factor, standard | filter, jump, scan+pair, scan+cheb | — | B = 699.790, R = 9.997 için tahmini maliyet 29.991 > 3.792 (12⌊√N⌋) olduğu için 712 indis doğrudan sınandı. |
| 5 | constant, square, decreasing, negative, factor, standard, wide | — | — | B = 398, R = 199 için tahmini maliyet 398 ≤ 1.200 (12⌊√N⌋) ve B ≤ 3R olduğu için 199 çift y değeri incelendi. 3 aileden 10 aday üretildi. |
| 6 | constant, square, decreasing, negative, factor, wide | — | — | B = 8 ≤ 32 için 4 çift y değeri incelendi. 2 aileden 3 aday üretildi. |
| 7 | constant, square, decreasing, negative, factor, standard, wide | — | — | B = 2 ≤ 32 için 1 çift y değeri incelendi. 1 aileden 12 aday üretildi. |
| 8 | constant, square, decreasing, negative, factor, standard | filter, jump, scan+pair, scan+cheb | — | B = 969.532, R = 45 için tahmini maliyet 135 ≤ 3.792 (12⌊√N⌋) ve B > 3R olduğu için 14 kök ve 119 PQa adımı incelendi. 13 aileden 8 aday üretildi. |
| 9 | constant, square, decreasing, negative, factor, standard, wide | — | — | B = 2 ≤ 32 için 1 çift y değeri incelendi. 1 aileden 4 aday üretildi. |
| 10 | constant, square, decreasing, negative, filter, jump, scan+pair, scan+cheb, lmm+pair, lmm+cheb, squarefree, standard, wide | — | — | D = 16 = 4² olduğundan (x − 4y)(x + 4y) = 36 denkleminin çarpanları denendi. |
| 11 | constant, square, decreasing, negative, filter, jump, scan+pair, scan+cheb, lmm+pair, lmm+cheb, squarefree, standard, wide | — | — | D = 14.884 = 122² olduğundan (x − 122y)(x + 122y) = 651.474.576 denkleminin çarpanları denendi. |
| 12 | square, decreasing, negative, factor, filter, jump, scan+pair, scan+cheb, lmm+pair, lmm+cheb, squarefree, standard, wide | — | — | d = 0 olduğu için Sₙ = 9n eşitliği doğrudan çözüldü. |
| 13 | constant, decreasing, negative, factor, filter, jump, scan+pair, scan+cheb, lmm+pair, lmm+cheb, squarefree, standard, wide | — | — | q = 0 olduğu için Sₙ = 1n² eşitliği doğrudan çözüldü. |
| 14 | constant, decreasing, negative, factor, filter, jump, scan+pair, scan+cheb, lmm+pair, lmm+cheb, squarefree, standard, wide | — | — | q = 0 olduğu için Sₙ = 4n² eşitliği doğrudan çözüldü. |
| 15 | constant, square, negative, factor, filter, jump, scan+pair, scan+cheb, lmm+pair, lmm+cheb, squarefree, standard, wide | — | — | d = -1 olduğundan pozitif indislerde yalnız ilk 9 toplamın kontrolü gerekiyor. |
| 16 | constant, square, decreasing, factor, filter, jump, scan+pair, scan+cheb, lmm+pair, lmm+cheb, squarefree, standard, wide | — | — | Son x = -5 < ∣q∣ = 11 olduğu için aralıktaki tüm toplamlar negatif. |

## Eşleştirilmiş gözlemler

Aşağıdaki karşılaştırmalarda tek değişen aşama başlıkta belirtilir. Her iki sütunda uçtan uca süre ölçülür. Birim başına süre veya yalnız o aşamanın süresi çıkarılamaz.

### Aynı klasik başlangıçta faz seçimi

| No | filter | jump | Bantlara göre daha kısa süre |
| --- | --- | --- | --- |
| 1 | 1,17 × 10⁻³ ms | 1,2 × 10⁻³ ms | Ayırt edilemedi |
| 2 | 3,15 × 10⁻³ ms | 3,289 × 10⁻³ ms | Ayırt edilemedi |
| 5 | 3,32 × 10⁻² ms | 3,375 × 10⁻² ms | Ayırt edilemedi |
| 6 | 1,97 × 10⁻³ ms | 2,013 × 10⁻³ ms | Ayırt edilemedi |
| 7 | 2,551 × 10⁻³ ms | 2,651 × 10⁻³ ms | Ayırt edilemedi |
| 9 | 1,39 × 10⁻³ ms | 1,449 × 10⁻³ ms | Ayırt edilemedi |

### Aynı Chebyshev üreticisiyle başlangıç araması

| No | scan+cheb | lmm+cheb | Bantlara göre daha kısa süre |
| --- | --- | --- | --- |
| 1 | 1,331 × 10⁻³ ms | 1,323 × 10⁻³ ms | Ayırt edilemedi |
| 2 | 3,41 × 10⁻³ ms | 5,195 × 10⁻³ ms | scan+cheb |
| 5 | 1,48 × 10⁻² ms | 1,312 × 10⁻² ms | lmm+cheb |
| 6 | 1,726 × 10⁻³ ms | 2,996 × 10⁻³ ms | scan+cheb |
| 7 | 3,093 × 10⁻³ ms | 3,105 × 10⁻³ ms | Ayırt edilemedi |
| 9 | 1,458 × 10⁻³ ms | 1,476 × 10⁻³ ms | Ayırt edilemedi |

### Geniş aralıkta başlangıç araması

| No | wide | lmm+cheb | Bantlara göre daha kısa süre |
| --- | --- | --- | --- |
| 4 | 3,169 × 10¹ ms | 5,403 × 10⁻¹ ms | lmm+cheb |
| 8 | 3,673 × 10¹ ms | 3,6 × 10⁻² ms | lmm+cheb |

### Parite indirgemesi

| No | standard | lmm+cheb | Bantlara göre daha kısa süre |
| --- | --- | --- | --- |
| 6 | 3,198 × 10⁻³ ms | 2,996 × 10⁻³ ms | Ayırt edilemedi |

### Çift y ailelerinde üretici

| No | scan+pair | scan+cheb | Bantlara göre daha kısa süre |
| --- | --- | --- | --- |
| 1 | 1,288 × 10⁻³ ms | 1,331 × 10⁻³ ms | Ayırt edilemedi |
| 2 | 3,296 × 10⁻³ ms | 3,41 × 10⁻³ ms | Ayırt edilemedi |
| 5 | 1,47 × 10⁻² ms | 1,48 × 10⁻² ms | Ayırt edilemedi |
| 6 | 1,775 × 10⁻³ ms | 1,726 × 10⁻³ ms | Ayırt edilemedi |
| 7 | 3,201 × 10⁻³ ms | 3,093 × 10⁻³ ms | Ayırt edilemedi |
| 9 | 1,55 × 10⁻³ ms | 1,458 × 10⁻³ ms | Ayırt edilemedi |

### LMM ailelerinde üretici

| No | lmm+pair | lmm+cheb | Bantlara göre daha kısa süre |
| --- | --- | --- | --- |
| 1 | 1,294 × 10⁻³ ms | 1,323 × 10⁻³ ms | Ayırt edilemedi |
| 2 | 5,21 × 10⁻³ ms | 5,195 × 10⁻³ ms | Ayırt edilemedi |
| 3 | 3,94 × 10⁻² ms | 3,957 × 10⁻² ms | Ayırt edilemedi |
| 4 | 6,156 × 10⁻¹ ms | 5,403 × 10⁻¹ ms | Ayırt edilemedi |
| 5 | 1,34 × 10⁻² ms | 1,312 × 10⁻² ms | Ayırt edilemedi |
| 6 | 2,991 × 10⁻³ ms | 2,996 × 10⁻³ ms | Ayırt edilemedi |
| 7 | 3,159 × 10⁻³ ms | 3,105 × 10⁻³ ms | Ayırt edilemedi |
| 8 | 3,639 × 10⁻² ms | 3,6 × 10⁻² ms | Ayırt edilemedi |
| 9 | 1,522 × 10⁻³ ms | 1,476 × 10⁻³ ms | Ayırt edilemedi |

### Pell yolu ve doğrudan indis taraması

| No | lmm+cheb | squarefree | Bantlara göre daha kısa süre |
| --- | --- | --- | --- |
| 1 | 1,323 × 10⁻³ ms | 9,37 × 10⁻³ ms | lmm+cheb |
| 2 | 5,195 × 10⁻³ ms | 1,271 × 10⁻¹ ms | lmm+cheb |
| 3 | 3,957 × 10⁻² ms | 6,75 × 10⁰ ms | lmm+cheb |
| 4 | 5,403 × 10⁻¹ ms | 1,54 × 10⁻¹ ms | squarefree |
| 5 | 1,312 × 10⁻² ms | 2,998 × 10⁻² ms | lmm+cheb |
| 6 | 2,996 × 10⁻³ ms | 9,795 × 10⁻³ ms | lmm+cheb |
| 7 | 3,105 × 10⁻³ ms | 2,748 × 10⁰ ms | lmm+cheb |
| 8 | 3,6 × 10⁻² ms | 1,97 × 10⁻¹ ms | lmm+cheb |
| 9 | 1,476 × 10⁻³ ms | 7,766 × 10⁻² ms | lmm+cheb |

İlk örnekte atlama iki uygunsuz konumu eler. İki fazın da uygun olduğu uzun ailede atlanacak konum yoktur. 7. örnekte çift y başlangıcı sabitken Pell çarpımı sayısı 13’ten 1’e düşer ve 11 bağıntı adımı çalışır. Hazırlık, sıralama ve doğrulama devam ettiği için işlem azalması tek başına süre üstünlüğü göstermez. 11. örnekte küçük N için çarpan aramasının maliyeti ayrıca görülür.

## Süre ölçümleri

Ortalama, medyan, en küçük ve en büyük süre, örnek standart sapması, doğrusal ara değerli %5 ve %95 dilimleri ve ± bant milisaniyedir. Son sütun bir gruptaki gerçek çağrı sayısıdır. auto satırları seçim maliyetini içerir, ayrı bir algoritma olarak yarıştırılmaz. Seçicinin tek başına süresi ölçülmedi.

| No | Yol | Ortalama | Medyan | Min | Maks | SS | P05 | P95 | ± bant | Tekrar |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | filter | 1,16 × 10⁻³ ms | 1,17 × 10⁻³ ms | 1,04 × 10⁻³ ms | 1,24 × 10⁻³ ms | 5,5 × 10⁻⁵ ms | 1,06 × 10⁻³ ms | 1,23 × 10⁻³ ms | 5,9 × 10⁻⁵ ms | 2048 |
| 1 | jump | 1,19 × 10⁻³ ms | 1,2 × 10⁻³ ms | 1,06 × 10⁻³ ms | 1,26 × 10⁻³ ms | 5,1 × 10⁻⁵ ms | 1,09 × 10⁻³ ms | 1,25 × 10⁻³ ms | 5,4 × 10⁻⁵ ms | 2048 |
| 1 | scan+pair | 1,283 × 10⁻³ ms | 1,288 × 10⁻³ ms | 1,21 × 10⁻³ ms | 1,35 × 10⁻³ ms | 4,5 × 10⁻⁵ ms | 1,21 × 10⁻³ ms | 1,34 × 10⁻³ ms | 6,3 × 10⁻⁵ ms | 4096 |
| 1 | scan+cheb | 1,308 × 10⁻³ ms | 1,331 × 10⁻³ ms | 1,21 × 10⁻³ ms | 1,371 × 10⁻³ ms | 5,4 × 10⁻⁵ ms | 1,221 × 10⁻³ ms | 1,368 × 10⁻³ ms | 5,9 × 10⁻⁵ ms | 4096 |
| 1 | lmm+pair | 1,292 × 10⁻³ ms | 1,294 × 10⁻³ ms | 1,2 × 10⁻³ ms | 1,422 × 10⁻³ ms | 6,3 × 10⁻⁵ ms | 1,2 × 10⁻³ ms | 1,371 × 10⁻³ ms | 7,1 × 10⁻⁵ ms | 4096 |
| 1 | lmm+cheb | 1,309 × 10⁻³ ms | 1,323 × 10⁻³ ms | 1,21 × 10⁻³ ms | 1,405 × 10⁻³ ms | 5,1 × 10⁻⁵ ms | 1,21 × 10⁻³ ms | 1,367 × 10⁻³ ms | 3,9 × 10⁻⁵ ms | 4096 |
| 1 | squarefree | 9,267 × 10⁻³ ms | 9,37 × 10⁻³ ms | 8,252 × 10⁻³ ms | 1,022 × 10⁻² ms | 5,04 × 10⁻⁴ ms | 8,322 × 10⁻³ ms | 9,826 × 10⁻³ ms | 3,4 × 10⁻⁴ ms | 1024 |
| 1 | brute | 8,739 × 10⁻² ms | 8,844 × 10⁻² ms | 8,102 × 10⁻² ms | 9,422 × 10⁻² ms | 3,6 × 10⁻³ ms | 8,177 × 10⁻² ms | 9,297 × 10⁻² ms | 4,4 × 10⁻³ ms | 64 |
| 1 | auto | 1,309 × 10⁻³ ms | 1,315 × 10⁻³ ms | 1,191 × 10⁻³ ms | 1,384 × 10⁻³ ms | 5,2 × 10⁻⁵ ms | 1,21 × 10⁻³ ms | 1,373 × 10⁻³ ms | 5,7 × 10⁻⁵ ms | 8192 |
| 2 | filter | 3,13 × 10⁻³ ms | 3,15 × 10⁻³ ms | 2,9 × 10⁻³ ms | 3,6 × 10⁻³ ms | 1,7 × 10⁻⁴ ms | 2,9 × 10⁻³ ms | 3,34 × 10⁻³ ms | 2,2 × 10⁻⁴ ms | 1024 |
| 2 | jump | 3,249 × 10⁻³ ms | 3,289 × 10⁻³ ms | 3,027 × 10⁻³ ms | 3,499 × 10⁻³ ms | 1,8 × 10⁻⁴ ms | 3,035 × 10⁻³ ms | 3,499 × 10⁻³ ms | 3,42 × 10⁻⁴ ms | 2048 |
| 2 | scan+pair | 3,266 × 10⁻³ ms | 3,296 × 10⁻³ ms | 2,964 × 10⁻³ ms | 3,535 × 10⁻³ ms | 1,7 × 10⁻⁴ ms | 2,999 × 10⁻³ ms | 3,529 × 10⁻³ ms | 1,7 × 10⁻⁴ ms | 2048 |
| 2 | scan+cheb | 3,41 × 10⁻³ ms | 3,41 × 10⁻³ ms | 3,07 × 10⁻³ ms | 3,92 × 10⁻³ ms | 2,4 × 10⁻⁴ ms | 3,07 × 10⁻³ ms | 3,83 × 10⁻³ ms | 2,9 × 10⁻⁴ ms | 1024 |
| 2 | lmm+pair | 5,35 × 10⁻³ ms | 5,21 × 10⁻³ ms | 4,59 × 10⁻³ ms | 6,97 × 10⁻³ ms | 5,4 × 10⁻⁴ ms | 4,8 × 10⁻³ ms | 6,29 × 10⁻³ ms | 2,3 × 10⁻⁴ ms | 512 |
| 2 | lmm+cheb | 5,077 × 10⁻³ ms | 5,195 × 10⁻³ ms | 4,54 × 10⁻³ ms | 5,674 × 10⁻³ ms | 2,9 × 10⁻⁴ ms | 4,57 × 10⁻³ ms | 5,428 × 10⁻³ ms | 2,3 × 10⁻⁴ ms | 1024 |
| 2 | squarefree | 1,277 × 10⁻¹ ms | 1,271 × 10⁻¹ ms | 1,209 × 10⁻¹ ms | 1,348 × 10⁻¹ ms | 4,3 × 10⁻³ ms | 1,221 × 10⁻¹ ms | 1,341 × 10⁻¹ ms | 6,4 × 10⁻³ ms | 64 |
| 2 | brute | 1,387 × 10¹ ms | 1,406 × 10¹ ms | 1,32 × 10¹ ms | 1,454 × 10¹ ms | 4,4 × 10⁻¹ ms | 1,32 × 10¹ ms | 1,434 × 10¹ ms | 4,5 × 10⁻¹ ms | 1 |
| 2 | auto | 3,328 × 10⁻³ ms | 3,315 × 10⁻³ ms | 3,049 × 10⁻³ ms | 3,613 × 10⁻³ ms | 1,6 × 10⁻⁴ ms | 3,112 × 10⁻³ ms | 3,572 × 10⁻³ ms | 1,9 × 10⁻⁴ ms | 2048 |
| 3 | lmm+pair | 3,98 × 10⁻² ms | 3,94 × 10⁻² ms | 3,73 × 10⁻² ms | 4,51 × 10⁻² ms | 1,9 × 10⁻³ ms | 3,76 × 10⁻² ms | 4,24 × 10⁻² ms | 2,2 × 10⁻³ ms | 64 |
| 3 | lmm+cheb | 4,01 × 10⁻² ms | 3,957 × 10⁻² ms | 3,8 × 10⁻² ms | 4,582 × 10⁻² ms | 2,1 × 10⁻³ ms | 3,8 × 10⁻² ms | 4,351 × 10⁻² ms | 2,1 × 10⁻³ ms | 128 |
| 3 | squarefree | 6,712 × 10⁰ ms | 6,75 × 10⁰ ms | 6,04 × 10⁰ ms | 7,215 × 10⁰ ms | 3,9 × 10⁻¹ ms | 6,128 × 10⁰ ms | 7,183 × 10⁰ ms | 8,1 × 10⁻¹ ms | 1 |
| 3 | brute (tahmin) | 1,521 × 10⁴ ms | 1,519 × 10⁴ ms | 1,404 × 10⁴ ms | 1,799 × 10⁴ ms | 9,9 × 10² ms | 1,412 × 10⁴ ms | 1,655 × 10⁴ ms | 1,46 × 10³ ms | 1 |
| 3 | auto | 3,994 × 10⁻² ms | 4,023 × 10⁻² ms | 3,67 × 10⁻² ms | 4,521 × 10⁻² ms | 2 × 10⁻³ ms | 3,757 × 10⁻² ms | 4,278 × 10⁻² ms | 1,95 × 10⁻³ ms | 256 |
| 4 | lmm+pair | 6,28 × 10⁻¹ ms | 6,156 × 10⁻¹ ms | 4,813 × 10⁻¹ ms | 7,875 × 10⁻¹ ms | 1,11 × 10⁻¹ ms | 5,068 × 10⁻¹ ms | 7,735 × 10⁻¹ ms | 2,04 × 10⁻¹ ms | 16 |
| 4 | lmm+cheb | 6,065 × 10⁻¹ ms | 5,403 × 10⁻¹ ms | 4,734 × 10⁻¹ ms | 7,647 × 10⁻¹ ms | 1,08 × 10⁻¹ ms | 5,042 × 10⁻¹ ms | 7,609 × 10⁻¹ ms | 5,69 × 10⁻² ms | 16 |
| 4 | squarefree | 1,554 × 10⁻¹ ms | 1,54 × 10⁻¹ ms | 1,259 × 10⁻¹ ms | 2,152 × 10⁻¹ ms | 2,67 × 10⁻² ms | 1,266 × 10⁻¹ ms | 1,988 × 10⁻¹ ms | 3,41 × 10⁻² ms | 64 |
| 4 | wide | 3,387 × 10¹ ms | 3,169 × 10¹ ms | 2,759 × 10¹ ms | 4,215 × 10¹ ms | 5,2 × 10⁰ ms | 2,799 × 10¹ ms | 4,017 × 10¹ ms | 7,19 × 10⁰ ms | 1 |
| 4 | brute | 1,845 × 10¹ ms | 1,841 × 10¹ ms | 1,495 × 10¹ ms | 2,322 × 10¹ ms | 2,81 × 10⁰ ms | 1,517 × 10¹ ms | 2,216 × 10¹ ms | 4,89 × 10⁰ ms | 1 |
| 4 | auto | 1,57 × 10⁻¹ ms | 1,683 × 10⁻¹ ms | 1,25 × 10⁻¹ ms | 1,953 × 10⁻¹ ms | 2,28 × 10⁻² ms | 1,3 × 10⁻¹ ms | 1,866 × 10⁻¹ ms | 4,19 × 10⁻² ms | 32 |
| 5 | filter | 3,36 × 10⁻² ms | 3,32 × 10⁻² ms | 3,13 × 10⁻² ms | 3,68 × 10⁻² ms | 1,6 × 10⁻³ ms | 3,14 × 10⁻² ms | 3,66 × 10⁻² ms | 1,6 × 10⁻³ ms | 128 |
| 5 | jump | 3,479 × 10⁻² ms | 3,375 × 10⁻² ms | 3,246 × 10⁻² ms | 4,025 × 10⁻² ms | 2,21 × 10⁻³ ms | 3,266 × 10⁻² ms | 3,836 × 10⁻² ms | 1,6 × 10⁻³ ms | 256 |
| 5 | scan+pair | 1,5 × 10⁻² ms | 1,47 × 10⁻² ms | 1,39 × 10⁻² ms | 1,65 × 10⁻² ms | 7,7 × 10⁻⁴ ms | 1,41 × 10⁻² ms | 1,63 × 10⁻² ms | 7 × 10⁻⁴ ms | 256 |
| 5 | scan+cheb | 1,51 × 10⁻² ms | 1,48 × 10⁻² ms | 1,43 × 10⁻² ms | 1,67 × 10⁻² ms | 6,7 × 10⁻⁴ ms | 1,44 × 10⁻² ms | 1,66 × 10⁻² ms | 5,9 × 10⁻⁴ ms | 256 |
| 5 | lmm+pair | 1,339 × 10⁻² ms | 1,34 × 10⁻² ms | 1,271 × 10⁻² ms | 1,503 × 10⁻² ms | 5,7 × 10⁻⁴ ms | 1,283 × 10⁻² ms | 1,442 × 10⁻² ms | 6,1 × 10⁻⁴ ms | 512 |
| 5 | lmm+cheb | 1,341 × 10⁻² ms | 1,312 × 10⁻² ms | 1,269 × 10⁻² ms | 1,461 × 10⁻² ms | 6,5 × 10⁻⁴ ms | 1,275 × 10⁻² ms | 1,458 × 10⁻² ms | 5,3 × 10⁻⁴ ms | 512 |
| 5 | squarefree | 3,021 × 10⁻² ms | 2,998 × 10⁻² ms | 2,832 × 10⁻² ms | 3,26 × 10⁻² ms | 1,3 × 10⁻³ ms | 2,859 × 10⁻² ms | 3,208 × 10⁻² ms | 1,99 × 10⁻³ ms | 256 |
| 5 | brute | 1,264 × 10⁰ ms | 1,24 × 10⁰ ms | 1,192 × 10⁰ ms | 1,412 × 10⁰ ms | 6,36 × 10⁻² ms | 1,193 × 10⁰ ms | 1,35 × 10⁰ ms | 8,38 × 10⁻² ms | 8 |
| 5 | auto | 1,538 × 10⁻² ms | 1,509 × 10⁻² ms | 1,461 × 10⁻² ms | 1,657 × 10⁻² ms | 6,2 × 10⁻⁴ ms | 1,474 × 10⁻² ms | 1,642 × 10⁻² ms | 6,2 × 10⁻⁴ ms | 512 |
| 6 | filter | 1,93 × 10⁻³ ms | 1,97 × 10⁻³ ms | 1,68 × 10⁻³ ms | 2,17 × 10⁻³ ms | 1,3 × 10⁻⁴ ms | 1,74 × 10⁻³ ms | 2,07 × 10⁻³ ms | 1,3 × 10⁻⁴ ms | 2048 |
| 6 | jump | 1,979 × 10⁻³ ms | 2,013 × 10⁻³ ms | 1,703 × 10⁻³ ms | 2,274 × 10⁻³ ms | 1,46 × 10⁻⁴ ms | 1,753 × 10⁻³ ms | 2,147 × 10⁻³ ms | 1,86 × 10⁻⁴ ms | 4096 |
| 6 | scan+pair | 1,772 × 10⁻³ ms | 1,775 × 10⁻³ ms | 1,57 × 10⁻³ ms | 1,914 × 10⁻³ ms | 1,2 × 10⁻⁴ ms | 1,575 × 10⁻³ ms | 1,896 × 10⁻³ ms | 2,05 × 10⁻⁴ ms | 4096 |
| 6 | scan+cheb | 1,726 × 10⁻³ ms | 1,726 × 10⁻³ ms | 1,541 × 10⁻³ ms | 1,86 × 10⁻³ ms | 9,1 × 10⁻⁵ ms | 1,595 × 10⁻³ ms | 1,84 × 10⁻³ ms | 1,56 × 10⁻⁴ ms | 4096 |
| 6 | lmm+pair | 2,943 × 10⁻³ ms | 2,991 × 10⁻³ ms | 2,654 × 10⁻³ ms | 3,118 × 10⁻³ ms | 1,3 × 10⁻⁴ ms | 2,701 × 10⁻³ ms | 3,053 × 10⁻³ ms | 7,8 × 10⁻⁵ ms | 2048 |
| 6 | lmm+cheb | 2,975 × 10⁻³ ms | 2,996 × 10⁻³ ms | 2,742 × 10⁻³ ms | 3,162 × 10⁻³ ms | 1,3 × 10⁻⁴ ms | 2,753 × 10⁻³ ms | 3,125 × 10⁻³ ms | 1,7 × 10⁻⁴ ms | 2048 |
| 6 | squarefree | 9,68 × 10⁻³ ms | 9,795 × 10⁻³ ms | 8,65 × 10⁻³ ms | 1,093 × 10⁻² ms | 6,5 × 10⁻⁴ ms | 8,71 × 10⁻³ ms | 1,06 × 10⁻² ms | 1,07 × 10⁻³ ms | 512 |
| 6 | standard | 3,157 × 10⁻³ ms | 3,198 × 10⁻³ ms | 2,859 × 10⁻³ ms | 3,357 × 10⁻³ ms | 1,5 × 10⁻⁴ ms | 2,892 × 10⁻³ ms | 3,347 × 10⁻³ ms | 1,8 × 10⁻⁴ ms | 2048 |
| 6 | brute | 1,332 × 10⁻¹ ms | 1,333 × 10⁻¹ ms | 1,248 × 10⁻¹ ms | 1,423 × 10⁻¹ ms | 5,1 × 10⁻³ ms | 1,258 × 10⁻¹ ms | 1,418 × 10⁻¹ ms | 6,6 × 10⁻³ ms | 64 |
| 6 | auto | 1,838 × 10⁻³ ms | 1,854 × 10⁻³ ms | 1,682 × 10⁻³ ms | 1,962 × 10⁻³ ms | 8,3 × 10⁻⁵ ms | 1,695 × 10⁻³ ms | 1,954 × 10⁻³ ms | 1 × 10⁻⁴ ms | 4096 |
| 7 | filter | 2,588 × 10⁻³ ms | 2,551 × 10⁻³ ms | 2,34 × 10⁻³ ms | 3,425 × 10⁻³ ms | 2,48 × 10⁻⁴ ms | 2,34 × 10⁻³ ms | 2,851 × 10⁻³ ms | 2,2 × 10⁻⁴ ms | 2048 |
| 7 | jump | 2,739 × 10⁻³ ms | 2,651 × 10⁻³ ms | 2,498 × 10⁻³ ms | 3,574 × 10⁻³ ms | 2,68 × 10⁻⁴ ms | 2,531 × 10⁻³ ms | 3,236 × 10⁻³ ms | 1,3 × 10⁻⁴ ms | 2048 |
| 7 | scan+pair | 3,285 × 10⁻³ ms | 3,201 × 10⁻³ ms | 2,986 × 10⁻³ ms | 4,067 × 10⁻³ ms | 2,72 × 10⁻⁴ ms | 3,027 × 10⁻³ ms | 3,646 × 10⁻³ ms | 3,22 × 10⁻⁴ ms | 2048 |
| 7 | scan+cheb | 3,246 × 10⁻³ ms | 3,093 × 10⁻³ ms | 2,954 × 10⁻³ ms | 4,409 × 10⁻³ ms | 3,5 × 10⁻⁴ ms | 2,956 × 10⁻³ ms | 3,706 × 10⁻³ ms | 2,78 × 10⁻⁴ ms | 2048 |
| 7 | lmm+pair | 3,249 × 10⁻³ ms | 3,159 × 10⁻³ ms | 2,856 × 10⁻³ ms | 4,011 × 10⁻³ ms | 2,98 × 10⁻⁴ ms | 2,896 × 10⁻³ ms | 3,716 × 10⁻³ ms | 2,2 × 10⁻⁴ ms | 2048 |
| 7 | lmm+cheb | 3,179 × 10⁻³ ms | 3,105 × 10⁻³ ms | 2,717 × 10⁻³ ms | 3,789 × 10⁻³ ms | 2,53 × 10⁻⁴ ms | 2,905 × 10⁻³ ms | 3,52 × 10⁻³ ms | 2,64 × 10⁻⁴ ms | 2048 |
| 7 | squarefree | 2,768 × 10⁰ ms | 2,748 × 10⁰ ms | 2,54 × 10⁰ ms | 3,075 × 10⁰ ms | 1,5 × 10⁻¹ ms | 2,598 × 10⁰ ms | 3,009 × 10⁰ ms | 2,1 × 10⁻¹ ms | 2 |
| 7 | brute (tahmin) | 1,409 × 10⁴ ms | 1,404 × 10⁴ ms | 1,287 × 10⁴ ms | 1,59 × 10⁴ ms | 8,99 × 10² ms | 1,3 × 10⁴ ms | 1,553 × 10⁴ ms | 1,41 × 10³ ms | 1 |
| 7 | auto | 3,231 × 10⁻³ ms | 3,201 × 10⁻³ ms | 2,949 × 10⁻³ ms | 3,965 × 10⁻³ ms | 2,4 × 10⁻⁴ ms | 2,951 × 10⁻³ ms | 3,543 × 10⁻³ ms | 1,7 × 10⁻⁴ ms | 2048 |
| 8 | lmm+pair | 3,653 × 10⁻² ms | 3,639 × 10⁻² ms | 3,455 × 10⁻² ms | 4,041 × 10⁻² ms | 1,6 × 10⁻³ ms | 3,475 × 10⁻² ms | 3,955 × 10⁻² ms | 2,3 × 10⁻³ ms | 256 |
| 8 | lmm+cheb | 3,65 × 10⁻² ms | 3,6 × 10⁻² ms | 3,39 × 10⁻² ms | 4,082 × 10⁻² ms | 2 × 10⁻³ ms | 3,41 × 10⁻² ms | 4,026 × 10⁻² ms | 1,1 × 10⁻³ ms | 128 |
| 8 | squarefree | 2,006 × 10⁻¹ ms | 1,97 × 10⁻¹ ms | 1,905 × 10⁻¹ ms | 2,264 × 10⁻¹ ms | 1,1 × 10⁻² ms | 1,917 × 10⁻¹ ms | 2,218 × 10⁻¹ ms | 8,4 × 10⁻³ ms | 32 |
| 8 | wide | 3,726 × 10¹ ms | 3,673 × 10¹ ms | 3,554 × 10¹ ms | 4,007 × 10¹ ms | 1,61 × 10⁰ ms | 3,557 × 10¹ ms | 3,999 × 10¹ ms | 1,8 × 10⁰ ms | 1 |
| 8 | brute | 1,426 × 10¹ ms | 1,404 × 10¹ ms | 1,353 × 10¹ ms | 1,697 × 10¹ ms | 8,05 × 10⁻¹ ms | 1,358 × 10¹ ms | 1,537 × 10¹ ms | 4,3 × 10⁻¹ ms | 1 |
| 8 | auto | 3,711 × 10⁻² ms | 3,639 × 10⁻² ms | 3,449 × 10⁻² ms | 4,117 × 10⁻² ms | 2,21 × 10⁻³ ms | 3,454 × 10⁻² ms | 4,102 × 10⁻² ms | 2,93 × 10⁻³ ms | 256 |
| 9 | filter | 1,404 × 10⁻³ ms | 1,39 × 10⁻³ ms | 1,332 × 10⁻³ ms | 1,614 × 10⁻³ ms | 8,5 × 10⁻⁵ ms | 1,332 × 10⁻³ ms | 1,578 × 10⁻³ ms | 1,1 × 10⁻⁴ ms | 4096 |
| 9 | jump | 1,458 × 10⁻³ ms | 1,449 × 10⁻³ ms | 1,351 × 10⁻³ ms | 1,598 × 10⁻³ ms | 8,3 × 10⁻⁵ ms | 1,351 × 10⁻³ ms | 1,589 × 10⁻³ ms | 1,34 × 10⁻⁴ ms | 4096 |
| 9 | scan+pair | 1,565 × 10⁻³ ms | 1,55 × 10⁻³ ms | 1,429 × 10⁻³ ms | 1,737 × 10⁻³ ms | 9,6 × 10⁻⁵ ms | 1,445 × 10⁻³ ms | 1,732 × 10⁻³ ms | 1,44 × 10⁻⁴ ms | 4096 |
| 9 | scan+cheb | 1,489 × 10⁻³ ms | 1,458 × 10⁻³ ms | 1,399 × 10⁻³ ms | 1,696 × 10⁻³ ms | 9,2 × 10⁻⁵ ms | 1,401 × 10⁻³ ms | 1,68 × 10⁻³ ms | 5,6 × 10⁻⁵ ms | 4096 |
| 9 | lmm+pair | 1,577 × 10⁻³ ms | 1,522 × 10⁻³ ms | 1,451 × 10⁻³ ms | 1,83 × 10⁻³ ms | 1,2 × 10⁻⁴ ms | 1,468 × 10⁻³ ms | 1,795 × 10⁻³ ms | 1 × 10⁻⁴ ms | 4096 |
| 9 | lmm+cheb | 1,528 × 10⁻³ ms | 1,476 × 10⁻³ ms | 1,414 × 10⁻³ ms | 1,665 × 10⁻³ ms | 8,7 × 10⁻⁵ ms | 1,429 × 10⁻³ ms | 1,65 × 10⁻³ ms | 9,3 × 10⁻⁵ ms | 4096 |
| 9 | squarefree | 7,822 × 10⁻² ms | 7,766 × 10⁻² ms | 7,25 × 10⁻² ms | 8,57 × 10⁻² ms | 3,8 × 10⁻³ ms | 7,384 × 10⁻² ms | 8,423 × 10⁻² ms | 4,84 × 10⁻³ ms | 128 |
| 9 | brute | 1,082 × 10¹ ms | 1,075 × 10¹ ms | 1,025 × 10¹ ms | 1,196 × 10¹ ms | 4,2 × 10⁻¹ ms | 1,039 × 10¹ ms | 1,157 × 10¹ ms | 3,5 × 10⁻¹ ms | 1 |
| 9 | auto | 1,532 × 10⁻³ ms | 1,487 × 10⁻³ ms | 1,428 × 10⁻³ ms | 1,705 × 10⁻³ ms | 9,4 × 10⁻⁵ ms | 1,433 × 10⁻³ ms | 1,678 × 10⁻³ ms | 7,8 × 10⁻⁵ ms | 4096 |
| 10 | factor | 4,34 × 10⁻⁴ ms | 4,19 × 10⁻⁴ ms | 3,9 × 10⁻⁴ ms | 5,64 × 10⁻⁴ ms | 4,5 × 10⁻⁵ ms | 3,96 × 10⁻⁴ ms | 5,12 × 10⁻⁴ ms | 3,7 × 10⁻⁵ ms | 8192 |
| 10 | brute | 1,332 × 10⁻¹ ms | 1,313 × 10⁻¹ ms | 1,279 × 10⁻¹ ms | 1,441 × 10⁻¹ ms | 5 × 10⁻³ ms | 1,28 × 10⁻¹ ms | 1,441 × 10⁻¹ ms | 4,8 × 10⁻³ ms | 64 |
| 10 | auto | 4,236 × 10⁻⁴ ms | 4,233 × 10⁻⁴ ms | 3,989 × 10⁻⁴ ms | 4,663 × 10⁻⁴ ms | 2 × 10⁻⁵ ms | 4,016 × 10⁻⁴ ms | 4,575 × 10⁻⁴ ms | 3,85 × 10⁻⁵ ms | 16384 |
| 11 | factor | 4,865 × 10⁻¹ ms | 4,828 × 10⁻¹ ms | 4,731 × 10⁻¹ ms | 5,169 × 10⁻¹ ms | 1,4 × 10⁻² ms | 4,744 × 10⁻¹ ms | 5,159 × 10⁻¹ ms | 1,2 × 10⁻² ms | 16 |
| 11 | brute | 1,25 × 10⁻³ ms | 1,237 × 10⁻³ ms | 1,19 × 10⁻³ ms | 1,37 × 10⁻³ ms | 5,1 × 10⁻⁵ ms | 1,19 × 10⁻³ ms | 1,359 × 10⁻³ ms | 2,7 × 10⁻⁵ ms | 4096 |
| 11 | auto | 4,814 × 10⁻¹ ms | 4,766 × 10⁻¹ ms | 4,612 × 10⁻¹ ms | 5,2 × 10⁻¹ ms | 1,5 × 10⁻² ms | 4,675 × 10⁻¹ ms | 5,055 × 10⁻¹ ms | 1,3 × 10⁻² ms | 16 |
| 12 | constant | 8,183 × 10⁻⁴ ms | 7,91 × 10⁻⁴ ms | 7,66 × 10⁻⁴ ms | 9,222 × 10⁻⁴ ms | 5 × 10⁻⁵ ms | 7,67 × 10⁻⁴ ms | 8,969 × 10⁻⁴ ms | 4,8 × 10⁻⁵ ms | 8192 |
| 12 | brute | 1,388 × 10⁻² ms | 1,414 × 10⁻² ms | 1,284 × 10⁻² ms | 1,493 × 10⁻² ms | 7,2 × 10⁻⁴ ms | 1,29 × 10⁻² ms | 1,476 × 10⁻² ms | 1,15 × 10⁻³ ms | 512 |
| 12 | auto | 8,387 × 10⁻⁴ ms | 8,289 × 10⁻⁴ ms | 7,605 × 10⁻⁴ ms | 9,674 × 10⁻⁴ ms | 6,16 × 10⁻⁵ ms | 7,688 × 10⁻⁴ ms | 9,244 × 10⁻⁴ ms | 1,09 × 10⁻⁴ ms | 8192 |
| 13 | square | 5,994 × 10⁻³ ms | 6,001 × 10⁻³ ms | 4,69 × 10⁻³ ms | 6,733 × 10⁻³ ms | 4,99 × 10⁻⁴ ms | 5,345 × 10⁻³ ms | 6,647 × 10⁻³ ms | 6,45 × 10⁻⁴ ms | 1024 |
| 13 | brute | 1,537 × 10⁻² ms | 1,529 × 10⁻² ms | 1,423 × 10⁻² ms | 1,692 × 10⁻² ms | 8,9 × 10⁻⁴ ms | 1,424 × 10⁻² ms | 1,658 × 10⁻² ms | 1,62 × 10⁻³ ms | 512 |
| 13 | auto | 5,988 × 10⁻³ ms | 5,977 × 10⁻³ ms | 5,181 × 10⁻³ ms | 6,704 × 10⁻³ ms | 4 × 10⁻⁴ ms | 5,497 × 10⁻³ ms | 6,606 × 10⁻³ ms | 4,5 × 10⁻⁴ ms | 1024 |
| 14 | square (kompakt) | 2,86 × 10⁻⁴ ms | 2,82 × 10⁻⁴ ms | 2,25 × 10⁻⁴ ms | 3,433 × 10⁻⁴ ms | 2,8 × 10⁻⁵ ms | 2,4 × 10⁻⁴ ms | 3,253 × 10⁻⁴ ms | 2,9 × 10⁻⁵ ms | 16384 |
| 14 | brute (tahmin) | 2,385 × 10⁷ ms | 2,361 × 10⁷ ms | 2,116 × 10⁷ ms | 2,646 × 10⁷ ms | 1,38 × 10⁶ ms | 2,207 × 10⁷ ms | 2,599 × 10⁷ ms | 2,09 × 10⁶ ms | 1 |
| 14 | auto (kompakt) | 3,036 × 10⁻⁴ ms | 3,043 × 10⁻⁴ ms | 2,505 × 10⁻⁴ ms | 3,41 × 10⁻⁴ ms | 2,82 × 10⁻⁵ ms | 2,606 × 10⁻⁴ ms | 3,392 × 10⁻⁴ ms | 4,61 × 10⁻⁵ ms | 32768 |
| 15 | decreasing | 2,539 × 10⁻³ ms | 2,458 × 10⁻³ ms | 2,26 × 10⁻³ ms | 3,044 × 10⁻³ ms | 2,3 × 10⁻⁴ ms | 2,31 × 10⁻³ ms | 2,972 × 10⁻³ ms | 2,49 × 10⁻⁴ ms | 2048 |
| 15 | brute | 1,11 × 10⁻² ms | 1,12 × 10⁻² ms | 1,035 × 10⁻² ms | 1,177 × 10⁻² ms | 4,2 × 10⁻⁴ ms | 1,045 × 10⁻² ms | 1,165 × 10⁻² ms | 5,1 × 10⁻⁴ ms | 512 |
| 15 | auto | 2,465 × 10⁻³ ms | 2,469 × 10⁻³ ms | 2,272 × 10⁻³ ms | 2,766 × 10⁻³ ms | 1,37 × 10⁻⁴ ms | 2,298 × 10⁻³ ms | 2,667 × 10⁻³ ms | 2,17 × 10⁻⁴ ms | 4096 |
| 16 | negative | 3,141 × 10⁻⁴ ms | 3,098 × 10⁻⁴ ms | 2,68 × 10⁻⁴ ms | 3,625 × 10⁻⁴ ms | 2,9 × 10⁻⁵ ms | 2,7 × 10⁻⁴ ms | 3,545 × 10⁻⁴ ms | 4,21 × 10⁻⁵ ms | 16384 |
| 16 | brute | 3,923 × 10⁻⁴ ms | 4,047 × 10⁻⁴ ms | 3,543 × 10⁻⁴ ms | 4,227 × 10⁻⁴ ms | 2,4 × 10⁻⁵ ms | 3,575 × 10⁻⁴ ms | 4,166 × 10⁻⁴ ms | 3,48 × 10⁻⁵ ms | 16384 |
| 16 | auto | 3,094 × 10⁻⁴ ms | 3,11 × 10⁻⁴ ms | 2,7 × 10⁻⁴ ms | 3,583 × 10⁻⁴ ms | 2,7 × 10⁻⁵ ms | 2,71 × 10⁻⁴ ms | 3,441 × 10⁻⁴ ms | 4,7 × 10⁻⁵ ms | 16384 |

## İşlem sayaçları

Sıfır gözlenen bir değerdir. Çizgi ilgili sayacın uygulanmadığını veya kaydedilmediğini gösterir. Tahmini brute satırlarındaki sayaçlar yalnız örnek içindir. Ayrı JavaScript kopyasında tamKok, uygun, ilerle çağrıları ve sürekli kesir ile Chebyshev döngüleri sayılır. BigInt sayaçları kaynakta sonucu BigInt olan ikili *, / ve % ifadelerini sayar. Üs alma, sayı türündeki çarpımlar ve tarayıcının iç işlemleri kapsam dışıdır. Atlanan konumlar ayrı tek adımlı yürüyüşle sayılır. Son doğrulama doğrudan taramada sınanan indis, Pell ve çarpan yollarında pozitif sonuç kontrolüdür.

| No | Yol | Tam sayı karekökü | Kontrol edilen indis | Başlangıç adayı | Başlangıç ailesi | Sürekli kesir adımı | Pell çarpımı |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | filter | 5 | — | 2 | 1 | 2 | 5 |
| 1 | jump | 5 | — | 2 | 1 | 2 | 5 |
| 1 | scan+pair | 4 | — | 1 | 1 | 2 | 5 |
| 1 | scan+cheb | 4 | — | 1 | 1 | 2 | 2 |
| 1 | lmm+pair | 3 | — | — | 1 | 2 | 5 |
| 1 | lmm+cheb | 3 | — | — | 1 | 2 | 2 |
| 1 | squarefree | 56 | 53 | — | — | 2 | — |
| 1 | brute | 1000 | 1000 | — | — | — | — |
| 1 | auto | 4 | — | 1 | 1 | 2 | 2 |
| 2 | filter | 13 | — | 10 | 3 | 2 | 17 |
| 2 | jump | 13 | — | 10 | 3 | 2 | 15 |
| 2 | scan+pair | 8 | — | 5 | 3 | 2 | 15 |
| 2 | scan+cheb | 8 | — | 5 | 3 | 2 | 7 |
| 2 | lmm+pair | 9 | — | — | 3 | 2 | 17 |
| 2 | lmm+cheb | 9 | — | — | 3 | 2 | 9 |
| 2 | squarefree | 783 | 780 | — | — | 2 | — |
| 2 | brute | 100000 | 100000 | — | — | — | — |
| 2 | auto | 8 | — | 5 | 3 | 2 | 7 |
| 3 | lmm+pair | 122 | — | — | 15 | 16 | 42 |
| 3 | lmm+cheb | 122 | — | — | 15 | 16 | 24 |
| 3 | squarefree | 38969 | 38966 | — | — | 16 | — |
| 3 | brute (tahmin) | 90000 | 90000 | — | — | — | — |
| 3 | auto | 123 | — | — | 15 | 16 | 24 |
| 4 | lmm+pair | 67 | — | — | 5 | 6 | 12 |
| 4 | lmm+cheb | 67 | — | — | 5 | 6 | 8 |
| 4 | squarefree | 715 | 712 | — | — | 6 | — |
| 4 | wide | 349898 | — | 349895 | 5 | 6 | 4 |
| 4 | brute | 100000 | 100000 | — | — | — | — |
| 4 | auto | 716 | 712 | — | — | 6 | — |
| 5 | filter | 401 | — | 398 | 3 | 2 | 10 |
| 5 | jump | 401 | — | 398 | 3 | 2 | 13 |
| 5 | scan+pair | 202 | — | 199 | 3 | 2 | 13 |
| 5 | scan+cheb | 202 | — | 199 | 3 | 2 | 3 |
| 5 | lmm+pair | 8 | — | — | 3 | 2 | 15 |
| 5 | lmm+cheb | 8 | — | — | 3 | 2 | 5 |
| 5 | squarefree | 185 | 182 | — | — | 2 | — |
| 5 | brute | 10000 | 10000 | — | — | — | — |
| 5 | auto | 203 | — | 199 | 3 | 2 | 3 |
| 6 | filter | 11 | — | 8 | 2 | 2 | 7 |
| 6 | jump | 11 | — | 8 | 2 | 2 | 5 |
| 6 | scan+pair | 7 | — | 4 | 2 | 2 | 5 |
| 6 | scan+cheb | 7 | — | 4 | 2 | 2 | 1 |
| 6 | lmm+pair | 7 | — | — | 2 | 2 | 6 |
| 6 | lmm+cheb | 7 | — | — | 2 | 2 | 2 |
| 6 | squarefree | 56 | 53 | — | — | 2 | — |
| 6 | standard | 7 | — | — | 2 | 2 | 2 |
| 6 | brute | 1000 | 1000 | — | — | — | — |
| 6 | auto | 7 | — | 4 | 2 | 2 | 1 |
| 7 | filter | 5 | — | 2 | 1 | 2 | 12 |
| 7 | jump | 5 | — | 2 | 1 | 2 | 13 |
| 7 | scan+pair | 4 | — | 1 | 1 | 2 | 13 |
| 7 | scan+cheb | 4 | — | 1 | 1 | 2 | 1 |
| 7 | lmm+pair | 3 | — | — | 1 | 2 | 13 |
| 7 | lmm+cheb | 3 | — | — | 1 | 2 | 1 |
| 7 | squarefree | 17074 | 17071 | — | — | 2 | — |
| 7 | brute (tahmin) | 90000 | 90000 | — | — | — | — |
| 7 | auto | 4 | — | 1 | 1 | 2 | 1 |
| 8 | lmm+pair | 122 | — | — | 13 | 16 | 35 |
| 8 | lmm+cheb | 122 | — | — | 13 | 16 | 22 |
| 8 | squarefree | 1232 | 1229 | — | — | 16 | — |
| 8 | wide | 484769 | — | 484766 | 13 | 16 | 8 |
| 8 | brute | 100000 | 100000 | — | — | — | — |
| 8 | auto | 123 | — | — | 13 | 16 | 22 |
| 9 | filter | 5 | — | 2 | 1 | 2 | 7 |
| 9 | jump | 5 | — | 2 | 1 | 2 | 6 |
| 9 | scan+pair | 4 | — | 1 | 1 | 2 | 6 |
| 9 | scan+cheb | 4 | — | 1 | 1 | 2 | 2 |
| 9 | lmm+pair | 3 | — | — | 1 | 2 | 6 |
| 9 | lmm+cheb | 3 | — | — | 1 | 2 | 2 |
| 9 | squarefree | 481 | 478 | — | — | 2 | — |
| 9 | brute | 78408 | 78408 | — | — | — | — |
| 9 | auto | 4 | — | 1 | 1 | 2 | 2 |
| 10 | factor | 1 | — | — | — | — | — |
| 10 | brute | 1000 | 1000 | — | — | — | — |
| 10 | auto | 1 | — | — | — | — | — |
| 11 | factor | 1 | — | — | — | — | — |
| 11 | brute | 7 | 10 | — | — | — | — |
| 11 | auto | 1 | — | — | — | — | — |
| 12 | constant | 0 | — | — | — | — | — |
| 12 | brute | 100 | 100 | — | — | — | — |
| 12 | auto | 0 | — | — | — | — | — |
| 13 | square | 1 | — | — | — | — | — |
| 13 | brute | 100 | 100 | — | — | — | — |
| 13 | auto | 1 | — | — | — | — | — |
| 14 | square (kompakt) | 1 | — | — | — | — | — |
| 14 | brute (tahmin) | 90000 | 90000 | — | — | — | — |
| 14 | auto (kompakt) | 1 | — | — | — | — | — |
| 15 | decreasing | 9 | 9 | — | — | — | — |
| 15 | brute | 9 | 100 | — | — | — | — |
| 15 | auto | 9 | 9 | — | — | — | — |
| 16 | negative | 0 | — | — | — | — | — |
| 16 | brute | 0 | 3 | — | — | — | — |
| 16 | auto | 0 | — | — | — | — | — |

| No | Yol | Modüler kontrol | Atlanan konum | LMM kalıntısı | LMM kökü | PQa adımı | Chebyshev adımı |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | filter | 8 | 0 | — | — | — | — |
| 1 | jump | 5 | 2 | — | — | — | — |
| 1 | scan+pair | 2 | 2 | — | — | — | — |
| 1 | scan+cheb | 2 | 2 | — | — | — | 2 |
| 1 | lmm+pair | 2 | 2 | 0 | 0 | 0 | — |
| 1 | lmm+cheb | 2 | 2 | 0 | 0 | 0 | 2 |
| 1 | squarefree | — | — | — | — | — | — |
| 1 | brute | — | — | — | — | — | — |
| 1 | auto | 2 | 2 | — | — | — | 2 |
| 2 | filter | 26 | 0 | — | — | — | — |
| 2 | jump | 15 | 8 | — | — | — | — |
| 2 | scan+pair | 6 | 8 | — | — | — | — |
| 2 | scan+cheb | 6 | 8 | — | — | — | 6 |
| 2 | lmm+pair | 6 | 8 | 5 | 2 | 6 | — |
| 2 | lmm+cheb | 6 | 8 | 5 | 2 | 6 | 6 |
| 2 | squarefree | — | — | — | — | — | — |
| 2 | brute | — | — | — | — | — | — |
| 2 | auto | 6 | 8 | — | — | — | 6 |
| 3 | lmm+pair | 30 | 7 | 77 | 14 | 119 | — |
| 3 | lmm+cheb | 30 | 7 | 77 | 14 | 119 | 3 |
| 3 | squarefree | — | — | — | — | — | — |
| 3 | brute (tahmin) | — | — | — | — | — | — |
| 3 | auto | 30 | 7 | 77 | 14 | 119 | 3 |
| 4 | lmm+pair | 10 | 6 | 10779 | 8 | 64 | — |
| 4 | lmm+cheb | 10 | 6 | 10779 | 8 | 64 | 0 |
| 4 | squarefree | — | — | — | — | — | — |
| 4 | wide | 10 | 6 | — | — | — | 0 |
| 4 | brute | — | — | — | — | — | — |
| 4 | auto | — | — | — | — | — | — |
| 5 | filter | 20 | 0 | — | — | — | — |
| 5 | jump | 16 | 0 | — | — | — | — |
| 5 | scan+pair | 6 | 0 | — | — | — | — |
| 5 | scan+cheb | 6 | 0 | — | — | — | 7 |
| 5 | lmm+pair | 6 | 0 | 199 | 2 | 5 | — |
| 5 | lmm+cheb | 6 | 0 | 199 | 2 | 5 | 7 |
| 5 | squarefree | — | — | — | — | — | — |
| 5 | brute | — | — | — | — | — | — |
| 5 | auto | 6 | 0 | — | — | — | 7 |
| 6 | filter | 10 | 0 | — | — | — | — |
| 6 | jump | 7 | 4 | — | — | — | — |
| 6 | scan+pair | 4 | 4 | — | — | — | — |
| 6 | scan+cheb | 4 | 4 | — | — | — | 2 |
| 6 | lmm+pair | 4 | 4 | 2 | 2 | 4 | — |
| 6 | lmm+cheb | 4 | 4 | 2 | 2 | 4 | 2 |
| 6 | squarefree | — | — | — | — | — | — |
| 6 | standard | 4 | 4 | 6 | 2 | 4 | 2 |
| 6 | brute | — | — | — | — | — | — |
| 6 | auto | 4 | 4 | — | — | — | 2 |
| 7 | filter | 24 | 0 | — | — | — | — |
| 7 | jump | 14 | 0 | — | — | — | — |
| 7 | scan+pair | 2 | 0 | — | — | — | — |
| 7 | scan+cheb | 2 | 0 | — | — | — | 11 |
| 7 | lmm+pair | 2 | 0 | 0 | 0 | 0 | — |
| 7 | lmm+cheb | 2 | 0 | 0 | 0 | 0 | 11 |
| 7 | squarefree | — | — | — | — | — | — |
| 7 | brute (tahmin) | — | — | — | — | — | — |
| 7 | auto | 2 | 0 | — | — | — | 11 |
| 8 | lmm+pair | 26 | 5 | 77 | 14 | 119 | — |
| 8 | lmm+cheb | 26 | 5 | 77 | 14 | 119 | 0 |
| 8 | squarefree | — | — | — | — | — | — |
| 8 | wide | 26 | 5 | — | — | — | 0 |
| 8 | brute | — | — | — | — | — | — |
| 8 | auto | 26 | 5 | 77 | 14 | 119 | 0 |
| 9 | filter | 11 | 0 | — | — | — | — |
| 9 | jump | 6 | 3 | — | — | — | — |
| 9 | scan+pair | 2 | 3 | — | — | — | — |
| 9 | scan+cheb | 2 | 3 | — | — | — | 3 |
| 9 | lmm+pair | 2 | 3 | 0 | 0 | 0 | — |
| 9 | lmm+cheb | 2 | 3 | 0 | 0 | 0 | 3 |
| 9 | squarefree | — | — | — | — | — | — |
| 9 | brute | — | — | — | — | — | — |
| 9 | auto | 2 | 3 | — | — | — | 3 |
| 10 | factor | 2 | — | — | — | — | — |
| 10 | brute | — | — | — | — | — | — |
| 10 | auto | 2 | — | — | — | — | — |
| 11 | factor | 1 | — | — | — | — | — |
| 11 | brute | — | — | — | — | — | — |
| 11 | auto | 1 | — | — | — | — | — |
| 12 | constant | — | — | — | — | — | — |
| 12 | brute | — | — | — | — | — | — |
| 12 | auto | — | — | — | — | — | — |
| 13 | square | — | — | — | — | — | — |
| 13 | brute | — | — | — | — | — | — |
| 13 | auto | — | — | — | — | — | — |
| 14 | square (kompakt) | — | — | — | — | — | — |
| 14 | brute (tahmin) | — | — | — | — | — | — |
| 14 | auto (kompakt) | — | — | — | — | — | — |
| 15 | decreasing | — | — | — | — | — | — |
| 15 | brute | — | — | — | — | — | — |
| 15 | auto | — | — | — | — | — | — |
| 16 | negative | — | — | — | — | — | — |
| 16 | brute | — | — | — | — | — | — |
| 16 | auto | — | — | — | — | — | — |

| No | Yol | BigInt çarpması | BigInt bölmesi | BigInt kalanı | Son doğrulama | Çarpan adayı |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | filter | 69 | 11 | 14 | 2 | — |
| 1 | jump | 69 | 11 | 9 | 2 | — |
| 1 | scan+pair | 64 | 11 | 3 | 2 | — |
| 1 | scan+cheb | 62 | 11 | 4 | 2 | — |
| 1 | lmm+pair | 59 | 11 | 4 | 2 | — |
| 1 | lmm+cheb | 57 | 11 | 5 | 2 | — |
| 1 | squarefree | 240 | 56 | 0 | 53 | — |
| 1 | brute | 4000 | 1000 | 0 | 1000 | — |
| 1 | auto | 62 | 11 | 4 | 2 | — |
| 2 | filter | 187 | 29 | 44 | 8 | — |
| 2 | jump | 177 | 29 | 27 | 8 | — |
| 2 | scan+pair | 152 | 29 | 9 | 8 | — |
| 2 | scan+cheb | 151 | 29 | 12 | 8 | — |
| 2 | lmm+pair | 247 | 62 | 49 | 8 | — |
| 2 | lmm+cheb | 246 | 62 | 52 | 8 | — |
| 2 | squarefree | 3148 | 783 | 0 | 780 | — |
| 2 | brute | 400000 | 100000 | 0 | 100000 | — |
| 2 | auto | 151 | 29 | 12 | 8 | — |
| 3 | lmm+pair | 1687 | 455 | 612 | 13 | — |
| 3 | lmm+cheb | 1660 | 461 | 615 | 13 | — |
| 3 | squarefree | 156032 | 38997 | 0 | 38966 | — |
| 3 | brute (tahmin) | 360000 | 90000 | 0 | 90000 | — |
| 3 | auto | 1663 | 461 | 616 | 13 | — |
| 4 | lmm+pair | 11478 | 216 | 20991 | 1 | — |
| 4 | lmm+cheb | 11473 | 216 | 20991 | 1 | — |
| 4 | squarefree | 2916 | 723 | 0 | 712 | — |
| 4 | wide | 1749581 | 14 | 12 | 1 | — |
| 4 | brute | 400000 | 100000 | 0 | 100000 | — |
| 4 | auto | 2919 | 723 | 1 | 712 | — |
| 5 | filter | 2095 | 32 | 40 | 9 | — |
| 5 | jump | 2110 | 32 | 32 | 9 | — |
| 5 | scan+pair | 1115 | 32 | 12 | 9 | — |
| 5 | scan+cheb | 1108 | 30 | 15 | 9 | — |
| 5 | lmm+pair | 430 | 65 | 439 | 9 | — |
| 5 | lmm+cheb | 423 | 63 | 442 | 9 | — |
| 5 | squarefree | 756 | 185 | 0 | 182 | — |
| 5 | brute | 40000 | 10000 | 0 | 10000 | — |
| 5 | auto | 1111 | 30 | 16 | 9 | — |
| 6 | filter | 112 | 12 | 16 | 3 | — |
| 6 | jump | 102 | 12 | 12 | 3 | — |
| 6 | scan+pair | 82 | 12 | 6 | 3 | — |
| 6 | scan+cheb | 78 | 12 | 7 | 3 | — |
| 6 | lmm+pair | 129 | 29 | 23 | 3 | — |
| 6 | lmm+cheb | 125 | 29 | 24 | 3 | — |
| 6 | squarefree | 240 | 56 | 0 | 53 | — |
| 6 | standard | 137 | 32 | 33 | 3 | — |
| 6 | brute | 4000 | 1000 | 0 | 1000 | — |
| 6 | auto | 78 | 12 | 7 | 3 | — |
| 7 | filter | 131 | 38 | 48 | 11 | — |
| 7 | jump | 136 | 38 | 28 | 11 | — |
| 7 | scan+pair | 131 | 38 | 4 | 11 | — |
| 7 | scan+cheb | 120 | 20 | 5 | 11 | — |
| 7 | lmm+pair | 126 | 38 | 5 | 11 | — |
| 7 | lmm+cheb | 115 | 20 | 6 | 11 | — |
| 7 | squarefree | 68312 | 17074 | 0 | 17071 | — |
| 7 | brute (tahmin) | 360000 | 90000 | 0 | 90000 | — |
| 7 | auto | 120 | 20 | 5 | 11 | — |
| 8 | lmm+pair | 1636 | 440 | 604 | 8 | — |
| 8 | lmm+cheb | 1610 | 440 | 604 | 8 | — |
| 8 | squarefree | 5083 | 1260 | 0 | 1229 | — |
| 8 | wide | 2424100 | 55 | 42 | 8 | — |
| 8 | brute | 400000 | 100000 | 0 | 100000 | — |
| 8 | auto | 1613 | 440 | 605 | 8 | — |
| 9 | filter | 82 | 14 | 19 | 3 | — |
| 9 | jump | 77 | 14 | 11 | 3 | — |
| 9 | scan+pair | 72 | 14 | 3 | 3 | — |
| 9 | scan+cheb | 69 | 12 | 4 | 3 | — |
| 9 | lmm+pair | 67 | 14 | 4 | 3 | — |
| 9 | lmm+cheb | 64 | 12 | 5 | 3 | — |
| 9 | squarefree | 1940 | 481 | 0 | 478 | — |
| 9 | brute | 313632 | 78408 | 0 | 78408 | — |
| 9 | auto | 69 | 12 | 4 | 3 | — |
| 10 | factor | 32 | 11 | 16 | 0 | 6 |
| 10 | brute | 4000 | 1000 | 0 | 1000 | — |
| 10 | auto | 32 | 11 | 16 | 0 | 6 |
| 11 | factor | 76639 | 40 | 25586 | 0 | 25524 |
| 11 | brute | 34 | 10 | 0 | 10 | — |
| 11 | auto | 76639 | 40 | 25586 | 0 | 25524 |
| 12 | constant | 0 | 0 | 0 | — | — |
| 12 | brute | 400 | 100 | 0 | 100 | — |
| 12 | auto | 0 | 0 | 0 | — | — |
| 13 | square | 102 | 0 | 0 | — | — |
| 13 | brute | 400 | 100 | 0 | 100 | — |
| 13 | auto | 102 | 0 | 0 | — | — |
| 14 | square (kompakt) | 2 | 0 | 0 | — | — |
| 14 | brute (tahmin) | 360000 | 90000 | 0 | 90000 | — |
| 14 | auto (kompakt) | 2 | 0 | 0 | — | — |
| 15 | decreasing | 36 | 9 | 0 | 9 | — |
| 15 | brute | 218 | 100 | 0 | 100 | — |
| 15 | auto | 36 | 9 | 0 | 9 | — |
| 16 | negative | 1 | 0 | 0 | — | — |
| 16 | brute | 6 | 3 | 0 | 3 | — |
| 16 | auto | 1 | 0 | 0 | — | — |

## Ölçüm protokolü ve sınırlar

Intel(R) Core(TM) Ultra 7 155U · linux x64 · Helium/Chromium 151.0.7922.71 · 2026-12-30T21:38:45.342Z. Deney biçimi v1. [Ölçülen kaynak](https://github.com/PikaMutless/pell-terminal/commit/672c0e80b1328aa8976066b507c61ec281476ceb) `672c0e80b1328aa8976066b507c61ec281476ceb`. Kaynak SHA-256 özeti `45a64eaeec21f6e7a783675be391e09d1f725bcfd7335a4feb4b00d67916c09a`.

Playwright izole bir belgede gerçek tarayıcı JavaScript’ini çalıştırır. performance.now saat kuantumu yaklaşık 5 × 10⁻³ ms. Dört ısınma çağrısından sonra grup süresi en az 5 × 10⁰ ms ve 200 saat kuantumu olana kadar tekrar sayısı ikiye katlanır. Üst sınır 131.072 çağrı. 17 grupta sıra döndürülür ve yön değiştirilir. Her grup süresi çağrı sayısına bölünür. Bant, etkin saat kuantumu ile medyandan mutlak sapmaların medyanının iki katından büyük olanıdır. Bu betimleyici bant istatistiksel güven aralığı değildir. Tek cihaz, JIT, bellek temizleme ve işletim sistemi gürültüsü sıralamayı etkiler.

Ölçümde seçilen yola ait temel birim, başlangıç, üretim ve çözücünün denetimleri dahildir. Normal çift listeleri zamanlayıcı içinde üretilir. Sayaç, iz, çizim, dosya yazma ve Python referansı dışarıdadır. N ≤ 200.000 için terimler bağımsız toplanır. Büyük Pell örneklerinde karesiz bölen özelliğini paylaşan referans tüm çiftlerle çapraz kontrol sağlar. 100 milyar satırlık kompakt çıktıda adet ve altı satır denetlenir. N > 200.000 için brute süresi ilk, orta ve son 30.000 indisin sürelerinden N/90.000 ile ölçeklenir. Bant örnekleme yanlılığını kapsamaz. Ana hesaplayıcının canlı örnekleme sınırı 90.000 olarak korunur.

Önceki dört satırlı canlı yarışın yerini çevrimdışı karşılaştırma aldı. Ortak saat, görünür en uzun medyanı 1× hızda 1 × 10⁴ ms görsel süreye taşır. Optimize görünümde brute ölçeğin dışındadır. Süre uzunluğu t/maks(t), isteğe bağlı logaritmik değer log(1+t/min)/log(1+maks/min) olur. Oranlar ham ölçülmüş medyanlardan gelir. İşlem çubuğu yalnız seçilen sayacı normalize eder. Ayrı iz koşusundaki zaman damgaları medyana ölçeklenir. Ara aşama sayacı erken tamamlanırsa, güvenilir ara nokta yoksa veya süre tahminse ilerleme süreye dayanır. İzleme ek maliyeti aşama oranlarını etkileyebilir.

## Yeniden üretim

Ölçülen kaynak dosyalarının Git kaydı ve bağımlılıkların kurulumu gerekir. Depo kökünde Chromium uyumlu tarayıcı yolunu ayarlayın. Python yalnız denetim çiftlerini üretir.

```sh
BROWSER_BIN=/usr/bin/helium-browser bun run benchmark:demo
bun run build
bun run test
```

[Ham ölçümler](src/data/demo-benchmarks.json) Astro tarafından HTML içine gömülür. [Üretici](scripts/generate_demo_benchmarks.mjs) ve [ölçüm kodu](scripts/demo-measure.mjs) örnekleri, gerçek yöntem kimliğini, grup sürelerini, sayaçları ve aşama izlerini birlikte kaydeder. Kaynak veya tarayıcı değişirse ölçümler de değişebilir.
