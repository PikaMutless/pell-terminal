# Yöntemi keşfet · Jüri sunumu

[Hesaplayıcıyı açın](https://pell-terminal.pages.dev/) ve **Yöntemi keşfet** düğmesine basın. Çevrimdışı sunumda derlenmiş `site/index.html` dosyasını açabilirsiniz. **İlk iki çözüm** örneği A = 2, d = 3 ve N = 1.000 kullanır. Üç demoda da aynı diziyi izleyin. Projektör için **Tam ekran** düğmesini kullanın.

## 1. Kare oluşumu

“2, 5, 8, 11, … diye giden dizinin ilk kaç terimini toplarsak tam kare buluruz?”

**Oynat** düğmesine basın. Renkler terimlerin katkısını, boş hücreler bir üst kareye kalan miktarı gösterir. Her adımda karenin kenarı o toplamı içine alabilen en küçük tam sayıya göre değişir. Yedinci adımda durun. Toplam 77’dir. 81’e dört birim kalmasına rağmen sıradaki terimi seçme özgürlüğümüz yoktur. Sıradaki terim 23 olduğu için toplam 100 olur. Sekizinci adımda 10 × 10 kare dolar.

**Gösterilecek son indis** alanına 800 yazın ve kaydırıcıyı sona götürün. 960.400 = 980² ikinci çözümdür. 100’den fazla indiste 100 örnek gösterilir. Kenar 30’u aşınca dolu alanın oranı çizilir. Tam kare kararı her zaman tam sayı eşitliğinden gelir.

## 2. Pell adımları

“800’e kadar bütün indisleri denemeden bu sayıya nasıl ulaşırız?”

**Pell denklemine nasıl geçtik?** bölümünü açın. q = 2A − d = 1 ve D = 2d = 6. Kareyi tamamlayınca x² − 6y² = 1 olur. Her noktanın x ve y değerlerini n = (x − 1)/6 ve m = y/2 ile geri dönüştürün.

| j | Nokta | Karar |
|---:|---:|---|
| 0 | (1, 0) | n = 0, aralık dışında |
| 1 | (5, 2) | n = 4/6, kesirli |
| 2 | (49, 20) | n = 8, m = 10 |
| 3 | (485, 198) | n = 484/6, kesirli |
| 4 | (4.801, 1.960) | n = 800, m = 980 |

**Atlamalı ilerleme** seçeneğinde aynı ailede 0, 2 ve 4. adımlar kalır. Çarpan 5 + 2√6, iki adımlık çarpan 49 + 20√6’dır. İki adımda x’in 6 ile bölümünden kalan ve y’nin çiftliği korunur. İlk iki konum hangi sıranın geçerli olduğunu belirler. Grafik büyük koordinatları göstermek için logaritmik eksen kullanır. Doğru parçaları adımların sırasını gösterir.

**Birden fazla aile** örneğini seçin. Aile menüsünden başlangıç noktasını değiştirin. Her ailenin uygun konumları ayrı sınanır. Çözüm tablosu bütün aileleri birleştirir.

## 3. İki yöntemi karşılaştır

“Bir çözümü bulmak için kaç indisi denememiz gerekti?”

**İlk iki çözüm** örneğine geri dönün. İleri tuşuyla 7’den 8’e ve 799’dan 800’e geçin. Çubuklar seçilen üst sınıra kadarki kontrol sayılarını logaritmik ölçekte verir. 1.000’e gelindiğinde tam tarama her indisi denemiştir. Pell yöntemi başlangıç için y = 0 ve 1’i sınar. Son kontroldeki üç aday 0, 8 ve 800’dür. 0 elenir ve iki yöntem aynı iki çifti verir.

1.000 / 3 oranını süre kazancı olarak sunmayın. Sürekli kesir, başlangıç araması ve büyük sayılarla işlemler de zaman alır. Süreler cihazda ayrıca ölçülür. Küçük örneklerde doğrudan tarama daha hızlı çıkabilir.

**100 milyar indis** örneğinde tam tarama süresi 90.000 indisten tahmin edilir. Bu durumda iki yöntemin tüm aralığı taradığı iddia edilemez. **Her toplam kare** örneğinde doğrudan formül yeterlidir. Yöntemin hangi girdilerde değiştiğini göstermek için bu örneği kullanın.

Kendi diziniz için **Hesaplayıcı** bölümünde değerleri girin. **Yöntemi keşfet → Girdilerimi kullan** ile yeni diziyi aktarın. [Matematiksel türetim](KODU_OKU.md) ve [test sonuçları](TEST_RAPORU.md) sunum sırasında başvurulabilecek kaynaklardır.
