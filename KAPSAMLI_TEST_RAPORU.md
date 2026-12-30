# Pell Terminal kapsamlı deney raporu

Kaynak commit `dc60e89f6b6778f471de41f57f836ec47cdff9bc`, motor SHA-256 `0b849aa171f50be977a1877ef7aba0864b919f549521a27c38cc30e5048f3512`. Kaynak ağacı koşu başlangıcında temizdi. Koşu `be4ca1539243` (full), tohum 22041230.

Intel(R) Core(TM) Ultra 7 155U, x86_64, 12 fiziksel ve 14 mantıksal çekirdek, 16189440000 bayt RAM, Linux 7.3.11-arch1-2, CPython 3.14.10. Tek hesap işçisi. 2026-12-30T12:06:14+00:00 – 2026-12-30T13:07:00+00:00. Deney 3.602e+06 ms sürdü.

5676 girdi, 46933 yöntem kaydı, 259770 zaman grubu, 3540054 zamanlanan çağrı. Durum sayıları aşağıdaki doğruluk ve kapsam bölümlerindedir.

Bir ısıtma ve dönüşümlü sırada yedi grup kullanıldı. Grup başına çağrı sayısı donanım profilinde sabit, diğerlerinde kısa çağrılar için 512'ye kadar çıkar. Her girdinin grup medyanı bir oy alır. Süreler ms. ±max(saat çözünürlüğü, 2 MAD) bantları çakışırsa üstünlük belirsizdir. Aynı cihaz üzerinde farklı zamanlardaki yük ve frekans değişimleri giderilemez. Aşamalar, sayaçlar, Python ayırıcı tepe belleği ve referans ayrı koşulardadır. Eşler yalnız tam denetlenmiş ve tamamlanmış ölçümlerdir. LIMIT önceden konmuş kapsam sınırıdır.

## Ne değişti ve nerede yavaşladı?

Aynı 5.670 tam doğrulanmış girdinin medyanları eşit ağırlıkla ortalandı. Eski kuralın 4,002 × 10⁻¹ ms ortalaması yeni kuralda 2,242 × 10⁻¹ ms oldu. Ortalama süre oranı yaklaşık **1,78×**. Girdi bazında bantları ayrılan 1.421 ölçümde yeni yol, 334 ölçümde eski yol daha kısa sürdü. Kalan 3.915 eşte ölçümler kesin bir sıralama vermedi. Bu oran bu örnek dağılımına ve tek bilgisayara aittir.

- Eski seçicinin LMM kullandığı 987 girdide yeni seçici karesiz bölenlere, 256 girdide çift y taramasına geçti. Eski çift y yolundan 129 girdi LMM'ye, 101 girdi doğrudan indis taramasına geçti.
- (1, 9999, 100001) için eski medyan 1,229 × 10⁰ ms, yeni medyan 1,534 × 10⁻¹ ms. Burada 712 doğrudan aday yeterliydi. (1, 47, 100000) için zorunlu LMM + Chebyshev 9,447 × 10⁻² ms, karesiz tarama 2,468 × 10⁻¹ ms sürdü. Aynı B eşiğinin iki problemi ayırması beklenemez.
- **B ve K** etkileri farklıdır. B>10.000 olan 358 tamamlanmış çiftte LMM 303, tarama 37 kez hızlıydı. K≤100 olan 1.066 eşte karesiz çözüm 994 kez kazandı. K>100.000 olan 548 eşin hepsinde LMM daha kısa sürdü. Bunlar deney sonrası betimleyici dilimlerdir. Kod seçimi için yeniden kullanılmadı.
- **Parite indirgemesi** 1.351 eşte 1.323 ayırt edilebilir kazanım verdi. Diğer 28 eş belirsizdi. **Chebyshev** uygulanırken LMM sabit tutulduğunda döngüye hiç girmeyen 2.800 eşin 2.601'inde fark belirsizdi. Beşten çok döngü adımında Chebyshev 428 eşin 216'sında kazandı, iki eşte Pell çarpımı daha hızlıydı. Kalan 210 eş ayırt edilemedi. Faz kontrolü ve iki ilk noktanın kurulumu da ölçüme dahildir.
- **Küçük N** özel dallar için risk oluşturuyor. Örneğin (−9041, 7442, 10) için çarpan yolu kullanan otomatik kod 1,915 × 10⁰ ms, brute force 2,134 × 10⁻³ ms sürdü. N küçükken doğrudan tarama seçeneğini yeni bir veri ayrımıyla sınamak gerekir. Bu kaybı gördükten sonra kuralı değiştirmedik.

## Kapsam ve kaynak sınırları

7.556 yöntem kaydı B sınırında, 2.251 kayıt N sınırında baştan ayrıldı. Zaman aşımına uğrayan 16 kayıt zorunlu karesiz taramaya aittir. Bunlarda K, 1.033.709 ile 1.518.510 arasındaydı. Bütçe yöntem başına 12.000 ms olup ısınma, tekrarlar, bellek ve sayaç tanısını da kapsar. Tek bir algoritma çağrısının bu süreyi aştığı sonucu çıkarılamaz. İşçi bellek sınırı 384 MiB idi. Tamamlanan ölçümlerde en yüksek tracemalloc tepe değeri 808.856 bayttı. Bu değer süreç belleğinin tamamını kapsamaz.

En uzun u 492 bit, kaydedilen en yüksek PQa sayısı 29.582 idi. Doğal 200.000 aşımı gözlenmedi. Zorunlu bütçe hatası ve otomatik eksiksiz geri dönüş birim testinde yapay olarak küçük bütçeyle sınandı. 18 kısmi satır, altı girdinin üçer yöntem kaydına aittir. Hiçbiri tam doğruluk paydasına eklenmedi. Deney süresi monoton sayaçtan, UTC başlangıç ve bitişi sistem saatinden gelir. İki saat arasında yaklaşık 44 saniyelik fark gözlendi.

| Matematiksel dal | Kazanan ayrılan girdi | Otomatik seçim kazandı |
|---|---:|---:|
| Pell ve doğrudan alternatifler | 993 | 485 |
| Çarpan çiftleri | 207 | 87 |
| Kapalı form | 367 | 313 |
| Negatif toplamlar | 104 | 104 |
| Azalan dizi | 173 | 158 |

Başarı hesabında zorunlu klasik filtre, atlama, çift y ve LMM ile iki üretici, deneysel indirgemesiz LMM, karesiz tarama, özel dal ve brute force uygulanabildikleri yerde sabit adaylardır. Otomatik yollar ve ara aşama zamanları paydaya girmez. Bir girdide bütün uygulanabilir sabit ölçümler tamamlanmadıysa kazanan ilan edilmez. Bu kural büyük N örneklerinin çoğunu seçim başarısı hesabının dışında bırakır.

## Doğruluk

Tam kontrolde 37092 başarılı, 0 hatalı yöntem sonucu. Tam karşılaştırma paydasında doğruluk %100. Toplam 26.548 bağımsız terim toplama, 9.704 karesiz çapraz kontrol ve 840 formül kontrolü geçti. Kısmi kontroller ayrıca sayıldı. Diğer durumlar ve sınır nedenleri TEST_HATALARI.log dosyasındadır.

Bağımsız referans küçük ve orta N için terimleri toplar. d<0 için uygulama sınırlarından dolayı ilk 20.001 terim eksiksizdir. Büyük girdilerde bağımsız yazılmış çapraz kontrol karesiz kısım teoremini üretim koduyla paylaşır. Tam kontroller her satırı karşılaştırır, sıra, denklem, n ve m sınırlarını doğrular. Büyük düzenli listelerde ayrı formülün uzunluğu ve altı satırı incelenir. Tek tek isabetlerin doğru olması tek başına bütünlüğü kanıtlamaz.

## Ölçüm dağılımı

| Yöntem | Tam geçen | Hatalı | Diğer | Ortalama ms | Aday | Pell çarpımı |
|---|---:|---:|---:|---:|---:|---:|
| closed | 709 | 0 | 6 | 1.773e-02 | 0.00 | 0.00 |
| old | 5670 | 0 | 6 | 4.002e-01 | 719.87 | 2.58 |
| auto | 5670 | 0 | 6 | 2.242e-01 | 855.49 | 1.63 |
| brute | 3425 | 0 | 2251 | 4.574e+00 | 24615.29 | 0.00 |
| negative | 431 | 0 | 0 | 1.369e-03 | 0.00 | 0.00 |
| decreasing | 354 | 0 | 0 | 9.509e-03 | 59.42 | 0.00 |
| factor | 363 | 0 | 0 | 8.626e-01 | 10412.96 | 0.00 |
| filter | 1924 | 0 | 1889 | 1.200e+00 | 7.68 | 7.68 |
| scan+cheb | 1924 | 0 | 1889 | 6.087e-01 | 5.43 | 2.06 |
| scan+pair | 1924 | 0 | 1889 | 6.119e-01 | 5.43 | 6.22 |
| lmm+cheb | 3813 | 0 | 0 | 6.987e-01 | 3.40 | 4.75 |
| jump | 1924 | 0 | 1889 | 1.202e+00 | 5.43 | 6.22 |
| squarefree | 3797 | 0 | 16 | 2.112e+01 | 58088.99 | 0.00 |
| lmm+pair | 3813 | 0 | 0 | 6.994e-01 | 3.40 | 6.94 |
| standard+cheb | 1351 | 0 | 0 | 1.793e+00 | 2.12 | 5.82 |

Girdi dağılımları farklı olduğundan bu tablodan hız sıralaması yapılamaz. Aday birimi doğrudan yollarda indis, çarpanlarda denenen bölen, filtrede ziyaret edilen nokta, atlamalı üretimde iç n=0 dahil üretilen noktadır. Ayrı sayaçlar toplanmaz.

## Aynı girdilerde karşılaştırmalar

| Sabit karşılaştırma | Eş | İlk ms | İkinci ms | İlk hızlı | Belirsiz | İkinci hızlı |
|---|---:|---:|---:|---:|---:|---:|
| brute / filter | 1285 | 1.832e+00 | 1.588e+00 | 900 | 23 | 362 |
| filter / jump | 1924 | 1.200e+00 | 1.202e+00 | 56 | 1755 | 113 |
| scan+cheb / lmm+cheb | 1924 | 6.087e-01 | 3.757e-01 | 1111 | 208 | 605 |
| standard+cheb / lmm+cheb | 1351 | 1.793e+00 | 7.747e-01 | 0 | 28 | 1323 |
| lmm+cheb / squarefree | 3797 | 6.945e-01 | 2.112e+01 | 1766 | 78 | 1953 |
| scan+pair / scan+cheb | 1924 | 6.119e-01 | 6.087e-01 | 9 | 1453 | 462 |
| lmm+pair / lmm+cheb | 3813 | 6.994e-01 | 6.987e-01 | 47 | 3245 | 521 |

Eski ve güncel seçicinin 5670 eşinde süre ortalamaları 4.002e-01 ve 2.242e-01 ms. Yalnız seçim fonksiyonunun ayrı tanı ölçümü ortalama 2.379e-03 ms.

## Yöntem seçimi

R = |2A−d| / gcd(2,2A−d). B, ters birim ve son toplamla sınırlanan y aralığıdır. [Optimizasyon ve kaynaklar](YONTEM_SECIM_OPTIMIZASYON_RAPORU.md) iki uygulamadaki eşleştirilmiş testleri açıklar. [Koşul dilimleri](benchmark/evidence/Kosul_Dilimleri.csv) A, d, q, N, B, K, R, periyot, birim bit uzunluğu, yoğunluk ve geçiş sayısını ayrı ayrı inceler. Bu tek değişkenli dilimler diğer etmenleri kontrol etmez.

- scan+cheb için B≤32 veya B≤min(100000,3R,12⌊√N⌋)
- lmm+cheb için B>32, (B>3R veya B>100000), 3R≤12⌊√N⌋
- squarefree için B>32, min(B′,3R)>12⌊√N⌋ (B′=B, B>100000 ise ∞)

Sürüm 2 tam kontrol grubunda 709 kez kapalı form, 431 kez negatif toplamlar, 354 kez azalan dizi ve 363 kez çarpan çiftleri yolunu seçti. Kalanlarda 775 kez çift y + Chebyshev, 1.505 kez LMM + Chebyshev ve 1.533 kez karesiz tarama çalıştı. Klasik filtre ve atlama sabit karşılaştırmalardır. Otomatik seçim özel eşitliklerden sonra çift y veya LMM ile aileleri bulur, geçerli fazları Chebyshev ile üretir. Karesiz yol indisleri doğrudan dener. Özel dallar sırasıyla d=0 veya q=0, d<0, X<|q| ve kare D koşullarındadır.

En hızlı sabit yolu seçme başarısı 1147/1844 (%62,20). Bantları örtüşen 705, eksik 3121 vaka paydaya girmez. Karşılaştırılabilen 2549 girdide adaptif medyan / en küçük sabit medyan oranının medyanı 1,251.

## Ayrı tanı koşularındaki süreler (ms)

| Sabit yol | Arama | Üretim | Modüler kontrol | Son doğrulama |
|---|---:|---:|---:|---:|
| closed |  | 2.343e-03 |  |  |
| old | 5.424e-01 | 1.087e-01 | 1.316e-03 | 2.135e-02 |
| auto | 2.785e-01 | 2.245e-01 | 1.329e-03 | 5.342e-02 |
| brute |  | 1.626e+01 |  | 4.047e+00 |
| negative |  |  |  |  |
| decreasing |  | 4.219e-02 |  | 1.470e-02 |
| factor |  | 8.705e-01 | 9.909e-04 | 1.221e-03 |
| filter | 1.176e+00 | 9.317e-03 | 2.447e-03 | 3.460e-03 |
| scan+cheb | 5.909e-01 | 6.690e-03 | 1.033e-03 | 5.282e-03 |
| scan+pair | 5.922e-01 | 9.683e-03 | 1.860e-03 | 5.314e-03 |
| lmm+cheb | 6.843e-01 | 8.578e-03 | 1.379e-03 | 4.369e-03 |
| jump | 1.180e+00 | 1.021e-02 | 2.571e-03 | 3.492e-03 |
| squarefree |  | 5.223e+01 |  | 8.784e+00 |
| lmm+pair | 6.868e-01 | 1.054e-02 | 1.807e-03 | 4.399e-03 |
| standard+cheb | 1.775e+00 | 9.014e-03 | 1.531e-03 | 2.996e-03 |

## Yorum ve kısıtlar

LMM etkisi aynı cheb üreticisinde, Chebyshev etkisi aynı başlangıç kaynağında ölçüldü. İlk iki noktayla sınırlı ailelerde bağıntının maliyetini amorti edecek uzun bir kuyruk yoktur. Karesiz yöntem küçük K ve yüksek LMM işiyle avantaj sağlayabilir. Düşük N için brute force, birim arama maliyetini önleyebilir. Bunlar koşullu açıklamalardır. Gelecekte küçük N için ayrı bir seçici ve kısa ailelerde üretici değişimi yeni veriyle sınanabilir. Bu koşuda hiçbir eşik değiştirilmedi.

01 dosyasındaki temel, arama, modüler kontrol, üretim, kabul koşulu ve seçim süreleri tek ayrı tanı geçişindeki fonksiyon ölçümleridir. İç çağrı maliyeti çıkarılır, zamanlayıcı ve sarmalayıcı yükü kalır. Aşamalar toplam süreye eklenmez. Sayaçlar Python kaynak ifadesi düzeyindedir. * ve //, % ve divmod sayılır, pow, gcd, artırımlı atamalar ve kütüphane iç işlemleri kapsanmaz. Büyük çarpma en az bir operandı 64 bitten uzun çarpmadır. Bit sütunu izlenen işlemlerin operandları ve çarpım sonuçlarının azamisidir. Pell sayacı normalleştirme dahil ilerle çağrılarını sayar. Atlananlar filtrede gezilecek uygunsuz konumlardır. Chebyshev döngüsü sınırı aşan son hesaplamayı içerebilir. Donanım genellemesi için aynı sürümde hardware profillerini karşılaştırın.

## Yeniden üretim ve çapraz doğrulama

- Pilot `ea47dfc341e3` 52 girdi, 389 tam karşılaştırma, dokuz kısmi ve 27 kapsam dışı yöntem kaydıyla bitti. Optimizasyon `db7463bbdf3b` ayrı ölçüldü. Bir saatlik koşuya eklenmedi.
- `python3 tests/benchmark_cross.py` 400 girdide 2.170 yol karşılaştırdı. Web sürüm 1 ve 2, iki kaynak, iki üretici, iki klasik yöntem ve doğrudan karesiz yol sınandı. Büyük kapalı sonuçlar yalnız uzunluk ve örnek satırlar üzerinden karşılaştırıldı.
- Dağıtımdaki motor ile uzun koşunun SHA-256 değerleri aynı. Paket kaynak sürümü `521df7d683b7eb1a22529671c51549174b002606`. Dağıtım iki ayrı, üçüncü taraf Python paketi içermeyen Linux x86-64 ortamına açıldı. Menü, birim testleri ve sonuç ZIP'i iki ortamda çalıştı. Ctrl+C sonrası aynı kimlikle devam edildi.
- `d4a062950eff` ve `e0956f48adde` donanım koşularının her birinde aynı 57 girdi, yedi grup ve grup başına üç tekrar kullanıldı. 476 ortak kaydın 414'ünde her iki ölçüm de tamdı ve bütün deterministik sayaçlar eşleşti. İlkinde dört, ikincisinde beş zaman aşımı vardı. Windows, macOS, ARM64 ve ikinci bir fiziksel makine denenmedi. Bu karşılaştırma aynı bilgisayarda tekrarlanabilirliği sınar.
- [Kılavuz](benchmark/HOW_TO_TEST.md) ve [özet tablolar](benchmark/evidence/) depodadır. Depo kökünden `python3 tests/benchmark_sections.py benchmark/results/KOŞU_KİMLİĞİ` komutu yerel SQLite kayıtlarından ek dilim tablosunu üretir. `python3 benchmark/refresh_reports.py benchmark/results/KOŞU_KİMLİĞİ` zamanlamaları tekrarlamadan yerel raporları yeniler. Deney sonrası hazırlanan koşul dilimleri ve bu yorumlar seçim kurallarını değiştirmez.
