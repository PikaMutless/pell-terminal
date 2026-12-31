// Seçim sıklıkları. Yalnızca be4ca1539243 koşusunun tam doğrulanmış auto kayıtları.
export const frequency = {"squarefree":1533,"lmm+cheb":1505,"scan+cheb":775,negative:431,
  factor:363,square:358,decreasing:354,constant:351}
export const groups = ["Otomatik çözüm yöntemleri","Klasik ve geliştirilmiş Pell yöntemleri","Referans yöntemler","Deneysel yöntemler"]
export const methods = [
  ["scan+cheb",0,"Çift y taraması · Atlama · Chebyshev","Çift y değerlerinden aileleri bulur ve geçerli fazlarda bağıntı kullanır."],
  ["lmm+cheb",0,"LMM kökleri · Atlama · Chebyshev","Kökler ve PQa ile aileleri bulur, uygun fazlarda bağıntıyla devam eder."],
  ["squarefree",0,"Karesiz bölenlerle indis taraması","n = sk² ve s ∣ 2q koşuluyla doğrudan indisleri sınar."],
  ["factor",0,"Kare D · Çarpan çiftleri","Kare D için q² değerini iki çarpana ayırır."],
  ["negative",0,"Negatif toplamları eleme","Son x sınırıyla bütün toplamların negatif olduğunu belirler."],
  ["constant",0,"Sabit dizi · Kapalı form","d = 0 için Sₙ = An eşitliğini doğrudan çözer."],
  ["square",0,"Karesel toplam · Kapalı form","q = 0 için Sₙ = An² biçimini kullanır."],
  ["decreasing",0,"Azalan dizi · Doğrusal tarama","d < 0 için toplamın negatifleştiği kuyruğu eler."],
  ["filter",1,"Pell · Her adımda filtreleme","Her Pell konumunu üretir ve sınar."],
  ["jump",1,"Pell · Modüler atlama","İki fazı sınar, geçersiz fazları atlar."],
  ["scan+pair",1,"Çift y taraması · Atlama · Pell çarpımı","Çift y taramasından sonra tam Pell çarpımı kullanır."],
  ["lmm+pair",1,"LMM kökleri · Atlama · Pell çarpımı","LMM ailelerinden tam Pell çarpımıyla devam eder."],
  ["brute",2,"Brute force · Tam tarama","Her indisi sınar. Çok büyük N için üç örnek bloktan tahmin yapılır."],
  ["standard",3,"İndirgemesiz LMM · Atlama · Chebyshev","Çift q için parite indirgemesi yapmadan R = |q| ile çalışır."],
  ["wide",3,"Geniş çift y · Atlama · Chebyshev","Deneyde başlangıç taramasını B = 1.000.000 sınırına kadar genişletir."]
].map(([id,group,ad,description])=>({id,group,ad,description}))
export const metrics = {sqrt:"Tam sayı karekökü",index:"Kontrol edilen indis",seed:"Başlangıç adayı",
  families:"Başlangıç ailesi",cf:"Sürekli kesir adımı",pell:"Pell çarpımı",modular:"Modüler kontrol",
  skipped:"Atlanan konum",residues:"LMM kalıntısı",roots:"LMM kökü",pqa:"PQa adımı",cheb:"Chebyshev adımı",
  mul:"BigInt çarpması",div:"BigInt bölmesi",mod:"BigInt kalanı",verify:"Son doğrulama",factor:"Çarpan adayı"}
export const cases = [
  [2,3,1000,8,"8’den 800’e sıçrama","İç n = 0 ile geçerli ve geçersiz fazları ayırır."],
  [4,3,100000,9,"Üç başlangıç ailesi","Birden fazla ailenin ayrı ayrı üretilmesini gösterir."],
  [1,47,100000000,3,"Büyük aralıkta LMM","Klasik tarama koruması ve LMM kökleri birlikte incelenir."],
  [1,9999,100000,4,"Karesiz bölenlerle daraltma","Yüksek R ve sınırlı doğrudan indis sayısı."],
  [100,1,10000,6,"Maliyet modeliyle çift y","B > 32 iken 3R karşılaştırması taramayı seçer."],
  [1,6,1000,9,"Parite indirgemesi","Çift q, kare çarpanlı D ve geçersiz bir aile."],
  [1,1,100000000,8,"Uzun ailede Chebyshev","İki faz da geçerli. Tam çarpımla bağıntıyı karşılaştırır."],
  [1,47,100000,3,"Geniş tarama ve LMM","Normal sınır ile deneysel bir milyon sınırı arasındadır."],
  [2,3,78408,8,"Modüler atlama","Geçersiz konumların atlanmasını ve sınırdaki çözümü gösterir."],
  [7,8,1000,8,"Kare D ve çarpanlar","D = 16 için sonlu çarpan çiftleri yeter."],
  [-9041,7442,10,5,"Kısa aralıkta tam tarama","Önceki Python deneyinde küçük N ve büyük |q| yüzünden doğrudan tarama avantajlıydı."],
  [9,0,100,9,"Sabit dizi","Sₙ = 9n. Yalnız kare indisler geçerli."],
  [1,2,100,8,"Her toplam bir kare","Sₙ = n² için 100 çiftin tamamını denetler."],
  [4,8,100000000000,8,"100 milyar çözüm","Bütün satırları saklamadan n ve 2n üreten kapalı form."],
  [4,-1,100,10,"Azalan dizi ve sıfır","Dokuzuncu toplam sıfır, ardından toplamlar negatif."],
  [-5,1,3,3,"Negatif toplamları eleme","Aralıktaki her toplam negatif. Boş sonuç geçerlidir."],
  [10000,-1,100000,1,"Azalan dizide aday eleme","20.001 olası indisi karesiz bölenlerle daraltır. Son toplam sıfırdır."]
].map(([A,d,N,son,title,reason])=>({A,d,N,son,title,reason}))
