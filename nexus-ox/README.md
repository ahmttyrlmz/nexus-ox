# Nexus OX • İstanbul 1999

26 Nisan 1999’da bir ev bilgisayarının başındasın. İnternette gez, posta kutusuna bak, Paint’te resim çiz. Sistem yavaşlar veya kapattığın pencereler yeniden açılırsa bilgisayarı tara.

## Windows’ta çalıştırma

Tam paketi tek klasöre çıkar. `Nexus-OX-Windows` ve `nexus-ox` yan yana kalsın. `Nexus-OX-Windows/NexusOX.exe` dosyasını aç. PHP ve yerel sohbet hizmeti uygulamayla birlikte başlar. Model yoksa ilk açılışta 1,28 GB indirme seçeneği çıkar. Bu sürümde gerçek siteler monitörün içinde bağımsız WebView2 tarayıcısıyla görüntülenir.

## PHP veya tarayıcı ile çalıştırma

Hızlı deneme için `index.html` dosyasını aç. Bu modda skorlar o tarayıcıda kalır ve mesajlar için hazır cevaplar kullanılır.

Ortak skor tablosunu kullanmak için `nexus-ox` klasöründeki terminalden aşağıdaki komutu çalıştır. PHP 8 ile kullanabilirsin.

```sh
php -S 127.0.0.1:8742
```

[Oyunu aç](http://127.0.0.1:8742/index.php). XAMPP kullanıyorsan klasörü `htdocs` içine kopyala ve Apache’yi başlattıktan sonra [PHP girişini aç](http://localhost/nexus-ox/index.php).

## Sanal bilgisayarı kullanma

Tıkla, kaydır veya Enter’a bas. Bellek testi ve yükleme ekranını tıklayarak geçebilirsin. Monitörün eksi ve artı düğmeleri parlaklığı, sol ve sağ oklar kontrastı ayarlar. Sağ alttaki güç düğmesiyle odana dönebilirsin. Esc ile oyuna ara verebilirsin. Odada veya başka bir sekmedeyken oyun saati durur.

Simgeye tek tıkla programı aç. Başlık çubuğundan sürükleyerek pencereyi taşı, çift tıklayarak büyüt. Başlat menüsündeki Görüntü Ayarları’ndan tüplü ekran çizgilerini kapatabilir veya masaüstü arka planını değiştirebilirsin.

## Çevirmeli ağ ve sohbet

Açılışta **Bağlan** düğmesine tıkla. Tuşlama, modem yanıtı ve hat paraziti yaklaşık sekiz saniye sürer. **Beklemeden geç** bağlantıyı hemen kurar. Görev çubuğundaki hoparlör, oyunun sesini açar ve kapatır. **Çevrimdışı çalış** seçeneğini kullanırsan daha sonra İnternet veya Nexus Sohbet simgesinden tekrar bağlanabilirsin. Bağlantıyı kesmek için Başlat menüsünden Çevirmeli Ağ’ı aç.

Sohbet bildirimine ya da yeşil arkadaş simgesine tıkla. Kaan, Selin ve Deniz’in ilk mesajları oyunun senaryosundan gelir. Yazdıklarına her kişi kendi konuşma geçmişi ve kişiliğiyle karşılık verir. “Klip linki atar mısın?” gibi istekler oyun içi bağlantılar da oluşturabilir. Karakterler yapay zekâdır ve bazen yanlış veya tuhaf cevaplar verebilirler.

Yanıtlar için bilgisayardaki Qwen3.5 2B modeli kullanılır. Her kişi için son 14 ileti, uzunluk sınırı içinde işlenir. Sohbet kapanıp açıldığında oturum devam eder, sanal bilgisayar yeniden başlatılınca sıfırlanır. İnternet sayfalarının içeriği modele gönderilmez. Model erişilebilir değilse sohbet penceresinde “Hazır yanıt” bilgisi görünür.

## Pusula’da gezinme

| Oyun içi adres | Sayfa |
| --- | --- |
| `pusula.ox` | Site rehberi ve arama |
| `klip.ox` | KlipNet’te üç kısa video, oynatma, yorumlar ve beğeniler |
| `sinif.ox` | Sınıf Defteri’nde profil, paylaşımlar ve arkadaşlar |
| `oyun.ox` | Dergi CD’si ve hafıza oyunu |
| `radyo98.ox` | Gece Ekspresi yayını |
| `duvar.ox` | İstanbul duvar kâğıtları |
| `bedava.ox` | İmleç arşivi |

KlipNet ile Sınıf Defteri, video paylaşımı ve sosyal ağ fikrini 1999 estetiğiyle yorumlayan kurgu sitelerdir. Adres çubuğunda yalnızca “youtube” veya “facebook” yazarsan bu iki site açılır. Videolar ve kapakları klasörde bulunur. Paylaşımlar, beğeniler ve yorumlar o tarayıcıda saklanır.

Gerçek bir adres yazıp **Git** düğmesine basınca site monitörün içinde açılır. Örneğin `youtube.com` güncel siteyi, `klip.ox` ise oyun içindeki KlipNet’i açar. **Web’de ara** düğmesi Google aramasını aynı pencerede açar. Gerçek sayfalar internet bağlantısı gerektirir.

PHP sayfasını normal bir tarayıcıda açarsan yalnızca başka bir sayfaya yerleştirilmeye izin veren siteler görüntülenir. [Sayfaların çerçeve kısıtlamaları](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Frame-Options) nedeniyle kimi siteler boş veya engelli görünebilir. Bu durumda Windows sürümünü kullan. İndirme, kamera, mikrofon ve ek pencere gerektiren özellikler Windows sürümünde de sınırlıdır. Her site için uyumluluk garantisi yoktur.

## Tehditleri keşfetme

1. Nexus Navigator içinden Pusula rehberini aç. Radyo 98 ve Duvar Kâğıtları güvenli sayfalar. Hızlı bir deneme için **Bedava İndir** sayfasına gir ve yaklaşık on saniye bilgisayarı kullan. Kaan’ın oyun arşivi bağlantısını veya bazı posta eklerini açmak da belirti başlatabilir. İletiyi okumak tek başına bulaşma yaratmaz. Zamanla kendiliğinden de tehditler belirebilir.
2. Virüs bulaştığında doğrudan bir bildirim almazsın. Sanal programların açılışı yavaşlar, beklenmedik pencereler çıkar. Pencereleri kapatabilirsin ama belirtiler geri gelebilir.
3. **Nexus Guard** içinde tam tarama ya da bellek, programlar, posta alanlarından birini seç ve **Taramayı başlat** düğmesine bas. Görev çubuğundaki **Tara** veya F8 kısayolu tam taramayı başlatır. Mevcut tarama veya bekleyen bulgular varsa aynı kısayol sonuçları gösterir.
4. İşaretlediğin bulguları **Karantinaya al**. Belirtiler sürüyorsa tam tarama yap. Karantina sekmesi geçmişi, Virüs bilgisi sekmesi dört tehdidin dönem hikâyesini gösterir.
5. Müdahale gecikirse görev çubuğundaki yeşil göstergeler söner. Son gösterge de sönünce mavi ekran gelir. Puanı kaydedip Enter ile yeniden başlatabilirsin. Tüm etkin tehditleri kaldırınca bir gösterge geri gelir.

Her karantinaya alma en az 100 puan kazandırır. Art arda her beş başarılı müdahalede çarpan artar ve en fazla dörde çıkar. Hasar alırsan çarpan sıfırlanır.

## Oyunlar

Masaüstü veya Başlat menüsündeki **Oyunlar** simgesine bas. Üstteki sekmelerden oyun seç. Her oyunun rekoru bu tarayıcıda ayrı tutulur. Başka bir programa geçince mini oyun bekler, bilgisayarın saati işlemeye devam eder.

- **Tuğla Kır** oyununda raketi fareyle, parmağınla veya yön tuşlarıyla yönet. Üç topun var. Kırdığın her tuğla 10 puan.
- **Gece Yolu** oyununda sol ve sağ oklarla ya da yolun iki yanına dokunarak şerit değiştir. Her geçiş 25 puan kazandırır.
- **Devre Ustası** oyununda sol üstteki güç kaynağından 28 parçaya akım ver. Parçaları dokunarak veya ok tuşları ve Boşluk ile döndür. Az hamle daha yüksek puan getirir.

## Dönem araştırması

- **Happy99** için yılbaşı havai fişeklerini yeniden çizdik. [MyCERT’in Şubat 1999 duyurusu](https://www.mycert.org.my/portal/advisory?id=MA-004.021999) bu görüntüyü anlatıyor.
- **Melissa** için belge ekini ve dolan giden kutusunu kullandık. [FBI’ın Melissa dosyası](https://www.fbi.gov/history/cases-and-criminals/melissa-virus) 1999’daki e-posta yoğunluğunu aktarıyor.
- **Marburg** oyun CD’leriyle dağıtılmıştı ve kırmızı hata simgeleri gösterebiliyordu. [F-Secure arşivinde](https://www.f-secure.com/v-descs/marburg) olayı okuyabilirsin.
- **CIH** için bir disk hatası uyarısı var. [Wired’ın 26 Nisan 1999 tarihli haberi](https://www.wired.com/1999/04/time-bomb-virus-explodes-on-pcs/) o gün bildirilen disk hasarlarını anlatıyor.

Bunlar yalnızca görsel canlandırmalar. Bulaşma koşulları, süreler ve mavi ekran birer oyun kuralı. Oyun gerçek zararlı yazılım içermez. Pusula’daki adresler, dosya ekleri ve kişiler kurgusaldır. Simülasyon dış sitelere müdahale etmez. Posta kutusu ve Nexus Sohbet dışarıya ileti göndermez.

## Kod ve veriler

- `webview.js` internet sayfasını monitörle hizalar. `sohbet.php` sadece bu bilgisayardaki modelle ve yerel arayüzle konuşur.
- `index.php` HTML arayüzünü sunar. `?scores` üzerinden oyuncu adı, puan ve seviye bilgilerini doğrular, sunucunun geçici klasöründe en yüksek on skoru tutar. Sunucu geçici verileri silerse liste sıfırlanabilir.
- `room.js` ve `monitor.css` oda geçişini ve ekran çerçevesini yönetir.
- `desktop.js`, `programs.js`, `icons.js` ve `desktop.css` masaüstünü ve programları oluşturur. Notlar ve tercihler bu tarayıcıda saklanır.
- `navigator.js` ve `navigator.css` rehberi ve adres çubuğunu yönetir. `network.js`, `chat.js` ve `network.css` modem sesini, bağlantı aşamalarını ve sohbeti yönetir. `portals.js` ve `portals.css` KlipNet ile Sınıf Defteri’ni oluşturur.
- `signatures.js` kurgu posta kutusunu ve belirtileri çizer. `guard.js` ile `guard.css` taramaları, karantinayı, zamanlamayı ve puanlamayı yönetir.
- `games.js` ve `games.css` üç mini oyunu içerir. Çizimler Canvas üzerinde üretilir.
- [Görseller ve üretim komutları](GORSELLER.md) ayrı dosyadadır.
