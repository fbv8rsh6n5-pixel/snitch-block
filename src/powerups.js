// Power-up üretimi ve patlatılması.

const PowerUps = {
  kindForSize(size) {
    const t = CONFIG.powerupThresholds;
    if (size >= t.tnt) return 'tnt';
    if (size >= t.rocket) return 'rocket';
    if (size >= t.snitch) return 'snitch';
    return null;
  },

  spawn(state, r, c, kind, color) {
    const cell = Board.at(state, r, c);
    if (!cell || cell.type !== 'cell' || cell.ice > 0 || cell.entity) return;
    cell.tile = makeTile(color);
    cell.tile.power = kind;
    if (kind === 'rocket') cell.tile.dir = Math.random() < 0.5 ? 'h' : 'v';
  },

  // Zincirleme patlamalarda sonsuz döngüyü engelleyen sayaç.
  queue(state, r, c, events) {
    if (state.chainDepth > 12) return;
    this.activate(state, r, c, events);
  },

  activate(state, r, c, events) {
    const cell = Board.at(state, r, c);
    if (!cell || !cell.tile || !cell.tile.power) return false;
    const kind = cell.tile.power;
    const dir = cell.tile.dir;
    cell.tile = null;
    state.chainDepth++;
    events.push({ type: 'blast', kind, r, c, dir });

    if (kind === 'rocket') {
      if (dir === 'h') {
        for (let cc = 0; cc < state.cols; cc++) if (cc !== c) Obstacles.hitCell(state, r, cc, events);
      } else {
        for (let rr = 0; rr < state.rows; rr++) if (rr !== r) Obstacles.hitCell(state, rr, c, events);
      }
    } else if (kind === 'tnt') {
      const rad = CONFIG.tntRadius;
      for (let rr = r - rad; rr <= r + rad; rr++) {
        for (let cc = c - rad; cc <= c + rad; cc++) {
          if (rr === r && cc === c) continue;
          if (Math.abs(rr - r) + Math.abs(cc - c) > rad + 1) continue;
          Obstacles.hitCell(state, rr, cc, events);
        }
      }
    } else if (kind === 'snitch') {
      Snitch.launch(state, r, c, events);
    }

    state.chainDepth--;
    return true;
  },
};
