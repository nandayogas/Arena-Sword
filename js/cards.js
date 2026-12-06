// ===== Data 8 karakter orisinal Arena-Sword =====
// Angka di sini bisa diubah untuk menyeimbangkan game.
//   cost    : biaya mana (2-6)
//   hp      : darah per unit
//   dmg     : damage per serangan
//   speed   : kecepatan gerak (pixel per detik)
//   range   : jarak serang (pixel). Di bawah 60 dianggap jarak dekat.
//   atk     : jeda antar serangan (detik)
//   air     : true = unit terbang, hanya bisa diserang unit jarak jauh
//   heal    : HP yang dipulihkan ke sekutu (hanya Dokter Perang)
//   special : 'aoe' (damage area), 'slow' (memperlambat), atau null
//   unitCount: jumlah unit yang muncul sekali pasang

const CARDS = [
  { id: 'ksatria_baja',     name: 'Ksatria Baja',     icon: '🛡️', cost: 4, hp: 900,  dmg: 60,  speed: 40, range: 34,  atk: 1.4, air: false, heal: 0,  special: null,   unitCount: 1 },
  { id: 'pemanah_rimba',    name: 'Pemanah Rimba',    icon: '🏹', cost: 3, hp: 300,  dmg: 70,  speed: 60, range: 170, atk: 1.2, air: false, heal: 0,  special: null,   unitCount: 1 },
  { id: 'golem_batu',       name: 'Golem Batu',       icon: '🪨', cost: 6, hp: 2000, dmg: 180, speed: 22, range: 40,  atk: 2.0, air: false, heal: 0,  special: null,   unitCount: 1 },
  { id: 'penyihir_api',     name: 'Penyihir Api',     icon: '🔥', cost: 5, hp: 350,  dmg: 90,  speed: 45, range: 150, atk: 1.8, air: false, heal: 0,  special: 'aoe',  unitCount: 1 },
  { id: 'pasukan_bayangan', name: 'Pasukan Bayangan', icon: '🌑', cost: 3, hp: 150,  dmg: 40,  speed: 75, range: 30,  atk: 1.0, air: false, heal: 0,  special: null,   unitCount: 3 },
  { id: 'raksasa_es',       name: 'Raksasa Es',       icon: '❄️', cost: 5, hp: 1200, dmg: 80,  speed: 26, range: 36,  atk: 1.6, air: false, heal: 0,  special: 'slow', unitCount: 1 },
  { id: 'dokter_perang',    name: 'Dokter Perang',    icon: '⛑️', cost: 4, hp: 450,  dmg: 0,   speed: 42, range: 140, atk: 1.5, air: false, heal: 40, special: null,   unitCount: 1 },
  { id: 'naga_kecil',       name: 'Naga Kecil',       icon: '🐉', cost: 4, hp: 500,  dmg: 55,  speed: 55, range: 110, atk: 1.1, air: true,  heal: 0,  special: null,   unitCount: 1 }
];
