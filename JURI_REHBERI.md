# Yöntemi keşfet · Jüri sunumu

[Hesaplayıcıyı açın](https://karetoplam.ukbk1100.workers.dev/) ve **Yöntemi keşfet** düğmesine basın. Çevrimdışı sunumda derlenmiş `site/index.html` dosyasını açabilirsiniz. **8’den 800’e sıçrama** örneği A = 2, d = 3 ve N = 1.000 kullanır. İki bölüm arasında sağdaki bölüm düğmesiyle ilerleyin. Projektör için **Tam ekran** düğmesini kullanın.

## 1. Kare oluşumu

“2, 5, 8, 11, … diye giden dizinin ilk kaç terimini toplarsak tam kare buluruz?”

**Başlat** düğmesine basın. Renkler terimlerin katkısını, boş hücreler bir üst kareye kalan miktarı gösterir. Her adımda karenin kenarı o toplamı içine alabilen en küçük tam sayıya göre değişir. Yedinci adımda durun. Toplam 77’dir. 81’e dört birim kalmasına rağmen sıradaki terimi seçme özgürlüğümüz yoktur. Sıradaki terim 23 olduğu için toplam 100 olur. Sekizinci adımda 10 × 10 kare dolar.

Aynı örneği hesaplayıcıda göstermek için genel terimin yanındaki n alanına 8 yazın. Üçüncü satırda S(8) = 100 görünür. n = 800 yazınca S(800) = 960.400 olur.

## 2. Algoritmaları karşılaştır

Örnekle birlikte ölçülen tüm yollar kendiliğinden görünür. **Yöntemleri düzenle** ile yalnız filtre, atlama ve brute force’u seçebilirsiniz. **Başlat** ile referans bilgisayardan gelen izi oynatın. Hız seçimi yalnız oynatmayı değiştirir. Üstteki kısa çubuklar medyanı ve seçilen işlem türünü gösterir. Alt çubuk ortak saatte ilerler. Süre bazlı etiket varsa yüzde, geçen sürenin toplam süreye oranıdır. Yakın süreleri ayırmak için optimize görünümü, brute force’un tamamını izlemek için tüm yöntemler görünümünü kullanın. Ölçüm bantları örtüşen satırlar benzer olarak işaretlenir.

- **A = 2, d = 3, N = 1.000**. B = 2. Klasik filtre her Pell noktasını sınar. Atlamada iki faz denendikten sonra geçerli fazdan devam edilir. İç adaylar 0, 8, 800. İki pozitif sonuç var.
- **A = 4, d = 3, N = 100.000**. Başlangıçlar (5, 0), (7, 2), (11, 4). Her aile kendi iki ilk çiftini kullanır. Sekiz sonuç elde edilir.
- **A = 1, d = 47, N = 100.000.000**. B = 9.947.880. Klasik başlangıç taraması sınırı aşıldığı için o satırlar gizlidir. LMM 14 kök bulur ve 13 sonuç döndürür. Brute force tahmini yalnız üç örnek bloğuna dayanır. Örnek çözümlerini tüm aralığın sonuçlarıyla karşılaştırmayın.

**Kısa aralıkta tam tarama** örneğinde tüm yöntemleri gösterin. Otomatik karar kare D yüzünden çarpan çiftleridir. On indisi taramak bu ölçümde daha kısa sürer. **100 milyar çözüm** örneğinde kapalı formu ekleyin. Yalnız formül ve uzunluk saklanır. Bir tabloya 100 milyar satır yazma süresi ölçülmedi.


**Azalan dizide aday eleme** örneğinde sayaç olarak kontrol edilen indisi seçin. Ortak fark −1 ve ilk terim 10.000. Son olası indis 20.001 iken karesiz bölenlerle 464 adaya inilir. İki yolda da 27 çözüm vardır. Son toplam sıfırdır.

Hesaplayıcıya dönüp A = 4, d = 8 ve N = 1e1000 girin. **Son** düğmesine basın. Son satırı açın. n = N ve m = 2N olduğunu gösterin. Yalnız açık sayfa JSON olarak indirilir. Bu örnekte çözüm sayısı kesin olarak bilinir. Bağımsız testte yalnız adet ve altı seçilmiş satır incelenir.

## Ayrıntılı anlatım

N alanına `muzhab` yazıp **Hesapla** düğmesine basın. Açılan üçüncü sekmede formülleri, ders örneklerini ve ölçüm yöntemini inceleyin. Sayfayı yenilediğinizde başlangıçtaki iki sekme kalır. Bu, sunum kısayoludur. İçerik çevrimdışı da erişilebilir.

[Karar tablosu](yontem_fark.md) · [Betimsel tablo](deney/sonuclar/TUBITAK.csv) · [Ölçümlerin yorumu](deney/YORUM.md)
