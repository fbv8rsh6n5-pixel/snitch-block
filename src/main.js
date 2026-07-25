// Giriş noktası: takas girdisi (tıkla-tıkla ve sürükle) + oyun akışı.

(function () {
  const RULES = '3+ aynı rengi yan yana getir · 4\'lü → 🚀 Roket · L/T → 💣 Bomba · 5\'li → 🌈 Renk temizleyici';

  // ---- Booster barı -------------------------------------------------------
  // Çekiç / roket / bomba bir hücreye uygulanır, ipucu geçerli bir hamleyi
  // işaret eder. Hiçbiri hamle harcamaz.
  const Boosters = {
    armed: null,
    counts: { hammer: 22, rocket: 16, bomb: 16, hint: 17 },
    hints: {
      hammer: 'Çekiç: kırmak istediğin hücreye dokun',
      rocket: 'Roket: roketi bırakacağın taşa dokun',
      bomb: 'Bomba: bombayı bırakacağın taşa dokun',
    },

    init() {
      const self = this;
      document.querySelectorAll('.booster').forEach(function (btn) {
        btn.addEventListener('click', function () {
          self.toggle(btn.dataset.booster);
        });
      });
      this.paint();
    },

    toggle(kind) {
      if (Game.busy) return;
      if (kind === 'hint') {
        if (this.counts.hint <= 0) { UI.toast('İpucu kalmadı'); return; }
        const move = UI.showHint(Game.state);
        UI.toast(move ? RULES : 'Geçerli hamle yok, board karışacak');
        if (move) { this.counts.hint -= 1; this.paint(); }
        return;
      }
      if (this.counts[kind] <= 0) { UI.toast('Bu booster bitti'); return; }
      this.armed = this.armed === kind ? null : kind;
      UI.clearSelection();
      if (this.armed) UI.toast(this.hints[kind]);
      this.paint();
    },

    consume(kind) {
      this.counts[kind] = Math.max(0, this.counts[kind] - 1);
      this.armed = null;
      this.paint();
    },

    paint() {
      const self = this;
      document.querySelectorAll('.booster').forEach(function (btn) {
        const kind = btn.dataset.booster;
        btn.classList.toggle('armed', self.armed === kind);
        btn.classList.toggle('empty', self.counts[kind] <= 0);
        const badge = btn.querySelector('.badge');
        if (badge) badge.textContent = self.counts[kind];
      });
      document.getElementById('board').classList.toggle('aiming', !!this.armed);
    },
  };

  function startLevel(index) {
    const state = Game.start(index);
    UI.clearSelection();
    UI.lastTiles = null;
    UI.hideOverlay();
    UI.render(state);
    try { localStorage.setItem('snitch.level', String(index)); } catch (err) { /* private mode */ }
  }

  function endMove() {
    if (Game.state.status === 'playing') return;
    setTimeout(function () {
      UI.showOverlay(
        Game.state,
        function () { startLevel(Math.min(Game.state.levelIndex + 1, LEVELS.length - 1)); },
        function () { startLevel(Game.state.levelIndex); }
      );
    }, 420);
  }

  // Hamleyi adım adım oynatır: önce patlama karesi, sonra düşme, sonra varsa
  // zincirleme eşleşme. Her adım ayrı çizilir ki board bir anda yenilenmiş gibi
  // görünmesin.
  function stepLoop() {
    const events = [];
    if (Game.matchStep(events)) {     // patlama
      UI.render(Game.state);
      UI.flash(events);
      setTimeout(stepLoop, 220);
      return;
    }
    if (Game.settleStep(events)) {    // düşme + besleme
      UI.render(Game.state);
      UI.flash(events);
      setTimeout(stepLoop, 240);
      return;
    }
    Game.finishMove(events);
    UI.render(Game.state);
    UI.flash(events);
    endMove();
  }

  function afterMove(result) {
    if (!result) return;
    if (result.invalid) {
      UI.bounceSwap(
        { r: result.from[0], c: result.from[1] },
        { r: result.to[0], c: result.to[1] }
      );
      return;
    }
    UI.clearSelection();
    UI.render(Game.state);   // takas karesi: iki taş yer değiştirerek kayar
    UI.flash(result.events);
    setTimeout(stepLoop, 170);
  }

  function cellFromEvent(ev) {
    const el = ev.target.closest ? ev.target.closest('.cell') : null;
    if (!el) return null;
    return { r: Number(el.dataset.r), c: Number(el.dataset.c) };
  }

  function bindBoard(board) {
    let drag = null;

    board.addEventListener('pointerdown', function (ev) {
      if (Game.busy) return;              // çözümleme oynarken girdi kilitli
      const cell = cellFromEvent(ev);
      if (!cell) return;
      drag = { r: cell.r, c: cell.c, x: ev.clientX, y: ev.clientY, moved: false };
    });

    board.addEventListener('pointermove', function (ev) {
      if (!drag || drag.moved) return;
      const dx = ev.clientX - drag.x;
      const dy = ev.clientY - drag.y;
      const cellW = board.getBoundingClientRect().width / Number(board.style.getPropertyValue('--cols'));
      const threshold = Math.max(8, cellW * 0.25);
      if (Math.abs(dx) < threshold && Math.abs(dy) < threshold) return;

      drag.moved = true;
      let tr = drag.r, tc = drag.c;
      if (Math.abs(dx) > Math.abs(dy)) tc += dx > 0 ? 1 : -1;
      else tr += dy > 0 ? 1 : -1;
      afterMove(Game.swap(drag.r, drag.c, tr, tc));
    });

    function endDrag(ev) {
      if (!drag) return;
      const wasMoved = drag.moved;
      const start = drag;
      drag = null;
      if (wasMoved) return;

      const cell = cellFromEvent(ev) || { r: start.r, c: start.c };

      // Kurulu bir booster varsa dokunulan hücreye uygulanır.
      if (Boosters.armed) {
        const kind = Boosters.armed;
        const res = Game.useBooster(kind, cell.r, cell.c);
        if (!res) { UI.toast('Bu hücrede kullanılamaz'); return; }
        Boosters.consume(kind);
        afterMove(res);
        return;
      }
      const target = Board.at(Game.state, cell.r, cell.c);

      // Power-up'a tıklamak doğrudan patlatır.
      if (Board.isFreeTile(target) && target.tile.power) {
        afterMove(Game.activate(cell.r, cell.c));
        return;
      }

      const sel = UI.selected;
      if (sel && Math.abs(sel.r - cell.r) + Math.abs(sel.c - cell.c) === 1) {
        afterMove(Game.swap(sel.r, sel.c, cell.r, cell.c));
        return;
      }
      if (sel && sel.r === cell.r && sel.c === cell.c) {
        UI.clearSelection();
        return;
      }
      if (Board.isFreeTile(target)) UI.select(cell.r, cell.c);
      else UI.clearSelection();
    }

    board.addEventListener('pointerup', endDrag);
    board.addEventListener('pointercancel', function () { drag = null; });
  }

  document.addEventListener('DOMContentLoaded', function () {
    UI.init();
    bindBoard(document.getElementById('board'));

    document.getElementById('btn-restart').addEventListener('click', function () {
      startLevel(Game.state.levelIndex);
    });

    const select = document.getElementById('level-select');
    function openLevels() {
      UI.renderLevelList(function (i) {
        select.classList.add('hidden');
        startLevel(i);
      });
      select.classList.remove('hidden');
    }
    document.getElementById('btn-levels').addEventListener('click', openLevels);
    document.getElementById('mascot-badge').addEventListener('click', openLevels);
    document.getElementById('btn-close-levels').addEventListener('click', function () {
      select.classList.add('hidden');
    });

    Boosters.init();

    // ?bolum=3 ile doğrudan bir bölümü açmak için (test ve paylaşım kolaylığı).
    const param = Number(new URLSearchParams(location.search).get('bolum'));
    if (param >= 1 && param <= LEVELS.length) { startLevel(param - 1); return; }

    let saved = 0;
    try { saved = Number(localStorage.getItem('snitch.level')) || 0; } catch (err) { saved = 0; }
    if (saved < 0 || saved >= LEVELS.length) saved = 0;
    startLevel(saved);
  });
})();
