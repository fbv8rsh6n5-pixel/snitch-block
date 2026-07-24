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
      setTimeout(function () {
        UI.showOverlay(
          Game.state,
          function () { startLevel(Math.min(Game.state.levelIndex + 1, LEVELS.length - 1)); },
          function () { startLevel(Game.state.levelIndex); }
        );
      }, 420);
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    UI.init();

    document.getElementById('board').addEventListener('click', onCellClick);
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

    // Booster'lar bu prototipte dekoratif; tasarımdaki HUD'u eksiksiz göstermek için duruyorlar.
    document.querySelectorAll('.booster').forEach(function (b) {
      b.addEventListener('click', function () {
        UI.toast('Booster\'lar bu prototipte pasif');
      });
    });

    // ?bolum=3 ile doğrudan bir bölümü açmak için (test ve paylaşım kolaylığı).
    const param = Number(new URLSearchParams(location.search).get('bolum'));
    if (param >= 1 && param <= LEVELS.length) { startLevel(param - 1); return; }

    let saved = 0;
    try { saved = Number(localStorage.getItem('snitch.level')) || 0; } catch (err) { saved = 0; }
    if (saved < 0 || saved >= LEVELS.length) saved = 0;
    startLevel(saved);
  });
})();
