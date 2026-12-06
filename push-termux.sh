#!/data/data/com.termux/files/usr/bin/bash
# Pemakaian: bash push-termux.sh /path/ke/arena-sword-repo.zip
set -e
ZIP="$1"
[ -f "$ZIP" ] || { echo "Zip tidak ditemukan: $ZIP"; exit 1; }
REPO="$HOME/Arena-Sword"
pkg install -y git unzip >/dev/null
if [ ! -d "$REPO/.git" ]; then
  git clone https://github.com/nandayogas/Arena-Sword.git "$REPO"
fi
cd "$REPO"
unzip -o "$ZIP" -d "$REPO" >/dev/null
git add -A
if git diff --cached --quiet; then
  echo "Tidak ada perubahan untuk di-push."
else
  git commit -m "Build 0.2: integrasi asset pack"
  git push -u origin HEAD
  echo "Selesai. Cek https://nandayogas.github.io/Arena-Sword/ setelah beberapa menit."
fi
