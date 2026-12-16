// perf.js — otimizações do MEGASTRUCTURE num lugar só.
//  1) culling por chunk e por quarteirão (não desenha o que está atrás / fora da tela / além da névoa)
//  2) resolução adaptativa (só piora quando o FPS cai, e volta sozinha quando melhora)
//  3) mipmaps nas texturas dos props (menos tremida de longe, menos banda de memória)
//  4) medidor de FPS para o HUD
// Tudo é ajustável nas constantes abaixo.
import * as THREE from 'three';

export const PERF = {
  MAX_H: 330,        // altura máxima dos prédios (m) para a caixa de culling do chunk
  FAR: 470,          // além disso o chunk some (a névoa já esconde tudo depois de ~440 m)
  BLOCK_R: 190,      // raio da esfera de culling de cada quarteirão (cobre prédios altos)
  BLOCK_Y: 130,      // altura do centro dessa esfera
  BUDGET_MS: 3.5,    // tempo máximo por quadro gasto construindo mundo (chunks, janelas, props)
  BUDGET_FAST_MS: 5, // idem quando voando rápido (precisa carregar mais depressa)
  DET_IN: 140, DET_OUT: 185, // janelas 3D + props: montados em <140 m (antecipado), descartados em >185 m
  SIGNAL_HZ: 5,      // semáforos atualizam 5x por segundo (não 60x)
  FPS_LOW: 42, FPS_HIGH: 57, // limites da resolução adaptativa
};

// ---------- culling ----------
export function createCuller(camera, CH) {
  const fr = new THREE.Frustum(), m = new THREE.Matrix4(), box = new THREE.Box3(), sph = new THREE.Sphere();
  const lo = new THREE.Vector3(), hi = new THREE.Vector3();
  let shown = 0, total = 0, ema = 1 / 60;
  return {
    // chama 1x por quadro, depois de posicionar câmera e chunks
    cull(chunks) {
      camera.updateMatrixWorld();
      m.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      fr.setFromProjectionMatrix(m);
      shown = 0; total = chunks.size;
      for (const c of chunks.values()) {
        lo.set(c.g.position.x, 0, c.g.position.z); hi.set(lo.x + CH, PERF.MAX_H, lo.z + CH);
        box.set(lo, hi);
        c.g.visible = c.warm > 0 || (box.distanceToPoint(camera.position) < PERF.FAR && fr.intersectsBox(box));
        if (c.warm > 0) c.warm--;  // chunk recém-montado: 1-2 quadros 'forçado' p/ subir buffers/shaders já, não quando aparecer
        if (c.g.visible) shown++;
      }
    },
    // esfera (em coordenadas da cena) está no campo de visão?
    sphere(x, y, z, r) { sph.center.set(x, y, z); sph.radius = r; return fr.intersectsSphere(sph); },
    tick(dt) { ema += (dt - ema) * 0.05; },
    info(pix) { return `${Math.round(1 / ema)} fps · ${shown}/${total} chunks · pixel ${pix.toFixed(1)}`; },
  };
}

// ---------- resolução adaptativa ----------
// base = tamanho do "pixel" normal. Se o FPS cair, aumenta o pixel (menos pixels = mais leve); recupera quando sobra FPS.
export function createAdaptiveRes({ base = 2.1, max = 3.4, step = 0.15, set }) {
  let ema = 1 / 60, cur = base, cool = 2, good = 0;
  return dt => {
    ema += (Math.min(dt, 0.04) - ema) * 0.05; cool -= dt;  // picos isolados não derrubam a resolução
    if (cool > 0) return;
    const fps = 1 / ema;
    if (fps < PERF.FPS_LOW && cur < max) { cur = Math.min(max, cur + step); set(cur); cool = 3; good = 0; }
    else if (fps > PERF.FPS_HIGH) { good += dt; if (good > 4 && cur > base) { cur = Math.max(base, cur - step); set(cur); cool = 1.5; good = 0; } }
    else good = 0;
  };
}

// ---------- mipmaps ----------
// Mantém o visual "blocado" de perto (Nearest) e suaviza o serrilhado de longe.
export function mipmap(t) {
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestMipmapLinearFilter;
  t.generateMipmaps = true;
  return t;
}
