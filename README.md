# Arena-Sword

Game kartu strategi real-time, berjalan di browser (HTML5 + Phaser 3).

## Status
- **Fase 1 (sekarang):** arena, 3 menara per pemain, 8 kartu, mana, dan lawan AI.
- **Fase 2 (berikutnya):** multiplayer online 1v1 dengan Supabase Realtime (`js/multiplayer.js`).

## Struktur folder
```
arena-sword/
├── index.html          halaman utama
├── css/style.css       tampilan
├── js/cards.js         data 8 karakter (ubah angka di sini)
├── js/game.js          logika game: menara, unit, mana, AI, gambar
└── supabase/schema.sql setup database (dipakai di Fase 2)
```

## Cara main (Fase 1)
1. Buka `index.html` di Chrome.
2. Di bawah layar ada 4 kartu. Ketuk satu kartu untuk memilihnya.
3. Ketuk area terang di tengah-bawah lapangan untuk memasang kartu.
4. Mana (bar biru) harus cukup untuk biaya kartu.
5. Hancurkan raja (menara tengah) lawan untuk menang. Kalau waktu habis, menang yang tersisa menara lebih banyak.

## Deploy ke GitHub Pages
1. Hapus isi repo lama (sudah dilakukan), lalu salin semua file dan folder di atas ke folder repo `Arena-Sword`.
2. Di terminal Termux:
   ```bash
   cd ~/Arena-Sword
   git add .
   git commit -m "Arena-Sword Fase 1"
   git push
   ```
3. Di GitHub: **Settings → Pages → Deploy from a branch → main → / (root) → Save**.
4. Tunggu 1-3 menit. Alamatnya: `https://nandayogas.github.io/Arena-Sword/`

## Setup Supabase (untuk Fase 2)
1. Buat project di supabase.com (gratis).
2. Buka **SQL Editor**, tempel isi `supabase/schema.sql`, lalu klik **Run**.
3. Simpan **Project URL** dan **anon public key** dari Settings → API. Kunci ini akan dipakai di Fase 2.

## Catatan
- Angka kartu di `js/cards.js` dan `supabase/schema.sql` harus sama. Kalau ubah salah satu, ubah juga yang lain.
- Pengaturan keamanan di SQL masih terbuka untuk prototipe.
