# Üfle

Yan flüt için seni dinleyen çalışma arkadaşı: https://git4all-aqul.github.io/ufle/

Uygulama saf JavaScript ve reponun kökünde durur. `main`'e gönderilen her değişiklik bu adreste yayınlanır.

## Klasörler
- Kök, `fonts/`, `flute/`: uygulamanın kendisi
- `resim.js`, `art.js`: elle yazılmış çizimler. Simgeler `npm run simge` ile üretilir (Playwright gerekir)
- `calisma.js`: günlük çalışmanın iki haftalık içeriği, adımları ve parçaları; `dil.js`: dil vuruşu eğitimi
- `test/`: testler
- `ios/`, `android/`: telefona kurulan uygulama projeleri (Capacitor)
- `scripts/www.js`: uygulama dosyalarını iPhone ve Android derlemesi için `www/` klasörüne toplar

## Bilgisayarda denemek
Kurulum gerekmez, Node 22 yeter.
```
npm test
npm run dev
```
Sonra http://localhost:5173 adresini aç.

## iPhone projesi
Mac ve Xcode 26 ile:
```
npm install
npm run sync -- ios
npx cap open ios
```
Mac olmadan: Actions > iPhone > Run workflow. Çıkan `Ufle.ipa` imzasızdır, telefona kurmadan önce imzalanması gerekir.

## Kaynaklar
Flüt kayıtları: [tonejs-instruments](https://github.com/Makefully-Studios/tonejs-instruments), CC BY 3.0, kısaltılarak. Yazı tiplerinin lisansları `fonts/` içinde.

## Temalar
Her tema kendi dalında durur:
- `tema/13-kesme-kagit`: gece sokağı, kesme kâğıt
- `tema/16-mavi-afis`: düz renkli caz afişi, çivit mavisi palet, çalışma takibi, bereli karakter, yalnızca yan flüt
