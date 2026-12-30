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
