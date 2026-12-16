// Prévia do novo estilo: só os 5 prédios mais próximos do centro do mapa.
import * as THREE from 'three';
const C = h => new THREE.Color(h);
const WALL = [0xb9a48a, 0x8796a6, 0xa9685a, 0xcfc9bc, 0x6f7a78], HEI = [25, 37, 52, 31, 64];
const TRIM = C(0xe6e0d2), DARK = C(0x30343a), GLASS = [C(0x243447), C(0x35516b), C(0x5d86a8), C(0xf0cf7a)];
const AC = C(0xd8dade), GRILL = C(0x5a6068), ROOF = C(0x4a4a4c), C_TELHA = C(0xa4553a);

export function pickFive(getBlock, PITCH, HALF) {
  const all = [];
  for (let bx = -3; bx < 3; bx++) for (let bz = -3; bz < 3; bz++)
    for (const l of getBlock(bx, bz).lots) all.push({ l, bx, bz, d: Math.hypot(bx * PITCH + HALF + l.x, bz * PITCH + HALF + l.z) });
  return new Map(all.sort((a, b) => a.d - b.d).slice(0, 5).map((o, i) => [`${o.bx},${o.bz},${o.l.x},${o.l.z}`, i]));
}

// monta um prédio: detail=false → volume + faixas de vidro (longe); detail=true → janelas (perto)
function make(l, st, hash, detail) {
  const P = [], solids = [], { n, wall, set, ac, seed, low } = st;
  const box = (x, y, z, w, h, d, c, kind = 'box') => P.push({ kind, x, y, z, w, h, d, c });
  const base = (...a) => { if (!detail) box(...a); };
  const solid = (x, y, z, w, h, d, c) => { base(x, y, z, w, h, d, c); solids.push({ x, y, z, w, h, d }); };
  const face = (f, W, D, u, y, out, w, h, t, c) => {
    const s = f % 2 ? -1 : 1;
    if (f < 2) box(l.x + u, y, l.z + s * (D / 2 + out), w, h, t, c);
    else box(l.x + s * (W / 2 + out), y, l.z + u, t, h, w, c);
  };
  const tier = (W, D, y0, y1) => {
    solid(l.x, y0, l.z, W, y1 - y0, D, wall);
    const floors = Math.max(1, Math.floor((y1 - y0 - 0.8) / 3.3));
    if (detail) for (let f = 0; f < 4; f++) {
      const len = f < 2 ? W : D, cols = Math.max(2, Math.floor((len - 1.6) / 2.8)), step = (len - 1.6) / cols;
      for (let a = 0; a < floors; a++) for (let b = 0; b < cols; b++) {
        const u = -len / 2 + 0.8 + (b + 0.5) * step, y = y0 + 1.1 + a * 3.3;
        if (y0 === 0 && a === 0 && f === 0 && Math.abs(u) < 2.4) continue;
        const k = seed * 8 + f, r = hash(k, a * 64 + b, 91), ww = Math.min(1.46, step - 0.3);
        face(f, W, D, u, y - 0.12, 0.03, ww + 0.24, 1.94, 0.1, TRIM);
        face(f, W, D, u, y, 0.07, ww, 1.7, 0.1, GLASS[r < 0.08 ? 3 : Math.floor(r * 3) % 3]);
        face(f, W, D, u, y, 0.13, 0.08, 1.7, 0.04, TRIM);
        face(f, W, D, u, y - 0.24, 0.14, ww + 0.44, 0.12, 0.3, TRIM);
        if (ac && a > 0 && hash(k, a * 64 + b, 92) < 0.22) {
          face(f, W, D, u, y - 0.82, 0.28, 1.0, 0.55, 0.55, AC);
          for (let g = 0; g < 3; g++) face(f, W, D, u - 0.15, y - 0.72 + g * 0.15, 0.57, 0.55, 0.05, 0.04, GRILL);
        }
      }
    }
    else {
      for (let a = 0; a < floors; a++) box(l.x, y0 + 1.1 + a * 3.3, l.z, W + 0.1, 1.7, D + 0.1, GLASS[1]);
    }
    if (detail) return;
    for (let f = 0; f < 4; f++) face(f, W, D, 0, y1 - 0.45, 0.2, (f < 2 ? W : D) + 0.8, 0.45, 0.4, TRIM);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(l.x + sx * W / 2, y0, l.z + sz * D / 2, 0.6, y1 - y0, 0.6, TRIM);
    box(l.x, y1, l.z, W - 0.6, 0.15, D - 0.6, ROOF);
  };
  const mid = set ? l.h * 0.7 : l.h;
  tier(l.w, l.d, 0, mid);
  if (mid < l.h) tier(l.w * 0.65, l.d * 0.65, mid, l.h);
  if (!detail) {
    face(0, l.w, l.d, 0, 0, 0.09, 3.0, 3.2, 0.12, DARK);
    for (const u of [-0.7, 0.7]) face(0, l.w, l.d, u, 0.1, 0.16, 1.2, 2.7, 0.05, GLASS[2]);
    face(0, l.w, l.d, 0, 3.3, 0.7, 4.2, 0.25, 1.4, wall);
    if (low) box(l.x, l.h + 0.15, l.z, l.w, Math.min(l.w, l.d) * 0.22, l.d, C_TELHA, 'pyr');
    else {
      const k = set ? 0.65 : 1, tx = l.x - l.w * k * 0.2, tz = l.z - l.d * k * 0.2;
      solid(tx, l.h, tz, 3, 1, 3, DARK);
      box(tx, l.h + 1, tz, 3.2, 2.6, 3.2, AC, 'hex');
    }
  }
  return { parts: P, solids };
}

export function remodel(bx, bz, block, chosen, hash) {
  block.lots.forEach((l, i) => {
    const n = chosen.get(`${bx},${bz},${l.x},${l.z}`), seed = (bx * 7919 + bz * 131 + i) | 0;
    const old = block.parts.find(p => p.x === l.x && p.z === l.z);
    block.parts = block.parts.filter(p => p.x !== l.x || p.z !== l.z);
    if (n !== undefined) l.h = HEI[n];
    const low = n === undefined && l.h < 14;
    const st = { n, seed, low, wall: n !== undefined ? C(WALL[n]) : old.c,
      set: n !== undefined ? n % 2 === 1 : l.h > 30 && hash(seed, 1, 93) < 0.5,
      ac: n !== undefined ? n % 2 === 0 : hash(seed, 2, 93) < 0.55 };
    const m = make(l, st, hash, false);
    l.solids = m.solids; l.windows = () => make(l, st, hash, true).parts;
    // as faixas de longe ficam separadas para sumirem quando as janelas aparecem
    for (const p of m.parts) (p.c === GLASS[1] && p.h === 1.7 && p.w > 1.5 ? block.bands : block.parts).push(p);
  });
}

// colisão 3D com o formato real; devolve o quanto empurrar o jogador (coordenadas do quarteirão)
export function collideSolids(lots, x, y, z, eye, fly) {
  const R = 0.45;
  let dx = 0, dy = 0, dz = 0;
  for (const l of lots) for (const s of l.solids || []) {
    const px = x + dx, py = y + dy, pz = z + dz;
    const x0 = s.x - s.w / 2 - R, x1 = s.x + s.w / 2 + R, z0 = s.z - s.d / 2 - R, z1 = s.z + s.d / 2 + R;
    const feet = fly ? 0.4 : eye, y0 = s.y - 0.2, y1 = s.y + 0.15 + s.h + feet;
    if (px <= x0 || px >= x1 || pz <= z0 || pz >= z1 || py <= y0 || py >= y1) continue;
    const m = [[x0 - px, 0, 0], [x1 - px, 0, 0], [0, 0, z0 - pz], [0, 0, z1 - pz]];
    if (fly) m.push([0, y0 - py, 0], [0, y1 - py, 0]);
    const best = m.sort((a, b) => Math.hypot(...a) - Math.hypot(...b))[0];
    dx += best[0]; dy += best[1]; dz += best[2];
  }
  return { dx, dy, dz };
}
