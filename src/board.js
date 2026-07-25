// Board topolojisi: hücre ızgarası, yer çekimi, besleme ve grup bulma.

const BLOCKING_KINDS = ['snitchBlock', 'curtain', 'bulbBox', 'camera', 'laser', 'machine', 'armadillo'];

function makeCell(type) {
  return { type, ice: 0, tile: null, entity: null, exit: false };
}

function randomColor() {
  return CONFIG.colors[Math.floor(Math.random() * CONFIG.colors.length)];
}

function makeTile(color) {
  return { color: color || randomColor(), power: null, dir: null, id: Board.nextTileId++ };
}

const Board = {
  nextTileId: 1,

  build(level) {
    const rows = level.layout.length;
    const cols = level.layout[0].length;
    const grid = [];

    for (let r = 0; r < rows; r++) {
      const row = [];
      for (let c = 0; c < cols; c++) {
        const ch = level.layout[r][c];
        let cell;
        if (ch === '.') {
          cell = makeCell('void');
        } else {
          cell = makeCell('cell');
          if (ch === '#') cell.ice = 1;
          if (ch === '=') cell.ice = 2;
          if (ch === 'X') { cell.exit = true; }
          // Obstacle karakterlerinin altında tile yok; entity ataması ayrıca yapılır.
          const isObstacleChar = 'SCBKLMAX'.indexOf(ch) >= 0;
          if (!isObstacleChar) cell.tile = makeTile();
        }
        row.push(cell);
      }
      grid.push(row);
    }

    return { grid, rows, cols };
  },

  inside(state, r, c) {
    return r >= 0 && c >= 0 && r < state.rows && c < state.cols;
  },

  at(state, r, c) {
    return this.inside(state, r, c) ? state.grid[r][c] : null;
  },

  // Oynanabilir, üstünde engel olmayan tile.
  isFreeTile(cell) {
    return !!cell && cell.type === 'cell' && cell.ice === 0 && !cell.entity && !!cell.tile;
  },

  isEmptySlot(cell) {
    return !!cell && cell.type === 'cell' && cell.ice === 0 && !cell.entity && !cell.tile && !cell.exit;
  },

  // Eşleşmeye katılabilen tile: buzsuz, engelsiz ve power-up olmayan.
  isMatchable(cell) {
    return this.isFreeTile(cell) && !cell.tile.power;
  },

  sameColor(cell, color) {
    return this.isMatchable(cell) && cell.tile.color === color;
  },

  // Yatay ve dikey 3+ dizileri bulur; kesişen dizileri (L / T) tek gruba birleştirir.
  // Dönen her grup: { cells, maxH, maxV }.
  findMatches(state) {
    const runs = [];

    for (let r = 0; r < state.rows; r++) {
      let c = 0;
      while (c < state.cols) {
        const cell = state.grid[r][c];
        if (!this.isMatchable(cell)) { c++; continue; }
        let end = c + 1;
        while (end < state.cols && this.sameColor(state.grid[r][end], cell.tile.color)) end++;
        const len = end - c;
        if (len >= 3) {
          const cells = [];
          for (let i = c; i < end; i++) cells.push([r, i]);
          runs.push({ cells, dir: 'h', len });
        }
        c = end;
      }
    }

    for (let c = 0; c < state.cols; c++) {
      let r = 0;
      while (r < state.rows) {
        const cell = state.grid[r][c];
        if (!this.isMatchable(cell)) { r++; continue; }
        let end = r + 1;
        while (end < state.rows && this.sameColor(state.grid[end][c], cell.tile.color)) end++;
        const len = end - r;
        if (len >= 3) {
          const cells = [];
          for (let i = r; i < end; i++) cells.push([i, c]);
          runs.push({ cells, dir: 'v', len });
        }
        r = end;
      }
    }

    // Ortak hücresi olan dizileri birleştir.
    const groups = [];
    for (const run of runs) {
      const keys = run.cells.map(([r, c]) => r + ',' + c);
      const hit = groups.filter((g) => keys.some((k) => g.keys.has(k)));
      if (!hit.length) {
        groups.push({ keys: new Set(keys), maxH: run.dir === 'h' ? run.len : 0, maxV: run.dir === 'v' ? run.len : 0 });
        continue;
      }
      const target = hit[0];
      for (const k of keys) target.keys.add(k);
      target.maxH = Math.max(target.maxH, run.dir === 'h' ? run.len : 0);
      target.maxV = Math.max(target.maxV, run.dir === 'v' ? run.len : 0);
      for (let i = 1; i < hit.length; i++) {
        for (const k of hit[i].keys) target.keys.add(k);
        target.maxH = Math.max(target.maxH, hit[i].maxH);
        target.maxV = Math.max(target.maxV, hit[i].maxV);
        groups.splice(groups.indexOf(hit[i]), 1);
      }
    }

    return groups.map((g) => ({
      cells: Array.from(g.keys).map((k) => k.split(',').map(Number)),
      maxH: g.maxH,
      maxV: g.maxV,
    }));
  },

  powerForGroup(group) {
    const rules = CONFIG.matchRules;
    if (group.maxH >= rules.colorLen || group.maxV >= rules.colorLen) return 'color';
    if (group.maxH >= 3 && group.maxV >= 3) return 'bomb';
    if (group.maxH >= rules.rocketLen || group.maxV >= rules.rocketLen) return 'rocket';
    return null;
  },

  // Roket, eşleşmeye **dik** yönde ateş eder (çizgili şeker kuralı):
  // dikey dizi → yatay roket, yatay dizi → dikey roket.
  // Dar (3 sütunluk) üretim alanlarında yatay hat kurmanın tek yolu bu; yön
  // rastgele olmadığı için oyuncu kamerayı/lazeri vuracak hattı seçebiliyor.
  rocketDir(group) {
    return group.maxV >= group.maxH ? 'h' : 'v';
  },

  // İki komşu tile'ın yerini değiştirmek eşleşme doğuruyor mu?
  swapMakesMatch(state, r1, c1, r2, c2) {
    const a = this.at(state, r1, c1);
    const b = this.at(state, r2, c2);
    if (!this.isMatchable(a) || !this.isMatchable(b)) return false;
    const t = a.tile; a.tile = b.tile; b.tile = t;
    const found = this.findMatches(state).length > 0;
    const t2 = a.tile; a.tile = b.tile; b.tile = t2;
    return found;
  },

  // Board kurulurken ve shuffle sonrası hazır eşleşme kalmasın.
  removeInitialMatches(state) {
    let guard = 0;
    while (guard++ < 120) {
      const matches = this.findMatches(state);
      if (!matches.length) return;
      for (const g of matches) {
        for (const [r, c] of g.cells) {
          const cell = this.at(state, r, c);
          if (cell && cell.tile && !cell.tile.power) cell.tile.color = randomColor();
        }
      }
    }
  },

  // Bir kolondaki tile'ları bariyerler (void / buz / obstacle) arasındaki
  // segmentler hâlinde aşağı sıkıştırır.
  applyGravity(state) {
    let moved = false;
    for (let c = 0; c < state.cols; c++) {
      let writeRow = state.rows - 1;
      for (let r = state.rows - 1; r >= 0; r--) {
        const cell = state.grid[r][c];
        const isBarrier = cell.type === 'void' || cell.ice > 0 || cell.entity || cell.exit;
        if (isBarrier) {
          writeRow = r - 1;
          continue;
        }
        if (cell.tile) {
          if (writeRow !== r) {
            state.grid[writeRow][c].tile = cell.tile;
            cell.tile = null;
            moved = true;
          }
          writeRow--;
        }
      }
    }
    if (this.applyDiagonalFlow(state)) moved = true;
    return moved;
  },

  // Doğrudan üstü kapalı olan boş hücreler çapraz beslenir; aksi hâlde
  // Bölüm 3 gibi board'larda kolonlar ölü kalırdı.
  applyDiagonalFlow(state) {
    let moved = false;
    for (let r = state.rows - 1; r >= 0; r--) {
      for (let c = 0; c < state.cols; c++) {
        const cell = state.grid[r][c];
        if (!this.isEmptySlot(cell)) continue;
        const above = this.at(state, r - 1, c);
        const aboveOpen = above && above.type === 'cell' && above.ice === 0 && !above.entity;
        if (aboveOpen) continue; // normal yer çekimi halleder
        for (const dc of [-1, 1]) {
          const src = this.at(state, r - 1, c + dc);
          if (this.isFreeTile(src)) {
            cell.tile = src.tile;
            src.tile = null;
            moved = true;
            break;
          }
        }
      }
    }
    return moved;
  },

  // Üst satırdan yeni tile besler.
  refillTop(state) {
    let spawned = false;
    for (let c = 0; c < state.cols; c++) {
      const cell = state.grid[0][c];
      if (this.isEmptySlot(cell)) {
        cell.tile = makeTile();
        spawned = true;
      }
    }
    return spawned;
  },

  // Board durana kadar düşür + besle. Herhangi bir şey kıpırdadıysa true döner
  // (UI bunu "düşme karesi çiz" sinyali olarak kullanıyor).
  settle(state) {
    let guard = 0;
    let changed = true;
    let any = false;
    while (changed && guard++ < 200) {
      const moved = this.applyGravity(state);
      const spawned = this.refillTop(state);
      changed = moved || spawned;
      if (changed) any = true;
    }
    return any;
  },

  // Oynanabilir hamle: patlatılabilir bir power-up ya da eşleşme doğuran bir takas.
  hasAnyMove(state) {
    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        const cell = state.grid[r][c];
        if (this.isFreeTile(cell) && cell.tile.power) return true;
        if (this.swapMakesMatch(state, r, c, r, c + 1)) return true;
        if (this.swapMakesMatch(state, r, c, r + 1, c)) return true;
      }
    }
    return false;
  },

  shuffle(state) {
    const cells = [];
    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        const cell = state.grid[r][c];
        if (this.isFreeTile(cell) && !cell.tile.power) cells.push(cell);
      }
    }
    for (let i = cells.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = cells[i].tile.color;
      cells[i].tile.color = cells[j].tile.color;
      cells[j].tile.color = tmp;
    }
  },
};
