// Power-up üretimi, patlatılması ve kombinasyonları.
//
//   🚀 Roket  — satırın/sütunun tamamını süpürür, hücre başına 1 hasar
//   💣 Bomba  — küçük yarıçap, hücre başına 2 hasar
//   🌈 Renk   — board'daki tek rengin tamamını temizler, en etkili olan
//
// Bir patlamada bir obstacle, kaç hücresi kapsanırsa kapsansın **1 vuruş** yer.
// Dokümanın "kamera 4 power-up vuruşu" gibi sayıları böylece birebir karşılanıyor.

const PowerUps = {
  spawn(state, r, c, kind, color, dir) {
    const cell = Board.at(state, r, c);
    if (!cell || cell.type !== 'cell' || cell.ice > 0 || cell.entity) return;
    cell.tile = makeTile(color);
    cell.tile.power = kind;
    if (kind === 'rocket') cell.tile.dir = dir || 'h';
  },

  // Tek patlama kapsamı: aynı obstacle'ı ikinci kez vurmayı engeller.
  blast(state, fn) {
    const prev = state.blastHit;
    state.blastHit = new Set();
    fn();
    state.blastHit = prev;
  },

  // Zincirleme patlamalarda sonsuz döngüyü engelleyen sayaç.
  queue(state, r, c, events) {
    if (state.chainDepth > 12) return;
    this.activate(state, r, c, events);
  },

  activate(state, r, c, events, targetColor) {
    const cell = Board.at(state, r, c);
    if (!cell || !cell.tile || !cell.tile.power) return false;
    const kind = cell.tile.power;
    const dir = cell.tile.dir;
    cell.tile = null;
    state.chainDepth++;
    events.push({ type: 'blast', kind, r, c, dir });

    const self = this;
    this.blast(state, function () {
      if (kind === 'rocket') {
        self.fireLine(state, r, c, dir, CONFIG.rocketDamage, events);
      } else if (kind === 'bomb') {
        self.fireBomb(state, r, c, CONFIG.bombRadius, CONFIG.bombDamage, events);
      } else if (kind === 'color') {
        self.fireColor(state, targetColor || self.dominantColor(state), CONFIG.colorDamage, events);
      }
    });

    state.chainDepth--;
    return true;
  },

  // İki power-up yan yana takas edilirse birleşirler; etki belirgin şekilde büyür.
  combo(state, r1, c1, r2, c2, events) {
    const a = Board.at(state, r1, c1);
    const b = Board.at(state, r2, c2);
    const ka = a.tile.power;
    const kb = b.tile.power;
    a.tile = null;
    b.tile = null;
    state.chainDepth++;
    events.push({ type: 'combo', kinds: [ka, kb], r: r1, c: c1 });

    const key = [ka, kb].sort().join('+');
    const self = this;
    this.blast(state, function () {
      if (key === 'rocket+rocket') {
        // Artı: satır + sütun
        self.fireLine(state, r1, c1, 'h', 1, events);
        self.fireLine(state, r1, c1, 'v', 1, events);
      } else if (key === 'bomb+rocket') {
        // Üç satır + üç sütun
        for (let d = -1; d <= 1; d++) {
          self.fireLine(state, r1 + d, c1, 'h', 1, events);
          self.fireLine(state, r1, c1 + d, 'v', 1, events);
        }
      } else if (key === 'bomb+bomb') {
        self.fireBomb(state, r1, c1, CONFIG.bombRadius + 2, CONFIG.bombDamage, events);
      } else if (key === 'color+rocket') {
        // O rengin tamamı gider, sonra her biri kendi satırını süpürür.
        const color = self.dominantColor(state);
        const rows = self.fireColor(state, color, 1, events);
        for (const row of rows) self.fireLine(state, row, c1, 'h', 1, events);
      } else if (key === 'bomb+color') {
        const color = self.dominantColor(state);
        const cells = self.colorCells(state, color);
        self.fireColor(state, color, CONFIG.bombDamage, events);
        for (const [rr, cc] of cells.slice(0, 6)) self.fireBomb(state, rr, cc, 1, CONFIG.bombDamage, events);
      } else if (key === 'color+color') {
        // Board'un tamamı
        for (let rr = 0; rr < state.rows; rr++) {
          for (let cc = 0; cc < state.cols; cc++) Obstacles.hitCell(state, rr, cc, events, 1);
        }
      }
    });

    state.chainDepth--;
  },

  fireLine(state, r, c, dir, dmg, events) {
    if (dir === 'v') {
      for (let rr = 0; rr < state.rows; rr++) Obstacles.hitCell(state, rr, c, events, dmg);
    } else {
      for (let cc = 0; cc < state.cols; cc++) Obstacles.hitCell(state, r, cc, events, dmg);
    }
  },

  fireBomb(state, r, c, radius, dmg, events) {
    for (let rr = r - radius; rr <= r + radius; rr++) {
      for (let cc = c - radius; cc <= c + radius; cc++) {
        if (Math.abs(rr - r) + Math.abs(cc - c) > radius) continue;
        Obstacles.hitCell(state, rr, cc, events, dmg);
      }
    }
  },

  colorCells(state, color) {
    const cells = [];
    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        const cell = state.grid[r][c];
        if (Board.isMatchable(cell) && cell.tile.color === color) cells.push([r, c]);
      }
    }
    return cells;
  },

  // Tek rengin tamamını temizler; temizlenen hücrelerin komşusundaki engeller
  // de hasar alır. Etkilenen satırların listesini döner (kombo için).
  fireColor(state, color, dmg, events) {
    const cells = this.colorCells(state, color);
    const rows = new Set();
    for (const [r, c] of cells) {
      state.grid[r][c].tile = null;
      rows.add(r);
      events.push({ type: 'clear', r, c });
    }
    Obstacles.splash(state, cells, events, { entities: true, damage: dmg });
    return Array.from(rows);
  },

  dominantColor(state) {
    const counts = {};
    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        const cell = state.grid[r][c];
        if (!Board.isMatchable(cell)) continue;
        counts[cell.tile.color] = (counts[cell.tile.color] || 0) + 1;
      }
    }
    let best = CONFIG.colors[0];
    for (const k of Object.keys(counts)) if (counts[k] > (counts[best] || 0)) best = k;
    return best;
  },
};
