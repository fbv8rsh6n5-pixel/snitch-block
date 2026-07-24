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

  // Aynı renkli, birbirine dik komşu tile grubunu bulur.
  findGroup(state, r, c) {
    const start = this.at(state, r, c);
    if (!this.isFreeTile(start) || start.tile.power) return [];
    const color = start.tile.color;
    const seen = new Set([r + ',' + c]);
    const stack = [[r, c]];
    const group = [];

    while (stack.length) {
      const [cr, cc] = stack.pop();
      group.push([cr, cc]);
      const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      for (const [dr, dc] of dirs) {
        const nr = cr + dr, nc = cc + dc;
        const key = nr + ',' + nc;
        if (seen.has(key)) continue;
        const cell = this.at(state, nr, nc);
        if (!this.isFreeTile(cell) || cell.tile.power || cell.tile.color !== color) continue;
        seen.add(key);
        stack.push([nr, nc]);
      }
    }
    return group;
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

  settle(state) {
    let guard = 0;
    let changed = true;
    while (changed && guard++ < 200) {
      const moved = this.applyGravity(state);
      const spawned = this.refillTop(state);
      changed = moved || spawned;
    }
  },

  hasAnyMove(state) {
    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        const cell = state.grid[r][c];
        if (!this.isFreeTile(cell)) continue;
        if (cell.tile.power) return true;
        if (this.findGroup(state, r, c).length >= 2) return true;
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
