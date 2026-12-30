# Yöntem seçimi optimizasyonu

Kaynak commit `47a0fa3b521ef8e0dadf17f38db8e9a36cd8efbe`, motor SHA-256 `ce8f35ac38662a54e47007f75e598dedf7392106b6b76e0925cbd3699b03f046`. Bu commit üzerinde yerel deney değişiklikleri vardı. Koşu `db7463bbdf3b` (full), tohum 22041230.

Intel(R) Core(TM) Ultra 7 155U, x86_64, 12 fiziksel ve 14 mantıksal çekirdek, 16189440000 bayt RAM, Linux 7.3.11-arch1-2, CPython 3.14.10. Tek hesap işçisi. 2026-12-30T11:59:22+00:00 – 2026-12-30T12:02:52+00:00. Deney 2.102e+05 ms sürdü.

355 girdi, 3796 yöntem kaydı, 21987 zaman grubu, 121513 zamanlanan çağrı. 3.141 tam kontrol geçti, 655 deneme baştan kapsam dışıydı.

Bir ısıtma ve dönüşümlü sırada yedi grup kullanıldı. Grup başına çağrı sayısı donanım profilinde sabit, diğerlerinde kısa çağrılar için 512'ye kadar çıkar. Her girdinin grup medyanı bir oy alır. Süreler ms. ±max(saat çözünürlüğü, 2 MAD) bantları çakışırsa üstünlük belirsizdir. Aynı cihaz üzerinde farklı zamanlardaki yük ve frekans değişimleri giderilemez. Aşamalar, sayaçlar, Python ayırıcı tepe belleği ve referans ayrı koşulardadır. Eşler yalnız tam denetlenmiş ve tamamlanmış ölçümlerdir. LIMIT önceden konmuş kapsam sınırıdır.


## Karar

Kalibrasyon sonrası adaylar {'old': ['v1', 256, 5000, 100000], 'single': ['single', 1000, 0, 0], 'tree': ['tree', 1000, 1000, 2000000], 'cost': ['cost', 0, 3, 12], 'mixed': ['mixed', 32, 3, 12]}. Doğrulama ortalamaları (ms) old 5.458e-01, single 6.208e-01, tree 4.198e-01, cost 1.678e-01, mixed 1.672e-01.
Kilitlenen aday **mixed**, kural ['mixed', 32, 3, 12]. Doğrulama için low_ms = 2.870e-01, high_ms = 4.673e-01, d = 18, n = 89. Nihai test için low_ms = 2.342e-01, high_ms = 4.418e-01, d = 17, n = 85. Python sürümü iki kabul koşulunu da sağladı.

Nihai kümede 85 eş. Eski ve yeni girdi medyanlarının ortalaması sırasıyla 5.300e-01 ve 1.892e-01 ms. Kural değişimi yalnız iki kapı geçildiğinde önerilir.

Girdi bazında yeni yöntem 37, eski yöntem 7 kez ayırt edilebilir ölçüde hızlıydı. 41 eş belirsizdi. Sabit yöntem yarışında 47 eksik ve 12 belirsiz vaka vardı. 26 eksiksiz ve ayırt edilebilir girdide eski kural 3, yeni kural 23 kez en hızlı yolu seçti. Bu iki başarı sayısı ortalama süre iyileşmesinden farklı bir soruyu yanıtlar. 00_04 yalnız nihai girdileri özetler. Örnek sayısı sıfır olduğunda ortalama hücreleri boş kalır.

## Tarayıcıda bağımsız doğrulama

Python nihai kümesi açılmadan kilitlenen (32, 3, 12) katsayıları Helium/Chromium 151.0.7922.71 üzerinde ayrıca sınandı. Tarayıcının kendi JavaScript BigInt motorunda aynı iki yol için ayrı ısınma ve dönüşümlü yedi grup kullanıldı. Her iki yolun bütün çiftleri Python referansıyla karşılaştırıldı. Bu deney tarayıcıya özgü yeni katsayılar aramadı. Doğrulama ve nihai kümenin ikisi de önceden tanımlanan kapıyı geçti.

| Küme | Girdi | Eski ortalama ms | Yeni ortalama ms | Eşleştirilmiş farkın %95 aralığı ms |
|---|---:|---:|---:|---|
| Doğrulama | 89 | 2,096 × 10⁻¹ | 1,234 × 10⁻¹ | [4,805 × 10⁻², 1,242 × 10⁻¹] |
| Nihai | 85 | 1,941 × 10⁻¹ | 1,252 × 10⁻¹ | [1,118 × 10⁻², 1,177 × 10⁻¹] |

[Ölçüm kayıtları](benchmark/evidence/) ve [Playwright deney kodu](tests/browser/selection.mjs) depodadır. Geliştirme ortamında `BROWSER_BIN=/usr/bin/helium-browser node tests/browser/selection.mjs` kullanıldı. V1 seçim davranışını korur, ortak karar fonksiyonuna ayrıldığı için eski commit'in ikili olarak birebir süre ölçümü sayılmaz.

## Önceden belirlenen deney kuralları

Her yöntem için bir ısıtma, ardından başlangıcı döndürülen yedi grup. Birim süre grup süresi / çağrı sayısıdır. Medyan çevresinde ±max(saat çözünürlüğü, 2 MAD) sağlam bir gürültü bandı kullanılır. Bu bir güven aralığı değildir. Birinci ile herhangi bir rakibinin bantları kesişirse beraberlik kaydedilir. Tüm sabit yolların (uygulanabilir deney kapsamı içinde) doğrulanmış ölçümü olmadan seçim başarısı hesaplanmaz. Kaynak sınırları dahil eksikler ayrı tutulur.

Kalibrasyonda seçimlerin ölçülen sabit yol süreleriyle tahmini ortalama kaybını en aza indir. Doğrulamada eski seçimi ve her aileden bir kuralı gerçekten çalıştır. En düşük eşit girdi ağırlıklı ortalamayı sabitle. Karar için hem doğrulamada hem bir kez açılan nihai kümede eski eksi yeni sürenin d kümelerine göre eşleştirilmiş 2000 bootstrap örneğinin %2,5 yüzdeliği pozitif olmalı. En az altı d kümesi ve eksiksiz doğru eşler gerekir. Aynı kapı tarayıcıda bağımsız uygulanır. Bu, çalışılan makine ve örneklem içi bir karardır. Farklı işlemciler için genelleme yapılmaz. Nihai sonuç sonrasında yeniden ayar yapılmaz.


## Kalibrasyon ve yakın bölgeler

| Sabit karşılaştırma | Eş | İlk ms | İkinci ms | İlk hızlı | Belirsiz | İkinci hızlı |
|---|---:|---:|---:|---:|---:|---:|
| brute / filter | 111 | 2.479e+00 | 2.431e+00 | 68 | 4 | 39 |
| filter / jump | 115 | 2.563e+00 | 2.560e+00 | 1 | 111 | 3 |
| scan+cheb / lmm+cheb | 115 | 1.292e+00 | 3.408e-01 | 41 | 11 | 63 |
| wide+cheb / lmm+cheb | 57 | 3.190e+01 | 5.764e-01 | 0 | 0 | 57 |
| standard+cheb / lmm+cheb | 28 | 9.927e-01 | 4.049e-01 | 0 | 2 | 26 |
| lmm+cheb / squarefree | 181 | 4.612e-01 | 1.263e-01 | 28 | 9 | 144 |
| scan+pair / scan+cheb | 115 | 1.292e+00 | 1.292e+00 | 0 | 108 | 7 |
| lmm+pair / lmm+cheb | 181 | 4.617e-01 | 4.612e-01 | 1 | 167 | 13 |

## Koşulların kaynağı ve maliyet

1. A, d, N tamsayı ve uygulama sınırlarında olmalıdır. d=0 ve q=2A−d=0 durumlarında sırasıyla An ve An² elde edilir. Önce bu özel eşitlikler çözülür. Sabit pozitif A=s r² için n=s k², diğerinde pozitif A kare ise bütün indisler geçerlidir. A=0 iken sıfır kare sayılır. Negatif A bu iki dalda sonuç vermez. Bu sınıflandırmalar matematikseldir. Kapalı hesap kanıtlı bir optimizasyondur. Sabit A için deneme bölmesi O(√|A|), tek satır O(1), Python'daki 10.000 satıra kadar listeleme bir bellek tercihidir.
2. d<0 için en çok max(0,min(N,1+⌊2A/|d|⌋)) toplam denenir. d>0, q≠0 için D=2d, X=DN+q. X<|q| bütün toplamları dışlar. D=t² ise (x−ty)(x+ty)=q² üzerinden |q| deneme yeter. İşaret, karelik ve sınırlar matematiksel, kuyruk eleme ve çarpanla çözüm kanıtlı optimizasyonlardır. Brute force N adım, negatif olmayan her toplamda bir kareköktür.
3. Diğer durumda x=Dn+q, y=2m, x²−Dy²=q². Sürekli kesir periyodu L ise norm +1 için L veya 2L yakınsak gerekir. Her aşamada büyüyen sayılarla işlem yapılır. ℓ bit için çarpma M(ℓ), bölme V(ℓ), karekök I(ℓ) olsun. Temel birimi bulmak yaklaşık O(L(M(ℓ)+V(ℓ))) üst maliyeti taşır, ℓ en büyük ara operand uzunluğudur. u,v bit uzunlukları log ε ile ilişkilidir. Temel birim zaten gerekli iken bunlar ucuzdur. L'yi yeniden bulmak fazladan iş gerektirir. Lenstra'nın [sürekli kesir maliyeti](https://pub.math.leidenuniv.nl/~stevenhagenp/ANTproc/01lenstra.pdf) regülatör ρ=log ε ile basit uygulama için ρ²(1+log D)^c üst sınırı verir. Bu sayı bütün çözücünün süresi değildir.
4. Ters adım uy−vx ve X sınırı B=min(v|q|,⌊√(4S(N))⌋+1) verir. Klasik arama B karekök, hibrit arama ⌈B/2⌉ karekök gerektirir. Çift q için geçerli çözümün x,y bileşenleri çift olup ters çarpım bunu korur. Tek q için mod 4 normu y'yi çift zorlar. Dolayısıyla çift y taraması ve R=|q|/gcd(2,q) kanıtlı indirgemelerdir.
5. [Matthews](https://doi.org/10.5802/jtnb.358) ve [Robertson](https://cjhb.site/Files.php/Books/math/B3.4/pell.pdf) sınıflandırmasıyla h|R için z²≡D mod h² çözülür. z=t+hk ile 2tk≡(D−t²)/h mod h. Ortak bölen sağ tarafı bölüyorsa indirgenmiş tek kökten bütün kaldırmalar elde edilir. Yerel uygulama O(R) bölen denemesi, H=Σ(h>1,h|R)h kalıntı denemesi, köklerin ters alma maliyeti, P PQa ve normalleştirme çarpımları içerir. Bunlar eşit ağırlıklı değildir. P, H ve bit uzunluğu aynı B'de bile değişir. H için ayrıca çarpanlara ayırmak veya bölenleri taramak gerekir. R yalnız parite ve |q| ister. standard+cheb sadece deneyde, R=|q| kullanır. wide+cheb sadece deneyde 100.000 üstünde çift y tarar.
6. Bir aile için pozitif büyüme konumu en çok 1+⌊log(2X/|q|)/log ε⌋ mertebesindedir. y≥0 olduğundan x+y√D≤2X ve ilk değer ≥|q|. Klasik filtreleme her konumu sınar. T² çarpanı (1+2Dv²,2uv) olduğundan x mod D ve y mod 2 tekrarlanır. İki fazı başta sınamak kanıtlı bir optimizasyondur. Atlama aileyi eler veya adımı iki katına çıkarır. Hazırlığın sabit maliyeti kısa aileleri yavaşlatabilir. [Brandi ve Ricci](https://doi.org/10.3390/sym12050746) matris çerçevesinde det J=1 ve tr J=2a için J²=2aJ−I. Proje dönüşümü n' = 2a n₁−n₀+2(a−1)q/D, m' = 2a m₁−m₀ verir. Bu bağıntı yalnız ilk iki noktadan sonra, aile başına uygulanır. Her iki üretici de geçerli konum sayısıyla doğrusal büyür. Aile ve çözüm sayısı, yoğunluk ve sıralama O(z log z) çıktıya bağlıdır. Yoğunluğu tam öğrenmek baştan çözüm gerektirir.
7. [Karesiz ayrışım](https://isa-afp.org/entries/Prime_Harmonic_Series.html) n=s k² için 4m²=2n(dn+q) olduğundan s'nin her tek asal böleni q'yu böler. Dolayısıyla s|2q ve K=Σ⌊√(N/s)⌋ indis yeter. Yaklaşık maliyet çarpanlara ayırma, 2^ω adet s ve K adet toplam, en çok K karekök, son sıralamadır. A ve d hem q'yu hem toplamın işaretini ve bit boyunu etkiler. K'yi baştan bulmak bölen üretimini gerektirir. Bu yol doğrudan sonuç verir.
8. Eski v1 sırayla B>100000 ve |q|>5000 ve N≤100000 ise karesiz, kalanlarda B≤256 ise çift y, aksi halde LMM seçer. 256 ve üçlü koşul önceki örneklerden gelen sınırlı deneysel tercihlerdir. 100000 klasik/çift tarama koruması, 200000 PQa bütçesi doğrulanmamış kaynak politikalarıdır. Deneyde matematiksel sınırlar ve korumalar değiştirilmez. Zorunlu LMM aşımda durur, adaptif yol eksik aileleri atıp doğrudan tarar. Referans filter/jump büyük B'de karesiz yola dönebildiği için deney bunu baştan LIMIT olarak ayırır. Literatürden sayısal performans eşiği aktarılmadı.

## Denenen seçim aileleri

Kural dizisi (tür, b, w, k) olarak okunur. single için B≤b tarama, aksi halde LMM. tree eski üçlü koşulun |q|>w, N≤k ve B≤b parametrelerini değiştirir. cost ve mixed için önce B≤b hızlı tarama (cost için b=0), sonra B≤100000 ve B≤wR ise tarama maliyeti B, diğer durumda LMM maliyeti wR alınır. Bu değer k⌊√N⌋ üstündeyse doğrudan karesiz taranır. Tersi durumda daha önce seçilen başlangıç yöntemi korunur. Bu ağırlıklar işlem sayıları arasındaki deneysel orandır. Ucuz yaklaşık model bölenleri, kökleri veya birimi yeniden hesaplamaz. Sonuçlar donanım ve dile bağlıdır. Tahmini işlem ve gerçek süre birbirine dönüştürülmedi.

Kaba taramada üretilebilen gerçek B, hedefin yanında kaydedilir. İkinci tarama süre oranı bire yakın girdilerin A ve N komşularını kullanır. Yakın girdiler kalibrasyonda kalır. Farklı d değerleri ve ayrı karesiz çekirdekler doğrulama ve nihai sınamada kullanılır. Yöntem çiftlerinin dilimlere göre kazanç, kayıp ve belirsiz sayıları 00_02 dosyasındadır. Aynı B aralığında farklı kazananlar varsa tek bir kesişim varsayılmaz. 00_03 yalnız kilit sonrası nihai girdileri içerir. Seçim maliyeti adaptif medyanın en küçük tam sabit medyana bölümüdür. Atlanan sabit yol varsa bu alan boştur.

## Akademik kaynaklar ve kapsam

- H. W. Lenstra Jr. (2008), [Solving the Pell equation](https://pub.math.leidenuniv.nl/~stevenhagenp/ANTproc/01lenstra.pdf), sürekli kesir yöntemi ve regülatör maliyeti, s. 6–8.
- K. Matthews (2002), [The Diophantine equation ax²+bxy+cy²=N, D=b²−4ac>0](https://doi.org/10.5802/jtnb.358), §4 Teorem 1, §5. Diskriminant burada 4D.
- J. P. Robertson (24 Mayıs 2003), [Solving the generalized Pell equation x²−Dy²=N](https://cjhb.site/Files.php/Books/math/B3.4/pell.pdf), teknik not, s. 4–5 ve 15–17, PQa ve LMM.
- P. Brandi ve P. E. Ricci (2020), [Composition Identities of Chebyshev Polynomials, via 2 × 2 Matrix Powers](https://doi.org/10.3390/sym12050746), §2, matris kuvveti, iz ve determinant.
- V. Pletser (2026), [Using Pell equation solutions to find all triangular numbers multiple of other triangular numbers](https://doi.org/10.30538/oms2026.0299), §3 (15)–(17), üçgensel sayılar için yineleme örneği. Genel D için kanıt olarak kullanılmadı.
- M. Fiebig, aBa Mbirika ve J. Spilker (2024), [Period patterns, entry points, and orders in the Lucas sequences](https://arxiv.org/abs/2408.14632), özet, modüler periyotların bağlamı. Buradaki iki faz kuralı T² ile ayrıca çıkarıldı.
- M. Eberl (2015), [The Divergence of the Prime Harmonic Series](https://isa-afp.org/entries/Prime_Harmonic_Series.html), s. 3, squarefree-decompose. s|2q bu projenin denkleminden gelir.


## Veriden okunan geçişler

Kaba tarama 159, ikinci tarama 22 farklı girdi içerdi. N tam sayı ve B ayrıca v|q| ile sınırlı olduğu için hedeflenen B değerlerinin tümüne tam isabet mümkün olmadı. Özellikle 1.000.000 çevresindeki kapsama daha seyrektir. 99.999, 100.000 ve 100.001 değerlerine ulaşan gerçek örnekler korundu. Aşağıdaki eşleştirmeler kalibrasyondandır.

| A, d, N | Çift y + Chebyshev ms | LMM + Chebyshev ms | Karesiz ms |
|---|---:|---:|---:|
| 4, 3, 100000 | 1,043 × 10⁻² | 1,972 × 10⁻² | 1,500 × 10⁻¹ |
| 1, 47, 100000 | 6,954 × 10¹ | 1,097 × 10⁻¹ | 2,784 × 10⁻¹ |
| 1, 9999, 100000 | 5,272 × 10¹ | 1,378 × 10⁰ | 1,605 × 10⁻¹ |
| 1, 9999, 10000000 | 4,975 × 10¹ | 1,316 × 10⁰ | 1,707 × 10⁰ |

Son üç tarama satırı deneyde izin verilen geniş taramadır. Son ikisinde B aynı 699.790 değerinde kalırken K artınca LMM ve karesiz sırası değişir. B tek başına yeterli değildir. V2 doğrulamasında dört otomatik tarama örneği, nihai testte sıfır otomatik tarama vardı. Bu nedenle yeni küçük-B sınırına bağımsız bir üstünlük atfedilemez. Yakın sonuçlu cost ve mixed modellerinin birbirine üstünlüğü de kanıtlanmadı. Yalnız eski kurala karşı bütün seçicinin etkisi sınandı. Doğrulamadaki en küçük ortalama ile kilitlemeden sonra yeniden uyarlama yapılmadı.

## Grafikler

![Başlangıç arama sınırı](benchmark/evidence/grafik1.svg)
![Üst sınır](benchmark/evidence/grafik2.svg)
![Temel birim](benchmark/evidence/grafik3.svg)
![Karesiz bölenler ve Pell](benchmark/evidence/grafik4.svg)
![Tarama / LMM, eşitlik 1](benchmark/evidence/grafik5.svg)
![Nihai seçim](benchmark/evidence/grafik6.svg)
![Ayırt edilebilen sabit yollar](benchmark/evidence/grafik7.svg)
