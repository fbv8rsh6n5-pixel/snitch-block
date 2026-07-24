# Snitch Block — 5 Bölüm Tasarımı

## 0. Ortak Notasyon

**Koordinat sistemi:** Sütunlar soldan sağa `A–I`, satırlar yukarıdan aşağıya `1–13`. Örn. `D7` = 4. sütun, 7. satır. 2x2 obstacle'lar sol-üst köşe koordinatıyla verilir (`D7` → D7-E7-D8-E8).

**Sembol seti:**

| Sembol | Anlam |
|---|---|
| `o` | Normal tile alanı (kırmızı/mavi/yeşil/sarı) |
| `#` | Ice Block — 1 katman |
| `=` | Ice Block — 2 katman |
| `S` | Snitch Block (2x2) |
| `C` | Curtain Block |
| `B` | Colored Bulb Box (2x2) |
| `K` | Camera |
| `L` | Laser |
| `M` | Central Machine / Valve Block |
| `A` | Armadillo |
| `⇩` | Armadillo çıkış noktası |
| `.` | Board dışı (boşluk) |

**Snitch hedef seçim kuralı (tüm bölümlerde ortak):**
- Kutu tamamlandığında çıkan 4 Snitch, aynı hedefe iki kez gitmez.
- Öncelik: (1) tamamlanmamış sayaçlı obstacle → (2) erişimi kapalı cepteki hedef → (3) en yakın buz kümesi.
- Bu kural bölüm bazında sabit bir öncelik listesiyle yönlendirilir (her bölümün §9'u).

---

# Bölüm 1 — Snitch Eğitimi

**Board:** 8 sütun (A–H) × 9 satır · Hamle: **24** · Zorluk: Kolay–Orta

### 1. Board yerleşim planı

```
      A B C D E F G H
 1    o o o o o o o o
 2    o o o o o o o o
 3    o o o o o o o o
 4    o o o o o o o o
 5    o # # # # # # o
 6    o # # # # # # o
 7    . o # S S # o .
 8    . o # S S # o .
 9    C C # # # # C C
```

### 2. Obstacle koordinatları

- **Snitch Block (2x2):** `D7`
- **Ice Block (1 katman, 20 adet):** B5–G5 (6), B6–G6 (6), C7, F7 (2), C8, F8 (2), C9–F9 (4)
- **Curtain Block #1 (1x2):** A9–B9 · **Curtain #2 (1x2):** G9–H9
- Perde arkası içerik: her perdenin altında 2 sarı Bulb (görsel ödül, hedef değil)

### 3. Açık / kapalı bölgeler

- **Açık (ilk hamleden itibaren):** A1–H4 tam alan (32 tile), A5/H5, A6/H6, B7/G7, B8/G8 yan kanalları
- **Kapalı:** Snitch Block çevresi C7-F8 buz cebi; A9-B9 ve G9-H9 perde cepleri
- Yan kanallar (A/H sütunu → B/G sütunu) sayesinde alt board'a buz kırmadan da tile akışı olur → shuffle riski yok

### 4. Hedefler

- 1 Snitch Block tamamla
- 20 Ice Block kır
- 2 Curtain Block aç

### 5. Beklenen çözüm sırası

1. Üst 8x4 alanda 2 roket + 1 TNT üret (≈6-8 hamle).
2. Dikey roketlerle C/F sütunlarındaki buzu delip Snitch Block'a hat aç.
3. 4 adet Snitch power-up üret, dördünü de kutuya gönder (renk fark etmez).
4. Kutu patlar → 4 Snitch board'a çıkar → 2'si perdelere, 2'si kalan buza gider.
5. Kalan buz hedefini roket/TNT ile kapat.

### 6. Neden adil ama zor değil

- Kamera/lazer yok → Snitch power-up'ları hiçbir noktada kilitlenmez.
- Snitch Block'a 3 farklı yönden (C sütunu, F sütunu, üstten dikey) erişim var → tek bir "doğru hamle" dayatması yok.
- 24 hamle bütçesi: 4 Snitch üretimi ≈ 10-12 hamle, kalan 12 hamle 20 buz + 2 perde için fazlasıyla yeterli.

### 7. Snitch Block başlangıç kombinasyonu

`[boş] [boş] / [boş] [boş]` — 4 yuva da boş. Oyuncu karışık renkle doldurabilir; renk kısıtı yok.

### 8. Tamamlanınca çıkan 4 Snitch — öncelik

1. Curtain A9-B9
2. Curtain G9-H9
3. C9-F9 buz sırası
4. B5-B6 veya G5-G6 buz kümesi (kalan hedefe göre)

### 9. Playtest riski + dengeleme

- **Risk:** Oyuncu Snitch'i power-up sanıp doğrudan buza gönderir, kutuyu hiç doldurmaz.
- **Çözüm:** İlk Snitch üretiminde kutunun üzerinde 1 kez yanıp sönen highlight; ayrıca kutuyu D7'ye — buz koridorunun görsel merkezine — koyarak varsayılan uçuş hedefi hâline getirin.
- **Dengeleme kolu:** Zor gelirse hamle 24 → 26; kolay gelirse alt buzun 4 hücresini 2 katmana çıkarın.

---

# Bölüm 2 — Önce Kamerayı Sustur

**Board:** 9 sütun (A–I) × 11 satır · Hamle: **27** · Zorluk: Orta

### 1. Board yerleşim planı

```
      A B C D E F G H I
 1    o o o . . . o o o
 2    o o o . K . o o o
 3    o o o . . . o o o
 4    o o o . . . o o o
 5    o o # # # # # o o
 6    . o # # # # # o .
 7    . o # S S # # o .
 8    . o # S S # # o .
 9    . # # # # # # o .
10    . B B # # # B B .
11    . B B # # # B B .
```

### 2. Obstacle koordinatları

- **Camera (1x1):** `E2` — iki üst alanın tam ortasında, boşluk cebinde
- **Snitch Block (2x2):** `D7`
- **Ice Block (28 adet):** C5–G5 (5), C6–G6 (5), C7, F7, G7 (3), C8, F8, G8 (3), B9–G9 (6), D10–F10 (3), D11–F11 (3)
- **Colored Bulb Box #1 (2x2):** `B10` (2 sarı + 2 yeşil) · **#2 (2x2):** `G10` (4 sarı)

### 3. Açık / kapalı bölgeler

- **Sol match alanı:** A1–C4 (12 tile) — çıkışı A5/B5
- **Sağ match alanı:** G1–I4 (12 tile) — çıkışı H5/I5
- İki alan **board üstünde birbirine bağlı değil**; birleşme noktası 5. satırdaki buz hattının altı
- **Kapalı:** D-F sütunları satır 1-4 (Camera cebi), tüm alt buz kütlesi, iki Bulb Box cebi

### 4. Hedefler

- 1 Camera yok et (4 power-up vuruşu)
- 1 Snitch Block tamamla
- 28 Ice Block kır

### 5. Beklenen çözüm sırası

1. Sol ve sağ alanda paralel olarak roket üret; **ikisini de kameraya gönder** (4 vuruş gerekiyor, tek alandan üretmek çok yavaş).
2. Camera düşünce iki alan görsel olarak birleşir ve Snitch'ler serbest hareket eder.
3. Kutunun kalan 3 yuvasını doldur (başlangıçta 1 beyaz dolu).
4. Çıkan 4 Snitch → 2 Bulb Box + 2 buz kümesi.
5. Kalan buz hedefini yan kanallardan (B ve H sütunu) inen roketlerle kapat.

### 6. Neden adil ama zor

- Kamera 4 vuruş istiyor ama board **iki üretim alanı** veriyor → matematiksel olarak 27 hamlede rahatça çıkar.
- Kutuda 1 yuva hazır dolu → oyuncu kameraya harcadığı hamleleri telafi eder.
- Cezalandırma dolaylı: kamera erken yok edilmezse üretilen Snitch'ler kilitleniyor, oyuncu hamle kaybını kendi görüyor.
- **Başarısız strateji:** Kamerayı yok saymak → 2-3 Snitch kilitlenir → 28 buz hedefi 27 hamlede kapanmaz.

### 7. Snitch Block başlangıç kombinasyonu

`[beyaz] [boş] / [boş] [boş]` — 1 beyaz dolu, 3 boş.

### 8. Tamamlanınca çıkan 4 Snitch — öncelik

1. Bulb Box `B10`
2. Bulb Box `G10`
3. B9–D9 buz hattı (alt cebe geçişi açar)
4. E10-F10 buz

### 9. Playtest riski + dengeleme

- **Risk:** Oyuncu iki alanı ayrı ayrı yönetemez; tek tarafta roket biriktirip diğer tarafı ölü bırakır.
- **Çözüm:** Sol alana kırmızı-mavi, sağ alana yeşil-sarı ağırlıklı renk dağılımı verin → her iki tarafta da eşleşme baskısı sürsün.
- **Dengeleme kolu:** Çok zor gelirse Camera vuruş sayısını 4 → 3 düşürün (hamle sabit kalsın); kolay gelirse alt buzun D10-F11 bloğunu 2 katmana çıkarın.

---

# Bölüm 3 — Lazer Koridoru

**Board:** 9 sütun (A–I) × 12 satır · Hamle: **29** · Zorluk: Orta–Zor

### 1. Board yerleşim planı

```
      A B C D E F G H I
 1    o o o o o o o o o
 2    o o o o o o o o o
 3    o o o o o o o o o
 4    o o o o o o o o o
 5    o o o # # # o o o
 6    o o . # # # . o o
 7    L L . # # # . L L
 8    # # . S S # . # #
 9    B B . S S # . B B
10    B B . # # # . B B
11    B B . # # # . B B
12    . . . # # # . . .
```

### 2. Obstacle koordinatları

- **Laser #1 (1x2):** `A7`–B7 — sol koridorun girişini tamamen kapatır
- **Laser #2 (1x2):** `H7`–I7 — sağ koridorun girişi
- **Snitch Block (2x2):** `D8`
- **Colored Bulb Box ×4 (2x2):** `A9` (4 beyaz), `A11` (2 sarı + 2 yeşil), `H9` (4 sarı), `H11` (2 mavi + 2 kırmızı)
- **Ice Block:** D5–F5, D6–F6, D7–F7, F8, F9, D10–F10, D11–F11, D12–F12 (hedef değil, orta koridoru yavaşlatır)

### 3. Açık / kapalı bölgeler

- **Açık:** A1–I4 tam üretim alanı; A5-C6 ve G5-I6 omuzları
- **Yarı açık:** Orta koridor (D-F) — buzlu ama başlangıçtan itibaren erişilebilir → **Snitch Block'a doğrudan gidilebilir**
- **Kapalı:** Sol cep (A8-B12) ve sağ cep (H8-I12) — lazerler yok edilmeden Bulb Box'lara ulaşılamaz
- C ve G sütunları 6. satırdan itibaren board dışı → üç kol net biçimde ayrışır

### 4. Hedefler

- 2 Laser yok et
- 1 Snitch Block tamamla
- 4 Colored Bulb Box temizle

### 5. Beklenen çözüm sırası

1. Üst alanda yatay roket + TNT üret; **sol lazeri** ilk hedef al (≈5-7 hamle).
2. Sol koridor açılınca A9 ve A11 Bulb Box'larına manuel erişim kazan.
3. Sağ lazeri temizle (üst alanın sağ omzundan üretim).
4. **Snitch Block'un 2 boş yuvasını şimdi doldur** — ödülü sona sakla.
5. Çıkan 4 Snitch → 4 farklı Bulb Box'a birer vuruş.
6. Kalan Bulb hedeflerini manuel kapat.

### 6. Neden adil ama zor

- Board oyuncuya **yanlış ama cazip** bir yol sunuyor: Snitch Block orta koridorda, hiçbir engel arkasında değil. Erken doldurmak mümkün.
- Ceza mekanik değil, **ekonomik**: erken tamamlanırsa 4 Snitch açık hedeflere (lazer + orta buz) dağılır, kapalı cepteki 4 Bulb Box'ın hiçbirine dokunamaz → oyuncu 4 kutuyu manuel açmak zorunda kalır, 29 hamle yetmez.
- Doğru zamanlama tek hamleyle ödüllendiriliyor: 4 Snitch = 4 Bulb Box, birebir eşleşme.

### 7. Snitch Block başlangıç kombinasyonu

`[gri] [sarı] / [boş] [boş]` — 2 dolu, 2 boş. Oyuncunun bloğu **istemsizce** tamamlama riski yüksek → zamanlama dersi burada veriliyor.

### 8. Tamamlanınca çıkan 4 Snitch — öncelik

1. Bulb Box `A9`
2. Bulb Box `A11`
3. Bulb Box `H9`
4. Bulb Box `H11`

> Kritik kural: Snitch'ler **tamamlanmamış sayaçlı hedefi** açık buza tercih eder. Lazerler hâlâ ayaktaysa 2 Snitch lazerlere gider ve Bulb ödülü yarıya düşer — asıl ceza budur.

### 9. Playtest riski + dengeleme

- **Risk:** Oyuncu 2 dolu yuvayı fark etmez, 3. Snitch'i refleksle kutuya gönderip bloğu erkenden patlatır → bölüm baştan kayıp hisse dönüşür.
- **Çözüm:** Dolu yuvalar üzerinde hafif parlama + kutunun kenarında "2/4" sayacı; ayrıca ilk 5 hamlede kutuya giden Snitch için tek seferlik "Emin misin?" değil, **sadece görsel** uyarı (akışı bozmadan).
- **Dengeleme kolu:** Fail oranı yüksekse başlangıcı `[gri] [boş] / [boş] [boş]` (1 dolu) yapın — kaza riski düşer. Kolay gelirse lazerlerin menzilini D-F orta koridoruna genişletin.

---

# Bölüm 4 — Merkezdeki Makine

**Board:** 9 sütun (A–I) × 11 satır · Hamle: **31** · Zorluk: Zor

### 1. Board yerleşim planı

```
      A B C D E F G H I
 1    o o o o o o o o o
 2    o o o o o o o o o
 3    o o o o o o o o o
 4    o o o o o o o o o
 5    o o # # # # # o o
 6    S S # M M M # S S
 7    S S # M M M # S S
 8    o # # M M M = = o
 9    o C C # # # C C o
10    o C C # # # C C o
11    . . # # # # # . .
```

### 2. Obstacle koordinatları

- **Central Machine (3x3):** `D6` (D6-F8) — 3 power-up vuruşuyla yok olur; yok olduğunda çevresindeki 8 komşu hücreyi temizler
- **Sol Snitch Block (2x2):** `A6`
- **Sağ Snitch Block (2x2):** `H6`
- **Curtain Block #1 (2x2):** `B9` · **#2 (2x2):** `G9` — her birinin altında 1 Colored Bulb Box gizli (hedef değil, bonus)
- **Ice Block (24 adet):** C5–G5 (5), C6, G6 (2), C7, G7 (2), B8, C8 (2), **G8, H8 = 2 katman** (2), D9–F9 (3), D10–F10 (3), C11–G11 (5)

### 3. Açık / kapalı bölgeler

- **Açık:** A1–I4 üretim alanı; A8-A10 ve I8-I10 dikey yan kanallar
- **Sol Snitch Block:** A5/B5 üzerinden **doğrudan erişilebilir** → 1. faz
- **Sağ Snitch Block:** önünde 2 katmanlı buz (G8-H8) + G6/G7 buzu → **2. faz**
- **Kapalı:** Makinenin altındaki D9-F11 cebi; her iki perde cebi
- Makine yok edilmeden sol ve sağ yarı arasında yatay geçiş yok

### 4. Hedefler

- 1 Central Machine yok et
- 2 Snitch Block tamamla
- 2 Curtain Block aç
- 24 Ice Block kır

### 5. Beklenen çözüm sırası

1. Üst alanda 2 roket + 1 TNT üret (≈7 hamle).
2. **Makineye 3 vuruş** → orta geçiş açılır, çevre buzlar patlar, alt cebe yol açılır.
3. Sol Snitch Block'un 2 boş yuvasını doldur (kolay erişim).
4. Sol bloktan çıkan 4 Snitch → 2 perde + G8/H8 çift katmanlı buz (sağ bloğun yolunu **onlar açar**).
5. Sağ Snitch Block'un 3 yuvasını doldur.
6. Sağ bloktan çıkan 4 Snitch → alt cepteki D9-F11 buz kümesi + perde altındaki Bulb kutuları.
7. Kalan buz hedefini yan kanallardan kapat.

### 6. Neden adil ama zor

- Bölüm **zincirleme**: makine → sol blok → sağ bloğun erişimi → alt cep. Her aşama bir öncekinin ödülüyle finanse ediliyor.
- İki blok aynı anda doldurulamaz çünkü sağ bloğun önündeki 2 katmanlı buz manuel kırılırsa 5-6 hamle yer; sol bloğun ödülüyle kırılırsa bedava.
- 31 hamle bütçesi: makine 3 vuruş (≈7 hamle) + 5 Snitch üretimi (≈13 hamle) + 11 hamle serbest → doğru sırayla rahat, yanlış sırayla dar.

### 7. Snitch Block başlangıç kombinasyonları

- **Sol (`A6`):** `[gri] [beyaz] / [boş] [boş]` — 2 dolu, 2 boş
- **Sağ (`H6`):** `[sarı] [boş] / [boş] [boş]` — 1 dolu, 3 boş

### 8. Tamamlanınca çıkan Snitch'ler — öncelik

**Sol blok (1. dalga):**
1. Curtain `B9`
2. G8 (2 katmanlı buz)
3. H8 (2 katmanlı buz)
4. C11–D11 buz

**Sağ blok (2. dalga):**
1. Curtain `G9`
2. D9–F9 buz hattı
3. D10–F10 buz hattı
4. E11–G11 buz

### 9. Playtest riski + dengeleme

- **Risk:** Oyuncu makineyi es geçip doğrudan sol bloğu doldurur; ödül dalgası boşa gitmez ama alt cep hâlâ kapalı olduğu için 24 buz hedefi 31 hamlede zor kapanır.
- **Çözüm:** Makinenin yok olma efekti çevre 8 hücreyi temizlesin — böylece makineyi önce vurmak **görünür** ve hissedilir bir kazanç olsun.
- **Dengeleme kolu:** Fail oranı yüksekse sağ bloğun başlangıcını 2 dolu yapın veya G8-H8'i tek katmana indirin. Kolay gelirse makineyi 4 vuruşa çıkarın.

---

# Bölüm 5 — Armadillo'yu En Sona Bırak

**Board:** 9 sütun (A–I) × 12 satır · Hamle: **34** · Zorluk: Çok Zor

### 1. Board yerleşim planı

```
      A B C D E F G H I
 1    o o o o o o o o o
 2    o o o o o o o o o
 3    o o o o K o o o o
 4    o o o o o o o o o
 5    o o o # A # o o o
 6    L L # S S # # L L
 7    o # # S S # # # o
 8    o # # # # # # # o
 9    . # # # # # # # .
10    . . # # # # # . .
11    . . . # # # . . .
12    . . . . ⇩ . . . .
```

### 2. Obstacle koordinatları

- **Camera (1x1):** `E3` — üretim alanının tam ortası, tüm power-up trafiğini görür
- **Laser #1 (1x2):** `A6`–B6 · **Laser #2 (1x2):** `H6`–I6
- **Armadillo (1x1):** `E5` — Snitch Block'un tam üstünde, iki yanı buzlu cepte
- **Snitch Block (2x2):** `D6` (D6-E7) — **Armadillo'nun iniş sütununu fiziksel olarak tıkar**
- **Armadillo çıkışı:** `E12`
- **Ice Block (32 adet):** D5, F5 (2), C6, F6, G6 (3), B7, C7, F7, G7, H7 (5), B8–H8 (7), B9–H9 (7), C10–G10 (5), D11–F11 (3)

### 3. Açık / kapalı bölgeler

- **Açık:** A1–I4 tam üretim alanı; A7-A8 ve I7-I8 yan kanalları
- **Kapalı:** Armadillo cebi (E5, iki yanı buz, altı Snitch Block); tüm alt huni (satır 8-11); lazer arkasındaki A/B ve H/I omuzları
- **Kritik yapı:** Armadillo'nun `E5 → E12` iniş hattı üzerinde sırasıyla **Snitch Block (E6-E7)** → E8, E9, E10, E11 buzları var. Snitch Block yok edilmeden Armadillo **hiç hareket edemez**.

### 4. Hedefler

- 1 Camera yok et
- 2 Laser yok et
- 1 Snitch Block tamamla
- 1 Armadillo'yu `E12` çıkışına indir
- 32 Ice Block kır

### 5. Beklenen çözüm sırası

1. **Camera'yı yok et** (4 power-up vuruşu, ≈8-9 hamle). Bu yapılmadan üretilen hiçbir Snitch güvenli değil.
2. Sol ve sağ Laser'ları temizle → yan kanallar (A7-A8, I7-I8) açılır, üretim alanı alt board'a bağlanır.
3. Alt huninin üst kısmını (satır 8-9) roket/TNT ile aç — Armadillo'nun ineceği koridoru **önceden hazırla**.
4. **Şimdi** Snitch Block'un son yuvasını doldur.
5. Çıkan 4 Snitch → E sütunundaki kalan buzlar + yan buz kümeleri → iniş hattı tamamen açılır.
6. Blok yok olduğu anda Armadillo E5'ten düşmeye başlar.
7. Armadillo'yu E12'ye indir; kalan buz hedefini kapat.

### 6. Neden adil ama zor

- **Tek bir doğru sıra var ama hepsi görünür:** Camera üstte, Laser'lar ortada, Snitch Block merkezde, Armadillo en altta. Board dikey olarak zaten öncelik sırasını çiziyor.
- Snitch Block burada **hem engel hem anahtar**: Armadillo'nun yolunu o tıkıyor, o açıyor. Oyuncu bu ilişkiyi bir kez gördüğünde çözüm mantıklı hâle geliyor.
- Ceza asimetrik ve öğretici: son yuva erken doldurulursa 4 Snitch hâlâ ayakta olan Camera ve Laser'lara gider, iniş koridoru açılmaz, Armadillo 30+ hamlede E12'ye ulaşamaz.
- 34 hamle bütçesi: Camera ≈9, Laser'lar ≈8, koridor hazırlığı ≈7, son Snitch ≈3, Armadillo inişi ≈5 → **toplam ≈32**, 2 hamle tolerans. Dar ama matematiksel olarak açık.

### 7. Snitch Block başlangıç kombinasyonu

`[beyaz] [sarı] / [gri] [boş]` — 3 dolu, **1 boş**. Tek Snitch'le aktive edilebilir; asıl zorluk üretim değil **zamanlama**.

### 8. Tamamlanınca çıkan 4 Snitch — öncelik

1. `E8` (iniş hattının ilk buzu)
2. `E9`
3. `E10`
4. `E11` — dördü birlikte Armadillo'nun sütununu tam olarak temizler

> Camera veya Laser hâlâ ayaktaysa öncelik listesi bozulur: Snitch'ler sayaçlı hedeflere yönelir, E sütunu açılmaz. Bölümün tüm cezası bu tek kuralda toplanıyor.

### 9. Playtest riski + dengeleme

- **Risk 1:** Oyuncu Armadillo'ya erken odaklanır, alt buzu kırmaya çalışır, hamle yakar. → Armadillo'nun üstünde Snitch Block dururken Armadillo'ya yapılan vuruşlarda görsel "kilitli" geri bildirimi verin.
- **Risk 2:** Son yuva tek Snitch istediği için kaza riski çok yüksek. → Kutunun üzerinde belirgin "3/4" sayacı; Camera aktifken kutuya yaklaşan Snitch'te farklı renkte uyarı efekti.
- **Dengeleme kolu:** Fail oranı çok yüksekse (>%70) hamle 34 → 36 ve Camera'yı 3 vuruşa indirin. Kolay gelirse E8-E11 buzlarını 2 katmana çıkarın — bu durumda 4 Snitch tek başına yetmez, oyuncu 1 roket daha harcamak zorunda kalır.

---

# 7. Bölümler Arası İlerleme Kontrolü

| # | Ders | Snitch Block başlangıcı | Yeni obstacle | Hamle | Zorluk |
|---|---|---|---|---|---|
| 1 | Mekanik nedir | 0/4 dolu | — | 24 | Kolay–Orta |
| 2 | Önce tehdidi sustur | 1/4 dolu | Camera | 27 | Orta |
| 3 | Ödülü doğru zamanda kullan | 2/4 dolu | Laser, Bulb Box | 29 | Orta–Zor |
| 4 | Zincirleme sıra kurma | 2/4 + 1/4 (iki blok) | Central Machine | 31 | Zor |
| 5 | Tüm sistemin senkronu | 3/4 dolu | Armadillo | 34 | Çok Zor |

**Tasarım tutarlılığı:**
- Kutu doluluğu arttıkça hata payı azalıyor → zorluk obstacle sayısıyla değil **zamanlama hassasiyetiyle** artıyor.
- Her bölümde en az bir tam açık üretim alanı var → başlangıç shuffle riski sıfır.
- Snitch Block hiçbir bölümde tek başına yeterli değil; her seferinde en az 2 mevcut obstacle'la birlikte çalışıyor.
- Renk kısıtı hiçbir bölümde yok — karışık kombinasyon her yerde geçerli, bu yüzden mekanik "renk toplama" görevine dönüşmüyor.

---

# 8. Doğrulanması Gereken Varsayımlar

Aşağıdakiler dokümanda tanımlı değildi, tasarım için varsayıldı — sunum öncesi netleştirin:

- **Central Machine vuruş sayısı:** 3 kabul edildi (dokümanda belirtilmemiş).
- **Camera'nın görüş alanı:** tüm board mu, belirli yarıçap mı? Bölüm 2 ve 5 tasarımı "geniş alan" varsayımına dayanıyor.
- **Laser'ın hücre kaplaması:** 1x2 kabul edildi; tek hücreyse koridor girişleri sızdırır ve Bölüm 3 zayıflar.
- **Snitch power-up üretim maliyeti:** 4'lü eşleşme varsayıldı; oyunda farklı bir üretim koşulu varsa tüm hamle bütçeleri yeniden hesaplanmalı.
- **Armadillo iniş davranışı:** yer çekimiyle mi düşüyor, hamle başına 1 hücre mi? Bölüm 5'in son 5 hamlesi buna göre değişir.
