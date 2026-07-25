// Obstacle yaşam döngüsü: yerleştirme, hasar, yok olma ve hedef sayaçları.

const Obstacles = {
  place(state, level) {
    state.entities = [];
    let id = 1;
    for (const def of level.entities) {
      const cells = [];
      for (let dr = 0; dr < def.h; dr++) {
        for (let dc = 0; dc < def.w; dc++) {
          cells.push([def.r + dr, def.c + dc]);
        }
      }
      const entity = {
        id: id++,
        kind: def.kind,
        r: def.r,
        c: def.c,
        w: def.w,
        h: def.h,
        cells,
        alive: true,
        reward: def.reward || null,
        slots: def.slots ? def.slots.slice() : null,
        // Bölüm kendi dengeleme kolunu çekebilir (doküman §9).
        hp: (level.hp && level.hp[def.kind]) || CONFIG.hp[def.kind] || 1,
      };
      entity.maxHp = entity.hp;

      for (const [r, c] of cells) {
        const cell = Board.at(state, r, c);
        if (!cell) continue;
        if (def.kind === 'exit') {
          cell.exit = true;
          cell.tile = null;
        } else {
          cell.entity = entity.id;
          cell.tile = null;
          cell.ice = 0;
        }
      }
      state.entities.push(entity);
    }
  },

  byId(state, id) {
    return state.entities.find((e) => e.id === id) || null;
  },

  at(state, r, c) {
    const cell = Board.at(state, r, c);
    if (!cell || !cell.entity) return null;
    const e = this.byId(state, cell.entity);
    return e && e.alive ? e : null;
  },

  alive(state, kind) {
    return state.entities.filter((e) => e.alive && e.kind === kind);
  },

  // Patlamanın komşulara etkisi. Normal eşleşmede yalnızca buz ve perde etkilenir;
  // opts.entities ile (renk temizleyici gibi güçlü etkiler) diğer engeller de vurulur.
  splash(state, cells, events, opts) {
    const damage = (opts && opts.damage) || 1;
    const hitEntities = !!(opts && opts.entities);
    const touched = new Set();
    for (const [r, c] of cells) {
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nr = r + dr, nc = c + dc;
        const key = nr + ',' + nc;
        if (touched.has(key)) continue;
        touched.add(key);
        const cell = Board.at(state, nr, nc);
        if (!cell) continue;
        if (cell.ice > 0) {
          this.chipIce(state, nr, nc, events);
        } else if (cell.entity) {
          const e = this.byId(state, cell.entity);
          if (!e || !e.alive) continue;
          if (e.kind === 'curtain' || hitEntities) this.hit(state, e, damage, events);
        }
      }
    }
  },

  chipIce(state, r, c, events) {
    const cell = Board.at(state, r, c);
    if (!cell || cell.ice <= 0) return;
    cell.ice -= 1;
    if (cell.ice === 0) {
      state.progress.ice = (state.progress.ice || 0) + 1;
      if (!cell.tile) cell.tile = makeTile();
      events.push({ type: 'ice', r, c });
    } else {
      events.push({ type: 'iceCrack', r, c });
    }
  },

  // Power-up vuruşunun tek bir hücreye etkisi.
  hitCell(state, r, c, events, damage) {
    const cell = Board.at(state, r, c);
    if (!cell || cell.type === 'void') return;
    if (cell.ice > 0) { this.chipIce(state, r, c, events); return; }
    if (cell.entity) {
      const e = this.byId(state, cell.entity);
      if (e && e.alive && e.kind !== 'armadillo') this.hit(state, e, damage || 1, events);
      return;
    }
    if (cell.tile) {
      if (cell.tile.power) { PowerUps.queue(state, r, c, events); return; }
      cell.tile = null;
      events.push({ type: 'clear', r, c });
    }
  },

  hit(state, entity, amount, events) {
    if (!entity.alive) return;
    if (entity.kind === 'exit' || entity.kind === 'armadillo') return;

    // Aynı patlama bir obstacle'ı yalnızca bir kez vurur.
    if (state.blastHit) {
      if (state.blastHit.has(entity.id)) return;
      state.blastHit.add(entity.id);
    }

    // Snitch Block hasar almaz: içine giren power-up bir yuvasını doldurur.
    if (entity.kind === 'snitchBlock') {
      Snitch.fillSlot(state, entity, events);
      return;
    }

    entity.hp -= amount;
    events.push({ type: 'hit', id: entity.id });
    if (entity.hp <= 0) this.destroy(state, entity, events);
  },

  destroy(state, entity, events) {
    if (!entity.alive) return;
    entity.alive = false;
    state.progress[entity.kind] = (state.progress[entity.kind] || 0) + 1;
    events.push({ type: 'destroy', id: entity.id, kind: entity.kind });

    for (const [r, c] of entity.cells) {
      const cell = Board.at(state, r, c);
      if (!cell) continue;
      cell.entity = null;
      if (cell.type === 'cell' && !cell.tile) cell.tile = makeTile();
    }

    // Central Machine yok olurken çevresindeki 8 komşuyu temizler (doküman §9/B4).
    if (entity.kind === 'machine') {
      const rows = [entity.r - 1, entity.r + entity.h];
      const cols = [entity.c - 1, entity.c + entity.w];
      for (let r = rows[0]; r <= rows[1]; r++) {
        for (let c = cols[0]; c <= cols[1]; c++) {
          const onRing = r === rows[0] || r === rows[1] || c === cols[0] || c === cols[1];
          if (onRing) this.hitCell(state, r, c, events);
        }
      }
    }
  },
};
