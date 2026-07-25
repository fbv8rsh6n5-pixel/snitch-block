// DOM render katmanı. Tüm sanat src/sprites.js içindeki SVG sembollerinden gelir.

const ART = {
  tile: { red: 't-red', blue: 't-blue', green: 't-green', yellow: 't-yellow', gray: 't-gray', white: 't-white' },
  power: { rocket: 'p-rocket', bomb: 'p-bomb', color: 'p-color' },
  entity: {
    snitchBlock: 'o-snitchbox',
    curtain: 'o-crate',
    bulbBox: 'o-bulb',
    camera: 'o-camera',
    laser: 'o-laser',
    machine: 'o-machine',
    armadillo: 'o-armadillo',
    exit: 'o-exit',
  },
  goal: {
    snitchBlock: 'o-snitchbox',
    ice: 'o-ice',
    curtain: 'o-crate',
    bulbBox: 'o-bulb',
    camera: 'o-camera',
    laser: 'o-laser',
    machine: 'o-machine',
    armadillo: 'o-armadillo',
  },
};

function svgUse(id, cls) {
  return '<svg class="' + (cls || 'art') + '" viewBox="0 0 100 100"><use href="#' + id + '"></use></svg>';
}

const UI = {
  el: {},
  selected: null,
  lastTiles: null,   // taş id -> {r, c, color, power, dir} (bir önceki kare)

  select(r, c) {
    this.selected = { r, c };
    this.paintSelection();
  },

  clearSelection() {
    this.selected = null;
    this.paintSelection();
  },

  paintSelection() {
    const board = this.el.board;
    if (!board) return;
    board.querySelectorAll('.cell.selected').forEach((el) => el.classList.remove('selected'));
    if (!this.selected) return;
    const el = board.querySelector('.cell[data-r="' + this.selected.r + '"][data-c="' + this.selected.c + '"]');
    if (el) el.classList.add('selected');
  },

  // İpucu: geçerli bir takas bulup iki hücreyi işaretler.
  showHint(state) {
    const board = this.el.board;
    if (!board) return null;
    board.querySelectorAll('.cell.hint').forEach((el) => el.classList.remove('hint'));
    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        let pair = null;
        if (Board.swapMakesMatch(state, r, c, r, c + 1)) pair = [[r, c], [r, c + 1]];
        else if (Board.swapMakesMatch(state, r, c, r + 1, c)) pair = [[r, c], [r + 1, c]];
        if (!pair) continue;
        for (const [hr, hc] of pair) {
          const el = board.querySelector('.cell[data-r="' + hr + '"][data-c="' + hc + '"]');
          if (el) el.classList.add('hint');
        }
        setTimeout(() => {
          board.querySelectorAll('.cell.hint').forEach((el) => el.classList.remove('hint'));
        }, 2400);
        return pair;
      }
    }
    return null;
  },

  // Eşleşme doğurmayan takas: iki taş birbirine doğru gidip geri döner.
  bounceSwap(from, to) {
    const board = this.el.board;
    if (!board) return;
    for (const [a, b] of [[from, to], [to, from]]) {
      const cellEl = board.querySelector('.cell[data-r="' + a.r + '"][data-c="' + a.c + '"]');
      const tile = cellEl && cellEl.querySelector('.tile');
      if (!tile) continue;
      cellEl.style.setProperty('--dx', b.c - a.c);
      cellEl.style.setProperty('--dy', b.r - a.r);
      tile.classList.remove('bounce');
      void tile.offsetWidth;
      tile.classList.add('bounce');
      setTimeout(() => tile.classList.remove('bounce'), 380);
    }
  },

  init() {
    const holder = document.createElement('div');
    holder.innerHTML = SPRITE;
    document.body.insertBefore(holder.firstElementChild, document.body.firstChild);

    this.el.board = document.getElementById('board');
    this.el.goals = document.getElementById('goals');
    this.el.moves = document.getElementById('moves');
    this.el.levelName = document.getElementById('level-name');
    this.el.levelSub = document.getElementById('level-sub');
    this.el.overlay = document.getElementById('overlay');
    this.el.overlayTitle = document.getElementById('overlay-title');
    this.el.overlayText = document.getElementById('overlay-text');
    this.el.overlayActions = document.getElementById('overlay-actions');
    this.el.levelSelect = document.getElementById('level-select');
    this.el.levelList = document.getElementById('level-list');
    this.el.toast = document.getElementById('toast');
  },

  render(state) {
    this.el.levelName.textContent = state.level.name;
    this.el.levelSub.textContent = state.level.subtitle;
    this.el.moves.textContent = state.moves;
    this.el.moves.classList.toggle('low', state.moves <= 5);
    this.renderGoals(state);
    this.renderBoard(state);
  },

  renderGoals(state) {
    let html = '';
    for (const key of Object.keys(state.level.goals)) {
      const need = state.level.goals[key];
      const done = Math.min(state.progress[key] || 0, need);
      const left = need - done;
      html +=
        '<div class="goal' + (left === 0 ? ' done' : '') + '" title="' + GOAL_LABELS[key] + '">' +
        svgUse(ART.goal[key], 'goal-art') +
        '<span class="goal-count">' + (left === 0 ? '✓' : left) + '</span></div>';
    }
    this.el.goals.innerHTML = html;
  },

  // Board'un düzensiz silueti: void komşusu olan kenarlara kalın çerçeve verilir.
  edgeClasses(state, r, c) {
    const solid = (rr, cc) => {
      const cell = Board.at(state, rr, cc);
      return !!cell && (cell.type === 'cell' || cell.exit);
    };
    let cls = '';
    if (!solid(r - 1, c)) cls += ' e-t';
    if (!solid(r + 1, c)) cls += ' e-b';
    if (!solid(r, c - 1)) cls += ' e-l';
    if (!solid(r, c + 1)) cls += ' e-r';
    return cls;
  },

  renderBoard(state) {
    const board = this.el.board;
    board.style.setProperty('--cols', state.cols);
    board.style.setProperty('--rows', state.rows);
    board.innerHTML = '';

    // Her taşın bir önceki karedeki hâli: yalnızca yeri değişen taşlar
    // animasyonla kayar, duran taşlar hiç oynamaz. Board'un topluca
    // yenilenmiş gibi görünmesini engelleyen kısım burası.
    const nextTiles = new Map();

    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        const cell = state.grid[r][c];
        if (cell.type === 'void' && !cell.exit) continue;

        const div = document.createElement('div');
        div.className = 'cell' + ((r + c) % 2 ? ' odd' : '') + this.edgeClasses(state, r, c);
        div.style.gridRow = r + 1;
        div.style.gridColumn = c + 1;
        div.dataset.r = r;
        div.dataset.c = c;

        if (!cell.entity) {
          if (cell.exit) {
            div.innerHTML = svgUse('o-exit');
          } else if (cell.tile) {
            const sym = cell.tile.power ? ART.power[cell.tile.power] : ART.tile[cell.tile.color];
            const dir = cell.tile.dir ? ' data-dir="' + cell.tile.dir + '"' : '';
            nextTiles.set(cell.tile.id, {
              r, c, color: cell.tile.color, power: cell.tile.power, dir: cell.tile.dir,
            });

            const prev = this.lastTiles ? this.lastTiles.get(cell.tile.id) : null;
            let dy = prev ? prev.r - r : -(r + 1); // yeni taş board'un üstünden gelir
            let dx = prev ? prev.c - c : 0;
            let anim = '';
            if (dx || dy) {
              const dur = Math.min(0.16 + Math.abs(dy) * 0.045, 0.42).toFixed(2);
              anim = ' fall';
              div.style.setProperty('--dx', dx);
              div.style.setProperty('--dy', dy);
              div.style.setProperty('--dur', dur + 's');
            }
            div.innerHTML = '<div class="tile' + anim + (cell.tile.power ? ' power ' + cell.tile.power : '') + '"' + dir + '>' +
              svgUse(sym) + '</div>';
          }
          if (cell.ice > 0) {
            div.innerHTML += '<div class="ice layer-' + cell.ice + '"></div>';
          }
        }
        board.appendChild(div);
      }
    }

    for (const e of state.entities) {
      if (!e.alive || e.kind === 'exit') continue;
      board.appendChild(this.entityEl(e));
    }
    this.spawnPops(board, state, nextTiles);
    this.lastTiles = nextTiles;
    this.paintSelection();
  },

  // Bir önceki karede var olup şimdi olmayan taşlar = patlayanlar.
  // Yerlerinde kısa bir patlama animasyonu bırakıyoruz.
  spawnPops(board, state, nextTiles) {
    if (!this.lastTiles) return;
    this.lastTiles.forEach((prev, id) => {
      if (nextTiles.has(id)) return;
      const cell = Board.at(state, prev.r, prev.c);
      if (!cell || cell.type === 'void') return;

      const pop = document.createElement('div');
      pop.className = 'pop';
      pop.style.gridRow = prev.r + 1;
      pop.style.gridColumn = prev.c + 1;
      const sym = prev.power ? ART.power[prev.power] : ART.tile[prev.color];
      pop.innerHTML = '<span class="pop-ring"></span>' + svgUse(sym, 'art pop-art');
      board.appendChild(pop);
      setTimeout(() => pop.remove(), 300);
    });
  },

  entityEl(e) {
    const div = document.createElement('div');
    div.className = 'entity ' + e.kind;
    div.style.gridRow = (e.r + 1) + ' / span ' + e.h;
    div.style.gridColumn = (e.c + 1) + ' / span ' + e.w;
    div.dataset.id = e.id;

    let html = svgUse(ART.entity[e.kind]);
    if (e.kind === 'snitchBlock') {
      html += '<div class="slots">' +
        e.slots.map((s) => '<i class="slot' + (s ? ' filled ' + s : '') + '"></i>').join('') +
        '</div><span class="counter">' + e.slots.filter((s) => s !== null).length + '/4</span>';
    } else if (e.maxHp > 1) {
      html += '<span class="counter">' + e.hp + '</span>';
    }
    if (e.reward) div.title = e.reward;
    div.innerHTML = html;
    return div;
  },

  flash(events) {
    if (!events) return;
    const wrap = this.el.board.parentNode;
    for (const ev of events) {
      if (ev.type !== 'fly') continue;
      const from = this.centerOf(ev.from[0], ev.from[1]);
      const to = this.centerOf(ev.to[0], ev.to[1]);
      if (!from || !to) continue;
      const dot = document.createElement('div');
      dot.className = 'snitch-fly';
      dot.innerHTML = svgUse('fx-snitch', 'fly-art');
      dot.style.left = from.x + 'px';
      dot.style.top = from.y + 'px';
      wrap.appendChild(dot);
      requestAnimationFrame(() => {
        dot.style.transform = 'translate(' + (to.x - from.x) + 'px,' + (to.y - from.y) + 'px) scale(.6)';
        dot.style.opacity = '.15';
      });
      setTimeout(() => dot.remove(), CONFIG.timing.fly + 160);
    }
  },

  centerOf(r, c) {
    const board = this.el.board;
    const rect = board.getBoundingClientRect();
    const wrapRect = board.parentNode.getBoundingClientRect();
    const cols = Number(board.style.getPropertyValue('--cols'));
    const rows = Number(board.style.getPropertyValue('--rows'));
    return {
      x: rect.left - wrapRect.left + (c + 0.5) * (rect.width / cols),
      y: rect.top - wrapRect.top + (r + 0.5) * (rect.height / rows),
    };
  },

  toast(text) {
    const el = this.el.toast;
    el.textContent = text;
    el.classList.remove('hidden');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => el.classList.add('hidden'), 1600);
  },

  showOverlay(state, onNext, onRetry) {
    const won = state.status === 'won';
    this.el.overlayTitle.textContent = won ? 'Bölüm tamamlandı!' : 'Hamleler bitti';
    this.el.overlayText.textContent = won
      ? state.level.name + ' — ' + state.level.lesson + '. Kalan hamle: ' + state.moves
      : 'Hedefler kapanmadı. Doğru sırayı yeniden kur.';
    this.el.overlayActions.innerHTML = '';

    if (won && state.levelIndex < LEVELS.length - 1) {
      const next = document.createElement('button');
      next.className = 'btn primary';
      next.textContent = 'Sonraki bölüm';
      next.onclick = onNext;
      this.el.overlayActions.appendChild(next);
    }
    const retry = document.createElement('button');
    retry.className = 'btn';
    retry.textContent = won ? 'Tekrar oyna' : 'Yeniden dene';
    retry.onclick = onRetry;
    this.el.overlayActions.appendChild(retry);

    this.el.overlay.classList.remove('hidden');
  },

  hideOverlay() {
    this.el.overlay.classList.add('hidden');
  },

  renderLevelList(onPick) {
    this.el.levelList.innerHTML = '';
    LEVELS.forEach((lv, i) => {
      const b = document.createElement('button');
      b.className = 'level-row';
      b.innerHTML =
        '<span class="level-no">' + lv.id + '</span>' +
        '<span class="level-meta"><strong>' + lv.subtitle + '</strong>' +
        '<em>' + lv.difficulty + ' · ' + lv.moves + ' hamle</em></span>';
      b.onclick = () => onPick(i);
      this.el.levelList.appendChild(b);
    });
  },
};
