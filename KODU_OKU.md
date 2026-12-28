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

Bu nedenle y ≥ v|q| ise y′ = uy − vx ≥ 0. Ayrıca x > √D·y ve u − 1 < v√D olduğundan y′ < y, x′ = ux − Dvy > 0 olur. Ters adımla y tam sayı olarak azalır. Sonunda 0 ≤ y < v|q| aralığında bir başlangıca ulaşılır. İleri adımda x büyür. Bu yüzden x > DN + q olan bir noktadan aralığa dönülmez. Kod bu iki sınırı birlikte kullanır. Aranacak başlangıç sayısı 100.000’i geçerse `karesiz_tara` alternatifini seçer. Burada n = s·k² ve s karesizdir. (2m)² = 2n(dn+q) olduğundan s’nin her tek asal böleni q’yu bölmelidir. Yoksa bu asal sağ tarafta tek kuvvetle kalırdı. Dolayısıyla s, 2q’yu böler. Böylece olası s değerlerinden üretilen indisleri doğrudan sınamak yeterlidir.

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
