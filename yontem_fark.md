# Kare Toplamlar’da yöntemlerin farkları

Amaç 1 ≤ n ≤ N aralığında Sₙ = n[2A + (n − 1)d]/2 = m² sağlayan tüm (n,m) çiftlerini bulmaktır. Kök negatif olamaz. Sıfır geçerlidir. Karşılaştırma ekranında bir satır baştan sona çalışan bir yoldur. **Otomatik** etiketi seçicinin hangi satırı kullandığını gösterir. Aynı satırın bir kez daha yarışmasını önler.

## Karşılaştırma ekranındaki 15 yol

| Kimlik | Ekrandaki ad | Ayırt edici özellik ve sınırı |
|---|---|---|
| constant | Sabit dizi · Kapalı form | d = 0. A = sr² pozitif ve s karesizse n = sj², m = srj. A = 0 ise her n, A negatifse hiçbir n geçerli. |
| square | Karesel toplam · Kapalı form | d ≠ 0, q = 2A − d = 0. Sₙ = An². A tam kare ise tüm indisler, aksi halde boş küme. |
| decreasing | Azalan dizi · Doğrusal tarama | d &lt; 0, q ≠ 0. Toplamın negatif olduğu kuyruk elenir. Kalan T indisin her biri sınanır. Kısa aralıkta hazırlık azdır. |
| negative | Negatif toplamları eleme | d pozitif ve DN + q &lt; &#124;q&#124;. Bütün toplamların negatifliği tek sınırla kanıtlanır. Eşitlikte kullanılmaz. |
| factor | Kare D · Çarpan çiftleri | D = t² pozitif. (x−ty)(x+ty) = q² eşitliğinde küçük çarpan 1’den &#124;q&#124;’ya kadar denenir. Maliyet N’den çok q’ya bağlıdır. |
| squarefree | Karesiz bölenlerle indis taraması | n = sk², s karesiz ve s ∣ 2q. Hem azalan dizide T’ye, hem pozitif kare olmayan D’de uygun büyüklükteki N’ye kadar adayları doğrudan sınar. |
| filter | Pell · Her adımda filtreleme | B altındaki her y ve her ailedeki tek tek Pell konumları denenir. Referans olarak kullanışlıdır. |
| jump | Pell · Modüler atlama | Aynı başlangıç taramasından sonra yalnız uygun fazlara gidilir. İki faz da uygunsa adım sayısı azalmaz. |
| scan+pair | Çift y taraması · Atlama · Pell çarpımı | Yalnız çift y değerlerinde başlangıç aranır. Geçerli fazlar tam Pell çarpımı ile üretilir. |
| scan+cheb | Çift y taraması · Atlama · Chebyshev | Aynı başlangıçlar kullanılır. İlk iki geçerli noktadan sonra doğrudan n ve m üretilir. |
| lmm+pair | LMM kökleri · Atlama · Pell çarpımı | Geniş başlangıç aralığında modüler kökler ve PQa ile aileler bulunur. Üretici tam Pell çarpımıdır. |
| lmm+cheb | LMM kökleri · Atlama · Chebyshev | Köklerle bulunan her ailenin kendi ilk iki noktasından sonra bağıntı kullanılır. Çok kısa ailelerde hazırlık gideri kalır. |
| brute | Brute force · Tam tarama | Her terim indisini dener. Kontrol için güçlüdür, maliyet N ile doğrusal artar. Büyük örneklerde yalnız bu yolun tam süresi tahmin edilir. |
| standard | İndirgemesiz LMM · Atlama · Chebyshev | Deneyde q çiftken R = &#124;q&#124; kullanır. Parite indirgemesinin etkisini ayırır. Tek q’da diğer satırla aynıdır. |
| wide | Geniş çift y · Atlama · Chebyshev | Deneyde çift y üst sınırı 100.000 &lt; B ≤ 1.000.000 aralığına genişletilir. Normal seçicide çalışmaz. |

## Seçicinin gerçek sırası

1. d = 0 ve ardından q = 0 kapalı formları sınanır. Kapalı aile O(1) adet büyük sayı ile saklanır. Üye sayısı ve belirli bir sıra doğrudan bulunur. Bu ifade büyük tamsayı işlemlerinin sabit zaman aldığı anlamına gelmez.
2. d &lt; 0 ise T = min(N, max(0, 1 + ⌊2A/|d|⌋)). Sₙ ≥ 0 için tam sınır budur. T &lt; 96 olduğunda kısa tarama, T ≥ 96 olduğunda var olan karesiz bölenler yolu kullanılır. Karar kodları `decreasing` ve `descendingFree`. İkinci durumda denenen indis sayısı K = Σ⌊√⌊T/s⌋⌋ olur. Sıfır toplamlı uç korunur. [Python](deney/azalan.csv) ve [Node.js](deney/azalan-js.csv) ölçümlerinde eşik deneysel olarak incelendi.
3. d pozitifse D = 2d ve x = Dn + q. DN + q &lt; |q| ise hiç çözüm yoktur. Sonra kare D için çarpan çiftleri gelir.
4. Diğer durumlarda temel birim (u,v) bulunur. Ters adım ve x üst sınırı B = min(v|q|, ⌊√(4S(N))⌋ + 1) verir. B ≤ 32 ise doğrudan çift y taranır. B &gt; 32 ise R = |q|/EBOB(2,q) hesaplanır. B ≤ 100.000 ve B ≤ 3R koşullarının ikisi de doğruysa tarama önerilir ve maliyet vekili B olur. Diğer durumda LMM önerilir ve maliyet vekili 3R olur. Bu sayı 12⌊√N⌋ değerini aşarsa önerinin yerini karesiz bölenler alır. 32, 3 ve 12 önceki [kalibrasyondan](benchmark/evidence/00_04_Nihai_Yontem_Secim_Kosullari.csv) gelir. Bunlar işlem süresi veya doğruluk sınırı değildir.
5. İlk aralıkta N ≤ 10¹¹ için 200.000 PQa adımı dolduğunda otomatik mod kısmi başlangıçları atar ve doğrudan karesiz adayları sınar. Zorlanan LMM deneyi sınırı bildirir. Daha büyük N’de 3R ≤ 90.000 &lt; 12⌊√N⌋ olduğundan bu pahalı doğrudan yol maliyet kararıyla seçilmez. Her kök için PQa, |Q| = 1 ya da aynı (P,Q) durumunun tekrarıyla sonlanır. Bu aralıkta eski 200.000 adımlık geçiş uygulanmaz. Sayaç üst sınırı 2⁵³ − 1’dir. Web işçisi 30 saniyede kesilebilir. Kesinti tam sonuç olarak sunulmaz.
6. Karşılaştırma amaçlı klasik taramalar B &gt; 100.000’de başlatılmaz. Eski Python filtre ve atlama komutları bu durumda 10¹¹’e kadar karesiz bölenlere, üzerinde seçici ve Pell çarpımına dönebilir. Karşılaştırmada süre gerçek çalışan yola aittir. Sürüm 1 ve zorlanmış bütçe kontrolleri regresyon amacı taşır.

## Aynı başlangıç veya aynı üretici ile karşılaştırma

**Filtre ile atlama** aynı norm eşitliğini kullanır. Filtre her noktada x ≡ q (mod D) ve y ≡ 0 (mod 2) denetimi yapar. Atlama ilk iki noktayı sınar. İki adım çarpanı (1 + 2Dv², 2uv) bu iki kalıntıyı korur. Hiçbiri geçerli değilse aile biter. İkisi de geçerliyse birer, yalnız biri geçerliyse ikişer adım ilerlenir. 1 ≤ n ≤ N koşulu ayrıca kontrol edilir.

**Çift y ile LMM** başlangıç bulmanın iki yoludur. İlkinde ⌈B/2⌉ kare testi yapılır. İkincide h ∣ R, h &gt; 1 için h² modülüne kök kaldırılır. H = Σh ilk denemeleri sayar. Farklı köklerin PQa uzunlukları da maliyeti etkiler. Bu yüzden H’yi B ile bire bir süre olarak kıyaslamak doğru olmaz.

**Pell çarpımı ile Chebyshev** aynı aileyi üretir. Adım birimi (a,b) için matrisin izi 2a ve determinantı 1’dir. Bundan n′′ = 2a·n′ − n + 2(a−1)q/D ve m′′ = 2a·m′ − m çıkar. Geri dönüşte q işaretlidir. Bir ailedeki sonuç sayısı sabit katsayılar için N ile en çok logaritmik artar. Toplam maliyete temel çözüm, başlangıç araması, büyük tamsayıların bit uzunluğu, satır doğrulaması ve sıralama da girer.

**Doğrudan adaylar ile modüler atlama** farklı uzaylarda çalışır. Karesiz bölenler indisleri, atlama Pell noktalarını eler. n = sk² ve (2m)² = 2n(dn + q) olduğundan s’nin her asalı 2q’yu böler. Her kalan aday yine tam kare testinden geçer. Yalnız formülü sağlayan adayları doğrulamak tek başına eksiksizlik kanıtı sağlamaz. [Türetimler ve kaynaklar](KODU_OKU.md) ile [bağımsız referans](deney/referans.py) bu ayrımı izler.

## Kaynak ve veriler

- [Karar akışı](pell-base.js), [LMM ve bağıntı](hybrid.ts), [işçi ve açıklama](public/tarama.js), [Python](python/pell.py), [Python seçicisi](python/selection.py).
- [Tarayıcı süreleri](deney/tarayici-sure.csv) ve [ayrı sayaçlar](deney/tarayici-islem.csv) her hazır örneğin gerçek ölçümünü içerir. Otomatik ölçüm seçiciyi de kapsar. [Ham grup süreleri ve izler](src/data/demo-benchmarks.json) içindeki örneklenmiş brute satırları `multiplier` ile büyütülmüştür. CSV’de bu çarpan geri alınır.
- [Uç durum yorumları](deney/YORUM.md), [betimsel istatistikler](deney/sonuclar/TUBITAK.csv) ve [ham CSV](deney/sonuclar/ham.zip).

## Çalıştırılarak doğrulanan karar örnekleri

Aşağıdaki sabit örneklerin kimlik, çıktı ve gerekçeleri regresyon testinde denetlenir. Aynı girdide birden fazla satır varsa kaynak veya üretici özellikle zorlanmıştır. Bunlar varsayılan seçimin değiştiği anlamına gelmez. `budget` için adım bütçesi bilerek sıfır yapılır.

| Karar ve seçenek | Gerçek yöntem | A, d, N | Çift | Gerekçe |
|---|---|---|---|---|
| constant:default | Sabit dizi · Kapalı form | 9, 0, 100 | 10 | d = 0 olduğu için Sₙ = 9n eşitliği doğrudan çözüldü. |
| square:default | Karesel toplam · Kapalı form | 1, 2, 100 | 100 | q = 0 olduğu için Sₙ = 1n² eşitliği doğrudan çözüldü. |
| decreasing:default | Azalan dizi · Kısa tarama | 4, -1, 100 | 5 | d = -1 olduğundan pozitif indislerde yalnız ilk 9 toplamın kontrolü gerekiyor. |
| decreasing:default | Azalan dizi · Kısa tarama | 10000, -1, 95 | 2 | d = -1 olduğundan pozitif indislerde yalnız ilk 95 toplamın kontrolü gerekiyor. |
| descendingFree:default | Azalan dizi · Karesiz bölenler | 10000, -1, 96 | 2 | Son olası indis 96 ≥ 96. Karesiz bölenler ile 25 aday sınandı. |
| descendingFree:default | Azalan dizi · Karesiz bölenler | 10000, -1, 100000 | 27 | Son olası indis 20.001 ≥ 96. Karesiz bölenler ile 464 aday sınandı. |
| negative:default | Negatif toplamları eleme | -5, 1, 3 | 0 | Son x = -5 < &#124;q&#124; = 11 olduğu için aralıktaki tüm toplamlar negatif. |
| factor:default | Kare D · Çarpan çiftleri | 7, 8, 1000 | 0 | D = 16 = 4² olduğundan (x − 4y)(x + 4y) = 36 denkleminin çarpanları denendi. |
| scan:default | Çift y taraması · Modüler atlama · Chebyshev | 2, 3, 1000 | 2 | B = 2 ≤ 32 için 1 çift y değeri incelendi. 1 aileden 3 aday üretildi. |
| scan:default | Çift y taraması · Modüler atlama · Chebyshev | 4, 3, 100000 | 8 | B = 10 ≤ 32 için 5 çift y değeri incelendi. 3 aileden 9 aday üretildi. |
| lmm:default | LMM kökleri · Modüler atlama · Chebyshev | 1, 47, 100000000 | 13 | B = 9.947.880, R = 45 için tahmini maliyet 135 ≤ 120.000 (12⌊√N⌋) ve B > 3R olduğu için 14 kök ve 119 PQa adımı incelendi. 15 aileden 13 aday üretildi. |
| legacyLimit:default | Karesiz bölenlerle indis taraması | 1, 47, 100000000 | 13 | Eski yolda B = 9.947.880 > 100.000 olduğu için doğrudan indisler sınandı. |
| cost:default | Karesiz bölenlerle indis taraması | 1, 9999, 100000 | 1 | B = 699.790, R = 9.997 için tahmini maliyet 29.991 > 3.792 (12⌊√N⌋) olduğu için 712 indis doğrudan sınandı. |
| budget:default | Karesiz bölenlerle indis taraması | 1, 47, 100000000 | 13 | LMM için 0 PQa adımı sınırına ulaşıldı. Kısmi liste atılıp 38.966 aday doğrudan sınandı. |
| filter:default | Pell + modüler filtre | 2, 3, 1000 | 2 | B = 2 başlangıç değeri tarandı ve her Pell noktası sınandı. |
| jump:default | Pell + modüler atlama | 2, 3, 1000 | 2 | B = 2 başlangıç değeri tarandı ve uygun olmayan fazlar atlandı. |
| lmm:default | LMM kökleri · Modüler atlama · Chebyshev | 2, 3, 1000 | 2 | B = 2 (zorlanmış seçim) için 0 kök ve 0 PQa adımı incelendi. 1 aileden 3 aday üretildi. |
| scan:pair | Çift y taraması · Modüler atlama · Pell çarpımı | 2, 3, 1000 | 2 | B = 2 ≤ 32 için 1 çift y değeri incelendi. 1 aileden 3 aday üretildi. |
| jump:default | Pell + modüler atlama | 4, 3, 100000 | 8 | B = 10 başlangıç değeri tarandı ve uygun olmayan fazlar atlandı. |
| filter:default | Pell + modüler filtre | 4, 3, 100000 | 8 | B = 10 başlangıç değeri tarandı ve her Pell noktası sınandı. |
| lmm:default | LMM kökleri · Modüler atlama · Chebyshev | 1, 47, 100000 | 8 | B = 969.532, R = 45 için tahmini maliyet 135 ≤ 3.792 (12⌊√N⌋) ve B > 3R olduğu için 14 kök ve 119 PQa adımı incelendi. 13 aileden 8 aday üretildi. |
| lmm:default | LMM kökleri · Modüler atlama · Chebyshev | 1, 9999, 100001 | 1 | B = 699.790 > 256 için 8 kök ve 64 PQa adımı incelendi. 5 aileden 1 aday üretildi. |
| cost:default | Karesiz bölenlerle indis taraması | 1, 9999, 100001 | 1 | B = 699.790, R = 9.997 için tahmini maliyet 29.991 > 3.792 (12⌊√N⌋) olduğu için 712 indis doğrudan sınandı. |
| scan:default | Çift y taraması · Modüler atlama · Chebyshev | 100, 1, 10000 | 9 | B = 398, R = 199 için tahmini maliyet 398 ≤ 1.200 (12⌊√N⌋) ve B ≤ 3R olduğu için 199 çift y değeri incelendi. 3 aileden 10 aday üretildi. |
| lmm:default | LMM kökleri · Modüler atlama · Chebyshev | 1, 9999, 100000 | 1 | B = 699.790 (zorlanmış seçim) için 8 kök ve 64 PQa adımı incelendi. 5 aileden 1 aday üretildi. |
| lmm:pair | LMM kökleri · Modüler atlama · Pell çarpımı | 1, 47, 100000000 | 13 | B = 9.947.880, R = 45 için tahmini maliyet 135 ≤ 120.000 (12⌊√N⌋) ve B > 3R olduğu için 14 kök ve 119 PQa adımı incelendi. 15 aileden 13 aday üretildi. |
| legacyLimit:default | Karesiz bölenlerle indis taraması | 1, 47, 100000 | 8 | Eski yolda B = 969.532 > 100.000 olduğu için doğrudan indisler sınandı. |
| scan:pair | Çift y taraması · Modüler atlama · Pell çarpımı | 4, 3, 100000 | 8 | B = 10 ≤ 32 için 5 çift y değeri incelendi. 3 aileden 9 aday üretildi. |
| legacyLimit:default | Karesiz bölenlerle indis taraması | 1, 9999, 100000 | 1 | Eski yolda B = 699.790 > 100.000 olduğu için doğrudan indisler sınandı. |
| lmm:pair | LMM kökleri · Modüler atlama · Pell çarpımı | 2, 3, 1000 | 2 | B = 2 (zorlanmış seçim) için 0 kök ve 0 PQa adımı incelendi. 1 aileden 3 aday üretildi. |
