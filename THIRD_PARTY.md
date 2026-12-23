# Bileşenler ve lisanslar

Nexus OX’un özgün kodu [MIT lisansı](LICENSE) altındadır. Aşağıdaki bileşenlerin lisansları ayrıca geçerlidir. Kaynak paketinde lisans ve bildirim dosyaları bulunur. Windows için derleme betiği hazır bileşenleri indirirken arşivlerin SHA-256 değerlerini kontrol eder.

| Bileşen | Kullanım | Lisans ve bildirimler |
| --- | --- | --- |
| [PHP 8.4.29 NTS x64](https://windows.php.net/download/) | Yerel web sunucusu ve skor tablosu | [PHP](Nexus-OX-Windows/runtime/license.txt) · [Dağıtım bildirimleri](Nexus-OX-Windows/runtime/readme-redist-bins.txt) |
| [Microsoft.Web.WebView2 1.0.4402.50](https://www.nuget.org/packages/Microsoft.Web.WebView2/1.0.4402.50) | Windows masaüstü ve internet penceresi | [Lisans](Nexus-OX-Windows/licenses/WebView2-LICENSE.txt) · [Bildirimler](Nexus-OX-Windows/licenses/WebView2-NOTICE.txt) |
| [llama.cpp b13655](https://github.com/ggml-org/llama.cpp/releases/tag/b13655) | Bilgisayarın işlemcisinde sohbet modeli çalıştırma | [MIT](Nexus-OX-Windows/licenses/llama-MIT.txt) · [LLVM OpenMP](Nexus-OX-Windows/ai/LICENSE-LLVM-OpenMP) |
| [Qwen3.5-2B](https://huggingface.co/Qwen/Qwen3.5-2B) · [Unsloth GGUF](https://huggingface.co/unsloth/Qwen3.5-2B-GGUF) | İsteğe bağlı yerel sohbet modeli | [Apache 2.0](Nexus-OX-Windows/licenses/Qwen-Apache-2.txt) |

Modelin dosya adı `Qwen3.5-2B-Q4_K_M.gguf`. SHA-256 değeri `aaf42c8b7c3cab2bf3d69c355048d4a0ee9973d48f16c731c0520ee914699223`. Model tam pakete dahildir. Küçük Windows paketinde ilk açılışta indirme seçeneği sunulur. WebView2 Runtime ve .NET Framework ayrıca sistemde kurulu olmalıdır.

Oda, ekran ve duvar kâğıtlarının [üretim notları](nexus-ox/GORSELLER.md) ile oyun içindeki olaylara esin veren [tarihsel kaynaklar](nexus-ox/README.md#dönem-araştırması) proje içinde belgelenmiştir.

