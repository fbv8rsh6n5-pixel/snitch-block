// Oyun döngüsü: takas (swap) hamlesi, zincirleme eşleşmeler, Armadillo hareketi,
// kazanma/kaybetme.

const Game = {
  state: null,
  busy: false,

  start(levelIndex) {
    this.busy = false;
    const level = LEVELS[levelIndex];
    const built = Board.build(level);
    this.state = {
      levelIndex,
      level,
      grid: built.grid,
      rows: built.rows,
      cols: built.cols,
      moves: level.moves,
      progress: {},
      entities: [],
      chainDepth: 0,
      status: 'playing',
    };
    Obstacles.place(this.state, level);
    Board.settle(this.state);
    Board.removeInitialMatches(this.state);
    this.ensurePlayable();
    return this.state;
  },

  restart() {
    return this.start(this.state ? this.state.levelIndex : 0);
  },

  ensurePlayable() {
    let guard = 0;
    while (!Board.hasAnyMove(this.state) && guard++ < 30) {
      Board.shuffle(this.state);
      Board.removeInitialMatches(this.state);
    }
  },

  // Komşu iki tile'ı takas eder. Eşleşme doğmuyorsa takas geri alınır ve
  // hamle harcanmaz.
  swap(r1, c1, r2, c2) {
    const state = this.state;
    if (!state || state.status !== 'playing' || this.busy) return null;
    if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return null;

    const a = Board.at(state, r1, c1);
    const b = Board.at(state, r2, c2);
    if (!Board.isFreeTile(a) || !Board.isFreeTile(b)) return null;

    // İki power-up yan yana gelirse birleşirler.
    if (a.tile.power && b.tile.power) {
      const events = [{ type: 'swap', from: [r1, c1], to: [r2, c2] }];
      state.chainDepth = 0;
      PowerUps.combo(state, r1, c1, r2, c2, events);
      return this.spend(events);
    }
    // Renk temizleyiciyi normal bir taşla takas etmek o rengi hedefler.
    if (a.tile.power === 'color') return this.activate(r1, c1, b.tile.color);
    if (b.tile.power === 'color') return this.activate(r2, c2, a.tile.color);
    // Power-up'ı sürüklemek onu patlatır.
    if (a.tile.power) return this.activate(r1, c1);
    if (b.tile.power) return this.activate(r2, c2);

    const tmp = a.tile; a.tile = b.tile; b.tile = tmp;

    const matches = Board.findMatches(state);
    if (!matches.length) {
      const back = a.tile; a.tile = b.tile; b.tile = back;
      return { invalid: true, events: [], from: [r1, c1], to: [r2, c2] };
    }

    // Patlatmayı bir sonraki kareye erteliyoruz: önce takas kayarak çizilsin,
    // taşlar sonra patlasın. Match Villains'teki his bu sıradan geliyor.
    state.pendingPreferred = [[r1, c1], [r2, c2]];
    return this.spend([{ type: 'swap', from: [r1, c1], to: [r2, c2] }]);
  },

  // Bir power-up'a tıklamak onu patlatır ve 1 hamle harcar.
  activate(r, c, targetColor) {
    const state = this.state;
    if (!state || state.status !== 'playing' || this.busy) return null;
    const cell = Board.at(state, r, c);
    if (!Board.isFreeTile(cell) || !cell.tile.power) return null;

    const events = [];
    state.chainDepth = 0;
    PowerUps.activate(state, r, c, events, targetColor);
    return this.spend(events);
  },

  // Booster'lar hamle harcamaz (Match Villains'te de harcamıyor).
  // Dönüş null ise booster o hücreye uygulanamaz.
  useBooster(kind, r, c) {
    const state = this.state;
    if (!state || state.status !== 'playing' || this.busy) return null;
    const cell = Board.at(state, r, c);
    if (!cell || cell.type === 'void') return null;

    const events = [];
    state.chainDepth = 0;

    if (kind === 'hammer') {
      // Tek hücre: taşı kırar ya da engele 1 vuruş verir.
      if (!cell.tile && !cell.ice && !cell.entity) return null;
      PowerUps.blast(state, function () {
        Obstacles.hitCell(state, r, c, events, 1);
      });
    } else if (kind === 'rocket' || kind === 'bomb') {
      // Seçilen boş tile hücresine power-up koyup patlatır.
      if (!Board.isFreeTile(cell) || cell.tile.power) return null;
      PowerUps.spawn(state, r, c, kind, cell.tile.color, 'h');
      PowerUps.activate(state, r, c, events);
    } else {
      return null;
    }

    this.busy = true;
    return { invalid: false, events };
  },

  // Hamleyi düşer ve çözümleme adımlarını başlatır. Adımları UI sürer
  // (settleStep / matchStep / finishMove), böylece düşme ve zincirler görünür.
  spend(events) {
    this.state.moves -= 1;
    this.busy = true;
    return { invalid: false, events };
  },

  // Eşleşen grupları patlatır, komşu engellere hasar verir, power-up üretir.
  consume(matches, events, preferred) {
    const state = this.state;
    for (const group of matches) {
      const power = Board.powerForGroup(group);
      let spawnAt = null;
      if (power) {
        const key = (p) => p[0] + ',' + p[1];
        const inGroup = new Set(group.cells.map(key));
        spawnAt = (preferred || []).find((p) => inGroup.has(key(p))) ||
          group.cells[Math.floor(group.cells.length / 2)];
      }

      for (const [r, c] of group.cells) {
        state.grid[r][c].tile = null;
        events.push({ type: 'clear', r, c });
      }
      Obstacles.splash(state, group.cells, events);
      if (power) {
        PowerUps.spawn(state, spawnAt[0], spawnAt[1], power, null, Board.rocketDir(group));
        events.push({ type: 'spawn', kind: power, r: spawnAt[0], c: spawnAt[1] });
      }
    }
  },

  // --- Çözümleme adımları ------------------------------------------------
  // Bir hamle şu döngüyle çözülür ve her adım ayrı bir kare olarak çizilir:
  //   settleStep → matchStep → settleStep → ... → finishMove

  // Taşları düşür, üstten besle, Armadillo'yu indir. Bir şey kıpırdadıysa true.
  settleStep(events) {
    const state = this.state;
    const moved = Board.settle(state);
    const before = events.length;
    this.stepArmadillo(state, events);
    const armadilloMoved = events.length > before;
    if (armadilloMoved) Board.settle(state);
    return moved || armadilloMoved;
  },

  // Oluşan eşleşmeleri patlatır. Zincirler ek hamle yakmaz.
  matchStep(events) {
    const state = this.state;
    const matches = Board.findMatches(state);
    if (!matches.length) return false;
    // İlk patlamada power-up, oyuncunun oynadığı hücrede doğar.
    const preferred = state.pendingPreferred || [];
    state.pendingPreferred = null;
    events.push({ type: preferred.length ? 'match' : 'cascade' });
    this.consume(matches, events, preferred);
    return true;
  },

  // Hamlenin sonu: oynanabilirlik kontrolü ve kazanma/kaybetme.
  finishMove(events) {
    if (!Board.hasAnyMove(this.state)) {
      this.ensurePlayable();
      events.push({ type: 'shuffle' });
    }
    this.checkEnd();
    this.busy = false;
  },

  // Adımları tek seferde tüketir (bot ve testler için).
  resolveAll(events) {
    let guard = 0;
    while (guard++ < 200) {
      if (this.settleStep(events)) continue;
      if (this.matchStep(events)) continue;
      break;
    }
    this.finishMove(events);
  },

  // Armadillo, altındaki hücre boşaldıkça sütununda aşağı iner.
  stepArmadillo(state, events) {
    const armadillos = Obstacles.alive(state, 'armadillo');
    for (const a of armadillos) {
      let guard = 0;
      while (guard++ < 40) {
        const below = Board.at(state, a.r + 1, a.c);
        if (!below) break;
        const blocked = below.type === 'void' || below.ice > 0 || (below.entity && below.entity !== a.id);
        if (blocked) break;

        const cur = Board.at(state, a.r, a.c);
        cur.entity = null;
        if (cur.type === 'cell' && !cur.tile) cur.tile = makeTile();

        a.r += 1;
        a.cells = [[a.r, a.c]];
        below.tile = null;
        below.entity = a.id;
        events.push({ type: 'armadillo', r: a.r, c: a.c });

        if (below.exit) {
          a.alive = false;
          below.entity = null;
          state.progress.armadillo = (state.progress.armadillo || 0) + 1;
          events.push({ type: 'destroy', id: a.id, kind: 'armadillo' });
          break;
        }
      }
    }
  },

  goalsMet() {
    const { level, progress } = this.state;
    return Object.keys(level.goals).every((k) => (progress[k] || 0) >= level.goals[k]);
  },

  checkEnd() {
    const state = this.state;
    if (state.status !== 'playing') return;
    if (this.goalsMet()) {
      state.status = 'won';
    } else if (state.moves <= 0) {
      state.moves = 0;
      state.status = 'lost';
    }
  },
};
