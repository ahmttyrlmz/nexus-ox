# Nexus OX 6 • Windows

1. ZIP dosyasını tamamen çıkar. `Nexus-OX-Windows` ve `nexus-ox` klasörleri yan yana kalmalı.
2. `NexusOX.exe` uygulamasını başlat. 64 bit Windows, .NET Framework 4.8 ve Microsoft Edge WebView2 Runtime gerekir.
3. Klasörde model yoksa indirmenin boyutu yaklaşık 1,28 GB’tır. Model bir kez indirildikten sonra yanıt üretmek için internet gerekmez. İndirmeyi atlarsan oyundaki hazır yanıtlar kullanılabilir.
4. Masaya tıkla, **Bağlan** düğmesine bas ve Nexus Navigator’a bir adres yaz. Kaan, Selin veya Deniz’e mesaj göndermek için Nexus Sohbet’i aç.

## Teknik bilgiler

Windows sürümü, oyunu yerel PHP sunucusunda çalıştırır. Dış sayfalar oyun alanının içine yerleştirilen ikinci bir WebView2 tarayıcısında açılır. Oyun sayfası ile tarayıcı ayrı profil klasörleri kullanır. İnternet sayfalarının uygulama köprüsü kapalıdır. İnternet oturumu normal tarayıcından ayrıdır. Gerçek sitelerin desteklediği oturum açma, medya ve diğer özellikler farklılık gösterebilir.

Sohbetin yerel model hizmeti yalnızca 127.0.0.1 üzerinde 18742 numaralı bağlantı noktasını kullanır. Windows uygulaması kendi başlattığı yardımcı hizmetleri kapanışta durdurur. Daha önce başlatılmış bir Nexus OX model sunucusu varsa onu kullanır. Kısa yanıtlar bile donanım hızına göre birkaç saniye sürebilir. Ekranda **Yerel yapay zekâ** göründüğünde cevap modelden gelmiştir.

Kaynak dosyası `Nexus.cs`. Yeniden derlemek için .NET Framework ile birlikte gelen C# derleyicisi ve `Derle.ps1` kullanılır. Normal açılış için yeniden derleme gerekmez. Uygulama bu proje için yerelde derlenmiştir ve dijital imzası yoktur.

## Bileşenler

- [PHP 8.4.29](https://windows.php.net/download/) için lisans runtime klasöründe.
- [Microsoft.Web.WebView2 1.0.4402.50](https://www.nuget.org/packages/Microsoft.Web.WebView2/1.0.4402.50) lisans ve bildirim dosyaları licenses klasöründe.
- [llama.cpp CPU b13655](https://github.com/ggml-org/llama.cpp/releases/tag/b13655) ve [Qwen3.5-2B GGUF](https://huggingface.co/unsloth/Qwen3.5-2B-GGUF) için lisanslar licenses klasöründe. OpenMP bildirimi ai klasöründe.

Modeli elle kopyalayacaksan `ai/Qwen3.5-2B-Q4_K_M.gguf` yoluna yerleştir. Uygulama otomatik olarak indirdiği dosyayı kaynak kodundaki SHA-256 değeriyle doğrular.
