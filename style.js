import * as THREE from 'three';
// Texturas procedurais em blocos grandes de pixel (estilo Quake / megaestrutura)
let s = 12345; const rnd = () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9 | 0) >>> 0) / 4294967296;
export function pixelTex({ size = 32, block = 4, palette, lines = 0, streak = false }) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d');
  for (let y = 0; y < size; y += block) for (let x = 0; x < size; x += block) {
    const col = streak ? palette[(Math.floor(rnd() * 99) + x) % palette.length] : palette[Math.floor(rnd() * palette.length)];
    g.fillStyle = col;
    g.fillRect(x, y, block, streak ? size : block);
  }
  if (lines) { // rejunte / rachaduras escuras
    g.fillStyle = 'rgba(20,8,0,0.55)';
    for (let i = 0; i < size; i += size / lines) { g.fillRect(0, i, size, 1); g.fillRect(i + (i / (size / lines) % 2) * 4, 0, 1, size); }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.NearestFilter;            // de perto: pixels nítidos
  t.minFilter = THREE.LinearMipmapLinearFilter; // de longe: mipmaps (sem cintilar)
  t.generateMipmaps = true; t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
