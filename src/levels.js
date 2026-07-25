// Bölüm tanımları — snitch_block_5_bolum_tasarimi.md dokümanının birebir karşılığı.
//
// layout karakterleri:
//   '.' board dışı · 'o' normal tile · '#' 1 katman buz · '=' 2 katman buz
//   'S' Snitch Block · 'C' Curtain · 'B' Colored Bulb Box · 'K' Camera
//   'L' Laser · 'M' Central Machine · 'A' Armadillo · 'X' Armadillo çıkışı
//
// entities listesi çok hücreli obstacle'ların gerçek sınırlarını verir
// (layout sadece hücre tipini söyler, kimin kime ait olduğunu değil).

const LEVELS = [
  {
    id: 1,
    name: 'Bölüm 1',
    subtitle: 'Snitch Eğitimi',
    lesson: 'Mekanik nedir',
    moves: 24,
    difficulty: 'Kolay–Orta',
    // Dokümandaki 8x9 board referans bölümlere göre seyrek kalıyordu:
    // 9x11'e büyütüldü, buz kütlesi kalınlaştı, perdeler 1x2 yerine 2x2 oldu
    // ve siluete basamak verildi.
    layout: [
      '.ooooooo.',
      'ooooooooo',
      'ooooooooo',
      'ooooooooo',
      'ooooooooo',
      'o#######o',
      'o#######o',
      'o##SS##oo',
      'o##SS##oo',
      '.CC###CC.',
      '.CC###CC.',
    ],
    entities: [
      { kind: 'snitchBlock', r: 7, c: 3, w: 2, h: 2, slots: [null, null, null, null] },
      { kind: 'curtain', r: 9, c: 1, w: 2, h: 2, reward: 'sarı bulb ×2' },
      { kind: 'curtain', r: 9, c: 6, w: 2, h: 2, reward: 'sarı bulb ×2' },
    ],
    goals: { snitchBlock: 1, ice: 24, curtain: 2 },
    // Kutu patlayınca çıkan 4 Snitch'in hedef sırası (doküman §8).
    snitchPriority: [
      { r: 9, c: 1 }, { r: 9, c: 6 }, { r: 9, c: 4 }, { r: 5, c: 1 },
    ],
  },

  {
    id: 2,
    name: 'Bölüm 2',
    subtitle: 'Önce Kamerayı Sustur',
    lesson: 'Önce tehdidi sustur',
    moves: 27,
    difficulty: 'Orta',
    // Dokümandaki üretim alanları 3 sütundu; yatay roket 4'lü dizi istediği için
    // kamerayı vurmak imkânsız kalıyordu. Alanlar 4 sütuna çıkarıldı, kamera cebi
    // tek sütuna indi — "iki ayrı üretim alanı + ortada kamera cebi" kurgusu aynı.
    layout: [
      'oooo.oooo',
      'ooooKoooo',
      'oooo.oooo',
      'oooo.oooo',
      'oo#####oo',
      'o#######o',
      'o##SS##oo',
      'o##SS##oo',
      '.#######.',
      '.BB###BB.',
      '.BB###BB.',
    ],
    entities: [
      { kind: 'camera', r: 1, c: 4, w: 1, h: 1 },
      { kind: 'snitchBlock', r: 6, c: 3, w: 2, h: 2, slots: ['white', null, null, null] },
      { kind: 'bulbBox', r: 9, c: 1, w: 2, h: 2, reward: '2 sarı + 2 yeşil' },
      { kind: 'bulbBox', r: 9, c: 6, w: 2, h: 2, reward: '4 sarı' },
    ],
    goals: { camera: 1, snitchBlock: 1, ice: 28 },
    snitchPriority: [
      { r: 9, c: 1 }, { r: 9, c: 6 }, { r: 8, c: 1 }, { r: 9, c: 4 },
    ],
  },

  {
    id: 3,
    name: 'Bölüm 3',
    subtitle: 'Lazer Koridoru',
    lesson: 'Ödülü doğru zamanda kullan',
    moves: 29,
    difficulty: 'Orta–Zor',
    layout: [
      'ooooooooo',
      'ooooooooo',
      'ooooooooo',
      'ooooooooo',
      'ooo###ooo',
      'oo.###.oo',
      'LL.###.LL',
      '##.SS#.##',
      'BB.SS#.BB',
      'BB.###.BB',
      'BB.###.BB',
      'BB.###.BB',
    ],
    entities: [
      { kind: 'laser', r: 6, c: 0, w: 2, h: 1 },
      { kind: 'laser', r: 6, c: 7, w: 2, h: 1 },
      { kind: 'snitchBlock', r: 7, c: 3, w: 2, h: 2, slots: ['gray', 'yellow', null, null] },
      { kind: 'bulbBox', r: 8, c: 0, w: 2, h: 2, reward: '4 beyaz' },
      { kind: 'bulbBox', r: 10, c: 0, w: 2, h: 2, reward: '2 sarı + 2 yeşil' },
      { kind: 'bulbBox', r: 8, c: 7, w: 2, h: 2, reward: '4 sarı' },
      { kind: 'bulbBox', r: 10, c: 7, w: 2, h: 2, reward: '2 mavi + 2 kırmızı' },
    ],
    goals: { laser: 2, snitchBlock: 1, bulbBox: 4 },
    snitchPriority: [
      { r: 8, c: 0 }, { r: 10, c: 0 }, { r: 8, c: 7 }, { r: 10, c: 7 },
    ],
    note: 'Dokümandaki A11 kutusu 12. satıra taşıyordu; alt sıra kutu olarak tamamlandı.',
  },

  {
    id: 4,
    name: 'Bölüm 4',
    subtitle: 'Merkezdeki Makine',
    lesson: 'Zincirleme sıra kurma',
    moves: 31,
    difficulty: 'Zor',
    layout: [
      'ooooooooo',
      'ooooooooo',
      'ooooooooo',
      'ooooooooo',
      'oo#####oo',
      'SS#MMM#SS',
      'SS#MMM#SS',
      'o##MMM==o',
      'oCC###CCo',
      'oCC###CCo',
      '..#####..',
    ],
    entities: [
      { kind: 'machine', r: 5, c: 3, w: 3, h: 3 },
      { kind: 'snitchBlock', r: 5, c: 0, w: 2, h: 2, slots: ['gray', 'white', null, null] },
      { kind: 'snitchBlock', r: 5, c: 7, w: 2, h: 2, slots: ['yellow', null, null, null] },
      { kind: 'curtain', r: 8, c: 1, w: 2, h: 2, reward: 'gizli bulb box' },
      { kind: 'curtain', r: 8, c: 6, w: 2, h: 2, reward: 'gizli bulb box' },
    ],
    goals: { machine: 1, snitchBlock: 2, curtain: 2, ice: 24 },
    snitchPriority: [
      { r: 8, c: 1 }, { r: 7, c: 6 }, { r: 7, c: 7 }, { r: 10, c: 2 },
      { r: 8, c: 6 }, { r: 8, c: 3 }, { r: 9, c: 3 }, { r: 10, c: 4 },
    ],
  },

  {
    id: 5,
    name: 'Bölüm 5',
    subtitle: "Armadillo'yu En Sona Bırak",
    lesson: 'Tüm sistemin senkronu',
    moves: 34,
    difficulty: 'Çok Zor',
    layout: [
      'ooooooooo',
      'ooooooooo',
      'ooooKoooo',
      'ooooooooo',
      'ooo#A#ooo',
      'LL#SS##LL',
      'o##SS###o',
      'o#######o',
      '.#######.',
      '..#####..',
      '...###...',
      '....X....',
    ],
    entities: [
      { kind: 'camera', r: 2, c: 4, w: 1, h: 1 },
      { kind: 'laser', r: 5, c: 0, w: 2, h: 1 },
      { kind: 'laser', r: 5, c: 7, w: 2, h: 1 },
      { kind: 'armadillo', r: 4, c: 4, w: 1, h: 1 },
      { kind: 'snitchBlock', r: 5, c: 3, w: 2, h: 2, slots: ['white', 'yellow', 'gray', null] },
      { kind: 'exit', r: 11, c: 4, w: 1, h: 1 },
    ],
    goals: { camera: 1, laser: 2, snitchBlock: 1, armadillo: 1, ice: 32 },
    snitchPriority: [
      { r: 7, c: 4 }, { r: 8, c: 4 }, { r: 9, c: 4 }, { r: 10, c: 4 },
    ],
  },
];

const GOAL_LABELS = {
  snitchBlock: 'Snitch Block',
  ice: 'Buz',
  curtain: 'Perde',
  camera: 'Kamera',
  laser: 'Lazer',
  bulbBox: 'Bulb Box',
  machine: 'Makine',
  armadillo: 'Armadillo',
};
