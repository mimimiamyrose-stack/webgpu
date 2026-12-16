import * as THREE from 'three';
import { pickFive, remodel, collideSolids } from './predios.js';
import { planProps, buildProps, updateProps, preloadProps } from './props_city.js';
import { createGirl } from './garota.js?v=4';
import { PERF, createCuller, createAdaptiveRes } from './perf.js';

// ---- loading: barra de progresso real ----
const $ = id => document.getElementById(id), nextFrame = () => new Promise(r => requestAnimationFrame(() => r()));
let lastProg = 0;
const prog = (p, t) => { lastProg = Math.max(lastProg, Math.min(1, p)); $('lb').style.width = (lastProg * 100).toFixed(0) + '%'; if (t) $('lt').textContent = t; };
prog(0.02, 'Iniciando gráficos…'); await nextFrame();

// ================= RENDER (gráfico serrilhado, igual ao original) =================
const renderer = new THREE.WebGPURenderer({ antialias: false, powerPreference: 'high-performance', forceWebGL: true });
let PIX = 2.1; // tamanho do 'pixel' na tela (baixa resolução = visual retrô serrilhado)
renderer.setPixelRatio(1);
const fit = () => renderer.setSize(Math.ceil(innerWidth / PIX), Math.ceil(innerHeight / PIX), false);
fit();
await renderer.init();   // backend pronto antes de montar qualquer coisa
document.body.appendChild(renderer.domElement);

const SKY = 0xaecbe0;
const scene = new THREE.Scene();
scene.background = new THREE.Color(SKY);
scene.fog = new THREE.Fog(SKY, 30, 440);
const camera = new THREE.PerspectiveCamera(80, innerWidth / innerHeight, 0.3, PERF.FAR);
camera.rotation.order = 'YXZ';
const adapt = createAdaptiveRes({ base: PIX, set: v => { PIX = v; fit(); } });
scene.add(new THREE.HemisphereLight(0xdfeaff, 0x55524a, 1.5));
const sun = new THREE.DirectionalLight(0xfff1d8, 2.4);
sun.position.set(0.5, 1, 0.35);
scene.add(sun);

// ---- efeito Ultrakill: cores posterizadas (paleta reduzida), tecla P liga/desliga ----
let post = null, posterOn = true;
try {
  const { pass, renderOutput, floor, vec4 } = THREE.TSL, LEVELS = 6;  // 6 tons por canal (menor = mais chapado)
  post = new THREE.PostProcessing(renderer);
  post.outputColorTransform = false;                                   // posteriza já na cor final (sRGB)
  const col = renderOutput(pass(scene, camera)).rgb;
  post.outputNode = vec4(floor(col.mul(LEVELS).add(0.5)).div(LEVELS), 1);
} catch (err) { console.warn('Posterização indisponível:', err); post = null; }

// ================= MUNDO: 420 km x 420 km =================
const ROAD = 9, HALF = ROAD / 2;   // largura da rua (antes 16 m)
const BLK = 96;                    // quarteirão = 96 m (antes 104 m)
const PITCH = ROAD + BLK;          // distância entre eixos de rua = 105 m (antes 120 m)
const SIDE = 3;              // calçada
const NB = 4000;              // 4000 quarteirões * 105 m = 420 km (antes 600 km)
const LIM = NB * PITCH / 2 - 5;
const CB = 4, CH = CB * PITCH;    // chunk = 4x4 quarteirões (480 m)
const CMIN = -NB / CB / 2, CMAX = NB / CB / 2 - 1;
const perf = createCuller(camera, CH);
const EYE = 1.85;              // altura dos olhos (antes 1.7, protagonista um pouco maior)

const hash = (a, b, c = 0) => {
  let h = Math.imul(a | 0, 0x27d4eb2d) ^ Math.imul(b | 0, 0x165667b1) ^ Math.imul(c | 0, 0x9e3779b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
};
const vnoise = (x, z, s) => {
  const xi = Math.floor(x), zi = Math.floor(z), fx = x - xi, fz = z - zi;
  const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  const a = hash(xi, zi, s), b = hash(xi + 1, zi, s), c = hash(xi, zi + 1, s), d = hash(xi + 1, zi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
const density = (bx, bz) => vnoise(bx / 25, bz / 25, 1) * 0.65 + vnoise(bx / 7, bz / 7, 2) * 0.35;

// ---------- prédios (sem textura, só cor sólida + flat shading) ----------
const PAL = [0x9aa3ad, 0x7d8791, 0xb7a88f, 0xc9c1b0, 0x6f7f8f, 0x8d9aa8, 0xa5978a, 0xd4d0c8].map(c => new THREE.Color(c));
const C_ROOF = new THREE.Color(0xa4553a), C_SIDEWALK = new THREE.Color(0x8c8c8a), C_PARK = new THREE.Color(0x4f8a45);
const C_POLE = new THREE.Color(0x2b2b2b), C_HEAD = new THREE.Color(0x111111), C_LINE = new THREE.Color(0xe8d44a);

const blockCache = new Map();
let chosen = null;
function getBlock(bx, bz) {
  const key = bx * 10007 + bz;
  let b = blockCache.get(key);
  if (b) return b;
  if (blockCache.size > 2000) blockCache.clear();
  b = makeBlock(bx, bz);
  b.bands = [];
  if (chosen) remodel(bx, bz, b, chosen, hash);
  b.props = planProps(bx, bz, b, density(bx, bz), BLK, hash);
  blockCache.set(key, b);
  return b;
}
function makeBlock(bx, bz) {
  const d = density(bx, bz), lots = [], parts = [];
  if (d < 0.2 && hash(bx, bz, 3) < 0.5) return { park: true, lots, parts };
  const n = d > 0.6 ? (hash(bx, bz, 4) < 0.5 ? 1 : 2) : d > 0.38 ? 2 : 3;
  const L = (BLK - 2 * SIDE) / n, gap = n === 1 ? 5 : 3, mx = L - 2 * gap;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const r = k => hash(bx * 16 + i, bz * 16 + j, 10 + k);
    const w = mx * (0.8 + 0.2 * r(0)), dd = mx * (0.8 + 0.2 * r(1));
    const x = SIDE + (i + 0.5) * L + (r(2) - 0.5) * (mx - w), z = SIDE + (j + 0.5) * L + (r(3) - 0.5) * (mx - dd);
    let h = 5 + Math.pow(d, 2.4) * 260 * (0.35 + 0.65 * r(4));
    if (n === 3) h = Math.min(h, 16);
    lots.push({ x, z, w, d: dd, h });
    const col = PAL[Math.floor(r(5) * PAL.length)].clone().multiplyScalar(0.9 + 0.2 * r(6));
    const col2 = col.clone().multiplyScalar(0.85), q = r(7);
    const t = h < 14 ? 3 : h < 40 ? (q < 0.4 ? 0 : q < 0.6 ? 3 : q < 0.8 ? 2 : 1) : (q < 0.3 ? 1 : q < 0.55 ? 4 : q < 0.8 ? 2 : 0);
    const P = (kind, px, py, pz, pw, ph, pd, c) => parts.push({ kind, x: px, y: py, z: pz, w: pw, h: ph, d: pd, c });
    if (t === 0) P('box', x, 0, z, w, h, dd, col);
    else if (t === 1) { P('box', x, 0, z, w, h * 0.65, dd, col); P('box', x, h * 0.65, z, w * 0.6, h * 0.35, dd * 0.6, col2); }
    else if (t === 2) { const s = Math.min(w, dd); P('hex', x, 0, z, s, h, s, col); }
    else if (t === 3) { const rh = Math.min(w, dd) * 0.4, bh = h * 0.8; P('box', x, 0, z, w, bh, dd, col); P('pyr', x, bh, z, w, rh, dd, C_ROOF); }
    else { P('box', x, 0, z, w, h * 0.5, dd, col); P('box', x, h * 0.5, z, w * 0.75, h * 0.3, dd * 0.75, col2); P('box', x, h * 0.8, z, w * 0.5, h * 0.2, dd * 0.5, col);
      if (h > 100) P('box', x, h, z, 0.5, h * 0.12, 0.5, C_POLE); }
  }
  return { park: false, lots, parts };
}

// ---------- geometrias compartilhadas (low poly) ----------
const geo = {
  box: new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0),
  hex: new THREE.CylinderGeometry(0.5, 0.5, 1, 6).translate(0, 0.5, 0),
  pyr: new THREE.ConeGeometry(0.7071, 1, 4).rotateY(Math.PI / 4).translate(0, 0.5, 0),
};
const matL = new THREE.MeshLambertMaterial({ flatShading: true });
const matB = new THREE.MeshBasicMaterial();
const _M = new THREE.Matrix4(), _Q = new THREE.Quaternion(), _P = new THREE.Vector3(), _S = new THREE.Vector3();
function instances(g, mat, list, ox = 0, oy = 0, oz = 0) {
  const n = list.length; if (!n) return null;
  const m = new THREE.InstancedMesh(g, mat, n);
  m.setColorAt(0, list[0].c);
  const a = m.instanceMatrix.array, col = m.instanceColor.array;
  for (let k = 0, i = 0; k < n; k++, i += 16) {   // só escala + posição: escreve a matriz direto
    const o = list[k], c = o.c;
    a[i] = o.w; a[i + 5] = o.h; a[i + 10] = o.d; a[i + 12] = o.x + ox; a[i + 13] = o.y + oy; a[i + 14] = o.z + oz; a[i + 15] = 1;
    col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b;
  }
  m.frustumCulled = false;
  return m;
}

// ---------- semáforos ----------
const CYC = 26; // ciclo: 10s verde, 2s amarelo, 1s todos vermelhos, e o outro eixo
const sig = (t, axis) => { let u = ((t % CYC) + CYC) % CYC; if (axis) u = (u + 13) % CYC; return u < 10 ? 2 : u < 12 ? 1 : 0; }; // 0 verm, 1 amar, 2 verde
const BRIGHT = [new THREE.Color(0xff2a1a), new THREE.Color(0xffd21a), new THREE.Color(0x2cf060)];
const DIM = [new THREE.Color(0x3a0a08), new THREE.Color(0x3a3008), new THREE.Color(0x07300f)];

// ---------- streaming: tudo é construído ANTES de aparecer, em fatias de tempo (orçamento de ms por quadro) ----------
const chunks = new Map();
let VX = 0, VZ = 0, vel = 0, RC = 1, job = null, LDdone = 0;

function* chunkGen(c) {
  const { cx, cz, g } = c;
  const boxes = [], hexes = [], pyrs = [], lamps = [], marks = [];
  const meta = { ph: [], ax: [], kd: [], last: [] };
  for (let i = 0; i < CB; i++) for (let j = 0; j < CB; j++) {
    const bx = cx * CB + i, bz = cz * CB + j, x0 = i * PITCH + HALF, z0 = j * PITCH + HALF;
    const B = getBlock(bx, bz);
    boxes.push({ x: x0 + BLK / 2, y: 0, z: z0 + BLK / 2, w: BLK, h: 0.15, d: BLK, c: B.park ? C_PARK : C_SIDEWALK });
    const blk = { B, x0, z0, c, far: null, near: [], props: null, st: 0, warm: 0 };
    if (B.lots.length) { blk.far = instances(geo.box, matL, B.bands, x0, 0.15, z0); if (blk.far) g.add(blk.far); }
    else if (!B.props.length) blk.st = 2;      // nada para detalhar
    c.blocks.push(blk);
    for (const p of B.parts) (p.kind === 'box' ? boxes : p.kind === 'hex' ? hexes : pyrs).push({ ...p, x: p.x + x0, z: p.z + z0, y: p.y + 0.15 });
    // faixas tracejadas das duas ruas que começam nesta quina
    for (let t = 0; t < PITCH; t += 14) {
      const m = t + 3; if (m < 12 || m > PITCH - 12) continue;
      marks.push({ x: i * PITCH, y: 0, z: j * PITCH + m, w: 0.3, h: 0.04, d: 6, c: C_LINE });
      marks.push({ x: i * PITCH + m, y: 0, z: j * PITCH, w: 6, h: 0.04, d: 0.3, c: C_LINE });
    }
    // semáforo nos 4 cantos da interseção (i,j)
    const gx = i * PITCH, gz = j * PITCH, off = hash(cx * CB + i, cz * CB + j, 50) * CYC;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const px = gx + sx * (HALF + 1), pz = gz + sz * (HALF + 1);
      boxes.push({ x: px, y: 0.15, z: pz, w: 0.3, h: 5.2, d: 0.3, c: C_POLE });
      boxes.push({ x: px, y: 4.2, z: pz, w: 0.8, h: 2.4, d: 0.8, c: C_HEAD });
      for (let f = 0; f < 4; f++) {
        const fx = f === 0 ? 1 : f === 1 ? -1 : 0, fz = f === 2 ? 1 : f === 3 ? -1 : 0; // faces +x,-x,+z,-z
        for (let k = 0; k < 3; k++) {
          lamps.push({ x: px + fx * 0.44, y: 4.35 + k * 0.7, z: pz + fz * 0.44, w: fx ? 0.1 : 0.5, h: 0.5, d: fz ? 0.1 : 0.5, c: DIM[2 - k] });
          meta.ph.push(off); meta.ax.push(fx ? 1 : 0); meta.kd.push(2 - k); meta.last.push(-1); // k=0 verde(embaixo), k=2 vermelho(em cima)
        }
      }
    }
    c.warm = 2; yield; if (c.dead) return;
  }
  g.add(instances(geo.box, matL, boxes));
  if (hexes.length) g.add(instances(geo.hex, matL, hexes));
  if (pyrs.length) g.add(instances(geo.pyr, matL, pyrs));
  g.add(instances(geo.box, matB, marks));
  c.lampMesh = instances(geo.box, matB, lamps); g.add(c.lampMesh);
  c.ph = Float32Array.from(meta.ph); c.ax = Uint8Array.from(meta.ax); c.kd = Uint8Array.from(meta.kd); c.last = Int8Array.from(meta.last);
  c.ready = true; c.warm = 2;
}

// janelas 3D + props de um quarteirão: um lote por fatia; o 'warm' desenha 2 quadros mesmo fora da tela (sobe buffers/texturas na hora certa)
function* detailGen(c, b) {
  b.st = 1;
  if (b.B.props.length) {
    b.props = buildProps(b.B.props.map(p => ({ ...p, x: p.x + b.x0, z: p.z + b.z0 })));
    for (const m of b.props.children) m.frustumCulled = false;
    c.g.add(b.props); b.warm = 3; yield; if (c.dead) return;
  }
  for (const l of b.B.lots) {
    const m = instances(geo.box, matL, l.windows(), b.x0, 0.15, b.z0);
    if (m) { m.computeBoundingSphere(); m.frustumCulled = false; c.g.add(m); b.near.push(m); }
    b.warm = 3; yield; if (c.dead) return;
  }
  b.st = 2;
}
function dropDetail(c, b) {
  for (const m of b.near) { c.g.remove(m); m.dispose(); }
  b.near = []; if (b.props) { c.g.remove(b.props); b.props = null; } b.st = 0;
}
function pickDetail() {
  let best = null, bd = PERF.DET_IN;
  for (const c of chunks.values()) if (c.ready) for (const b of c.blocks) {
    if (b.st) continue;
    const bx = c.cx * CH + b.x0 + BLK / 2, bz = c.cz * CH + b.z0 + BLK / 2;
    const d = Math.min(Math.hypot(bx - wx, bz - wz, wy), Math.hypot(bx - wx - VX * 0.8, bz - wz - VZ * 0.8, wy));
    if (d < bd) { bd = d; best = b; }
  }
  return best;
}
function nextJob() {
  const pcx = Math.floor(wx / CH), pcz = Math.floor(wz / CH);
  let best = null, bd = 1e9;
  for (let dx = -RC; dx <= RC; dx++) for (let dz = -RC; dz <= RC; dz++) {
    const cx = pcx + dx, cz = pcz + dz, d = dx * dx + dz * dz;
    if (d < bd && cx >= CMIN && cx <= CMAX && cz >= CMIN && cz <= CMAX && !chunks.has(cx + ',' + cz)) { bd = d; best = [cx, cz]; }
  }
  const mk = ([cx, cz]) => {
    const c = { cx, cz, g: new THREE.Group(), blocks: [], lampMesh: null, ph: [], ax: [], kd: [], last: [], ready: false, dead: false, warm: 0 };
    scene.add(c.g); chunks.set(cx + ',' + cz, c); return chunkGen(c);
  };
  if (best && bd <= 2) return mk(best);                       // o anel 3x3 em volta do jogador vem primeiro
  const b = (!loading ? vel < 60 : true) && wy < PERF.DET_IN ? pickDetail() : null;
  if (b) return detailGen(b.c, b);
  return best ? mk(best) : null;
}
// roda o trabalho pendente até estourar o orçamento; devolve false se não há mais nada a fazer
function pump(budget) {
  const t0 = performance.now();
  do {
    if (!job) { job = nextJob(); if (!job) return false; }
    if (job.next().done) { job = null; LDdone++; }
  } while (performance.now() - t0 < budget);
  return true;
}
function unloadFar() {
  const pcx = Math.floor(wx / CH), pcz = Math.floor(wz / CH);
  let n = 0;
  for (const [k, c] of chunks) if (Math.abs(c.cx - pcx) > RC + 1 || Math.abs(c.cz - pcz) > RC + 1) {
    c.dead = true; scene.remove(c.g); c.g.children.forEach(m => m.dispose?.()); chunks.delete(k);
    if (++n >= 2) break;                                      // no máximo 2 por quadro (liberar GPU também custa)
  }
}
// por quadro: só visibilidade (barato). Janelas substituem as faixas de longe; detalhe longe demais é descartado.
function detailFrame() {
  for (const c of chunks.values()) for (const b of c.blocks) {
    const bx = c.cx * CH + b.x0 + BLK / 2, bz = c.cz * CH + b.z0 + BLK / 2;
    const dd = Math.hypot(bx - wx, bz - wz, wy);
    if (b.st === 2 && dd > PERF.DET_OUT) dropDetail(c, b);
    if (b.warm > 0 && --b.warm === 0) { for (const m of b.near) m.frustumCulled = true; if (b.props) for (const m of b.props.children) m.frustumCulled = true; }
    if (b.far) b.far.visible = c.warm > 0 || (b.st !== 2 && dd < 280 && perf.sphere(c.g.position.x + b.x0 + BLK / 2, PERF.BLOCK_Y, c.g.position.z + b.z0 + BLK / 2, PERF.BLOCK_R));
  }
}
let sigT = 0;
function updateSignals(t) {
  if (t - sigT < 1 / PERF.SIGNAL_HZ) return; sigT = t;
  for (const c of chunks.values()) {
    if (!c.ready || !c.g.visible) continue;
    let ch = false;
    for (let k = 0; k < c.ph.length; k++) {
      const on = sig(t + c.ph[k], c.ax[k]) === c.kd[k] ? 1 : 0;
      if (on !== c.last[k]) { c.last[k] = on; c.lampMesh.setColorAt(k, on ? BRIGHT[c.kd[k]] : DIM[c.kd[k]]); ch = true; }
    }
    if (ch) c.lampMesh.instanceColor.needsUpdate = true;
  }
}

chosen = pickFive(getBlock, PITCH, HALF);
blockCache.clear();
function collideNew() {
  const x0 = Math.floor((wx - HALF) / PITCH) * PITCH + HALF, z0 = Math.floor((wz - HALF) / PITCH) * PITCH + HALF;
  const lots = getBlock((x0 - HALF) / PITCH, (z0 - HALF) / PITCH).lots;
  const p = collideSolids(lots, wx - x0, wy, wz - z0, EYE, fly);
  wx += p.dx; wy += p.dy; wz += p.dz;
}

// chão (asfalto) acompanha o jogador
const ground = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x3b3e44, flatShading: true }));
scene.add(ground);

// ================= JOGADOR =================
let wx = 0, wy = EYE, wz = 40, vy = 0, fly = false; // posição em metros (precisão dupla)
const girl = createGirl(scene); let HDG = 0, thirdP = true, vyPrev = 0;
let ox = 0, oz = 0; // origem flutuante: mantém os números pequenos mesmo a 300 km do centro
camera.rotation.y = 0;
// ---- câmera estilo GTA: sobre o ombro, suave ----
let tYaw = 0, tPit = 0.12, cYaw = 0, cPit = 0.12;   // alvo (mouse) e valor suavizado
let zoom = 2.7; // distância desejada (0 = primeira pessoa)
let camPY = 1.6, camD = 2.7, camSH = 0.7, camFov = 80, shoulder = 1; // shoulder: 1 = direito, -1 = esquerdo

const hud = document.createElement('div'); hud.id = 'hud'; document.body.appendChild(hud);
const mira = document.createElement('div'); mira.id = 'mira'; document.body.appendChild(mira);

const keys = new Set();
addEventListener('keydown', e => {
  keys.add(e.code);
  if (e.repeat) return;
  if (e.code === 'KeyV') zoom = zoom > 0 ? 0 : 2.7;
  if (e.code === 'KeyQ') shoulder = -shoulder;
  if (e.code === 'KeyP') posterOn = !posterOn;
  if (e.code === 'KeyF') { fly = !fly; if (!fly) { wy = EYE; vy = 0; } else if (wy < 30) wy = 30; }
  if (e.code === 'KeyC') { wx = 0; wz = 40; wy = EYE; vy = 0; }
  if (e.code === 'KeyR') { wx = Math.round((Math.random() * 2 - 1) * (LIM - 1000) / PITCH) * PITCH; wz = (Math.random() * 2 - 1) * (LIM - 1000); wy = fly ? wy : EYE; vy = 0; }
});
addEventListener('keyup', e => keys.delete(e.code));
// ---- zoom dinâmico: roda do mouse / pinça. Chegando perto demais vira primeira pessoa ----
const ZOOM_MAX = 6.5;   // barreira: não deixa a câmera se afastar mais que isso
function zoomBy(d) {
  if (zoom === 0) { if (d > 0) zoom = 1.6; return; }   // saindo da 1ª pessoa
  zoom = Math.min(ZOOM_MAX, zoom + d);
  if (zoom < 0.9) zoom = 0;                            // perto demais = 1ª pessoa
}
addEventListener('wheel', e => { e.preventDefault(); zoomBy(Math.sign(e.deltaY) * Math.min(Math.abs(e.deltaY), 120) * 0.004); }, { passive: false });
// ---- touch: 2 dedos = zoom (afastar os dedos aproxima), 1 dedo = olhar ----
let tpD = 0, tpX = 0, tpY = 0;
const tdist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
addEventListener('touchstart', e => { if (e.touches.length === 2) tpD = tdist(e.touches); else { tpX = e.touches[0].clientX; tpY = e.touches[0].clientY; } }, { passive: true });
addEventListener('touchmove', e => {
  e.preventDefault();
  if (e.touches.length === 2) { const d = tdist(e.touches); zoomBy((tpD - d) * 0.012); tpD = d; }
  else if (e.touches.length === 1) {
    const t = e.touches[0]; tYaw -= (t.clientX - tpX) * 0.005; tPit = THREE.MathUtils.clamp(tPit - (t.clientY - tpY) * 0.005, -1.2, 1.4);
    tpX = t.clientX; tpY = t.clientY;
  }
}, { passive: false });
addEventListener('touchend', e => { if (e.touches.length === 1) { tpX = e.touches[0].clientX; tpY = e.touches[0].clientY; } });
addEventListener('blur', () => keys.clear());
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); fit(); });
addEventListener('mousemove', e => {
  if (!document.pointerLockElement) return;
  tYaw -= e.movementX * 0.0022;
  tPit = THREE.MathUtils.clamp(tPit - e.movementY * 0.0022, -1.2, 1.4);
});
addEventListener('mousedown', () => { if (!document.pointerLockElement) renderer.domElement.requestPointerLock(); });

function collide() {
  const R = 0.45, bx = Math.floor((wx - HALF) / PITCH), bz = Math.floor((wz - HALF) / PITCH);
  let lx = wx - (bx * PITCH + HALF), lz = wz - (bz * PITCH + HALF);
  if (lx >= 0 && lz >= 0 && lx <= BLK && lz <= BLK && wy < EYE + 0.8) for (const p of getBlock(bx, bz).props) {
    const dx = lx - p.x, dz = lz - p.z, d = Math.hypot(dx, dz), min = p.rad + R * 0.6;
    if (d < min && d > 1e-4) { const k = min / d - 1; wx += dx * k; wz += dz * k; lx += dx * k; lz += dz * k; }
  }
  if (lx < 0 || lz < 0 || lx > BLK || lz > BLK) return;
  for (const l of getBlock(bx, bz).lots) {
    if (l.solids) continue; // prédios novos usam collideSolids
    const x0 = l.x - l.w / 2 - R, x1 = l.x + l.w / 2 + R, z0 = l.z - l.d / 2 - R, z1 = l.z + l.d / 2 + R;
    if (lx <= x0 || lx >= x1 || lz <= z0 || lz >= z1) continue;
    const a = lx - x0, b = x1 - lx, c = lz - z0, d = z1 - lz, m = Math.min(a, b, c, d);
    if (m === a) wx -= a; else if (m === b) wx += b; else if (m === c) wz -= c; else wz += d;
    return;
  }
}

// ---- pré-carga: sprites, texturas e (depois, no próprio loop) cidade + shaders ----
let loading = true, spin = 0, LDtotal = 1;
const SPIN_N = 18;
prog(0.05, 'Gerando sprites…');
const texs = await preloadProps(p => prog(0.05 + p * 0.2));
prog(0.25, 'Enviando texturas…'); await nextFrame();
for (const t of texs) renderer.initTexture(t);
{ let n = 25; const bx0 = Math.floor(wx / PITCH);   // chunks do anel 5x5 + quarteirões com detalhe ao redor do spawn
  for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (Math.hypot((bx0 + a) * PITCH + HALF + BLK / 2 - wx, (Math.floor(wz / PITCH) + b) * PITCH + HALF + BLK / 2 - wz, wy) < PERF.DET_IN) n++;
  LDtotal = n; }
prog(0.3, 'Construindo a cidade…'); await nextFrame();

let last = performance.now(), hudT = 0;
renderer.setAnimationLoop(now => {
  const dt = Math.min((now - last) / 1000, 0.05); last = now;
  const f = loading ? 0 : keys.has('KeyW') - keys.has('KeyS'), r = loading ? 0 : keys.has('KeyD') - keys.has('KeyA');
  const shift = keys.has('ShiftLeft') || keys.has('ShiftRight');
  const kr = 1 - Math.exp(-dt * 38);          // suavização do olhar (maior = mais responsivo)
  cYaw += (tYaw - cYaw) * kr; cPit += (tPit - cPit) * kr;
  if (loading && spin > 0) { tYaw += 0.45; cYaw = tYaw; }   // durante o loading, gira a câmera p/ aquecer a GPU em todas as direções
  camera.rotation.set(cPit, cYaw, 0);
  const yaw = cYaw, pit = cPit, sy = Math.sin(yaw), cy = Math.cos(yaw);
  const pwx = wx, pwz = wz; vyPrev = vy;
  if (fly) {
    const sp = (shift ? 400 : 90) * dt, cp = Math.cos(pit);
    wx += (-sy * cp * f + cy * r) * sp; wz += (-cy * cp * f - sy * r) * sp; wy += (Math.sin(pit) * f + keys.has('Space') - keys.has('ControlLeft')) * sp;
    wy = THREE.MathUtils.clamp(wy, 3, 3000);
  } else {
    const crouch = keys.has('KeyX'), sp = (crouch ? 2.2 : shift ? 12 : 5) * dt;
    wx += (-sy * f + cy * r) * sp; wz += (-cy * f - sy * r) * sp;
    if (wy <= EYE + 1e-3 && keys.has('Space')) vy = 6.5;
    vy -= 20 * dt; wy += vy * dt; if (wy < EYE) { wy = EYE; vy = 0; }
    collide();
  }
  collideNew();
  wx = THREE.MathUtils.clamp(wx, -LIM, LIM); wz = THREE.MathUtils.clamp(wz, -LIM, LIM);

  // velocidade suavizada -> quão longe carregar à frente (voando rápido = anel maior + mais tempo de construção por quadro)
  VX += ((wx - pwx) / Math.max(dt, 1e-3) - VX) * 0.1; VZ += ((wz - pwz) / Math.max(dt, 1e-3) - VZ) * 0.1; vel = Math.hypot(VX, VZ);
  RC = loading ? 2 : vel > 40 ? 2 : 1;
  unloadFar();
  const busy = pump(loading ? 28 : vel > 60 ? PERF.BUDGET_FAST_MS : PERF.BUDGET_MS);
  { const nox = Math.round(wx / CH) * CH, noz = Math.round(wz / CH) * CH; if (nox !== ox || noz !== oz) girl.shift(ox - nox, oz - noz); ox = nox; oz = noz; }
  const mvx = wx - pwx, mvz = wz - pwz, spd = fly ? 0 : Math.hypot(mvx, mvz) / Math.max(dt, 1e-4);
  if (spd > 0.3) HDG = Math.atan2(mvx, mvz);
  const running = spd > 8, crouching = keys.has('KeyX');
  const kd = 1 - Math.exp(-dt * 6), kp = 1 - Math.exp(-dt * 14);
  camD += ((zoom > 0 ? Math.max(0.9, zoom + (running ? 0.5 : crouching ? -0.3 : 0)) : 0) - camD) * kd;
  if (thirdP && camD < 0.85) thirdP = false; else if (!thirdP && camD > 1.0) thirdP = true;  // troca dinâmica 3ª <-> 1ª pessoa
  const show = thirdP && !fly;
  if (show) {
    camSH += (0.7 * shoulder * Math.min(1, camD / 2.7) - camSH) * kd;                      // troca de ombro suave
    camPY += (wy - EYE + (crouching ? 1.15 : 1.62) - camPY) * kp; // pulo/agachar sem tranco
    const tf = running ? 86 : 80; camFov += (tf - camFov) * kd;
    if (Math.abs(camera.fov - camFov) > 0.02) { camera.fov = camFov; camera.updateProjectionMatrix(); }
    const cp = Math.cos(pit), spt = Math.sin(pit);
    // forward = (-sy*cp, spt, -cy*cp); right = (cy, 0, -sy)
    camera.position.set(wx - ox + sy * cp * camD + cy * camSH,
      Math.max(0.35, camPY - spt * camD),
      wz - oz + cy * cp * camD - sy * camSH);
  } else {
    if (Math.abs(camera.fov - 80) > 0.02) { camFov = 80; camera.fov = 80; camera.updateProjectionMatrix(); }
    camera.position.set(wx - ox, wy, wz - oz);
  }
  girl.setVisible(show);
  girl.update(dt, now / 1000, { x: wx - ox, y: wy - EYE, z: wz - oz, speed: spd, grounded: fly || wy <= EYE + 1e-3, vy, vyPrev, crouch: keys.has('KeyX') && !fly, heading: HDG, dist: show ? camD : 0 });
  ground.position.set(camera.position.x, 0, camera.position.z);
  for (const c of chunks.values()) c.g.position.set(c.cx * CH - ox, 0, c.cz * CH - oz);
  perf.cull(chunks); perf.tick(dt); if (!loading) adapt(dt);
  updateSignals(now / 1000);
  detailFrame();
  for (const c of chunks.values()) if (c.g.visible) for (const b of c.blocks) if (b.props) updateProps(b.props, c.g.position.x, c.g.position.z, camera.position);

  if (loading) {
    if (!busy) spin++;
    prog(busy ? 0.3 + 0.6 * Math.min(1, LDdone / LDtotal) : 0.9 + 0.1 * Math.min(1, spin / SPIN_N), busy ? 'Construindo a cidade…' : 'Aquecendo a GPU…');
    if (spin >= SPIN_N) {
      loading = false; tYaw = cYaw = 0; prog(1, 'Pronto');
      const el = $('load'); el.style.opacity = 0; el.style.pointerEvents = 'none'; setTimeout(() => el.remove(), 600);
    }
  }

  if ((hudT += dt) > 0.1) {
    hudT = 0;
    hud.textContent = `X ${(wx / 1000).toFixed(2)} km   Z ${(wz / 1000).toFixed(2)} km   ${fly ? 'VOANDO' : 'A PÉ'}   ${perf.info(PIX)}\n` +
      `WASD andar · Shift correr · Espaço pular · X agachar · V 1ª/3ª pessoa · Roda do mouse zoom · Q troca ombro · P efeito de cor\nF voar (Shift = turbo, Ctrl desce) · R teleporte · C centro\n` + (document.pointerLockElement ? '' : 'CLIQUE para controlar o mouse');
  }
  if (post && posterOn) post.render(); else renderer.render(scene, camera);
});
