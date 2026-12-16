// Props estilo Doom (8 ângulos) posicionados conforme o tipo de quarteirão.
import * as THREE from 'three';
import { mipmap } from './perf.js';
const PG = window.PROPGEN, SETS = {}, STEP = Math.PI / 4;

// pesos por zona: calçada (virado para a rua) e vão entre prédios (tralha)
const WALK = {
  centro:    { vending_blue: 2, vending_red: 1, vending_purple: 1, bin_green: 3, bench: 2, plant: 2, hydrant: 1, electric_box: 1 },
  residencial:{ bin_green: 3, bin_grey: 2, bench: 2, plant: 3, hydrant: 2, electric_box: 1 },
  periferia: { bin_grey: 3, hydrant: 1, electric_box: 2, trash_bags: 3, barrel_rust: 1, cone: 1, tire1: 1 }
};
const BACK = {
  centro:    { dumpster: 3, trash_bags: 2, electric_box: 1, crate_cardboard: 1 },
  residencial:{ dumpster: 1, trash_bags: 2, crate_cardboard: 2, crate_wood: 1 },
  periferia: { trash_bags: 3, tires3: 2, barrel_rust: 2, barrel_toxic: 1, crate_wood: 2, fridge: 1, sofa_ochre: 1, barrel_fire: 1 }
};
const pick = (t, v) => { let s = 0; for (const k in t) s += t[k]; v *= s; for (const k in t) if ((v -= t[k]) <= 0) return k; return Object.keys(t)[0]; };

// devolve os props de um quarteirão em coordenadas locais (0..blk). yaw = para onde a frente aponta.
export function planProps(bx, bz, block, d, blk, hash) {
  const out = [];
  const r = (i, k) => hash(bx * 64 + i, bz * 64 + k, 77);
  const add = (id, x, z, yaw) => {
    const def = PG.DEFS[id], s = def.solid || [0.3, 0.3], rad = Math.max(s[0], s[1]);
    if (block.lots.some(l => Math.abs(x - l.x) < l.w / 2 + rad + 0.2 && Math.abs(z - l.z) < l.d / 2 + rad + 0.2)) return;
    if (out.some(p => Math.hypot(p.x - x, p.z - z) < p.rad + rad + 0.4)) return;
    out.push({ id, x, z, yaw, rad: rad * 0.85 });
  };
  if (block.park) {
    // praça: bancos em volta de um passeio central, lixeiras ao lado, plantas espalhadas
    const c = blk / 2;
    for (let i = 0; i < 8; i++) {
      const a = i * STEP, x = c + Math.sin(a) * 14, z = c + Math.cos(a) * 14;
      add(i % 2 ? 'bench_stone' : 'bench', x, z, a + Math.PI);
      if (i % 2 === 0) add('bin_green', x + Math.cos(a) * 1.8, z - Math.sin(a) * 1.8, a + Math.PI);
    }
    add('idol', c, c, 0);
    for (let i = 0; i < 24; i++) add('plant', 8 + r(i, 1) * (blk - 16), 8 + r(i, 2) * (blk - 16), r(i, 3) * 6.28);
    return out;
  }
  const zona = d > 0.6 ? 'centro' : d > 0.38 ? 'residencial' : 'periferia';
  // calçada: 4 lados, longe das esquinas (semáforos)
  for (let side = 0; side < 4; side++) for (let i = 0; i < 4; i++) {
    const k = side * 10 + i;
    if (r(k, 4) > 0.6) continue;
    const t = 10 + i * 24 + r(k, 5) * 12, id = pick(WALK[zona], r(k, 6));
    const e = id === 'hydrant' || id === 'cone' ? 0.6 : 2.2; // hidrante no meio-fio, o resto recuado
    const [x, z, yaw] = [[t, e, Math.PI], [t, blk - e, 0], [e, t, -Math.PI / 2], [blk - e, t, Math.PI / 2]][side];
    add(id, x, z, yaw);
  }
  // tralha encostada nas paredes laterais dos prédios
  block.lots.forEach((l, n) => {
    if (r(n, 8) > (zona === 'periferia' ? 0.85 : 0.45)) return;
    const s = r(n, 9) < 0.5 ? -1 : 1, z = l.z + (r(n, 10) - 0.5) * l.d * 0.7;
    for (let j = 0; j < (zona === 'periferia' ? 3 : 2); j++) {
      const id = pick(BACK[zona], r(n, 11 + j)), def = PG.DEFS[id];
      add(id, l.x + s * (l.w / 2 + Math.max(...(def.solid || [0.3, 0.3])) + 0.25), z + j * 2.3, s * Math.PI / 2);
    }
  });
  return out;
}

function prep(id) {
  if (SETS[id]) return SETS[id];
  const b = PG.bake(id);
  const mats = b.frames.map(f => {
    const t = new THREE.CanvasTexture(f.map);
    mipmap(t); t.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.5 });
  });
  return (SETS[id] = { mats, geo: new THREE.PlaneGeometry(b.w, b.h).translate(0, b.h / 2, 0), drop: b.vmin * 0.6 });
}

// gera todos os sprites + materiais antes do jogo começar; devolve as texturas para subir à GPU
export async function preloadProps(onStep) {
  const ids = Object.keys(PG.DEFS), tex = [];
  for (let k = 0; k < ids.length; k++) {
    for (const m of prep(ids[k]).mats) tex.push(m.map);
    onStep((k + 1) / ids.length);
    if (k % 3 === 2) await new Promise(r => requestAnimationFrame(() => r()));
  }
  return tex;
}

export function buildProps(list) {
  const g = new THREE.Group();
  for (const p of list) {
    const S = prep(p.id), m = new THREE.Mesh(S.geo, S.mats[0]);
    m.position.set(p.x, 0.15 + S.drop, p.z); m.userData = { S, yaw: p.yaw }; g.add(m);
  }
  g.dispose = () => {}; // geometria e materiais são compartilhados
  return g;
}

// gira cada sprite para a câmera e troca a "foto" conforme o ângulo de visão
export function updateProps(g, offX, offZ, cam, far = 90) {
  for (const m of g.children) {
    const dx = cam.x - offX - m.position.x, dz = cam.z - offZ - m.position.z;
    if (!(m.visible = dx * dx + dz * dz < far * far)) continue;
    const phi = Math.atan2(dx, dz), { S, yaw } = m.userData;
    m.rotation.y = phi;
    m.material = S.mats[((Math.round((phi - yaw) / STEP) % 8) + 8) % 8];
  }
}
