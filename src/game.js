// Oyun döngüsü: takas (swap) hamlesi, zincirleme eşleşmeler, Armadillo hareketi,
// kazanma/kaybetme.

const Game = {
  state: null,

  start(levelIndex) {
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
    if (!state || state.status !== 'playing') return null;
    if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return null;

    const a = Board.at(state, r1, c1);
    const b = Board.at(state, r2, c2);
    if (!Board.isFreeTile(a) || !Board.isFreeTile(b)) return null;

    // Power-up'ı sürüklemek onu patlatır.
    if (a.tile.power) return this.activate(r1, c1);
    if (b.tile.power) return this.activate(r2, c2);

    const tmp = a.tile; a.tile = b.tile; b.tile = tmp;

    const matches = Board.findMatches(state);
    if (!matches.length) {
      const back = a.tile; a.tile = b.tile; b.tile = back;
      return { invalid: true, events: [], from: [r1, c1], to: [r2, c2] };
    }

    const events = [{ type: 'swap', from: [r1, c1], to: [r2, c2] }];
    state.chainDepth = 0;
    this.consume(matches, events, [[r1, c1], [r2, c2]]);
    state.moves -= 1;
    this.resolve(events);
    return { invalid: false, events };
  },

  // Bir power-up'a tıklamak onu patlatır ve 1 hamle harcar.
  activate(r, c) {
    const state = this.state;
    if (!state || state.status !== 'playing') return null;
    const cell = Board.at(state, r, c);
    if (!Board.isFreeTile(cell) || !cell.tile.power) return null;

    const events = [];
    state.chainDepth = 0;
    PowerUps.activate(state, r, c, events);
    state.moves -= 1;
    this.resolve(events);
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

  // Düşme + besleme + zincirleme eşleşmeler. Zincirler ek hamle yakmaz.
  resolve(events) {
    const state = this.state;
    let guard = 0;
    while (guard++ < 40) {
      Board.settle(state);
      const matches = Board.findMatches(state);
      if (!matches.length) break;
      events.push({ type: 'cascade' });
      this.consume(matches, events, []);
    }

    Board.settle(state);
    this.stepArmadillo(state, events);
    Board.settle(state);
    Board.removeInitialMatches(state);

    if (!Board.hasAnyMove(state)) {
      this.ensurePlayable();
      events.push({ type: 'shuffle' });
    }
    this.checkEnd();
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
