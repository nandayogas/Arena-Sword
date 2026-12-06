// ===== Arena-Sword: logika game utama (Phaser 3) =====
// Fase 1: pemain melawan AI di satu perangkat.

const W = 360, H = 720;               // ukuran logis layar (portrait)
const ARENA_BOTTOM = 620;             // batas bawah area pertempuran
const HALF_Y = 310;                   // garis tengah lapangan
const DEPLOY_MIN_Y = 330;             // zona pasang kartu pemain: dari sini...
const DEPLOY_MAX_Y = 600;             // ...sampai sini
const HUD_Y = 640;                    // awal area kartu di bawah
const MANA_MAX = 10;
const MANA_PER_SEC = 1 / 1.6;         // 1 mana tiap 1,6 detik
const ROUND_SEC = 180;                // durasi 3 menit
const PLAYER = 0, ENEMY = 1;
const TOWER_SHOT = { dmg: 60, range: 140, cool: 1.0 };

// Posisi 3 menara tiap pemain: 2 di pinggir, 1 raja di tengah belakang
const TOWER_LAYOUT = {
  [PLAYER]: [ { x: 95, y: 540, king: false }, { x: 265, y: 540, king: false }, { x: 180, y: 588, king: true } ],
  [ENEMY]:  [ { x: 95, y: 80,  king: false }, { x: 265, y: 80,  king: false }, { x: 180, y: 32,  king: true } ]
};

class ArenaScene extends Phaser.Scene {
  constructor() { super('arena'); }

  create() {
    // State permainan
    this.s = {
      t: ROUND_SEC, over: false, winner: null,
      mana: [5, 5], units: [], towers: [],
      hand: [[], []], queue: [[], []],   // hand: 4 kartu terlihat; queue: sisa deck
      sel: -1, aiT: 2.5
    };

    // Gambar latar lapangan
    const bg = this.add.graphics();
    bg.fillStyle(0x7a5c3a, 1); bg.fillRect(0, 0, W, ARENA_BOTTOM);
    bg.fillStyle(0x5a4226, 1); bg.fillRect(0, HALF_Y - 2, W, 4);
    bg.fillStyle(0xffffff, 0.06); bg.fillRect(0, DEPLOY_MIN_Y, W, DEPLOY_MAX_Y - DEPLOY_MIN_Y);

    // Bangun menara dan deck tiap pemain
    for (const owner of [PLAYER, ENEMY]) {
      for (const L of TOWER_LAYOUT[owner]) {
        const maxHp = L.king ? 2000 : 1000;
        this.s.towers.push({ owner, x: L.x, y: L.y, king: L.king, hp: maxHp, maxHp, alive: true, cool: 0, gfx: this.add.graphics() });
      }
      // Deck 8 kartu diacak; 4 pertama jadi tangan, sisanya antrean
      const deck = Phaser.Utils.Array.Shuffle(CARDS.slice());
      this.s.hand[owner] = deck.splice(0, 4);
      this.s.queue[owner] = deck;
    }

    // HUD
    this.hudG = this.add.graphics();
    this.hudT = this.add.text(8, 6, '', { font: '14px monospace', color: '#f2d27a' });
    this.cardBtns = [0, 1, 2, 3].map(() => ({
      g: this.add.graphics(),
      t: this.add.text(0, 0, '', { font: '11px sans-serif', color: '#ffffff', align: 'center' }).setOrigin(0.5)
    }));
    this.endT = this.add.text(W / 2, H * 0.42, '', { font: '28px sans-serif', color: '#ffd27a', align: 'center', backgroundColor: '#000000' })
      .setOrigin(0.5).setDepth(10).setVisible(false);
    this.hintT = this.add.text(W / 2, H * 0.52, '', { font: '14px sans-serif', color: '#ffffff', align: 'center' })
      .setOrigin(0.5).setDepth(10).setVisible(false);

    this.input.on('pointerdown', p => this.onTap(p));
  }

  // ----- Input -----
  onTap(p) {
    const s = this.s;
    if (s.over) { this.scene.restart(); return; }       // ketuk untuk main lagi
    if (p.y >= HUD_Y) {                                  // klik area kartu
      const i = Math.floor((p.x - 6) / 88);
      if (i < 0 || i > 3 || p.x - (6 + i * 88) > 80) return;
      s.sel = (s.sel === i) ? -1 : i;                    // pilih / batal pilih
      return;
    }
    if (s.sel < 0) return;
    if (p.y < DEPLOY_MIN_Y || p.y > DEPLOY_MAX_Y) return;
    const c = s.hand[PLAYER][s.sel];
    if (s.mana[PLAYER] < c.cost) return;               // mana kurang
    this.play(PLAYER, s.sel, p.x, p.y);
    s.sel = -1;
  }

  // ----- Pasang kartu -----
  play(owner, handIdx, x, y) {
    const s = this.s, c = s.hand[owner][handIdx];
    s.mana[owner] -= c.cost;
    s.queue[owner].push(c);                            // kartu dipakai kembali ke antrean
    s.hand[owner][handIdx] = s.queue[owner].shift();   // kartu baru masuk tangan
    const n = c.unitCount || 1;
    for (let i = 0; i < n; i++) {
      const ox = (i - (n - 1) / 2) * 18;               // unit kembar disebar sedikit
      s.units.push(this.makeUnit(owner, c, x + ox, y));
    }
  }

  makeUnit(owner, c, x, y) {
    return {
      owner, card: c, x, y, hp: c.hp, maxHp: c.hp, cool: 0, slow: 0,
      gfx: this.add.graphics(),
      lbl: this.add.text(0, 0, c.icon, { font: '16px sans-serif' }).setOrigin(0.5)
    };
  }

  // ----- AI lawan: pasang kartu acak tiap 2-4 detik -----
  aiPlay() {
    const s = this.s, opts = [];
    s.hand[ENEMY].forEach((c, i) => { if (c.cost <= s.mana[ENEMY]) opts.push(i); });
    if (!opts.length) return;
    const i = opts[Math.floor(Math.random() * opts.length)];
    this.play(ENEMY, i, 40 + Math.random() * 280, 60 + Math.random() * 180);
  }

  // ----- Loop utama -----
  update(time, delta) {
    const s = this.s;
    if (s.over) return;
    const dt = Math.min(delta / 1000, 0.05);

    s.t -= dt;
    if (s.t <= 0) { s.t = 0; this.finish(this.towerCountWinner()); return; }

    for (const o of [PLAYER, ENEMY]) s.mana[o] = Math.min(MANA_MAX, s.mana[o] + dt * MANA_PER_SEC);

    s.aiT -= dt;
    if (s.aiT <= 0) { s.aiT = 2 + Math.random() * 2; this.aiPlay(); }

    for (const t of s.towers) this.towerThink(t, dt);
    for (const u of s.units) if (u.hp > 0) { this.unitThink(u, dt); this.clampUnit(u); }

    // Buang unit yang mati
    s.units = s.units.filter(u => {
      if (u.hp <= 0) { u.gfx.destroy(); u.lbl.destroy(); return false; }
      return true;
    });

    // Cek raja tumbang = pemenang langsung
    const king = s.towers.find(t => t.king && !t.alive);
    if (king) { this.finish(king.owner === PLAYER ? ENEMY : PLAYER); return; }

    this.draw();
  }

  // ----- Menara -----
  towerThink(t, dt) {
    if (!t.alive) return;
    t.cool -= dt;
    if (t.cool > 0) return;
    const e = this.nearestEnemyUnit(t.owner, t.x, t.y, TOWER_SHOT.range);
    if (e) { e.hp -= TOWER_SHOT.dmg; t.cool = TOWER_SHOT.cool; }
  }

  nearestEnemyUnit(owner, x, y, range) {
    let best = null, bd = range;
    for (const u of this.s.units) {
      if (u.owner === owner || u.hp <= 0) continue;
      const d = Math.hypot(u.x - x, u.y - y);
      if (d <= bd) { bd = d; best = u; }
    }
    return best;
  }

  // ----- Unit -----
  unitThink(u, dt) {
    const c = u.card;
    u.cool -= dt;
    if (u.slow > 0) u.slow -= dt;

    // Dokter Perang: sembuhkan sekutu yang terluka, tidak menyerang
    if (c.heal) {
      if (u.cool <= 0) {
        const ally = this.wounded(u, c.range);
        if (ally) { ally.hp = Math.min(ally.maxHp, ally.hp + c.heal); u.cool = c.atk; }
      }
      this.march(u, dt);
      return;
    }

    const tgt = this.findTarget(u);
    if (tgt && tgt.d <= c.range + (tgt.isTower ? 22 : 0)) {
      if (u.cool <= 0) this.attack(u, tgt);           // dalam jangkauan: serang
      return;
    }
    if (tgt && tgt.d > 0 && tgt.d <= 200) {           // musuh dekat: kejar
      const sp = c.speed * (u.slow > 0 ? 0.5 : 1) * dt;
      u.x += (tgt.x - u.x) / tgt.d * sp;
      u.y += (tgt.y - u.y) / tgt.d * sp;
      return;
    }
    this.march(u, dt);                                 // tidak ada musuh: maju
  }

  march(u, dt) {
    const dir = u.owner === PLAYER ? -1 : 1;
    u.y += dir * u.card.speed * (u.slow > 0 ? 0.5 : 1) * dt;
  }

  clampUnit(u) {
    u.x = Math.max(20, Math.min(W - 20, u.x));
    u.y = Math.max(0, Math.min(ARENA_BOTTOM, u.y));
  }

  // Cari target terdekat: unit musuh dulu (jarak 200), lalu menara (jarak 260)
  findTarget(u) {
    const s = this.s;
    let best = null;
    for (const e of s.units) {
      if (e.owner === u.owner || e.hp <= 0) continue;
      if (e.card.air && u.card.range < 60) continue;   // unit terbang hanya bisa diserang jarak jauh
      const d = Math.hypot(e.x - u.x, e.y - u.y);
      if (d <= 200 && (!best || d < best.d)) best = { t: e, isTower: false, d, x: e.x, y: e.y };
    }
    for (const t of s.towers) {
      if (t.owner === u.owner || !t.alive) continue;
      const d = Math.hypot(t.x - u.x, t.y - u.y);
      if (d <= 260 && (!best || d < best.d)) best = { t, isTower: true, d, x: t.x, y: t.y };
    }
    return best;
  }

  wounded(u, range) {
    let best = null, bd = range;
    for (const a of this.s.units) {
      if (a.owner !== u.owner || a.hp <= 0 || a.hp >= a.maxHp) continue;
      const d = Math.hypot(a.x - u.x, a.y - u.y);
      if (d <= bd) { bd = d; best = a; }
    }
    return best;
  }

  attack(u, tgt) {
    const c = u.card;
    u.cool = c.atk;
    if (tgt.isTower) {
      tgt.t.hp -= c.dmg;
      if (tgt.t.hp <= 0) { tgt.t.hp = 0; tgt.t.alive = false; }
      return;
    }
    const e = tgt.t;
    if (c.special === 'aoe') {                         // Penyihir Api: damage area
      for (const v of this.s.units) {
        if (v.owner !== u.owner && v.hp > 0 && Math.hypot(v.x - e.x, v.y - e.y) <= 70) v.hp -= c.dmg;
      }
      return;
    }
    e.hp -= c.dmg;
    if (c.special === 'slow') e.slow = 2;             // Raksasa Es: lawan melambat 2 detik
  }

  // ----- Akhir pertandingan -----
  towerCountWinner() {
    const alive = o => this.s.towers.filter(t => t.owner === o && t.alive).length;
    const p = alive(PLAYER), e = alive(ENEMY);
    return p > e ? PLAYER : e > p ? ENEMY : null;
  }

  finish(winner) {
    const s = this.s;
    s.over = true; s.winner = winner;
    this.endT.setText(winner === PLAYER ? 'MENANG!' : winner === ENEMY ? 'KALAH' : 'SERI').setVisible(true);
    this.hintT.setText('Ketuk layar untuk main lagi').setVisible(true);
  }

  // ----- Gambar -----
  draw() {
    const s = this.s;

    for (const t of s.towers) {
      const g = t.gfx; g.clear();
      if (!t.alive) continue;
      const sz = t.king ? 34 : 26;
      g.fillStyle(t.owner === PLAYER ? 0x3a6fb0 : 0xb03a3a, 1);
      g.fillRect(t.x - sz / 2, t.y - sz / 2, sz, sz);
      g.lineStyle(2, 0xf2d27a, 1); g.strokeRect(t.x - sz / 2, t.y - sz / 2, sz, sz);
      g.fillStyle(0x000000, 1); g.fillRect(t.x - 22, t.y - sz / 2 - 8, 44, 5);
      g.fillStyle(0x6ddc6d, 1); g.fillRect(t.x - 22, t.y - sz / 2 - 8, 44 * (t.hp / t.maxHp), 5);
    }

    for (const u of s.units) {
      const g = u.gfx; g.clear();
      g.fillStyle(u.owner === PLAYER ? 0x5b8fd6 : 0xd65b5b, 1);
      g.fillCircle(u.x, u.y, 13);
      g.lineStyle(2, 0xf2d27a, 1); g.strokeCircle(u.x, u.y, 13);
      g.fillStyle(0x000000, 1); g.fillRect(u.x - 14, u.y - 20, 28, 4);
      g.fillStyle(0x6ddc6d, 1); g.fillRect(u.x - 14, u.y - 20, 28 * Math.max(0, u.hp / u.maxHp), 4);
      u.lbl.setPosition(u.x, u.y);
    }

    // Bagian bawah: mana dan kartu
    this.hudG.clear();
    this.hudG.fillStyle(0x0b0907, 1); this.hudG.fillRect(0, ARENA_BOTTOM, W, H - ARENA_BOTTOM);
    this.hudG.fillStyle(0x333333, 1); this.hudG.fillRect(6, 626, W - 12, 10);
    this.hudG.fillStyle(0x4aa3ff, 1); this.hudG.fillRect(6, 626, (W - 12) * s.mana[PLAYER] / MANA_MAX, 10);

    s.hand[PLAYER].forEach((c, i) => {
      const b = this.cardBtns[i], x = 6 + i * 88, y = HUD_Y, w = 80, h = 72;
      const ok = s.mana[PLAYER] >= c.cost;
      b.g.clear();
      b.g.fillStyle(ok ? 0x2c3d52 : 0x1a1a1a, 1); b.g.fillRoundedRect(x, y, w, h, 8);
      b.g.lineStyle(s.sel === i ? 3 : 1, s.sel === i ? 0xffd27a : 0x6a5a3a, 1);
      b.g.strokeRoundedRect(x, y, w, h, 8);
      b.t.setPosition(x + w / 2, y + h / 2).setText(`${c.icon} ${c.name}\n${c.cost} ⚡`).setAlpha(ok ? 1 : 0.5);
    });

    const sec = Math.ceil(s.t), mm = Math.floor(sec / 60), ss = String(sec % 60).padStart(2, '0');
    const pa = s.towers.filter(t => t.owner === PLAYER && t.alive).length;
    const ea = s.towers.filter(t => t.owner === ENEMY && t.alive).length;
    this.hudT.setText(`Waktu ${mm}:${ss}   Menara kamu ${pa} | lawan ${ea}`);
  }
}

const config = {
  type: Phaser.AUTO,
  parent: 'game',
  width: W,
  height: H,
  backgroundColor: '#2b2118',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [ArenaScene]
};

new Phaser.Game(config);
