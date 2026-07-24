// Oyun döngüsü: hamle işleme, çözümleme, Armadillo hareketi, kazanma/kaybetme.

const Game = {
  state: null,
  busy: false,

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
    // Başlangıçta hazır eşleşme olmasın diye değil, ölü board olmasın diye kontrol.
    let guard = 0;
    while (!Board.hasAnyMove(this.state) && guard++ < 20) Board.shuffle(this.state);
    this.busy = false;
    return this.state;
  },

  restart() {
    return this.start(this.state ? this.state.levelIndex : 0);
  },

  tap(r, c) {
    const state = this.state;
    if (!state || state.status !== 'playing' || this.busy) return null;
    const cell = Board.at(state, r, c);
    if (!Board.isFreeTile(cell)) return null;

    const events = [];
    state.chainDepth = 0;

    if (cell.tile.power) {
      PowerUps.activate(state, r, c, events);
    } else {
      const group = Board.findGroup(state, r, c);
      if (group.length < 2) return null;
      const color = cell.tile.color;
      for (const [gr, gc] of group) {
        state.grid[gr][gc].tile = null;
        events.push({ type: 'clear', r: gr, c: gc });
      }
      Obstacles.splash(state, group, events);
      const power = PowerUps.kindForSize(group.length);
      if (power) PowerUps.spawn(state, r, c, power, color);
    }

    state.moves -= 1;
    this.resolve(events);
    return events;
  },

  resolve(events) {
    const state = this.state;
    Board.settle(state);
    this.stepArmadillo(state, events);
    Board.settle(state);
    if (!Board.hasAnyMove(state)) {
      Board.shuffle(state);
      events.push({ type: 'shuffle' });
    }
    this.checkEnd();
  },

  // Armadillo, altındaki hücre boşaldıkça E sütununda aşağı iner.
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
