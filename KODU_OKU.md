# Python kodunu okumak için kısa rehber

En kolay takip edilecek örnek A = 2, d = 3, N = 1000. Dizi 2, 5, 8, 11, 14, 17, 20, 23, … diye ilerler. İlk sekiz terimi toplarsanız 100 çıkar. Aradığımız ilk çift (8, 10) olur.

## 1. Önce doğrudan taramayı oku

`kismi_toplam` ilk n terimi tek formülle toplar. `// 2` tam sayı bölmesidir. n çiftse dışarıdaki çarpan, n tekse köşeli parantezin içi çifttir. Bu nedenle bir kesir kaybolmaz.

`dogrudan_tara` 1’den N’ye kadar her n için toplamı bulur. Negatif toplamı geçer. `isqrt(101)` sonucu 10’dur. 10 × 10 = 100 olduğundan 101’i reddederiz. `isqrt(100)` da 10 verir ve bu kez eşitlik sağlanır.

## 2. solve ile dönüşümü izle

q = 2A − d = 1 ve D = 2d = 6 bulunur. Genel denklemden başlanır.

    n[2A + (n−1)d] / 2 = m²
    dn² + qn = 2m²
    4d²n² + 4dqn + q² = 8dm² + q²
    (2dn + q)² − 2d(2m)² = q²

x = 2dn + q ve y = 2m koyunca x² − Dy² = q² elde edilir. Örnekte x² − 6y² = 1. Geri dönüş için n = (x − 1)/6 ve m = y/2 kullanılacak.

## 3. temel_cozum ile ilerleme kuralını bul

Bu fonksiyon √D için sürekli kesir yaklaşımıyla u/v kesirleri oluşturur. Önceki iki kesrin pay ve paydalarını ayrı ayrı günceller. √6 için ilk pay/payda çiftleri (2, 1) ve (5, 2) olur. İlkinde 2² − 6·1² = −2. İkincisinde 5² − 6·2² = 1. Böylece temel çarpan 5 + 2√6 bulunur.

q² farklı olsa bile burada hedef hep 1’dir. Çünkü yeni noktanın x² − Dy² değeri eskisinin (u² − Dv²) ile çarpımıdır. Çarpan 1 ise başlangıçtaki q² korunur.

## 4. baslangiclar ile aileleri oluştur

Pell çözüm aileleri farklı başlangıçlardan çıkabilir. `ara` önce y için tarama sınırını hesaplar. `baslangiclar` her y için q² + Dy² değerinin kare olup olmadığını kontrol eder. Örnekte 0 ≤ y < 2. y = 0 için 1 kare, y = 1 için 7 kare olamaz. Tek başlangıç (1, 0).

Başlangıç sınırının nedeni ters adımdır. q ≠ 0, x > 0, y ≥ 0 ve u² − Dv² = 1 olduğunda

    (uy)² − (vx)² = y² − v²q².

Bu nedenle y ≥ v|q| ise y′ = uy − vx ≥ 0. Ayrıca x > √D·y ve u − 1 < v√D olduğundan y′ < y, x′ = ux − Dvy > 0 olur. Ters adımla y tam sayı olarak azalır. Sonunda 0 ≤ y < v|q| aralığında bir başlangıca ulaşılır. İleri adımda x büyür. Bu yüzden x > DN + q olan bir noktadan aralığa dönülmez. Kod bu iki sınırı birlikte kullanır. Eski jump yolunda sınır 100.000’i geçerse N ≤ 10¹¹ için `karesiz_tara` kullanılır. Üstünde Python mevcut seçici ve tam Pell çarpımıyla devam eder. Burada n = s·k² ve s karesizdir. (2m)² = 2n(dn+q) olduğundan s’nin her tek asal böleni q’yu bölmelidir. Yoksa bu asal sağ tarafta tek kuvvetle kalırdı. Dolayısıyla s, 2q’yu böler. Böylece olası s değerlerinden üretilen indisleri doğrudan sınamak yeterlidir.

## 5. ilerle ve uygun_mu ile adayları izle

`ilerle`, (x + y√D)(u + v√D) çarpımının sabit kısmını ve √D katsayısını ayrı hesaplar.

    yeni_x = ux + Dvy
    yeni_y = vx + uy

| Pell adımı j | (x, y) | n = (x − 1)/6 | Karar |
| --- | --- | --- | --- |
| 0 | (1, 0) | 0 | n en az 1 olmalı |
| 1 | (5, 2) | 4/6 | Tam sayı değil |
| 2 | (49, 20) | 8 | m = 10 |
| 3 | (485, 198) | 484/6 | Tam sayı değil |
| 4 | (4801, 1960) | 800 | m = 980 |

Bir sonucun elde edilebilmesi için `uygun_mu` iki bölmenin tam olmasını ister. `solve` ayrıca aralığı kontrol eder ve ilk formüle geri koyar. Örneğin 800(4 + 799·3)/2 = 960400 = 980².

## 6. aileyi_tara ile atlamanın neden güvenli olduğunu gör

İki adım için (u + v√D)² = (1 + 2Dv²) + 2uv√D. Böylece x’in D ile bölümünden kalan ve y’nin çiftliği iki adım sonra aynı olur. Yalnız bu iki kontrol için her ailenin ilk çift ve tek konumuna bakmak yeterlidir. İndis aralığı ayrıca sınanır.

Burada yalnız çift konumlar uygundur. (5 + 2√6)² = 49 + 20√6 ile doğrudan (1, 0), (49, 20), (4801, 1960) noktalarına gideriz. İlk nokta n = 0 verdiği için sonuç listesine girmez. Başka ailelerde tek konumlar veya bütün konumlar da uygun olabilir.

## 7. Kendi değişikliğini dene

A’yı 1 yap, d = 3 ve N = 1000 kalsın. q artık −1 olur. q² yine 1, fakat n = (x + 1)/6. Bu kez (5, 2) geçer ve (49, 20) elenir. Program (1, 1) ve (81, 99) döndürür. Hangi adımların atlanacağına her ailede yeniden karar vermemizin nedeni budur.

## Hybrid dalı

LMM 3 ve Chebyshev 1 proje seçenekleridir. Aşağıdaki kaynakların kapsam bilgisi görevde verilen bibliyografiye dayanır.

**Sınıflar.** [Matthews §4–5](https://doi.org/10.5802/jtnb.358) için diskriminant 4D olur. [Mollin](https://doi.org/10.1016/S0723-0869(01)80015-3) pozitif kare olmayan D için sürekli kesir yaklaşımını ele alır. Burada D kare çarpanlarını korur. q çiftse x ve y çift olduğundan g=2, aksi halde g=1 alınır. Tek q için x tek ve D≡2 mod 4 olduğundan y çifttir. R=|q|/g, X=x/g ve Y=y/g için f=gcd(X,Y) normun karekökü R'yi böler. Her h=R/f için ilkel norm M=h² olur. h=1 başlangıcı (|q|,0) tutulur. İlkel normda s ile M'nin ortak asal böleni r'yi de bölerdi. Dolayısıyla z=r/s mod M tanımlıdır.

**Projeye özgü kök kaldırma.** z=t+hk yazınca t²≡D mod h zorunlu olur. Kareyi açıp h ile bölünce 2tk≡(D−t²)/h mod h kalır. w=gcd(2t,h) sağ tarafı bölüyorsa sadeleştirilmiş denklem mod h/w tek sınıf verir. Modül 1 için k₀=0 alınır. k₀+jh/w, 0≤j<w tüm farklı değerleri verir. Her z'nin t ve k ayrışımı tek olduğundan eksik veya yinelenen kök yoktur. 2z>M ise M çıkarılır.

**[Robertson teknik notu, s. 4–5 ve 15–17](https://cjhb.site/Files.php/Books/math/B3.4/pell.pdf).** PQa başlangıcı (P,Q)=(z,M), B=(1,0), G=(−z,M). Her iki dizide yeni terim a·son+önceki olur. Kare olmayan D için negatif paydada taban bölümünden önce P+⌊√D⌋ değerine 1 eklenir. P'=aQ−P ve Q'=(D−P'²)/Q tam bölünür. Aynı (P,Q) aynı geleceği verir. |Q'|=1 adımında (G,B) normu −M ise mevcut −1 birimiyle düzeltilir. Bu birim yoksa kök elenir. İlkel norm doğrulanıp gf ile ölçeklenir. İki eşlenik ayrı ayrı pozitif x yönüne çevrilir. y negatifken ileri, uy≥vx iken geri gidilir. Bundan sonra y<B ve x≤DN+q uygulanır. B=min(v|q|,⌊√(4S(N))⌋+1).

**Chebyshev 1.** [Brandi ve Ricci §2](https://doi.org/10.3390/sym12050746) matris kuvvetlerini inceler. [Pletser §3](https://doi.org/10.30538/oms2026.0299) üçgensel sayılarda kare çarpansız D ile başlayan bir örnektir. Burada T² çarpanı (1+2Dv²,2uv) olduğundan x mod D ve y mod 2 korunur. İki faz da uygunsa T, tek faz uygunsa ilk uygun noktadan T² seçilir. İkisi de geçersizse aile elenir. J=[[a,Db],[b,a]] için determinant 1 ve iz 2a olduğundan J²−2aJ+I=0. x=Dn+q ve y=2m koyunca her ailede n₂=2an₁−n₀+C ve m₂=2am₁−m₀ çıkar. C=2(a−1)q/D iki adımda 4v²q olur. Tek adımda ux≡x≡q mod D olduğundan D | (u−1)q. Pay önce çarpılır. n=0 iç durumdur. x>0,y≥0,a>1 ile x artar.

Python solve(...,"hybrid",source="lmm",generator="pair",stats={}) ve JS coz(A,d,N,null,{source:"scan",generator:"cheb"}) yolları bağımsız seçer. JS legacy:true eski yolu açar. H ilk kalıntı sayısıdır. PQa adımları ve kökler ayrıca sayılır. K=Σ⌊√(N/s)⌋ karesiz bölen adaylarını sayar. B, H ve K farklı işlemleri sayar.

## Web ile Python kararlarını izleme

Python'da `python3 python/pell.py 1 47 100000000 --method hybrid` ile başlayın. `ara` içindeki stats sözlüğünde B, scanned, roots ve steps alanlarını izleyin. `python3 python/karsilastir.py 2 3 1000` aynı girdiyi yöntemler arasında karşılaştırır. Eski jump ve filter, büyük B'de aynı yedeğe geçebildiği için komut bu durumda filtreyi ayrıca ölçmez.

Web’de kararı `pell-base.js` verir. `hybrid.ts` değiştiğinde `bun run typecheck` ve `bun run generate` çalıştırın. `public/tarama.js` içindeki `yontemBilgisi`, karar tipinden ve sayaçlardan metin üretir. Canlı işçinin bağımlılıkları `isciOlustur` içinde listelenir. [Koşullar ve örnekler](yontem_fark.md).

## Hazır ölçümden ekrana

1. `scripts/demo-cases.mjs` örnekleri ve yöntem kataloğunu tanımlar. `yaris(ref)` her sabit yolun uygulanabilirliğini ve koruma sınırlarını belirler. `yolKimligi` gerçekten çalışan yolu doğrular.
2. `scripts/demo-measure.mjs` tarayıcıda özgün JavaScript kodunu zamanlar. `instrument` ayrı kopyadaki BigInt işlemlerini sayar. Üçüncü geçişte aşama kayıtları alınır. `scripts/demo-source.mjs` matematik ve ölçüm dosyalarının özetini, Python referansından da doğru çiftleri alır.
3. `BROWSER_BIN=/usr/bin/helium-browser bun run benchmark:demo` temiz ölçüm kaynaklarından JSON ve [süre](deney/tarayici-sure.csv) ile [sayaç](deney/tarayici-islem.csv) tablolarını üretir. `bun run test` kaynak özetini ve çiftleri denetler. Astro veriyi `index.html` içine ekler. Dosya açılırken ayrıca JSON yüklenmez.
4. `public/karsilastir.js` süreleri ve işlem sayaçlarını ayrı ölçekler. `public/demo.js` yalnız seçili satırları hazırlar ve ortak saati ilerletir. Görsel seçimler işçiye gönderilmez. `public/ekran.js` canlı isteklerde etkin sekmeyi korur ve sonuçları yalnız güncel işçiden kabul eder.

## Seçici sürümü ve tekrar edilebilir deney

Python'da `selection.choose`, web işçisinde `kaynakSec` R=|q|/gcd(2,q) ve tam karekök ile karar verir. B≤32 hızlı tarama, aksi halde tarama ve LMM için B ve 3R vekil maliyetleri kullanılır. Tarama 100.000 üstünde kapalıdır. Seçilen maliyet 12⌊√N⌋ üstünde ise doğrudan karesiz yöntem çalışır. V1 eski seçimi sınamak içindir. [Deneysel dayanak](https://github.com/PikaMutless/pell-terminal/blob/a6ed923e45743e2a17b3609eb025893d432d19c6/YONTEM_SECIM_OPTIMIZASYON_RAPORU.md) iki çalışma ortamını ayrı değerlendirir.

`benchmark/core.py` uygulanabilir yöntemleri ve bağımsız referansı, `measure.py` süre ve kaynak gözetimini, `diagnostics.py` yalnız ayrı sayaç geçişinde oluşturulan kodu içerir. `experiment.py` kontrol noktaları ve ZIP, `reporting.py` tablolar, `merge_results.py` ortak girdi kesişimiyle ilgilenir. `python3 benchmark/package.py` güncel matematik kaynaklarını yerel paket içine kopyalar. `python3 tests/benchmark_cross.py` bağımsız referans, Python ve JS çiftlerini çaprazlar.

## Büyük sınırın kodda izlediği yol

`tamGirdi` girişin tamamını denetler. Örneğin `1e1000` yalnız tamsayılarla ayrıştırılır. İşçiye BigInt olarak giden N, `coz` çağrısında kayan noktaya dönüşmez. A ve d sınandıktan sonra yalnız küçük katsayılarda Number kullanılabilir. `public/dizi.js` içinde `tamKok` ikili uzunluğa dayanan üst sınırdan tam sayı Newton adımlarıyla iner. `satir` liste indisini ancak liste uzunluğunun altında kaldığını gördükten sonra Number'a dönüştürür.

Sabit dizilerde ve karesel toplamlarda formül, katsayı ve toplam adet yeterlidir. Python'da sayı makinenin dizi uzunluğu sınırını aşabilir. `pell.adet(sonuc)` kullanın. Web’de on iki satır gerektiğinde hesaplanır. JSON tam sayıları onluk metin olarak taşır. Yalnız süre öngörüsünde büyük N’nin ilk 14 hanesi ve onluk üssü ayrı tutulur.

Azalan dizilerde `cozumYolu` ve `ara`, n(dn+q) ≥ 0 koşuluyla T’yi bulur. T en az 96 ise mevcut `karesizIndisler` ve `karesiz_tara` bu dar aralıkta çalışır. 3 saatlik testin farklı norm kullanan denetimi `deney/referans.py` içindedir. Bu dosya uygulamaya veya işçiye yüklenmez.
