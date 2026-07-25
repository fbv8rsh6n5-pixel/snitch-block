# Snitch Block — 5 Bölüm

`snitch_block_5_bolum_tasarimi.md` dokümanındaki 5 bölümlük tasarımın oynanabilir prototipi.
Build adımı yok: saf HTML + CSS + JavaScript, doğrudan tarayıcıda çalışır.

## Oynanış

Klasik **swap match-3**: yan yana iki taşı değiştir, 3+ dizi oluşunca patlar.
Taşı tıklayıp komşusuna tıklayarak ya da doğrudan sürükleyerek takas edebilirsin.
**Eşleşme doğurmayan takas geri alınır ve hamle yanmaz.**

### Power-up'lar

| Eşleşme | Power-up | Etki |
|---|---|---|
| 3'lü dizi | — | sadece patlar |
| **4'lü dizi** | 🚀 **Roket** | satırın/sütunun tamamı, hücre başına 1 hasar — uzun hat, orta hasar |
| **L / T kesişimi** | 💣 **Bomba** | 2 hücre yarıçap, hücre başına 2 hasar — küçük alan, yüksek hasar |
| **5'li dizi** | 🌈 **Renk temizleyici** | board'daki o rengin tamamı — en etkili olan |

Roket eşleşmeyle **aynı** yöne ateş eder (yatay dizi → yatay roket) ve boşlukların üzerinden de
geçer. Yön rastgele değil, bu yüzden kamerayı veya lazeri vuracak hattı bilerek kurabilirsin.

Power-up'a tıklamak (ya da onu sürüklemek) patlatır ve 1 hamle harcar. Renk temizleyiciyi normal bir
taşla takas edersen o taşın rengini hedefler.

**Bir patlama, bir obstacle'a kaç hücresinden değerse değsin 1 vuruş sayılır** — dokümandaki
"kamera 4 power-up vuruşu" gibi sayılar böylece birebir karşılanıyor.

### Kombolar

İki power-up'ı yan yana takas edersen birleşirler ve etki belirgin şekilde büyür:

| Kombo | Etki |
|---|---|
| 🚀 + 🚀 | artı: satır **ve** sütun birlikte |
| 💣 + 🚀 | üç satır + üç sütun |
| 💣 + 💣 | çok daha geniş yarıçap, yüksek hasar |
| 🌈 + 🚀 | o rengin tamamı gider, her biri kendi satırını süpürür |
| 🌈 + 💣 | o rengin tamamı yüksek hasarla, üstüne alan patlamaları |
| 🌈 + 🌈 | board'un tamamı |
### Snitch Block

- Kutunun içine giren **her power-up bir yuvasını doldurur** (bir patlama en fazla 1 yuva).
  Yani "4 power-up üret, dördünü de kutuya gönder" — dokümanın §5'teki çözüm sırası birebir bu.
- 4 yuva dolunca kutu patlar ve **4 Snitch** çıkar. Bu 4 Snitch aynı hedefe iki kez gitmez;
  öncelik sırası: ayakta olan sayaçlı tehditler (Camera / Laser / Machine) → bölümün kendi öncelik
  listesi → en yakın buz.
- Buz ve perde normal patlamaların komşu hasarıyla açılır; Camera, Laser, Bulb Box ve Machine
  yalnızca power-up vuruşu yer.

Bölümlerin dersi bu yüzden **zamanlama**: kutuyu erken doldurursan çıkan 4 Snitch hâlâ ayakta olan
kameraya/lazere gider, asıl açman gereken cep kapalı kalır. Roket kutunun üzerinden geçerken de
yuva dolduğu için kazayla erken tamamlama riski gerçek — dokümanın Bölüm 3'te anlattığı tuzak.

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

## Booster'lar

Alt bardaki dördü de çalışıyor ve **hamle harcamıyor** (Match Villains'te de harcamıyorlar).
Butona basınca booster kurulur, sonra board'da hedefe dokunursun:

| Booster | Etki |
|---|---|
| 🔨 Çekiç | Dokunduğun tek hücreyi kırar (taş, buz ya da engele 1 vuruş) |
| 🚀 Roket | Seçtiğin taşın yerine roket koyup ateşler |
| 💣 Bomba | Seçtiğin taşın yerine bomba koyup patlatır |
| 📖 İpucu | Geçerli bir takası board üzerinde işaretler |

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
| 1 | 30/30 | Kolay–Orta ✔ |
| 2 | 3/30 | Orta — **bot için en zoru** |
| 3 | 8/30 | Orta–Zor ✔ |
| 4 | 25/30 | Zor — **bot için fazla kolay** |
| 5 | 25/30 | Çok Zor — **bot için fazla kolay** |

Beş bölümün de her hedefi ulaşılabilir (bot en az bir kez hepsini ayrı ayrı kapattı), yani
tasarımda çıkmaz yok. Ama zorluk sırası dokümandakiyle birebir örtüşmüyor: bot 2 ve 3'te
zorlanıyor, 4 ve 5'te rahat ediyor. Bot gerçek bir oyuncu değil — power-up üretmeyi tercih eden
açgözlü bir sezgisel — yine de hamle bütçelerinin gözden geçirilmesi gereken yer burası.
Hamle sayıları tasarım kararı olduğu için dokümandaki değerler olduğu gibi bırakıldı.

## Dokümandan sapmalar

- **Snitch power-up'ı ayrı bir tür değil**: kutunun yuvasını içine giren herhangi bir power-up
  dolduruyor. Doküman §8 "Snitch üretim maliyeti 4'lü eşleşme varsayıldı" diyerek bunu açık
  bırakmıştı; standart match-3 power-up seti (roket / bomba / renk) kullanıldığı için kutuyu
  doldurmak "4 power-up vuruşu"na denk geliyor — dokümanın kendi diliyle aynı ölçü.
- **Bölüm 2'de Camera 4 yerine 3 vuruşta** düşüyor: board iki dar (3 sütunluk) üretim alanına
  bölündüğü için 4 vuruş matematiksel olarak çıkmıyordu. Bu, dokümanın §9'da kendi önerdiği
  dengeleme kolu; hamle bütçesi 27'de bırakıldı.
- **Colored Bulb Box 3 yerine 2 vuruş**: dokümanın "4 Snitch = 4 kutuya birer vuruş" eşlemesi
  ancak böyle anlamlı kalıyor, kalanı roketle kapanıyor.
- **Bölüm 1 ve 2'nin board'ları büyütüldü.** Dokümandaki 8x9 / dar layout'lar referans oyunun
  bölümlerine göre seyrek kalıyordu; ikisi de 9x11'e çıkarıldı, buz kütlesi kalınlaştı, siluete
  basamak verildi, Bölüm 1'in perdeleri 1x2 yerine 2x2 oldu. Buz hedefi yeni layout'a göre
  yeniden sayıldı (B1: 20 → 24). Bölüm 3, 4 ve 5 zaten bu yoğunlukta olduğu için dokunulmadı.
- **Bölüm 2'nin üretim alanları 3 yerine 4 sütun.** Roket eşleşmeyle aynı yöne ateş ettiği için
  yatay roket 4'lü dizi istiyor; 3 sütunluk alanda kamerayı vurmak imkânsızdı.
- Bölüm 3'te dokümanın `A11`/`H11` Bulb Box'ları 12. satıra taşıyordu; alt sıra kutu olarak tamamlandı.
- Camera'nın etkisi "Snitch'lerin hedef önceliğini çalması" olarak modellendi — dokümandaki ceza
  mantığının birebir karşılığı.
- Armadillo yer çekimiyle iniyor: altındaki hücre boşaldığı anda düşüyor.
