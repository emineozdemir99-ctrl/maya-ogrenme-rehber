import { createDecipheriv } from 'node:crypto'
import { assertDb } from './supabase.js'

// Answer values are authenticated ciphertext; the short decryption key exists only in the server environment.
const encryptedAnswers = 'Kjf_8hPTYKHOLXrVVyMlUUIrGsuvWXQWlHJnqi9LKrg-FF6W1arzwmFdB7uDScszWSd_jH_PM_jeWlmOFM49MbyLYPzSy3LT3KIV7hP_x1B4qZVALV8pFmnZPGiIp23k0RLkm7iwcKdRuZq1Kfq_ZkVL33ZU0W-ijKMjv7Ov36VWsCZvnEoS05vkqUTwLIvofPxKX0xl2d1c_DXLAQGKp0Pz3Sk_kXiHUqKfUcrIxXkxPIwLLIYZxgazYHZ7JN51wMOfwS3txooQmYuQX8M86sT7L56S-pbQAcdFbm7w_vYFuXWxiIEoWNsPsYdUqNNszwGVol87ioWTffZqPRAueQF_Ns1UU6eRnZlsq2eZgafBp99MKjZs0lYn8RWgT02CUK_6UC606Ha7I4An1ytgJ4XqIpguhJFU2W8A5zEkYvi43EeF5LNdQNXcQiAcaFgUC1oL5rv73UI8FPAoGVTx35h5qJKuoxNspE3gaP3Qn53EBqs5GEryXwq82al_yZCMDW14449c64OQa037rb5X4_6ko91NysSml36UTfs0I_liamjS4y6hqkUhdi9SfzwFtWsAiCdcoD_f0A'
const items = [
  {
    "q": 1,
    "title": "Toplama",
    "stem": "4,6 + 2,3 = ?",
    "part": "",
    "prompt": "",
    "hints": [
      "4,6 ile 2,3’ün tam ve ondalık kısımlarını ayrı düşün.",
      "Virgülleri alt alta yazıp onda birleri ve tamları topla."
    ],
    "last": true,
    "type": "n"
  },
  {
    "q": 2,
    "title": "Çıkarma",
    "stem": "12,8 − 5,4 = ?",
    "part": "",
    "prompt": "",
    "hints": [
      "Tam ve ondalık basamakları hizala.",
      "Önce onda birleri, sonra birler ve onlar basamağını çıkar."
    ],
    "last": true,
    "type": "n"
  },
  {
    "q": 3,
    "title": "Basamakları hizalama",
    "stem": "Virgülleri ve basamakları doğru hizalayarak işlem sonucunu bulun: 7,35 + 4,8 = ?",
    "part": "",
    "prompt": "",
    "hints": [
      "4,8 sayısını eş değer bir gösterimle yazmayı düşün.",
      "4,8 = 4,80. Virgülleri alt alta hizalayıp topla."
    ],
    "last": true,
    "type": "n"
  },
  {
    "q": 4,
    "title": "Eksik basamakları tamamlama",
    "stem": "20 − 8,675 = ?",
    "part": "",
    "prompt": "",
    "hints": [
      "20’yi binde birler basamağına kadar sıfırla yaz.",
      "20,000 − 8,675 işleminde gerektiğinde komşu basamaktan değer al."
    ],
    "last": true,
    "type": "n"
  },
  {
    "q": 5,
    "title": "Tahmin etme",
    "stem": "18,72 + 9,38 işlemini düşün.",
    "part": "a",
    "prompt": "Sayıları en yakın doğal sayıya yuvarlayarak sonucu tahmin edin.",
    "hints": [
      "Her sayının onda birler basamağına bak.",
      "18,72 → 19; 9,38 → 9. Yuvarlanan sayıları topla."
    ],
    "last": false,
    "type": "n"
  },
  {
    "q": 5,
    "title": "Tahmin etme",
    "stem": "18,72 + 9,38 işlemini düşün.",
    "part": "b",
    "prompt": "Gerçek sonucu hesaplayın.",
    "hints": [
      "Virgülleri hizala.",
      "18,72 ve 9,38’in her basamağını topla."
    ],
    "last": false,
    "type": "n"
  },
  {
    "q": 5,
    "title": "Tahmin etme",
    "stem": "18,72 + 9,38 işlemini düşün.",
    "part": "c",
    "prompt": "Gerçek sonuç ile tahmin arasında kaç fark var?",
    "hints": [
      "İki değeri karşılaştırmak için farkını bul.",
      "Gerçek sonuçtan tahmini çıkar."
    ],
    "last": true,
    "type": "n"
  },
  {
    "q": 6,
    "title": "Manav alışverişi",
    "stem": "Elif, manavdan 2,75 kg elma ve 1,8 kg armut almıştır. Toplam kaç kilogram meyve almıştır?",
    "part": "",
    "prompt": "",
    "hints": [
      "Toplam kütle için hangi işlem gerekir?",
      "2,75 ile 1,80’i topla."
    ],
    "last": true,
    "type": "n"
  },
  {
    "q": 7,
    "title": "Kitap alışverişi",
    "stem": "Kerem’in kumbarasında 250 TL vardır. 137,50 TL’ye bir kitap satın almıştır. Geriye kaç TL’si kalmıştır?",
    "part": "",
    "prompt": "",
    "hints": [
      "Harcanan para ile kalan para arasındaki ilişkiyi düşün.",
      "250,00’den 137,50’yi çıkar."
    ],
    "last": true,
    "type": "n"
  },
  {
    "q": 8,
    "title": "Okul kantini",
    "stem": "Bir öğrenci okul kantininden aşağıdaki ürünlerden birer tane satın almıştır:\nTost: 45,75 TL\nAyran: 12,50 TL\nElma: 8,25 TL",
    "part": "a",
    "prompt": "Toplam kaç TL ödeme yapmıştır?",
    "hints": [
      "Üç ürünün fiyatını birlikte düşün.",
      "45,75 + 12,50 + 8,25 işlemini yap."
    ],
    "last": false,
    "type": "n"
  },
  {
    "q": 8,
    "title": "Okul kantini",
    "stem": "Bir öğrenci okul kantininden aşağıdaki ürünlerden birer tane satın almıştır:\nTost: 45,75 TL\nAyran: 12,50 TL\nElma: 8,25 TL",
    "part": "b",
    "prompt": "Kasiyere 100 TL verirse kaç TL para üstü alır?",
    "hints": [
      "Para üstü, verilen paradan harcananı çıkarınca bulunur.",
      "100’den toplam harcamayı çıkar."
    ],
    "last": true,
    "type": "n"
  },
  {
    "q": 9,
    "title": "Su tüketimi",
    "stem": "Zeynep sabah 0,45 litre, öğle saatlerinde 0,75 litre ve akşam 0,6 litre su içmiştir. Problemde belirtilen günlük hedef 2,5 litredir. Hedefe ulaşmak için kaç litre daha su gerekir?",
    "part": "",
    "prompt": "",
    "hints": [
      "Önce üç miktarı topla.",
      "0,45 + 0,75 + 0,60 toplamını 2,50’den çıkar."
    ],
    "last": true,
    "type": "n"
  },
  {
    "q": 10,
    "title": "Geri dönüşüm kampanyası",
    "stem": "Okulda toplanan atık kâğıt miktarları:\nPazartesi: 12,75 kg\nSalı: 18,4 kg\nÇarşamba: 15,85 kg\nHedef 60 kg. Hedefe ulaşmak için kaç kilogram daha toplanmalıdır?",
    "part": "",
    "prompt": "",
    "hints": [
      "Üç gündeki atıkları topla, hedefle karşılaştır.",
      "12,75 + 18,40 + 15,85 toplamını 60’tan çıkar."
    ],
    "last": true,
    "type": "n"
  },
  {
    "q": 11,
    "title": "Mutfakta matematik",
    "stem": "Pastanede sabah 15,5 kg un vardır. Kek için 4,75 kg, kurabiye için 3,8 kg un kullanılmıştır. Kaç kilogram un kalmıştır?",
    "part": "",
    "prompt": "",
    "hints": [
      "Kullanılan unların toplamını bul.",
      "15,50 − (4,75 + 3,80) işlemini yap."
    ],
    "last": true,
    "type": "n"
  },
  {
    "q": 12,
    "title": "Kumbara hedefi",
    "stem": "Mustafa’nın almak istediği bilim seti 485,90 TL’dir. Biriktirdiği para:\n1. hafta: 125,50 TL\n2. hafta: 87,75 TL\n3. hafta: 142,25 TL\nBilim setini almak için kaç TL daha biriktirmesi gerekir?",
    "part": "",
    "prompt": "",
    "hints": [
      "Üç haftadaki birikimi topla.",
      "485,90’dan 125,50 + 87,75 + 142,25 toplamını çıkar."
    ],
    "last": true,
    "type": "n"
  },
  {
    "q": 13,
    "title": "Kargo hazırlığı",
    "stem": "Kargo aracına konulan paketler:\nA: 3,85 kg\nB: 5,6 kg\nC: 2,475 kg\nAraçta bu paketlerle birlikte en fazla 15 kg yük olabilir. Kaç kilogram daha yük konulabilir?",
    "part": "",
    "prompt": "",
    "hints": [
      "Önce paketlerin toplam kütlesini bul.",
      "15,000 − (3,850 + 5,600 + 2,475) işlemini yap."
    ],
    "last": true,
    "type": "n"
  },
  {
    "q": 14,
    "title": "Market bütçesi",
    "stem": "Ayşe’nin 300 TL bütçesi vardır.\nPeynir: 112,90 TL\nZeytin: 78,75 TL\nEkmek: 15,50 TL\nSüt: 39,85 TL",
    "part": "a",
    "prompt": "Ürün fiyatlarını en yakın onluğa yuvarlayarak toplam harcamayı tahmin edin.",
    "hints": [
      "Her fiyatı en yakın 10’un katına yuvarla.",
      "110 + 80 + 20 + 40 değerlerini topla."
    ],
    "last": false,
    "type": "n"
  },
  {
    "q": 14,
    "title": "Market bütçesi",
    "stem": "Ayşe’nin 300 TL bütçesi vardır.\nPeynir: 112,90 TL\nZeytin: 78,75 TL\nEkmek: 15,50 TL\nSüt: 39,85 TL",
    "part": "b",
    "prompt": "Gerçek harcamayı hesaplayın.",
    "hints": [
      "Dört fiyatı virgülleri hizalayarak topla.",
      "112,90 + 78,75 + 15,50 + 39,85 işlemini yap."
    ],
    "last": false,
    "type": "n"
  },
  {
    "q": 14,
    "title": "Market bütçesi",
    "stem": "Ayşe’nin 300 TL bütçesi vardır.\nPeynir: 112,90 TL\nZeytin: 78,75 TL\nEkmek: 15,50 TL\nSüt: 39,85 TL",
    "part": "c",
    "prompt": "Alışverişten sonra kaç TL’si kalır?",
    "hints": [
      "Bütçeden gerçek harcamayı çıkar.",
      "300 − 247 işlemini yap."
    ],
    "last": true,
    "type": "n"
  },
  {
    "q": 15,
    "title": "Okul kermesi",
    "stem": "Kermeste sabah 1.245,75 TL, öğleden sonra 986,50 TL gelir elde edilmiştir. 675,85 TL masraf yapılmıştır. Net kazanç kaç TL’dir?",
    "part": "",
    "prompt": "",
    "hints": [
      "Önce iki geliri topla; masrafı sonra çıkar.",
      "1.245,75 + 986,50 − 675,85 işlemini yap."
    ],
    "last": true,
    "type": "n"
  },
  {
    "q": 16,
    "title": "Alışverişte doğru karar",
    "stem": "Ece’nin 200 TL’si vardır. Bir defter, bir kalem ve bir boya seti alacaktır.\nDefter: 48,75 TL\nKalem: 26,90 TL\nA marka boya: 119,50 TL\nB marka boya: 134,25 TL",
    "part": "a",
    "prompt": "Bütçeyi aşmadan hangi boya setini seçmelidir? (A veya B)",
    "hints": [
      "Önce defter ve kalemin toplamını bul.",
      "Her boya seçeneğini bu toplama ekleyip 200 TL ile karşılaştır."
    ],
    "last": false,
    "type": "choice"
  },
  {
    "q": 16,
    "title": "Alışverişte doğru karar",
    "stem": "Ece’nin 200 TL’si vardır. Bir defter, bir kalem ve bir boya seti alacaktır.\nDefter: 48,75 TL\nKalem: 26,90 TL\nA marka boya: 119,50 TL\nB marka boya: 134,25 TL",
    "part": "b",
    "prompt": "Alışverişten sonra kaç TL’si kalır?",
    "hints": [
      "Seçilen ürünlerle toplam harcamayı hesapla.",
      "200 − (48,75 + 26,90 + 119,50) işlemini yap."
    ],
    "last": false,
    "type": "n"
  },
  {
    "q": 16,
    "title": "Alışverişte doğru karar",
    "stem": "Ece’nin 200 TL’si vardır. Bir defter, bir kalem ve bir boya seti alacaktır.\nDefter: 48,75 TL\nKalem: 26,90 TL\nA marka boya: 119,50 TL\nB marka boya: 134,25 TL",
    "part": "c",
    "prompt": "Diğer boya setini alabilmesi için başlangıçtaki bütçeye kaç TL daha eklemelidir?",
    "hints": [
      "B boya setiyle toplam harcamayı hesapla.",
      "48,75 + 26,90 + 134,25 toplamından 200’ü çıkar."
    ],
    "last": true,
    "type": "n"
  },
  {
    "q": 17,
    "title": "Hatalı işlemi bul",
    "stem": "İstenen işlem: 12,45 + 3,7.\nAli: 12,45 + 3,70 = 16,15\nDeniz: 12,45 + 0,37 = 12,82\nEylül: 12,45 + 3,70 = 15,15",
    "part": "a",
    "prompt": "Hangi öğrenci doğru sonuca ulaşmıştır?",
    "hints": [
      "3,7 ile 3,70 eş değer mi?",
      "Virgülleri hizalayarak işlemi yeniden hesapla."
    ],
    "last": false,
    "type": "choice"
  },
  {
    "q": 17,
    "title": "Hatalı işlemi bul",
    "stem": "İstenen işlem: 12,45 + 3,7.\nAli: 12,45 + 3,70 = 16,15\nDeniz: 12,45 + 0,37 = 12,82\nEylül: 12,45 + 3,70 = 15,15",
    "part": "b",
    "prompt": "Deniz’in ve Eylül’ün hatalarını kendi sözlerinizle açıklayın.",
    "hints": [
      "Deniz’in ikinci sayısını verilen 3,7 ile karşılaştır; Eylül’ün toplamını incele.",
      "Deniz’in virgül/basamak hatasını ve Eylül’ün eldeyi aktarmama hatasını düşün."
    ],
    "last": false,
    "type": "error"
  },
  {
    "q": 17,
    "title": "Hatalı işlemi bul",
    "stem": "İstenen işlem: 12,45 + 3,7.\nAli: 12,45 + 3,70 = 16,15\nDeniz: 12,45 + 0,37 = 12,82\nEylül: 12,45 + 3,70 = 15,15",
    "part": "c",
    "prompt": "Sayıları en yakın doğal sayıya yuvarlayarak yaklaşık sonucu bulun.",
    "hints": [
      "Onda birler basamağını incele.",
      "12,45 → 12; 3,7 → 4. Topla."
    ],
    "last": true,
    "type": "n"
  },
  {
    "q": 18,
    "title": "Su deposu",
    "stem": "Bahçedeki su deposunun kapasitesi 50 L.\nBaşlangıç: 32,75 L\nSabah kullanılan: 18,6 L\nÖğleden sonra eklenen: 12,5 L\nAkşam sulama için gereken: 30 L",
    "part": "a",
    "prompt": "Akşam depoda kaç litre su vardır?",
    "hints": [
      "Kullanılanı çıkar, ekleneni topla.",
      "32,75 − 18,60 + 12,50 işlemini yap."
    ],
    "last": false,
    "type": "n"
  },
  {
    "q": 18,
    "title": "Su deposu",
    "stem": "Bahçedeki su deposunun kapasitesi 50 L.\nBaşlangıç: 32,75 L\nSabah kullanılan: 18,6 L\nÖğleden sonra eklenen: 12,5 L\nAkşam sulama için gereken: 30 L",
    "part": "b",
    "prompt": "Depodaki su sulama için yeterli midir? (Evet/Hayır)",
    "hints": [
      "Mevcut suyu ihtiyaçla karşılaştır.",
      "26,65 ile 30’u karşılaştır."
    ],
    "last": false,
    "type": "choice"
  },
  {
    "q": 18,
    "title": "Su deposu",
    "stem": "Bahçedeki su deposunun kapasitesi 50 L.\nBaşlangıç: 32,75 L\nSabah kullanılan: 18,6 L\nÖğleden sonra eklenen: 12,5 L\nAkşam sulama için gereken: 30 L",
    "part": "c",
    "prompt": "En az kaç litre su eklenmelidir?",
    "hints": [
      "İhtiyacın ne kadar eksik kaldığını bul.",
      "30 − 26,65 işlemini yap."
    ],
    "last": true,
    "type": "n"
  },
  {
    "q": 19,
    "title": "Uçak yolculuğu",
    "stem": "Valiz sınırı 20 kg. Boş valiz: 3,25 kg.\nKıyafetler: 8,75 kg\nAyakkabılar: 2,85 kg\nKitaplar: 3,6 kg\nKişisel bakım ürünleri: 1,9 kg\nHediyelik eşyalar: 1,25 kg\nYolcu hediyelik eşyaların tamamını çıkarmayı düşünüyor.",
    "part": "a",
    "prompt": "Başlangıçta toplam valiz kütlesi kaç kilogramdır?",
    "hints": [
      "Boş valizi de hesaba kat.",
      "Altı kütleyi virgüllerini hizalayarak topla."
    ],
    "last": false,
    "type": "n"
  },
  {
    "q": 19,
    "title": "Uçak yolculuğu",
    "stem": "Valiz sınırı 20 kg. Boş valiz: 3,25 kg.\nKıyafetler: 8,75 kg\nAyakkabılar: 2,85 kg\nKitaplar: 3,6 kg\nKişisel bakım ürünleri: 1,9 kg\nHediyelik eşyalar: 1,25 kg\nYolcu hediyelik eşyaların tamamını çıkarmayı düşünüyor.",
    "part": "b",
    "prompt": "Hediyelik eşyaları çıkarmak 20 kg sınırına uymak için yeterli mi? (Evet/Hayır)",
    "hints": [
      "Toplamdan hediyelik eşyaların kütlesini çıkar.",
      "21,60 − 1,25 sonucunu 20 ile karşılaştır."
    ],
    "last": false,
    "type": "choice"
  },
  {
    "q": 19,
    "title": "Uçak yolculuğu",
    "stem": "Valiz sınırı 20 kg. Boş valiz: 3,25 kg.\nKıyafetler: 8,75 kg\nAyakkabılar: 2,85 kg\nKitaplar: 3,6 kg\nKişisel bakım ürünleri: 1,9 kg\nHediyelik eşyalar: 1,25 kg\nYolcu hediyelik eşyaların tamamını çıkarmayı düşünüyor.",
    "part": "c",
    "prompt": "Kaç kilogram daha eşya çıkarılmalıdır?",
    "hints": [
      "Sınırı ne kadar aştığını bul.",
      "20,35 − 20 işlemini yap."
    ],
    "last": true,
    "type": "n"
  },
  {
    "q": 20,
    "title": "En ekonomik alışveriş",
    "stem": "Öğretmen bir paket renkli kâğıt, bir paket boya kalemi ve bir yapıştırıcı alacak. Bütçe 160 TL. İki mağazadan da alışveriş yapılabilir; ek ulaşım masrafı yoktur.\nÜrün — A mağazası / B mağazası\nRenkli kâğıt — 48,75 TL / 52,90 TL\nBoya kalemi — 86,50 TL / 79,75 TL\nYapıştırıcı — 24,90 TL / 28,25 TL",
    "part": "a",
    "prompt": "Hepsini A mağazasından alırsa toplam kaç TL öder?",
    "hints": [
      "Yalnız A mağazasının fiyatlarını kullan.",
      "48,75 + 86,50 + 24,90 işlemini yap."
    ],
    "last": false,
    "type": "n"
  },
  {
    "q": 20,
    "title": "En ekonomik alışveriş",
    "stem": "Öğretmen bir paket renkli kâğıt, bir paket boya kalemi ve bir yapıştırıcı alacak. Bütçe 160 TL. İki mağazadan da alışveriş yapılabilir; ek ulaşım masrafı yoktur.\nÜrün — A mağazası / B mağazası\nRenkli kâğıt — 48,75 TL / 52,90 TL\nBoya kalemi — 86,50 TL / 79,75 TL\nYapıştırıcı — 24,90 TL / 28,25 TL",
    "part": "b",
    "prompt": "Hepsini B mağazasından alırsa toplam kaç TL öder?",
    "hints": [
      "Yalnız B mağazasının fiyatlarını kullan.",
      "52,90 + 79,75 + 28,25 işlemini yap."
    ],
    "last": false,
    "type": "n"
  },
  {
    "q": 20,
    "title": "En ekonomik alışveriş",
    "stem": "Öğretmen bir paket renkli kâğıt, bir paket boya kalemi ve bir yapıştırıcı alacak. Bütçe 160 TL. İki mağazadan da alışveriş yapılabilir; ek ulaşım masrafı yoktur.\nÜrün — A mağazası / B mağazası\nRenkli kâğıt — 48,75 TL / 52,90 TL\nBoya kalemi — 86,50 TL / 79,75 TL\nYapıştırıcı — 24,90 TL / 28,25 TL",
    "part": "c",
    "prompt": "Her ürünü en ucuz mağazadan alırsa toplam kaç TL öder?",
    "hints": [
      "Her satırdaki iki fiyatı ayrı ayrı karşılaştır.",
      "48,75 + 79,75 + 24,90 işlemini yap."
    ],
    "last": false,
    "type": "n"
  },
  {
    "q": 20,
    "title": "En ekonomik alışveriş",
    "stem": "Öğretmen bir paket renkli kâğıt, bir paket boya kalemi ve bir yapıştırıcı alacak. Bütçe 160 TL. İki mağazadan da alışveriş yapılabilir; ek ulaşım masrafı yoktur.\nÜrün — A mağazası / B mağazası\nRenkli kâğıt — 48,75 TL / 52,90 TL\nBoya kalemi — 86,50 TL / 79,75 TL\nYapıştırıcı — 24,90 TL / 28,25 TL",
    "part": "d",
    "prompt": "Bütçeyi aşmadan nasıl alışveriş yapmalıdır? Renkli kâğıt, boya kalemi ve yapıştırıcı için sırasıyla mağazaları A, A, B biçiminde (yalnızca yazım örneği) yazın ve gerekçenizi açıklayın.",
    "hints": [
      "Her ürünün hangi mağazada daha ucuz olduğunu ve bütçeyi düşün.",
      "A’dan kâğıt, B’den boya ve A’dan yapıştırıcı alındığında toplamı 160 ile karşılaştır."
    ],
    "last": true,
    "type": "stores"
  }
]
const done = '6. haftanın 5 ısınma sorusunu ve 15 problemini tamamladın. Bugün hangi çözüm stratejisi işine yaradı?'
const offer = '\n\nTakılırsan “Çözümü göster” düğmesini kullanabilirsin.'
const label = i => {
  const item = items[i]
  const header = item.q <= 5 ? 'Isınma '+item.q+'/5' : 'Soru '+(item.q-5)+'/15 — '+item.title
  return '6. hafta · '+header+(item.part?' ('+item.part+')':'')+'\n\n'+item.stem+(item.prompt?'\n\n'+item.prompt:'')
}

export function loadWeek6Key(value = process.env.MAYA_WEEK6_KEY) {
  let raw
  try {
    const bytes=Buffer.from(encryptedAnswers,'base64url')
    const decipher=createDecipheriv('aes-128-gcm',Buffer.from(value||'','base64url'),bytes.subarray(0,12))
    decipher.setAuthTag(bytes.subarray(12,28))
    raw=JSON.parse(Buffer.concat([decipher.update(bytes.subarray(28)),decipher.final()]).toString('utf8'))
  } catch { throw new Error('6. hafta cevap anahtarı eksik veya geçersiz.') }
  if (!Array.isArray(raw) || raw.length !== items.length || !raw.every((answer,i) =>
    typeof answer==='string' && answer.trim() && (items[i].type!=='n'||/^\d+(?:,\d+)?$/.test(answer)))) {
    throw new Error('6. hafta ayarları eksik.')
  }
  return raw.map((answer,i)=>({type:items[i].type,answer,
    solution:items[i].type==='error'?answer:
      items[i].type==='stores'?items[i].hints[1]+' En ekonomik seçenek: '+answer.split(',')[0].toUpperCase().split('').join('/')+'.':
      items[i].hints[1]+' Sonuç: '+answer+'.'
  }))
}

function normalize(value) {
  return value.trim().toLocaleLowerCase('tr-TR').replace(/[.!?]+$/, '').trim()
}
function numericAnswer(input) {
  let v = input.trim().replace(/^cevap(?:ım)?\s*[:=]?\s*/iu,'').replace(/[.!]$/,'').trim()
    .replace(/\s*(?:kg|kilogram|tl|₺|litre|lt|l)\s*$/iu,'').trim()
  // Turkish thousands grouping, Turkish/English decimal separators, and trailing zeros.
  if (/^\d{1,3}(?:[. ]\d{3})+,\d+$/.test(v)) v=v.replace(/[. ]/g,'')
  else if (/^\d{1,3}(?: \d{3})+$/.test(v)) v=v.replace(/ /g,'')
  if (!/^\d+(?:[.,]\d+)?$/.test(v)) return null
  const [whole,decimal=''] = v.split(/[.,]/)
  return [BigInt(whole+decimal),10n**BigInt(decimal.length)]
}
export function checkWeek6Answer(input,row) {
  if (row.type==='n') {
    const got=numericAnswer(input), expected=numericAnswer(row.answer)
    if (!got) return 'not_attempt'
    return got[0]*expected[1]===expected[0]*got[1]?'correct':'incorrect'
  }
  const v=normalize(input).replace(/^cevap(?:ım)?\s*[:=]?\s*/u,'')
  if (row.type==='choice') {
    const answer=normalize(row.answer)
    let matched=false
    if (answer==='a') matched=/^a(?:\s*(?:marka(?:sı|lı)?|boya(?: seti)?|seçeneği|şıkkı))*$/u.test(v)
    else if(answer==='hayır') matched=/^(?:hayır(?:[, ]+.*)?|yeterli değil(?:dir)?|yetmez|yetersiz(?:dir)?)$/u.test(v)
    else if(answer==='ali') matched=/^ali(?:\s*(?:doğru(?:dur)?|doğru yapmış(?:tır)?|doğru sonuca ulaşmış(?:tır)?))?$/u.test(v)
    return matched?'correct':'incorrect'
  }
  if(row.type==='error') {
    const place=/virgül|basamak|0[,.]37|yanlış hizala|onda bir|yüzde bir/u.test(v)
    const carry=/elde|aktarm|birler basama|1 (?:eksik|az)|bir eksik|bir az/u.test(v)
    return place&&carry?'correct':'partial'
  }
  if(row.type==='stores') {
    const sequence=/^([ab])\s*[/,; -]+\s*([ab])\s*[/,; -]+\s*([ab])(?:[\s.:;,/-]+|$)/u.exec(v)
    const reason=/bütçe|uygun|ucuz|aşm|ekonomik|160|153[,.]4|156[,.]75|157[,.]55/u.test(v)
    return sequence&&row.answer.split(',').includes(sequence.slice(1).join(''))&&reason?'correct':'partial'
  }
  return 'not_attempt'
}
export function nextWeek6Turn(previous,content,key) {
  if (!previous) return {reply:label(0),next:label(0),verdict:'not_attempt',support:0}
  const active=previous.next_problem||previous.evaluated_problem
  const i=items.findIndex((_,j)=>label(j)===active)
  if(i<0) throw new Error('6. hafta sorusu bulunamadı.')
  if(i===items.length-1&&!previous.next_problem&&(previous.verdict==='correct'||previous.support_level===3))
    return {reply:done,finished:true}
  const used=previous.next_problem?0:previous.support_level
  const reveal=used>=2 && /^çözümü göster[.!]?$/iu.test(content.trim())
  const verdict=checkWeek6Answer(content,key[i])
  if(verdict==='correct'||reveal) {
    const next=i+1<items.length?label(i+1):null
    const reply=(reveal?key[i].solution:'Doğru!')+(items[i].q===5&&items[i].last?' Isınma tamamlandı.':'')+'\n\n'+(next||done)
    return {reply,active,next,verdict:reveal?'partial':verdict,support:reveal?3:used}
  }
  const support=Math.min(2,used+1)
  return {reply:items[i].hints[support-1]+(support===2?offer:'')+'\n\n'+active,active,verdict,support}
}
export async function runWeek6(db,user,conversationId,content,key) {
  const previous=assertDb(await db.from('maya_adaptive_events')
    .select('next_problem,evaluated_problem,support_level,verdict')
    .eq('student_id', user.id).eq('conversation_id',conversationId).eq('experimental_week',6)
    .order('id',{ascending:false}).limit(1).maybeSingle())
  const turn=nextWeek6Turn(previous,content,key)
  const message=assertDb(await db.from('messages').insert({
    conversation_id:conversationId,role:'assistant',content:turn.reply
  }).select('id, role, content, created_at').single())
  if(!turn.finished) assertDb(await db.from('maya_adaptive_events').insert({
    student_id:user.id,conversation_id:conversationId,assistant_message_id:message.id,
    experimental_week:6,student_response:content,assistant_reply:turn.reply,
    evaluated_problem:turn.active??null,next_problem:turn.next??null,
    verdict:turn.verdict,support_level:turn.support
  }))
  return message
}
// Group progress by parent question; sub-parts remain individual research events.
export const week6PartMap = Object.fromEntries(items.map((item,i)=>[label(i),{q:item.q,last:item.last,part:item.part}]))
export const week6PartCounts = Object.fromEntries(items.map(item=>[item.q,items.filter(other=>other.q===item.q).length]))
