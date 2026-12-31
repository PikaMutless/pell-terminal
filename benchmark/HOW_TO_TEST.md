# Pell Terminal deney kılavuzu

Bu paket sabit donanım iş yükünü korur. Ayrı üç saatlik sınır deneyini çalıştırmak için kaynak depodaki `deney/uc_saat.py` kullanılır.

## Python kuruluysa üç adım

1. [Pell_Terminal_Benchmark.zip](https://github.com/PikaMutless/pell-terminal/raw/refs/heads/main/Pell_Terminal_Benchmark.zip) dosyasını indirin ve içindeki klasörü yazılabilir bir konuma çıkarın.
2. Windows'ta **run_windows.bat** dosyasına çift tıklayın. macOS veya Linux'ta klasörde bir terminal açıp `sh run_unix.sh` yazın. Menüden ilk deneme için **1**, bilgisayarları karşılaştırmak için **5** seçin.
3. Tamamlandığında **results** klasöründeki yeni `PellBenchmark_...zip` dosyasını alın. Yalnız bu ZIP dosyasını proje ekibinin size bildirdiği kanaldan kendiniz gönderin. Otomatik yükleme yapılmaz.

## Kurulum

ZIP dosyasını indirdiğiniz klasörü açın. Windows'ta sağ tıklayıp **Tümünü ayıkla**, macOS'ta çift tıklama, Linux'ta **Buraya çıkar** yeterlidir. ZIP önizlemesinin içinden çalıştırmayın. Çıkan Pell_Terminal_Benchmark klasöründe run_benchmark.py ve engine klasörünü yan yana görmelisiniz. Alt klasörleri taşımayın.

Python 3.10 veya üzeri gerekir. Standart kütüphane yeterlidir. pip, Bun, Node, internet, tarayıcı veya sunucu gerekmez. Python kurulumunu önceden tamamlayın.

- **Windows**. Başlat menüsünden Terminal uygulamasını açın. `py -3 --version` veya `python --version` yazıp Enter'a basın. Uygun sürüm görünmezse [Python Windows indirmeleri](https://www.python.org/downloads/windows/) üzerinden Python 3 yükleyin. Kurucuda PATH seçeneği sunulursa etkinleştirin. Terminali kapatıp yeniden açın. Çıkardığınız klasörde run_windows.bat dosyasına çift tıklayın. Alternatif olarak klasörde sağ tıklayıp Terminal açın ve `py -3 run_benchmark.py` komutunu kullanın.
- **macOS**. Terminal'i açın ve `python3 --version` yazın. Gerekirse [Python macOS paketi](https://www.python.org/downloads/macos/) ile Python 3 kurun. Terminalde `cd ` yazın, sonundaki boşluğu bırakın, çıkardığınız klasörü pencereye sürükleyin ve Enter'a basın. `sh run_unix.sh` yazın.
- **Linux**. Klasörde sağ tıklayıp **Terminalde aç** seçin. `python3 --version` ile sürümü kontrol edin. Gerekirse dağıtımınızın yazılım yöneticisinden Python 3 kurun. Debian veya Ubuntu'da `sudo apt install python3`, Arch'ta `sudo pacman -S python` kullanılabilir. Sonra `sh run_unix.sh` çalıştırın.

## Profil seçimi

Menüde numarayı yazıp Enter'a basın. 0 çıkış, 6 son yarım kalan normal koşuya devam eder. Komut satırında aşağıdaki komutlardan **birini** seçebilirsiniz. Komutların başındaki python yerine gerektiğinde python3 veya py -3 kullanın. Tümünü run_benchmark.py dosyasının bulunduğu klasörde çalıştırın.

| Menü | Komut | İş yükü |
|---|---|---|
| 1 | `python run_benchmark.py --profile quick` | Yaklaşık 1 dakika |
| 2 | `python run_benchmark.py --profile standard` | Yaklaşık 5 dakika |
| 3 | `python run_benchmark.py --profile extended` | Yaklaşık 15 dakika |
| 4 | `python run_benchmark.py --profile full` | Yaklaşık 60 dakika |
| 5 | `python run_benchmark.py --profile hardware` | Her makinede aynı sabit liste ve tekrar sayısı |
| 6 | `python run_benchmark.py --resume` | Aynı kimlikle devam |

`python run_benchmark.py --profile standard --minutes 8` sekiz dakikalık özel koşu başlatır. Süreli koşular son girdiyi bitirir. Sonuçların yazılması ve son grubun tamamlanması nedeniyle süre az miktarda aşılabilir. Menüdeki süreler algoritmanın tek bir girdi için çalışma süresini ifade etmez. Donanım profilinin süresi cihaza bağlıdır. Tek hesap işçisi kullanılır, ana süreç süreleri, belleği ve kayıtları izler. Ekranda geçen süre ve kalan süre tahmini bilimsel gösterimle ms olarak yazılır. Örneğin 6.000e+04 ms bir dakikadır.

## Optimizasyonu ayrıca çalıştırmak

Aşağıdaki komutlar ayrı deneylerdir. quick küçük bir tasarım, standard daha çok eşik komşusu, full bütün tanımlı örnekleri çalıştırır. Bu profiller süre doldurmaz. Varsayılan olarak bir saatlik kesme sınırı yoktur. İsterseniz süre bütçesini `--minutes 90` ile sınırlayın. Bir süre sınırı nedeniyle durduysanız `python optimize_selection.py --resume --minutes 180` gibi daha yüksek bir toplam süre verin.

```sh
python optimize_selection.py --profile quick
python optimize_selection.py --profile standard
python optimize_selection.py --profile full
python optimize_selection.py --resume
```

Yeni öneriler yerel rapora yazılır. Program kaynak kodunu değiştirmez. Ölçüm öncesi kurallar protocol.md, matematik ve literatür model.md dosyasındadır.

## Ölçümü güvenilir tutmak

Bilgisayarı mümkünse güç kaynağına bağlayın. Ağır uygulamaları, oyunları, indirmeleri ve arka plan derlemelerini kapatın. Güç tasarrufu, uyku ve ısınma sonuçları etkileyebilir. İki testi aynı anda başlatmayın. Terminali açık tutun. Kısa testlerde büyük bir girdinin sayaç koşusu uzun sürebilir. Aynı cihazı yeniden sınarken benzer güç ve sıcaklık koşullarını tercih edin. Farklı cihazlarda aynı dağıtım ZIP'i ve 5 numaralı profili kullanın. Süreli profillerde cihazlar farklı sayıda girdi bitirebilir.

## Durdurma, sonuçlar ve kişisel bilgiler

Ctrl+C tuşlarına bir kez basın ve kaydın onaylanmasını bekleyin. Aynı klasörde menüden 6'yı seçin. Optimizasyonun devam komutu ayrıdır. Yeni koşu başlatmak ilgili devam işaretçisini değiştirir. results klasörünü silmeyin. Yarım kalan girdinin eşleştirilmiş grubu yeniden ölçülür, tamamlanmış girdiler korunur. Önceki kısmi grubun ulaşan kayıtları KESILEN_GRUPLAR.csv dosyasına ayrılır. Farklı sürüm veya donanımda devam etmeyin.

Her koşunun sonuçları results altında kimlikli bir klasöre ve tamamlanınca tek ZIP'e yazılır. Klasörün içindeki checkpoint.sqlite yerel devam dosyasıdır. ZIP'e eklenmez. DENEY_METADATA.json sürümü ve profili, DONANIM_BILGILERI.csv ortamı, TEST_OZETI.txt durumları gösterir. İşlemci, RAM, işletim sistemi ve Python bilgileri kaydedilir. Kullanıcı adı, bilgisayar adı, IP adresi ve seri numarası istenmez. Göndermeden önce ZIP'in içeriğini inceleyebilirsiniz.

Normal deneyde 01 ham grup süreleri ve sayaçlar, 02 yöntem özeti, 03 koşullar, 04 aynı girdideki yollar, 05 rapor tablosudur. Optimizasyon paketinde 00_01–00_04, yedi SVG ve seçim raporu bulunur. Virgülle ayrılan UTF-8 BOM dosyalarını metin içe aktarmayla açın. Boş değer ölçülmemiştir. OK tam eşleşme, PARTIAL örnek satır kontrolü, LIMIT kapsam sınırı, BUDGET PQa bütçesi, TIMEOUT yöntem zaman aşımı, MEMORY bellek sınırı, FAIL matematiksel uyuşmazlık, ERROR ve WORKER yürütme sorunudur. TEST_HATALARI.log sınırları da içerir. Tam olmayanlar ortalamalara girmez.

## Birden fazla sonuç ZIP'ini karşılaştırmak

Gelen ZIP dosyalarını çıkarmadan collected_results adlı bir klasöre koyun. Bu klasörü run_benchmark.py ile aynı dizinde oluşturun. Ardından şu komutu çalıştırın.

```sh
python merge_results.py --input collected_results/
```

results/merged içinde birleşik veri, donanım karşılaştırması, yöntem performansı, hız oranları ve SAYAC_KONTROLU.log bulunur. Farklı profiller ve sürümler farklı kümelerde tutulur. Aynı kimlik bir kez alınır. Farklı makineleri karşılaştırmak için yalnız aynı kümenin ortak, tam doğrulanmış satırlarını kullanın. Birden çok Python sürümünün etkisini işlemci etkisinden ayırmak için Python sürümünü de aynı tutun. Sayaç farkı bulunan girdiler karşılaştırma dışıdır.

## Sık sorunlar

- **Komut bulunamadı**. Python sürümünü kontrol edin, terminali yeniden açın ve python3 ya da py -3 deneyin.
- **Dosya bulunamadı**. Terminalin doğru klasörde olduğunu Windows'ta dir, diğer sistemlerde ls ile kontrol edin. engine eksikse ZIP'i tekrar açın.
- **İzin hatası**. Klasörü belgelerinizin içine çıkarın. Unix sistemlerde çalıştırma izni gerekmeden sh run_unix.sh kullanabilirsiniz.
- **Pencere kapandı**. Komutu terminalden başlatıp hata metnini okuyun. Disk alanını ve Python sürümünü kontrol edin.
- **ZIP oluşmadı**. Koşu durdurulmuş olabilir. Devam komutunu kullanın. Çok sayıda sınır kaydı varsa bu dosyaları silmeden proje ekibine iletin.
- **Saat veya donanım verisi eksik**. İşletim sisteminin sağlamadığı bilgiler bilinmiyor olarak bırakılır. Windows, macOS ve ARM64 hedeflenir. Gerçekten çalıştırılan ortamlar için proje deney raporuna bakın.
