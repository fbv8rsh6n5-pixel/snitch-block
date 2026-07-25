// Oyun genelinde sabitler. Tasarım dokümanındaki "doğrulanması gereken
// varsayımlar" bölümü burada tek noktadan ayarlanabilir hâlde tutuluyor.
const CONFIG = {
  colors: ['red', 'blue', 'green', 'yellow'],

  // Eşleşme şekli -> üretilen power-up.
  //   3'lü          → sadece patlar
  //   4'lü dizi     → 🚀 Roket   (uzun hat, orta hasar)
  //   L / T kesişim → 💣 Bomba   (küçük yarıçap, yüksek hasar)
  //   5'li dizi     → 🌈 Renk temizleyici (board'daki tek rengin tamamı)
  matchRules: {
    rocketLen: 4,
    colorLen: 5,
  },

  rocketDamage: 1,
  bombRadius: 2,
  bombDamage: 2,
  colorDamage: 1,

  // Obstacle dayanıklılıkları (power-up vuruşu cinsinden).
  hp: {
    camera: 4,        // §8: 4 vuruş varsayıldı
    laser: 3,
    machine: 3,       // §8: 3 vuruş varsayıldı
    bulbBox: 2,       // 4 Snitch = 4 kutuya birer vuruş; kalanı roketle kapanır
    curtain: 1,       // perde normal patlamayla da açılır
  },

  // Snitch Block patlayınca kaç Snitch çıkar / kutunun kaç yuvası var.
  snitchesPerBlock: 4,

  // Animasyon süreleri (ms).
  timing: {
    clear: 130,
    fall: 110,
    fly: 320,
    chain: 60,
  },

};
