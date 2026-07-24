// Oyun genelinde sabitler. Tasarım dokümanındaki "doğrulanması gereken
// varsayımlar" bölümü burada tek noktadan ayarlanabilir hâlde tutuluyor.
const CONFIG = {
  colors: ['red', 'blue', 'green', 'yellow'],

  // Grup boyutu -> üretilen power-up (doküman §8: "Snitch üretim maliyeti 4'lü eşleşme").
  powerupThresholds: {
    snitch: 4,
    rocket: 5,
    tnt: 7,
  },

  // Obstacle dayanıklılıkları (power-up vuruşu cinsinden).
  hp: {
    camera: 4,        // §8: 4 vuruş varsayıldı
    laser: 3,
    machine: 3,       // §8: 3 vuruş varsayıldı
    bulbBox: 3,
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
