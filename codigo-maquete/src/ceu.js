import * as THREE from 'three';
import { direcaoSol } from './planta.js';
import { semente } from './kit.js';
const lerp = (a, b, t) => a + (b - a) * t, sst = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export function estadoCeu(h) {
  const d = direcaoSol(h), y = h < 6 || h > 18.5 ? -Math.abs(d[1]) : d[1], dia = sst(-.14, .32, y), w = Math.exp(-(((y - .03) / .16) ** 2)), L = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
  const zen = L([.022, .034, .080], [.17, .36, .80], dia), hor = L([.042, .050, .088], [.66, .80, .98], dia).map((v, i) => v + [.62, .24, .05][i] * w);
  return { d, y, zen, hor, w, dia, cor: L([1, .42, .15], [1, .93, .82], sst(0, .5, y)), I: 5.6 * sst(-.015, .22, y), media: (m => { const g = m[0] * .3 + m[1] * .5 + m[2] * .2; return m.map(v => lerp(v, g, .55)); })(zen.map((z, i) => .45 * z + .55 * hor[i])) };
}
let nuvem; export function ceuEquirret(c) {
  const W = 1024, H = 512; if (!nuvem) { // densidade de nuvens fixa
    nuvem = new Float32Array(W * H / 2); const r = semente(77), G = [...Array(5)].map(() => Float32Array.from({ length: 65536 }, r)), s = t => t * t * (3 - 2 * t), v = (g, x, y) => { const X = Math.floor(x), Y = Math.floor(y), a = s(x - X), b = s(y - Y), q = (i, j) => g[((Y + j) & 255) * 256 + ((X + i) & 255)]; return lerp(lerp(q(0, 0), q(1, 0), a), lerp(q(0, 1), q(1, 1), a), b); };
    for (let y = 0; y < H / 2; y++) for (let x = 0; x < W; x++) { const el = (.5 - (y + .5) / H) * Math.PI, az = (x + .5) / W * 6.2832, k = 1 / (Math.sin(el) + .11), px = Math.cos(az) * Math.cos(el) * k * 1.5 + 90, py = Math.sin(az) * Math.cos(el) * k * 1.5 + 90; let n = 0, a = .5; for (let o = 0; o < 5; o++) { n += a * v(G[o], px * 2 ** o, py * 2 ** o); a *= .5; } nuvem[y * W + x] = sst(.47, .74, n) * sst(.02, .2, el); }
  }
  const D = new Uint16Array(W * H * 4), h = THREE.DataUtils.toHalfFloat, nv = c.media.map((m, i) => m * 1.05 + c.cor[i] * c.I * .10);
  for (let y = 0; y < H; y++) { const el = (.5 - (y + .5) / H) * Math.PI, se = Math.sin(el), ce = Math.cos(el), t = Math.pow(Math.max(0, 1 - Math.max(0, se)), 3.2);
    for (let x = 0; x < W; x++) { const az = ((x + .5) / W - .5) * 6.2832, dx = Math.cos(az) * ce, dz = Math.sin(az) * ce, co = dx * c.d[0] + se * c.d[1] + dz * c.d[2], i = ((H - 1 - y) * W + x) * 4, br = Math.pow(Math.max(0, co), 12) * .35 * c.w + Math.pow(Math.max(0, co), 180) * .5 * Math.min(1, c.I / 3), n = y < H / 2 ? nuvem[y * W + x] * .8 : 0;
      for (let e = 0; e < 3; e++) { let v = se >= 0 ? lerp(c.zen[e], c.hor[e], t) : c.hor[e] * lerp(.55, .3, Math.min(1, -se * 3)) * [.8, .85, .7][e]; v += c.cor[e] * br; if (n) v = lerp(v, nv[e] * (.92 + .1 * se) + c.cor[e] * br * .6, n); D[i + e] = h(v); } D[i + 3] = 15360; } }
  const T = new THREE.DataTexture(D, W, H, THREE.RGBAFormat, THREE.HalfFloatType); T.mapping = THREE.EquirectangularReflectionMapping; T.minFilter = T.magFilter = THREE.LinearFilter; T.wrapS = THREE.RepeatWrapping; T.needsUpdate = true; return T;
}
