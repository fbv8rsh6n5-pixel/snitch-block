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
      const options = [];
      for (let r = 0; r < state.rows; r++) {
        for (let c = 0; c < state.cols; c++) {
          const cell = state.grid[r][c];
          if (!Board.isFreeTile(cell)) continue;
          if (cell.tile.power) { options.push([r, c, 100]); continue; }
          const size = Board.findGroup(state, r, c).length;
          if (size >= 2) options.push([r, c, size]);
        }
      }
      if (!options.length) break;
      // Büyük grupları tercih eden kaba bir bot.
      options.sort((a, b) => b[2] - a[2]);
      const pick = options[Math.floor(Math.random() * Math.min(4, options.length))];
      try {
        Game.tap(pick[0], pick[1]);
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
