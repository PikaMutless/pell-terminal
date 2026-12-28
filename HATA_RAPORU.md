# Hata ve düzeltme raporu

28 Aralık 2026 · Helium 0.15.1.1 · [Düzeltme commit’i](https://github.com/PikaMutless/pell-terminal/commit/066e910)

## 1. Projektörde oynatma düğmesi kesiliyordu

**Tekrar** — 1024 × 768 pencerede Yöntemi keşfet → Pell adımları. Sayfa en üstteyken Oynat düğmesi 747,95 pikselden başlıyordu. 38 piksel yüksekliğindeki düğmenin yaklaşık 18 pikseli ekranın altında kalıyordu.

**Düzeltme** — Kısa masaüstü pencerelerinde grafiğin yüksekliği ekran yüksekliğine bağlandı. Başlık ve kumanda boşlukları daraltıldı. Aynı ölçümde düğme 653,89 pikselden başladı ve alt kenarı 691,89 pikselde kaldı. Üç demoda da alt kenar kontrolü geçiyor.

[Eskisi](tests/reports/projektor-once.png) · [Düzeltilmiş görünüm](tests/reports/projektor-sonra.png)

## 2. Özel çözümde açıklama yarım sütunda kalıyordu

**Tekrar** — “Her toplam kare” örneğinde Pell adımlarını açın. Grafik gizlenince iki sütunlu düzen korunuyordu. Sağ taraf boş kalırken açıklama ilk sütuna sıkışıyordu.

**Düzeltme** — Grafik gizliyken sahne tek sütuna geçiyor. Açıklama alanının panelin iç genişliğini kapladığı otomatik olarak sınandı. Özel durumda ilgili yöntemin açıklaması gösteriliyor.

[Eskisi](tests/reports/ozel-once.png) · [Düzeltilmiş görünüm](tests/reports/ozel-sonra.png)

## 3. Aday sayacı N sınırını aşabiliyordu

**Tekrar** — A = 6, d = 2, N = 1 için D = 4 ve q = 10. Çarpan çiftlerinden gelen (26, 12) noktası n = 4 verir. Eski kod aralığı denetlemeden sayacı artırıyordu. Doğru çözüm tablosunun yanında 0 ve 4 olmak üzere iki aday sayılıyordu.

**Düzeltme** — x > DN + q koşuluyla üst sınır dışındaki noktalar sayaçtan önce eleniyor. N = 1 için son kontrole yalnız 0 ulaşıyor, ardından alt sınır kontrolünde eleniyor. N = 4 için iki aday da değerlendiriliyor. [Regresyon testi](tests/regression/demo.cjs)

## 4. Karşılaştırma sırasında ara sayılar gerçek eşiklere karşılık gelmiyordu

İlk çizim her iki sonucun aynı yüzdesini gösteriyordu. Oynatma sırasında n = 8 ve 800’ün ne zaman çözüm verdiği izlenemiyordu. Yeni çizimde her durak ortak bir indis üst sınırıdır. İlk 12 çözümün hemen öncesi ve çözüm indisi duraklara eklenir. Bir yöntemin seçtiği adaylar ile tam tarama aynı sınıra kadar sayılır. Ekrandaki süre tüm aralık için ayrıca ölçülür.

## 5. Tarayıcı testinde iki açılır açıklama karışıyordu

Pell türetimi eklendiğinde eski genel `summary` seçicisi iki eleman buldu. Test, isabet oranlarını `#karsilastirma summary` üzerinden seçiyor. 100 milyar sınırında 6 / 7 aday isabeti ve bir milyon indisin tam karşılaştırması yeniden doğrulandı.

[Toplu test sonuçları](TEST_RAPORU.md)
