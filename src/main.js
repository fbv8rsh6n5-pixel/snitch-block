// Giriş noktası: olay bağlama ve oyun akışı.

(function () {
  function startLevel(index) {
    const state = Game.start(index);
    UI.hideOverlay();
    UI.render(state);
    try { localStorage.setItem('snitch.level', String(index)); } catch (err) { /* private mode */ }
  }

  function onCellClick(ev) {
    const cellEl = ev.target.closest('.cell');
    if (!cellEl) return;
    const r = Number(cellEl.dataset.r);
    const c = Number(cellEl.dataset.c);
    const events = Game.tap(r, c);
    if (!events) return;
    UI.render(Game.state);
    UI.flash(events);
    if (Game.state.status !== 'playing') {
      setTimeout(() => {
        UI.showOverlay(
          Game.state,
          () => startLevel(Math.min(Game.state.levelIndex + 1, LEVELS.length - 1)),
          () => startLevel(Game.state.levelIndex)
        );
      }, 380);
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    UI.init();

    document.getElementById('board').addEventListener('click', onCellClick);
    document.getElementById('btn-restart').addEventListener('click', function () {
      startLevel(Game.state.levelIndex);
    });

    const select = document.getElementById('level-select');
    document.getElementById('btn-levels').addEventListener('click', function () {
      UI.renderLevelList(function (i) {
        select.classList.add('hidden');
        startLevel(i);
      });
      select.classList.remove('hidden');
    });
    document.getElementById('btn-close-levels').addEventListener('click', function () {
      select.classList.add('hidden');
    });

    let saved = 0;
    try { saved = Number(localStorage.getItem('snitch.level')) || 0; } catch (err) { saved = 0; }
    if (saved < 0 || saved >= LEVELS.length) saved = 0;
    startLevel(saved);
  });
})();
