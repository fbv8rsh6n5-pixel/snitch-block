// Oyun genelinde sabitler. Tasarım dokümanındaki "doğrulanması gereken
// varsayımlar" bölümü burada tek noktadan ayarlanabilir hâlde tutuluyor.
const CONFIG = {
  colors: ['red', 'blue', 'green', 'yellow'],

  // Eşleşme şekli -> üretilen power-up.
  // Doküman §8 "Snitch üretim maliyeti 4'lü eşleşme" varsayımı burada karşılanıyor.
  //   3'lü          → sadece patlar
  //   4'lü dizi     → ✨ Snitch
  //   L / T kesişim → 🚀 Roket
  //   5+ dizi       → 💣 TNT
  matchRules: {
    snitchLen: 4,
    tntLen: 5,
  },

  // Obstacle dayanıklılıkları (power-up vuruşu cinsinden).
  hp: {
    camera: 4,        // §8: 4 vuruş varsayıldı
    laser: 3,
    machine: 3,       // §8: 3 vuruş varsayıldı
    bulbBox: 2,       // 4 Snitch = 4 kutuya birer vuruş; kalanı roketle kapanır
    curtain: 1,       // perde normal patlamayla da açılır
  },

  // Snitch Block patlayınca kaç Snitch çıkar.
  snitchesPerBlock: 4,

  // Animasyon süreleri (ms).
  timing: {
    clear: 130,
    fall: 110,
    fly: 320,
    chain: 60,
  },

  tntRadius: 2,
};
