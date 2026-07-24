// DOM render katmanı.

const UI = {
  el: {},

  init() {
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
    const frag = document.createDocumentFragment();
    for (const key of Object.keys(state.level.goals)) {
      const need = state.level.goals[key];
      const done = Math.min(state.progress[key] || 0, need);
      const chip = document.createElement('div');
      chip.className = 'goal' + (done >= need ? ' done' : '');
      chip.innerHTML =
        '<span class="goal-icon ' + key + '"></span>' +
        '<span class="goal-count">' + (need - done) + '</span>' +
        '<span class="goal-label">' + GOAL_LABELS[key] + '</span>';
      frag.appendChild(chip);
    }
    this.el.goals.innerHTML = '';
    this.el.goals.appendChild(frag);
  },

  renderBoard(state) {
    const board = this.el.board;
    board.style.setProperty('--cols', state.cols);
    board.style.setProperty('--rows', state.rows);
    board.innerHTML = '';

    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        const cell = state.grid[r][c];
        if (cell.type === 'void' && !cell.exit) continue;
        if (cell.entity) continue;

        const div = document.createElement('div');
        div.className = 'cell';
        div.style.gridRow = r + 1;
        div.style.gridColumn = c + 1;
        div.dataset.r = r;
        div.dataset.c = c;

        if (cell.exit) {
          div.classList.add('exit');
          div.innerHTML = '<span class="glyph">⇩</span>';
        } else if (cell.tile) {
          const t = document.createElement('div');
          t.className = 'tile ' + cell.tile.color + (cell.tile.power ? ' power ' + cell.tile.power : '');
          if (cell.tile.power === 'rocket') t.dataset.dir = cell.tile.dir;
          board.appendChild(div);
          div.appendChild(t);
        }
        if (cell.ice > 0) {
          const ice = document.createElement('div');
          ice.className = 'ice layer-' + cell.ice;
          div.appendChild(ice);
        }
        if (!div.parentNode) board.appendChild(div);
      }
    }

    for (const e of state.entities) {
      if (!e.alive || e.kind === 'exit') continue;
      board.appendChild(this.entityEl(e));
    }
  },

  entityEl(e) {
    const div = document.createElement('div');
    div.className = 'entity ' + e.kind;
    div.style.gridRow = (e.r + 1) + ' / span ' + e.h;
    div.style.gridColumn = (e.c + 1) + ' / span ' + e.w;
    div.dataset.id = e.id;

    if (e.kind === 'snitchBlock') {
      const filled = e.slots.filter((s) => s !== null).length;
      div.innerHTML =
        '<div class="slots">' +
        e.slots.map((s) => '<i class="slot' + (s ? ' filled ' + s : '') + '"></i>').join('') +
        '</div><span class="counter">' + filled + '/4</span>';
    } else if (e.kind === 'curtain') {
      div.innerHTML = '<span class="glyph">🎭</span>';
      if (e.reward) div.title = e.reward;
    } else if (e.kind === 'bulbBox') {
      div.innerHTML = '<span class="glyph">💡</span><span class="counter">' + e.hp + '</span>';
      if (e.reward) div.title = e.reward;
    } else if (e.kind === 'camera') {
      div.innerHTML = '<span class="glyph">📷</span><span class="counter">' + e.hp + '</span>';
    } else if (e.kind === 'laser') {
      div.innerHTML = '<span class="glyph">🔺</span><span class="counter">' + e.hp + '</span>';
    } else if (e.kind === 'machine') {
      div.innerHTML = '<span class="glyph">⚙️</span><span class="counter">' + e.hp + '</span>';
    } else if (e.kind === 'armadillo') {
      div.innerHTML = '<span class="glyph">🦔</span>';
    }
    return div;
  },

  flash(events) {
    if (!events) return;
    const board = this.el.board;
    for (const ev of events) {
      if (ev.type === 'fly') {
        const from = this.centerOf(ev.from[0], ev.from[1]);
        const to = this.centerOf(ev.to[0], ev.to[1]);
        if (!from || !to) continue;
        const dot = document.createElement('div');
        dot.className = 'snitch-fly';
        dot.style.left = from.x + 'px';
        dot.style.top = from.y + 'px';
        board.parentNode.appendChild(dot);
        requestAnimationFrame(() => {
          dot.style.transform = 'translate(' + (to.x - from.x) + 'px,' + (to.y - from.y) + 'px)';
        });
        setTimeout(() => dot.remove(), CONFIG.timing.fly + 120);
      }
    }
  },

  centerOf(r, c) {
    const board = this.el.board;
    const rect = board.getBoundingClientRect();
    const wrapRect = board.parentNode.getBoundingClientRect();
    const cw = rect.width / Number(board.style.getPropertyValue('--cols'));
    const ch = rect.height / Number(board.style.getPropertyValue('--rows'));
    return {
      x: rect.left - wrapRect.left + (c + 0.5) * cw,
      y: rect.top - wrapRect.top + (r + 0.5) * ch,
    };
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
      next.className = 'hud-btn primary';
      next.textContent = 'Sonraki bölüm';
      next.onclick = onNext;
      this.el.overlayActions.appendChild(next);
    }
    const retry = document.createElement('button');
    retry.className = 'hud-btn';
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
        '<strong>' + lv.name + '</strong><span>' + lv.subtitle + '</span>' +
        '<em>' + lv.difficulty + ' · ' + lv.moves + ' hamle</em>';
      b.onclick = () => onPick(i);
      this.el.levelList.appendChild(b);
    });
  },
};
