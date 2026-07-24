// Snitch mekaniği: power-up'ın kutuya uçması, kutunun dolması ve
// patlayınca çıkan 4 Snitch'in hedef seçimi (doküman §0 ve her bölümün §8'i).

const Snitch = {
  // Oyuncunun patlattığı tek Snitch power-up'ı.
  launch(state, r, c, events) {
    const block = this.nearestOpenBlock(state, r, c);
    if (block) {
      events.push({ type: 'fly', from: [r, c], to: [block.r, block.c], target: 'block' });
      this.fillSlot(state, block, events);
      return;
    }
    // Doldurulacak kutu kalmadıysa Snitch normal bir hedefe gider.
    const targets = this.pickTargets(state, 1, new Set());
    if (targets.length) {
      events.push({ type: 'fly', from: [r, c], to: [targets[0].r, targets[0].c], target: 'obstacle' });
      this.applyHit(state, targets[0], events);
    }
  },

  nearestOpenBlock(state, r, c) {
    let best = null;
    let bestDist = Infinity;
    for (const e of state.entities) {
      if (!e.alive || e.kind !== 'snitchBlock') continue;
      if (!e.slots.some((s) => s === null)) continue;
      const d = Math.abs(e.r - r) + Math.abs(e.c - c);
      if (d < bestDist) { bestDist = d; best = e; }
    }
    return best;
  },

  fillSlot(state, block, events) {
    const idx = block.slots.indexOf(null);
    if (idx < 0) return;
    block.slots[idx] = CONFIG.colors[Math.floor(Math.random() * CONFIG.colors.length)];
    events.push({ type: 'fill', id: block.id, idx });
    if (!block.slots.some((s) => s === null)) this.completeBlock(state, block, events);
  },

  completeBlock(state, block, events) {
    block.alive = false;
    state.progress.snitchBlock = (state.progress.snitchBlock || 0) + 1;
    events.push({ type: 'destroy', id: block.id, kind: 'snitchBlock' });

    for (const [r, c] of block.cells) {
      const cell = Board.at(state, r, c);
      if (!cell) continue;
      cell.entity = null;
      if (cell.type === 'cell' && !cell.tile) cell.tile = makeTile();
    }

    // Kutudan çıkan 4 Snitch aynı hedefe iki kez gitmez.
    const used = new Set();
    const targets = this.pickTargets(state, CONFIG.snitchesPerBlock, used);
    for (const t of targets) {
      events.push({ type: 'fly', from: [block.r, block.c], to: [t.r, t.c], target: 'obstacle' });
      this.applyHit(state, t, events);
    }
  },

  // Hedef önceliği:
  //   1) hâlâ ayakta olan sayaçlı tehditler (Camera / Laser / Machine)
  //   2) bölümün kendi öncelik listesi
  //   3) en yakın buz
  pickTargets(state, count, used) {
    const out = [];
    const push = (t) => {
      if (out.length >= count) return;
      const key = t.kind === 'entity' ? 'e' + t.entity.id : 'c' + t.r + ',' + t.c;
      if (used.has(key)) return;
      used.add(key);
      out.push(t);
    };

    for (const kind of ['camera', 'laser', 'machine']) {
      for (const e of Obstacles.alive(state, kind)) push({ kind: 'entity', entity: e, r: e.r, c: e.c });
    }

    const priority = state.level.snitchPriority || [];
    for (const p of priority) {
      const t = this.resolve(state, p.r, p.c);
      if (t) push(t);
    }

    if (out.length < count) {
      for (const t of this.iceTargets(state)) push(t);
    }
    if (out.length < count) {
      for (const e of state.entities) {
        if (e.alive && e.kind !== 'exit' && e.kind !== 'armadillo' && e.kind !== 'snitchBlock') {
          push({ kind: 'entity', entity: e, r: e.r, c: e.c });
        }
      }
    }
    return out;
  },

  resolve(state, r, c) {
    const cell = Board.at(state, r, c);
    if (!cell) return null;
    if (cell.entity) {
      const e = Obstacles.byId(state, cell.entity);
      if (e && e.alive && e.kind !== 'snitchBlock' && e.kind !== 'armadillo' && e.kind !== 'exit') {
        return { kind: 'entity', entity: e, r: e.r, c: e.c };
      }
      return null;
    }
    if (cell.ice > 0) return { kind: 'ice', r, c };
    return null;
  },

  iceTargets(state) {
    const list = [];
    for (let r = state.rows - 1; r >= 0; r--) {
      for (let c = 0; c < state.cols; c++) {
        if (state.grid[r][c].ice > 0) list.push({ kind: 'ice', r, c });
      }
    }
    return list;
  },

  applyHit(state, target, events) {
    if (target.kind === 'entity') {
      Obstacles.hit(state, target.entity, 1, events);
    } else {
      Obstacles.chipIce(state, target.r, target.c, events);
    }
  },
};
