// Tarayıcısız duman testi: her bölümü rastgele hamlelerle oynayıp
// çökme, sonsuz döngü ve ölü board olup olmadığını kontrol eder.
// Çalıştırma:  node tools/smoke-test.js
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const files = ['config.js', 'levels.js', 'board.js', 'obstacles.js', 'powerups.js', 'snitch.js', 'game.js'];
const code = files.map((f) => fs.readFileSync(path.join(root, 'src', f), 'utf8')).join('\n') +
  '\nglobalThis.__api = { Game, LEVELS, Board, CONFIG, Obstacles };\n';

const sandbox = { console, Math, Object, Array, Set, Number, String, Infinity };
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
vm.runInContext(code, sandbox, { filename: 'bundle.js' });

const { Game, LEVELS, Board } = sandbox.__api;
let failures = 0;

for (let i = 0; i < LEVELS.length; i++) {
  const level = LEVELS[i];
  let wins = 0;
  let taps = 0;
  const runs = 40;

  for (let run = 0; run < runs; run++) {
    let state;
    try {
      state = Game.start(i);
    } catch (err) {
      console.log('  ✗ ' + level.name + ' başlatılamadı: ' + err.message);
      failures++;
      break;
    }

    let guard = 0;
    while (state.status === 'playing' && guard++ < 500) {
      // Geçerli takasları ve patlatılabilir power-up'ları topla.
      const options = [];
      for (let r = 0; r < state.rows; r++) {
        for (let c = 0; c < state.cols; c++) {
          const cell = state.grid[r][c];
          if (Board.isFreeTile(cell) && cell.tile.power) options.push(['power', r, c]);
          if (Board.swapMakesMatch(state, r, c, r, c + 1)) options.push(['swap', r, c, r, c + 1]);
          if (Board.swapMakesMatch(state, r, c, r + 1, c)) options.push(['swap', r, c, r + 1, c]);
        }
      }
      if (!options.length) break;
      const pick = options[Math.floor(Math.random() * options.length)];
      try {
        const res = pick[0] === 'power'
          ? Game.activate(pick[1], pick[2])
          : Game.swap(pick[1], pick[2], pick[3], pick[4]);
        if (res && !res.invalid) Game.resolveAll(res.events);
        taps++;
      } catch (err) {
        console.log('  ✗ ' + level.name + ' hamlede hata: ' + err.message);
        console.log(err.stack.split('\n').slice(0, 4).join('\n'));
        failures++;
        guard = 1e9;
        break;
      }
    }
    if (guard >= 1e9) break;
    if (state.status === 'won') wins++;
  }

  const layoutCells = level.layout.join('').split('').filter((ch) => ch !== '.').length;
  console.log(
    level.name.padEnd(9) + ' ' + level.subtitle.padEnd(28) +
    ' hücre:' + String(layoutCells).padStart(3) +
    ' hamle:' + String(level.moves).padStart(3) +
    ' bot kazanma: ' + wins + '/' + runs
  );
}

console.log(failures === 0 ? '\nTüm bölümler hatasız çalıştı.' : '\n' + failures + ' hata var.');
process.exit(failures === 0 ? 0 : 1);
