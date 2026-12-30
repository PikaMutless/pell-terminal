# Yöntemi keşfet · Jüri sunumu

[Hesaplayıcıyı açın](https://karetoplam.ukbk1100.workers.dev/) ve **Yöntemi keşfet** düğmesine basın. Çevrimdışı sunumda derlenmiş `site/index.html` dosyasını açabilirsiniz. **8’den 800’e sıçrama** örneği A = 2, d = 3 ve N = 1.000 kullanır. İki bölüm arasında sağdaki bölüm düğmesiyle ilerleyin. Projektör için **Tam ekran** düğmesini kullanın.

## 1. Kare oluşumu

“2, 5, 8, 11, … diye giden dizinin ilk kaç terimini toplarsak tam kare buluruz?”

**Başlat** düğmesine basın. Renkler terimlerin katkısını, boş hücreler bir üst kareye kalan miktarı gösterir. Her adımda karenin kenarı o toplamı içine alabilen en küçük tam sayıya göre değişir. Yedinci adımda durun. Toplam 77’dir. 81’e dört birim kalmasına rağmen sıradaki terimi seçme özgürlüğümüz yoktur. Sıradaki terim 23 olduğu için toplam 100 olur. Sekizinci adımda 10 × 10 kare dolar.

Aynı örneği hesaplayıcıda göstermek için genel terimin yanındaki n alanına 8 yazın. Üçüncü satırda S(8) = 100 görünür. n = 800 yazınca S(800) = 960.400 olur.

## 2. Algoritmaları karşılaştır

**Başlat** ile ölçülmüş izi oynatın. Duraklatıp oklarla ilerleyin. Başa dönmek veya hız değiştirmek çözümü yeniden ölçmez. Süreler bilimsel gösterimli ms birimindedir. Çubuklar her yöntemde tamamlanan işlemleri o yöntemin toplamına böler. İlk örnekte filtre 10/10, atlama 8/8 ve adaptif yol 6/6 olduğunda üç çubuk da tamamen dolar. Ortak saat geçen süreyi gösterir.

- **A = 2, d = 3, N = 1.000**. B = 2. Klasik filtre her Pell noktasını sınar. Atlamada iki faz denendikten sonra geçerli fazdan devam edilir. İç adaylar 0, 8, 800. İki pozitif sonuç var.
- **A = 4, d = 3, N = 100.000**. Başlangıçlar (5, 0), (7, 2), (11, 4). Her aile kendi iki ilk çiftini kullanır. Sekiz sonuç elde edilir.
- **A = 1, d = 47, N = 100.000.000**. B = 9.947.880. İki klasik satır tarama sınırını açıklar. LMM 14 kök bulur ve 13 sonuç döndürür. Brute force tahmini yalnız üç örnek bloğuna dayanır. Örnek çözümlerini tüm aralığın sonuçlarıyla karşılaştırmayın.

Hesaplayıcıya dönün. **Yöntem karşılaştırması** sekmesinde seçimin gerekçesini görün. [Yöntem raporunda](YONTEM_SECIM_RAPORU.md) aynı girdilerle eski ve yeni yolu karşılaştırabilirsiniz.

## Sürüm 2 sonuçlarını anlatırken

Önce [karar kuralını](YONTEM_SECIM_OPTIMIZASYON_RAPORU.md), ardından [aynı girdilerdeki sonuçları](KAPSAMLI_TEST_RAPORU.md) gösterin. 37.092 tam eşleşme yöntem kaydıdır. Farklı girdi sayısı 5.676'dır. En hızlı yolu seçme oranında yalnız eksiksiz ve ayırt edilebilir 1.844 girdi kullanıldı. 18 kısmi kontrol ve 16 zaman aşımı tam doğruluk paydasında yoktur.
