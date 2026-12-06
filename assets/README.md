# ARENA SWORD — Starter Asset Pack

Isi:
- knight_red_steel.obj + .mtl — karakter knight blockout.
- long_sword.obj + .mtl
- great_sword.obj + .mtl
- battle_axe.obj + .mtl
- spear.obj + .mtl
- shield_red_gold.obj + .mtl
- colosseum_arena_blockout.obj + .mtl
- duel_hud_reference.svg — layout HUD duel.

Catatan penting:
Ini aset blockout low-poly berbasis bentuk dasar, bukan model AAA final. Belum ada rig/skeleton, animasi, UV texture maps, atau physics rig. Gunakan untuk prototipe, skala, layout, dan pipeline import. Untuk karakter bergerak, Claude perlu menambahkan rigging/animasi atau mengganti model dengan karakter rigged.

Koordinat: Y-up. Knight menghadap +Z. Arena berpusat di origin.

Three.js:
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
const obj = await new OBJLoader().loadAsync('/assets/knight_red_steel.obj');
scene.add(obj);
