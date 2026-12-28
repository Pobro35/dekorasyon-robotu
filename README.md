# KIRLANGIÇ — Faz 1: Davranışı koruyarak dosyalara ayırma

Bu paket, yüklenen `index.html` dosyasının mevcut arayüzünü ve klasik script çalışma düzenini koruyarak satır içi JavaScript bloklarını ayrı dosyalara taşır. Hesaplama algoritmaları bu aşamada yeniden yazılmamıştır.

## Başlatma

1. Node.js 20.19+ veya 22.12+ kurulu olmalı.
2. Proje klasöründe `npm install` çalıştırın.
3. `npm run dev` ile yerel sunucuyu başlatın.
4. Terminalde verilen yerel adresi tarayıcıda açın.
5. Dağıtım derlemesi için `npm run build` çalıştırın.

## Dosya düzeni

- `index.html`: Orijinal HTML iskeleti; mevcut dış kütüphane sırası korunmuştur.
- `index.original.html`: Yüklenen orijinal dosyanın değişmemiş yedeği.
- `public/js/01-ui-helpers.js`: Logo, bildirim ve modal yardımcıları.
- `public/js/02-nesting.js`: Plaka yerleşim algoritması.
- `public/js/03-kapak.js`: Kapak/çekmece önü SVG çizimleri.
- `public/js/04-cephe.js`: Cephe ve iç detay çizimleri.
- `public/js/05-room-3d.js`: Three.js oda çizim modülü.
- `public/js/06-main-app.js`: Ana uygulama, ölçü, teklif, kesim, muhasebe ve proje akışı.

## Bu fazda bilerek korunanlar

- Klasik `<script>` yükleme biçimi ve sırası.
- `onclick` gibi satır içi olay işleyicileri ve global fonksiyon adları.
- Tailwind CDN, Three.js r128 ve OrbitControls CDN referansları.
- LocalStorage anahtarları ve mevcut veri biçimleri.

## Sonraki güvenli adımlar

1. Orijinal dosya ile bu sürümün tarayıcı davranışını karşılaştırın.
2. Mutfak, gardırop, kesim, teklif, muhasebe, içe/dışa aktarma ve 3D akışlarını regresyon testinden geçirin.
3. Sonra ana uygulamayı küçük ES modüllerine ayırın. Bu geçişte satır içi olay işleyicileri `addEventListener` düzenine alınmalı ve global bağımlılıklar açıkça enjekte edilmelidir.
4. LocalStorage'dan bulut veritabanına geçiş, veri dışa aktarma/yedekleme ve geri yükleme testi tamamlanmadan yapılmamalıdır.

> Not: Bu paket mekanik bir ilk ayrıştırmadır; tarayıcıda uçtan uca test edilmiş üretim sürümü değildir. Orijinal dosya yedek olarak içeridedir.
