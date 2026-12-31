# Kare Kısmi Toplamlar

[Stabil hesaplayıcı](https://karetoplam.ukbk1100.workers.dev/) · [Yöntem farkları](yontem_fark.md) · [Kod rehberi](KODU_OKU.md) · [Jüri sunumu](JURI_REHBERI.md)

İlk terim A ve ortak fark d için **Sₙ = n[2A + (n − 1)d]/2 = m²** eşitliğini sağlayan bütün 1 ≤ n ≤ N ve m ≥ 0 çiftlerini bulur. Sıfır da tam karedir. Örneğin A = 2, d = 3, N = 1000 için (8, 10) ve (800, 980) bulunur.

- A ve d tamsayıdır. Mutlak değerleri en çok 10.000 olabilir. N için 1 ile 10<sup>1000</sup> arasındaki tamsayılar kabul edilir. Üst sınırı `1e1000` olarak yazabilirsiniz. Nokta binlik ayırıcıdır.
- **Çözümler** sekmesinde 12 satırlık sayfalar, ilk ve son sayfaya geçiş, doğrudan sayfa girişi ve sayfayı JSON olarak indirme vardır. Uzun hücreye basarak tam sayıyı okuyabilirsiniz. Kapalı aileler formülleriyle saklanır.
- **Yöntem karşılaştırması** sekmesi mevcut cihazdaki ölçümü gösterir. Çözücüden bağımsız tam tarama N ≤ 90.000 için otomatik çalışır, 1.000.000’a kadar elle başlatılabilir. Daha büyük aralıklarda yalnız tam taramanın süresi ve bu süreden türetilen oranlar kestirilir. Üç blokta toplam 90.000, N &gt; 10¹¹ ise 1.500, N &gt; 10¹⁰⁰ ise 192 indis ölçülür. İptal veya işçi süre sınırı tamamlanmamış hesabı açıkça bildirir.
- **Yöntemi keşfet** bölümünde 17 örnek vardır. Her örnekte yalnız çalıştırılmış yollar görünür. Varsayılan olarak tamamı seçilidir. Görünüm, sayaç ve örnek başına yöntem tercihleri izin verilen tarayıcılarda saklanır. Otomatik karar değişmez. N alanına `muzhab` yazıp **Hesapla** düğmesine basınca sayfa yenilenene dek ayrıntılı ders sekmesi açılır.

## Yerel kullanım

Node sürümü [.node-version](.node-version) dosyasında. Depo kökünde Bun ile çalışın.

```sh
bun install --frozen-lockfile
bun run generate
bun run build
bun run dev
```

Çevrimdışı kullanımda derledikten sonra `site/` klasörünü bir arada tutup `site/index.html` dosyasını açın. Geliştirme sunucusuna gerek yoktur. Astro hazır ölçümleri sayfaya gömer. Hesaplayıcı yerel Web Worker kullanır. Pages mevcut GitHub bağlantısı üzerinden `main` değişikliklerini derler. [Worker](cloudflare-worker/index.js) [Pages](https://karetoplam.pages.dev/) dosyalarını sunar. Sunucuya matematiksel girdi gönderilmez.

## Python

```sh
python3 python/pell.py 2 3 1e1000 --method hybrid --sayfa 2
python3 python/karsilastir.py 4 3 100000
python3 python/aileler.py --help
```

Site ile aynı seçim için `hybrid` kullanın. `jump`, `filter` ve `brute` yolları karşılaştırma için korunur. Uzun kapalı ailelerde Python’un yerleşik uzunluk sınırı aşılabilir. Kesin toplam için `pell.adet(sonuc)`, son çift için `sonuc[-1]` kullanın.

## Doğrulama ve ölçüm

```sh
bun run typecheck
bun test
bun run test
python3 -m unittest discover -s python
(cd benchmark && python3 -m unittest)
python3 tests/hybrid.py
python3 tests/benchmark_cross.py
python3 tests/judge.py
python3 tests/judge.py --full
bun run build
BROWSER_BIN=/usr/bin/helium-browser bun run test:browser
git diff --check
```

`BROWSER_BIN` Chromium uyumlu çalıştırılabilir dosyanın yoludur. `public/pell.js` üretilen dosyadır. Kaynakları `pell-base.js` ve `hybrid.ts` içinde düzenleyin. Ölçüm kaynaklarını Git’e kaydettikten sonra `BROWSER_BIN=/usr/bin/helium-browser bun run benchmark:demo` ile 31 gruplu ölçümleri yenileyin. `bun run test` kaynak özetini ve bütün hazır örneklerin doğruluğunu denetler.

### Üç saatlik sınır deneyi

[Deney yorumu](deney/YORUM.md) · [TÜBİTAK tablosu](deney/sonuclar/TUBITAK.csv) · [Ham CSV arşivi](deney/sonuclar/ham.zip) · [Tarayıcı süreleri](deney/tarayici-sure.csv) · [Tarayıcı sayaçları](deney/tarayici-islem.csv)

Linux’ta Python 3.10+ ve Node ile çalışır. Boş bir çıktı dizini seçin. Süre dolmadan sonlandırılan bir koşuyu aynı komuta `--resume` ekleyerek sürdürebilirsiniz. Özetleme, ölçülen dosyaların içerik özetini doğrular.

```sh
python3 deney/uc_saat.py --seconds 10800 --output deney/ham
python3 deney/ozet.py deney/ham --output deney/sonuclar
python3 deney/ozet.py deney/sonuclar/ham.zip --output /tmp/pell-tablolar
```

[Taşınabilir ZIP](Pell_Terminal_Benchmark.zip) ve [kılavuzu](benchmark/HOW_TO_TEST.md) sabit donanım karşılaştırması içindir. Bu paket kendi önceki girdi dağılımını korur. Üç saatlik sınır deneyi ayrı bir koşudur. [Önceki rapor sürümleri](https://github.com/PikaMutless/pell-terminal/tree/a6ed923e45743e2a17b3609eb025893d432d19c6) Git geçmişinde, eski seçici verileri [benchmark/evidence](benchmark/evidence) altında bulunur.
