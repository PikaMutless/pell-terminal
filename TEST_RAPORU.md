# Doğrulama raporu

28 Aralık 2026 · [Test edilen sürüm](https://github.com/PikaMutless/pell-terminal/commit/3c8e9a8) · Linux, Node.js 26.15.1, Python 3.14.10, Helium 0.15.1.1 (Chromium 151.0.7922.71)

## Matematiksel doğruluk

**27.788 vaka geçti.** Her vakada beklenen ve hesaplanan (n, m) çiftleri sıralarıyla karşılaştırıldı. Yanlış sonuç, süre aşımı, bellek sınırı veya çalışma zamanı hatası gözlenmedi. Ayrı test paketlerinin örtüşen vakaları bu toplama eklenmedi.

| Grup | Vaka | Kapsam |
|---|---:|---|
| Küçük alanın tamamı | 17.640 | −10 ≤ A,d ≤ 10 ve 1 ≤ N ≤ 40 |
| Sınırlar | 140 | 14 dizi, her biri için 1, 7, 8, 9, 799, 800, 801, 89.999, 90.000 ve 90.001 |
| Rastgele | 10.000 | Tohum 2204, A,d ∈ [−10.000, 10.000], N ∈ [1, 500] |
| 100 milyar | 5 | (2,3), (4,1), (4,3), (1,47), (10000,−1) |
| Büyük çözüm eşiği | 3 | A = 2, d = 3, N = 73.774.087.200 ve iki komşusu |

Yöntem dağılımı 13.122 azalan dizi, 1.282 kapalı form, 378 negatif toplam, 11.412 Pell, 1.578 çarpan çiftleri ve 16 karesiz bölenler vakasıdır.

[Bağımsız denetleyici](tests/judge.py) bir Node sürecinde tarayıcıdaki matematik dosyalarını yükler. [Python referansı](tests/oracle/reference.py) küçük ve orta aralıklarda terimleri sırasıyla ekler ve tam sayı kareköküyle sınar. Sekiz büyük vakada n = s·k² adaylarını |2q|’nun karesiz bölenlerinden türetir. Büyük aralıklarda bu kontrol de karesiz bölen özelliğine dayanır. Özellikle JavaScript aynı yöntemi seçtiğinde ortak matematiksel varsayım vardır.

Son yerel koşu **41,84 saniye** sürdü. JS çözücüsünün vaka başına medyanı 0,01422 ms, en uzun ölçüm 796,52 ms idi. Toplam süreye referans hesaplama ve işlemler arası iletişim dahildir. Medyan çoğunlukla küçük vakaları yansıtır. Tarayıcıdaki iki yöntemin hız oranı için kullanılan ölçüm ayrıdır.

## Ek kontroller

- 1.125 küçük dizinin bağımsız toplam kontrolü, altı tam tarama karşılaştırması, büyük tam karenin iki komşusu, son satır ve yoğun dizi kontrolleri geçti.
- Adayların üst sınırı, 89.999 / 90.000 / 90.001 geçişi, 100 milyar satırın kapalı formda gösterimi ve medyan ölçümleri geçti.
- Mevcut 16 Python referans testi geçti. Python, bağımsız denetim sürecinde çalışır. Astro derlemesi ve yayımlanan hesaplayıcı JavaScript kullanır.

## Kutu oyunu güncellemesi

Yeni sürümde 95 görünüm geçti. Yedi boyutta 63 demo karesi, altı hazır örneğin üçer son ekranı ve 14 ek görünüm incelendi. Testler S(8) = 100 ile S(800) = 960.400 değerlerini, serbest demo girişlerinin kaldırıldığını, eksik kutuları, 8 ve 800 dolu kutuyu, üç ayrı çözümü ve çözüm bulunmayan aralığı doğruluyor. Ana hesaplayıcıdaki farklı girdiler sunum örneğini değiştirmiyor.

## Önceki sürümün Helium sonuçları

**96 görünüm geçti.** Yedi boyut × üç demo × başlangıç, orta ve son durum = 63 görünüm. Ek 33 görünüm tam ekran, aile değişimi, negatif toplam, ölçekli kare, süre tahmini ve yedi özel girdinin form ile üç demo görünümlerinden oluşur.

Ekran boyutları 320×568, 390×844, 768×1024, 1024×768, 1366×768, 1920×1080 ve 3840×2160. Yatay taşma, kumanda çakışması, boş Canvas ve piksel ölçeği otomatik olarak denetlendi. Seçili ekran görüntüleri ayrıca gözle incelendi. Farklı ekran boyutları aynı tarayıcıda taklit edildi.

Oynatma, duraklatma, adımlama, tam ekran, aile seçimi, normal ve atlamalı ilerleme, 15 hızlı demo değişimi, hatalı girdiler, taramayı durdurma, son sayfaya gitme ve yardım penceresi kontrol edildi. Bir milyon indiste tam tarama ile çözüm çiftleri eşleşti. Yerel dosyadan çalıştırmada HTTP isteği ve tarayıcı betiği hatası gözlenmedi.

[Bulunan sorunlar ve önce/sonra görüntüleri](HATA_RAPORU.md)

## Tekrar çalıştırma

Cloudflare Pages dağıtımı başarılı oldu. GitHub üzerinden [hızlı kontrol](https://github.com/PikaMutless/pell-terminal/actions/runs/52286912644) ve [tam kontrol](https://github.com/PikaMutless/pell-terminal/actions/runs/52286986466) geçti. Tam kontrolde canlı HTML, CSS ve JavaScript dosyaları Astro çıktısıyla bayt bayt eşleşti. Yerel ağda canlı adrese yapılan istek zaman aşımına uğradı. Helium’da yerel yayın çıktısı kullanıldı.

Linux ortamında depo kökünde aşağıdaki komutları kullanın.

```bash
npm ci
npm run build
npm test
python3 -m unittest discover -s python
python3 tests/judge.py --full
npm run test:browser
```

Tarayıcı varsayılan olarak `/usr/bin/helium-browser` konumundan açılır. Başka bir Chromium yürütülebilir dosyası için `BROWSER_BIN` ayarlanabilir. Ekran görüntüleri `tests/visual/output/` altında üretilir.

Her GitHub gönderiminde 18.080 vakalık hızlı kontrol ve tarayıcı paketi çalışır. [Elle başlatılan koşu](https://github.com/PikaMutless/pell-terminal/actions/runs/52286986466) geniş paketi ve canlı dosya karşılaştırmasını çalıştırır. Python testleri site çıktısına kopyalanmaz.

Denetleyici ilk başarısız vakada durur. WA durumunda aynı A ve d ile ilk 1.000 sınır içinde daha küçük karşı örnek arar. RE çalışma hatasını, TLE 15 saniyelik tek Node yanıtı sınırını, MLE Node bellek taşması tanısını, UI ERROR görsel denetim hatasını belirtir. 256 MiB sınırı Node eski nesil belleğine uygulanır. Toplam sistem belleği ayrıca ölçülmedi.

Bu sonuçlar belirtilen test kümesi için geçerlidir. 100 milyar indisin tamamının tek tek taranması, tüm girdi uzayının tüketilmesi ve her cihazda çizimin birebir aynı görünmesi sınanmadı.
