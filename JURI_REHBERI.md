# Yöntemi keşfet · Jüri sunumu

[Hesaplayıcıyı açın](https://karetoplam.ukbk1100.workers.dev/) ve **Yöntemi keşfet** düğmesine basın. Çevrimdışı sunumda derlenmiş `site/index.html` dosyasını açabilirsiniz. **8’den 800’e sıçrama** örneği A = 2, d = 3 ve N = 1.000 kullanır. Üç demoda da aynı diziyi izleyin. Projektör için **Tam ekran** düğmesini kullanın.

## 1. Kare oluşumu

“2, 5, 8, 11, … diye giden dizinin ilk kaç terimini toplarsak tam kare buluruz?”

**Oynat** düğmesine basın. Renkler terimlerin katkısını, boş hücreler bir üst kareye kalan miktarı gösterir. Her adımda karenin kenarı o toplamı içine alabilen en küçük tam sayıya göre değişir. Yedinci adımda durun. Toplam 77’dir. 81’e dört birim kalmasına rağmen sıradaki terimi seçme özgürlüğümüz yoktur. Sıradaki terim 23 olduğu için toplam 100 olur. Sekizinci adımda 10 × 10 kare dolar.

Aynı örneği hesaplayıcıda göstermek için genel terimin yanındaki n alanına 8 yazın. Üçüncü satırda S(8) = 100 görünür. n = 800 yazınca S(800) = 960.400 olur.

## 2. Pell ile kutu oyunu

“Pell kuralı bize sırayla 4, 48, 484 ve 4.800 taş veriyor. Her kutuya altı taş koyacağız. Kutular tam dolunca kaç kutumuz varsa dizinin başından o kadar sayı toplayacağız.”

| Taş | Dolu kutu | Artan | Ne öğrendik? |
|---:|---:|---:|---|
| 4 | 0 | 4 | İlk kutu eksik kaldı. |
| 48 | 8 | 0 | İlk 8 sayının toplamı 100 = 10 × 10. |
| 484 | 80 | 4 | Dört taş artıyor. Bu denemeyi geçiyoruz. |
| 4.800 | 800 | 0 | İlk 800 sayının toplamı 960.400 = 980 × 980. |

**Yalnız dolu kutuları göster** seçeneğini açın. 8’den 800’e sıçrayınca aradaki 791 toplamı denemeden ikinci kareyi buluruz.

**Pell denklemine nasıl geçtik?** kutusunda türetimi inceleyin. x = 6n + 1 olduğundan x − 1 taş, n tane altılı kutuya karşılık gelir. y = 2m olduğu için karenin kenarı y/2’dir. Taş sayısını Pell noktalarından alıyoruz. Rastgele altının katlarını seçmek kare toplamı garanti etmez.

**İlk 7 sayıda hiç kare yok** seçeneği üst sınırın önemini gösterir. **Üç farklı yoldan üç kare** örneğinde n = 1, 9 ve 40 farklı başlangıçlardan gelir. **Sıfır da bir kare** örneğinde ilk üç sayı −1, 0, 1 olur. **Her toplam kare** örneğinde tek sayıları topladıkça kareye yeni bir sıra ve sütun eklenir.

## 3. İki yöntemi karşılaştır

“Bir çözümü bulmak için kaç indisi denememiz gerekti?”

**8’den 800’e sıçrama** örneğine geri dönün. İleri tuşuyla 7’den 8’e ve 799’dan 800’e geçin. Çubuklar seçilen üst sınıra kadarki kontrol sayılarını logaritmik ölçekte verir. 1.000’e gelindiğinde tam tarama her indisi denemiştir. Pell yöntemi başlangıç için y = 0 ve 1’i sınar. Son kontroldeki üç aday 0, 8 ve 800’dür. 0 elenir ve iki yöntem aynı iki çifti verir.

1.000 / 3 oranını süre kazancı olarak sunmayın. Sürekli kesir, başlangıç araması ve büyük sayılarla işlemler de zaman alır. Süreler cihazda ayrıca ölçülür. Küçük örneklerde doğrudan tarama daha hızlı çıkabilir.

**100 milyarda yalnız 6 kare** örneğinde tam tarama süresi 90.000 indisten tahmin edilir. Bu durumda iki yöntemin tüm aralığı taradığı iddia edilemez. **Her toplam kare** örneğinde doğrudan formül yeterlidir. Yöntemin hangi girdilerde değiştiğini göstermek için bu örneği kullanın.

[Matematiksel türetim](KODU_OKU.md) ve [test sonuçları](TEST_RAPORU.md) sunum sırasında başvurulabilecek kaynaklardır.
