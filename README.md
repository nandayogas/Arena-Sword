# ARENA SWORD

Game duel medieval 3D berbasis browser (Three.js). Saat ini: Build 0.3 (Rapier.js: hit senjata, blok, stamina, HP).

Live (GitHub Pages): https://nandayogas.github.io/Arena-Sword/

## Struktur
- `index.html` — Build 0.2 (aset OBJ/MTL sudah tertanam di dalam file).
- `assets/` — aset asli dari ASSET_PACK (OBJ, MTL, referensi HUD SVG). Tidak diubah.
- `.nojekyll` — agar GitHub Pages tidak memproses file lewat Jekyll.

## Kontrol
- PC: WASD / panah gerak, Shift lari, Q/E atau seret layar putar kamera.
- Android: joystick kiri bawah, tombol LARI kanan bawah, seret layar putar kamera.

## Build 0.3
- Fisika: Rapier.js 0.12 (dimuat dari jsDelivr). Hurtbox kedua knight dan lantai sebagai collider; pukulan dicek dengan raycast sepanjang bilah.
- Serang: Space / klik kiri (Android: tombol SERANG). Blok: F / klik kanan (Android: tombol BLOK).
- Stamina terkuras saat serang, blok, dan lari. HP 100 per knight.
- R untuk ulang setelah ronde selesai.
- Belum ada: ragdoll penuh, tubuh dinamis, dan multiplayer.
