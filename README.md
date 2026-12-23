<div align="center">

# Nexus OX · İstanbul, 1999

**Bir telefon hattı. Üç çevrimiçi arkadaş. Kapatmakla bitmeyen pencereler.**

## [▶ Tarayıcıda hemen oyna](https://ahmttyrlmz.github.io/nexus-ox/)

**[Windows için indir · 32 MB](https://github.com/ahmttyrlmz/nexus-ox/releases/download/v6.0.0/Nexus-OX-6.0.0-Windows.zip)** &nbsp; · &nbsp; **[Yapay zekâ dahil tam paket · 1,31 GB](https://github.com/ahmttyrlmz/nexus-ox/releases/download/v6.0.0/Nexus-OX-6.0.0-Tam.zip)**

[Kaynak ZIP · 5,7 MB](https://github.com/ahmttyrlmz/nexus-ox/releases/download/v6.0.0/Nexus-OX-6.0.0-Kaynak.zip) · [Oyun rehberi](nexus-ox/README.md) · [Windows kurulumu](#windows-sürümü) · [Katkıda bulun](#katkıda-bulun)

![İstanbul’da akşam olurken masada seni bekleyen 1999 model ev bilgisayarı](docs/screens/oda.jpg)

</div>

**26 Nisan 1999, İstanbul.** Çayını masaya bıraktın. Modem numarayı çevirdi, hat nihayet bağlandı. Kaan’dan bir mesaj geldi. Derginin oyun CD’sini bulmuş, sana da bir bağlantı gönderiyor. Bir el oyun oynayıp dönüyorsun. Az önce kapattığın pencere yine açık.

Nexus OX, Türkçe bir retro bilgisayar simülasyonu ve hayatta kalma oyunu. İstediğin gibi gezin, arkadaşlarınla yazış, radyoyu aç. Bir yandan da sanal bilgisayarını çalışır durumda tut. Virüs bulaştığında oyun seni uyarmaz. İpuçları yavaşlayan programlarda, kendi kendine açılan pencerelerde ve giden kutundaki tuhaf iletilerde.

> **Oyundaki virüsler tamamen kurgusal.** Taramalar, karantina ve mavi ekran yalnızca oyun içinde gerçekleşir. Nexus Guard gerçek dosyalarını taramaz.

## Hemen oyna

**[Oyunu aç](https://ahmttyrlmz.github.io/nexus-ox/)**, masaya tıkla ve **Bağlan** düğmesine bas. Kurulum veya hesap gerekmez. GitHub Pages sürümünde skorlar bu tarayıcıda saklanır ve sohbet hazır yanıtlar kullanır. Yerel yapay zekâ için Windows sürümünü kullanabilirsin.

Çevrimdışı oynamak için [kaynak ZIP’ini](https://github.com/ahmttyrlmz/nexus-ox/releases/download/v6.0.0/Nexus-OX-6.0.0-Kaynak.zip) bir klasöre çıkar ve **`nexus-ox/index.html`** dosyasını tarayıcıda aç.

| | Tarayıcı | Yerel PHP | Windows x64 |
| --- | :---: | :---: | :---: |
| Oda, masaüstü, sohbet senaryosu ve mini oyunlar | ✓ | ✓ | ✓ |
| Skorlar | Bu tarayıcıda | Ortak ilk 10 | Yerel ilk 10 |
| Dış siteler | Çerçeve iznine bağlı | Çerçeve iznine bağlı | Ayrı WebView2 penceresi monitörün içinde |
| Sohbet | Hazır yanıtlar | Hazır yanıtlar¹ | İsteğe bağlı yerel yapay zekâ |

¹ PHP, yerel Nexus OX model hizmeti zaten çalışıyorsa ona da bağlanabilir.

## Masaüstünde bir akşam

| Çevirmeli ağ | Nexus Sohbet |
| :---: | :---: |
| [![Çevirmeli ağ bağlantısı](docs/screens/modem.jpg)](docs/screens/modem.jpg) | [![Selin önceki mesajdaki kedinin adını hatırlıyor](docs/screens/sohbet.jpg)](docs/screens/sohbet.jpg) |
| Hattı dinle veya bağlantıyı hızlandır. | Kaan, Selin ve Deniz’le kendi sohbetini sürdür. |
| **KlipNet** | **Oyun salonu** |
| [![KlipNet video sayfası](docs/screens/klipnet.jpg)](docs/screens/klipnet.jpg) | [![Gece Yolu mini oyunu](docs/screens/oyunlar.jpg)](docs/screens/oyunlar.jpg) |
| `klip.ox` adresinde video izle, `sinif.ox` adresinde anı bırak. | Tuğla Kır, Gece Yolu ve Devre Ustası’nda rekorunu geliştir. |

Pusula’daki siteler 1999 estetiğiyle tasarlanmış birer kurgu. Örneğin `klip.ox` oyunun içindeki videoları açar. Gerçek bir site adresi yazarsan oyun internet bağlantını kullanır. Dış sitelerin uyumluluğu değişebilir.

## Mavi ekrana karşı

![Nexus Guard tarama ve karantina ekranı](docs/screens/tarama.jpg)

1. **Belirtileri izle.** Kaan’ın bağlantısını açmak, şüpheli bir posta ekine tıklamak veya sadece zamanın geçmesi işleri karıştırabilir.
2. **F8 ile tara.** Nexus Guard’da istersen yalnızca belleğe, programlara veya postaya bak.
3. **Bulguları karantinaya al.** Her başarılı müdahale en az 100 puan kazandırır. Hasar almadan beş müdahaleyi tamamladığında puan çarpanın artar.
4. **Yeşil göstergeleri koru.** Sonuncusu da sönünce mavi ekran gelir. Puanını kaydet, Enter ile yeni bir oturum aç.

<details>
<summary>İlk taramayı hemen denemek için küçük bir ipucu</summary>

Nexus Navigator’da <code>bedava.ox</code> adresini aç. Yaklaşık on saniye masaüstünü kullan. Belirtileri fark edince F8’e bas ve tarama sonuçlarını incele.

</details>

**Kontroller** &nbsp; <kbd>Enter</kbd> bilgisayarın başına geçer · <kbd>Esc</kbd> oyunu duraklatır · <kbd>F8</kbd> taramayı açar. Başlık çubuğunu sürükleyerek pencereleri taşı. Monitörün fiziksel düğmeleriyle parlaklığı ve kontrastı ayarla.

## PHP ile çalıştırma

PHP 8 yüklüyse projenin ana klasöründe şu komutu çalıştır.

```sh
php -S 127.0.0.1:8742 -t nexus-ox
```

Tarayıcıda [yerel PHP sürümünü aç](http://127.0.0.1:8742/index.php). Skor tablosu sunucunun geçici klasöründe tutulur. XAMPP kurulumu ve oyun içi adreslerin tamamı [oyun rehberinde](nexus-ox/README.md).

## Windows sürümü

[Windows paketini](https://github.com/ahmttyrlmz/nexus-ox/releases/download/v6.0.0/Nexus-OX-6.0.0-Windows.zip) veya [sohbet modelini içeren tam paketi](https://github.com/ahmttyrlmz/nexus-ox/releases/download/v6.0.0/Nexus-OX-6.0.0-Tam.zip) indir. [Sürüm notlarında](https://github.com/ahmttyrlmz/nexus-ox/releases/tag/v6.0.0) dosyaları ve doğrulama değerlerini bulabilirsin. ZIP’i tamamen çıkar. İki klasörü yan yana tut ve `Nexus-OX-Windows\NexusOX.exe` dosyasını çalıştır. Uygulama dijital imza içermez.

**Kaynaktan derlemek için** Windows x64, .NET Framework 4.8 ve [Microsoft Edge WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/) gerekir. Ana klasörde PowerShell aç.

```powershell
.\Nexus-OX-Windows\Hazirla.ps1
.\Nexus-OX-Windows\NexusOX.exe
```

Betik PHP, WebView2 SDK ve llama.cpp arşivlerini indirir, SHA-256 değerlerini doğrular ve C# başlatıcıyı derler. Daha sonra yalnızca başlatıcıyı derlemek için `Derle.ps1` yeterlidir.

**Yapay zekâ isteğe bağlı.** Model yoksa ilk açılışta Qwen3.5 2B için yaklaşık 1,28 GB indirme önerilir. Atlarsan hazır cevaplarla oynayabilirsin. Model bilgisayarında çalışır, API anahtarı gerektirmez. Her karakter kendi son konuşmalarını oturum boyunca hatırlar. Yanıt hızı donanımına göre değişir. [Windows sürümünün teknik ayrıntılarını oku.](Nexus-OX-Windows/OKU.md)

## Katkıda bulun

Yeni bir Pusula sitesi, döneme uygun bir mini oyun veya bir hata düzeltmesi ekleyebilirsin. İlgilendiğin dosyayı [kod rehberinden](nexus-ox/README.md#kod-ve-veriler) bul. Değişikliğini ayrı bir dalda dene. Pull request açarken hangi sürümde denediğini yaz ve görsel bir değişiklik yaptıysan ekran görüntüsü ekle. Hata bildirimlerinde sorunu tekrar oluşturmak için izlediğin adımlar çok yardımcı olur.

## Lisans ve kaynaklar

Nexus OX’un özgün kaynak kodu [MIT lisansı](LICENSE) ile sunulur. [Üçüncü taraf bileşenleri ve model lisansları](THIRD_PARTY.md), [görsellerin üretim notları](nexus-ox/GORSELLER.md) ve [Happy99, Melissa, Marburg ve CIH araştırması](nexus-ox/README.md#dönem-araştırması) ayrıca belgelenmiştir.

---

**English** · Nexus OX is an open-source Turkish desktop survival game set in Istanbul in 1999. Dial in, chat with three friends, explore a fictional web and spot simulated infections before the blue screen. [Play in your browser](https://ahmttyrlmz.github.io/nexus-ox/) or open `nexus-ox/index.html` offline. PHP adds a shared scoreboard. The optional Windows launcher adds an embedded browser and on-device AI chat.

