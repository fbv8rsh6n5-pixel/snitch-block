# Snitch Block — 5 Bölüm

`snitch_block_5_bolum_tasarimi.md` dokümanındaki 5 bölümlük tasarımın oynanabilir prototipi.
Build adımı yok: saf HTML + CSS + JavaScript, doğrudan tarayıcıda çalışır.

## Oynanış

Klasik **swap match-3**: yan yana iki taşı değiştir, 3+ dizi oluşunca patlar.
Taşı tıklayıp komşusuna tıklayarak ya da doğrudan sürükleyerek takas edebilirsin.
**Eşleşme doğurmayan takas geri alınır ve hamle yanmaz.**

- **3'lü** dizi → sadece patlar
- **4'lü** dizi → ✨ **Snitch** power-up
- **L / T kesişimi** → 🚀 **Roket** — yönü hangi kolun uzun olduğuna göre belirlenir,
  yani hattı bilerek kurabilirsin (roket satırın/sütunun tamamını süpürür, boşlukların üzerinden de geçer)
- **5+** dizi → 💣 **TNT**
- Power-up'a tıklamak (ya da onu sürüklemek) onu patlatır ve 1 hamle harcar.
- Snitch power-up'ı patlatınca en yakın **Snitch Block**'un boş yuvasına uçar.
- Kutunun 4 yuvası dolunca kutu patlar ve **4 Snitch** çıkar. Bu 4 Snitch aynı hedefe iki kez gitmez;
  öncelik sırası: ayakta olan sayaçlı tehditler (Camera / Laser / Machine) → bölümün kendi öncelik
  listesi → en yakın buz.
- Buz ve perde normal patlamaların komşu hasarıyla açılır; Camera, Laser, Bulb Box ve Machine
  yalnızca power-up vuruşu yer.

Bu yüzden bölümlerin dersi **zamanlama**: kutuyu erken tamamlarsan çıkan 4 Snitch hâlâ ayakta olan
kameraya/lazere gider, asıl açman gereken cep kapalı kalır.

## Bölümler

| # | Bölüm | Ders | Kutu başlangıcı | Hamle | Zorluk |
|---|---|---|---|---|---|
| 1 | Snitch Eğitimi | Mekanik nedir | 0/4 | 24 | Kolay–Orta |
| 2 | Önce Kamerayı Sustur | Önce tehdidi sustur | 1/4 | 27 | Orta |
| 3 | Lazer Koridoru | Ödülü doğru zamanda kullan | 2/4 | 29 | Orta–Zor |
| 4 | Merkezdeki Makine | Zincirleme sıra kurma | 2/4 + 1/4 | 31 | Zor |
| 5 | Armadillo'yu En Sona Bırak | Tüm sistemin senkronu | 3/4 | 34 | Çok Zor |

## Görünüm

Sualtı sahnesi, Hamle/Hedef panelleri, karakter madalyonu, mor çerçeveli düzensiz board ve booster
barı — hepsi tek bir inline SVG sprite'ından (`src/sprites.js`) üretiliyor. Harici görsel, font ya da
CDN isteği yok; dosya sistemi üzerinden de, Vercel'de de birebir aynı görünür.

Alt bardaki 4 booster bu prototipte **dekoratif**: tasarımın HUD'unu eksiksiz göstermek için duruyorlar.

## Yerelde çalıştırma

`index.html` dosyasına çift tıklamak yeterli. Sunucuyla çalıştırmak istersen:

```bash
python3 -m http.server 8000
# tarayıcıda: http://localhost:8000
# doğrudan bir bölüm: http://localhost:8000/?bolum=4
```

## Duman testi

Node varsa her bölümü bir botla oynatıp çökme/ölü board kontrolü yapar:

```bash
node tools/smoke-test.js
```

## Dosya düzeni

| Dosya | İş |
|---|---|
| `src/config.js` | Renkler, power-up eşikleri, obstacle canları (doküman §8 varsayımları) |
| `src/levels.js` | 5 bölümün board'u, obstacle'ları, hedefleri, Snitch öncelik listeleri |
| `src/board.js` | Izgara, yer çekimi, çapraz akış, besleme, grup bulma, shuffle |
| `src/obstacles.js` | Obstacle hasarı, yok olma, Machine'in çevre temizliği |
| `src/powerups.js` | Roket / TNT / Snitch üretimi ve zincirleme patlama |
| `src/snitch.js` | Kutu doldurma ve 4 Snitch'in hedef seçimi |
| `src/game.js` | Hamle döngüsü, Armadillo inişi, kazanma/kaybetme |
| `src/ui.js` · `src/main.js` | Render ve olay bağlama |

## Denge (bot ölçümü)

`tools/smoke-test.js` içindeki bot her bölümü rastgele geçerli takaslarla oynuyor; aşağıdaki oranlar
power-up üretmeyi ve engele komşu eşleşmeyi tercih eden açgözlü bir botun 30 denemesinden:

| Bölüm | Bot kazanma | Hedeflenen zorluk |
|---|---|---|
| 1 | ~28/30 | Kolay–Orta ✔ |
| 2 | ~7/30 | Orta |
| 3 | ~17/30 | Orta–Zor ✔ |
| 4 | ~29/30 | Zor — **bot için fazla kolay** |
| 5 | ~7/30 | Çok Zor ✔ |

Bölüm 4 dokümandaki 31 hamleyle bota fazla rahat geliyor; §9'daki "makineyi 4 vuruşa çıkar" kolu
denendi ama oranı değiştirmedi (makine zaten bağlayıcı kısıt değil). Gerçek kol hamle sayısı —
bu bir tasarım kararı olduğu için dokümandaki 31 olduğu gibi bırakıldı.

## Dokümandan sapmalar

- **Snitch üretimi 4'lü dizi** kabul edildi (doküman §8'de açık uçlu bırakılmıştı).
- **Bölüm 2'de Camera 4 yerine 3 vuruşta** düşüyor: board iki dar (3 sütunluk) üretim alanına
  bölündüğü için 4 vuruş matematiksel olarak çıkmıyordu. Bu, dokümanın §9'da kendi önerdiği
  dengeleme kolu; hamle bütçesi 27'de bırakıldı.
- **Colored Bulb Box 3 yerine 2 vuruş**: dokümanın "4 Snitch = 4 kutuya birer vuruş" eşlemesi
  ancak böyle anlamlı kalıyor, kalanı roketle kapanıyor.
- Bölüm 3'te dokümanın `A11`/`H11` Bulb Box'ları 12. satıra taşıyordu; alt sıra kutu olarak tamamlandı.
- Camera'nın etkisi "Snitch'lerin hedef önceliğini çalması" olarak modellendi — dokümandaki ceza
  mantığının birebir karşılığı.
- Armadillo yer çekimiyle iniyor: altındaki hücre boşaldığı anda düşüyor.
