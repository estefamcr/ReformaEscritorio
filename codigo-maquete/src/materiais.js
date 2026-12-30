import * as THREE from 'three';
import { COR, GRADE } from './cores.js';
import { semente } from './kit.js';

// ---------- uniforms compartilhados da luz por sondas
export const U = {
  uSonda: { value: null }, uCeuE: { value: new THREE.Color(1, 1, 1) }, uAberto: { value: 0 }, uSala: { value: 0 },
  uGMin: { value: new THREE.Vector3(...GRADE.min) }, uGN: { value: new THREE.Vector3(...GRADE.n) },
};
const DECL = /* glsl */`
uniform highp sampler3D uSonda; uniform vec3 uCeuE, uGMin, uGN; uniform float uAberto, uSala; varying vec3 vPM;
vec3 sEixo(vec3 g, float f){ g.x=clamp(g.x,.5,uGN.x-.5); g.y=clamp(g.y,.5,uGN.y-.5); g.z=clamp(g.z,.5,uGN.z-.5)+f*uGN.z; return texture(uSonda, g/vec3(uGN.xy,uGN.z*6.)).rgb; }
vec3 sonda(vec3 p, vec3 n, vec3 nd){ vec3 g=(p+n*.2-uGMin)/${GRADE.passo.toFixed(2)}+.5; vec3 q=nd*nd; return q.x*sEixo(g,nd.x>0.?0.:1.)+q.y*sEixo(g,nd.y>0.?2.:3.)+q.z*sEixo(g,nd.z>0.?4.:5.); }
`;
const FRAG = /* glsl */`
#if defined( RE_IndirectDiffuse ) && defined( USE_ENVMAP )
{
  vec3 nW = inverseTransformDirection( normal, viewMatrix ), nG = nW;
  vec3 h2 = uGN*${(GRADE.passo / 2).toFixed(2)}, cc = uGMin - ${(GRADE.passo / 2).toFixed(2)} + h2, dd = abs(vPM-cc)-h2;
  float forade = clamp(max(dd.x, dd.z)/.6+1., 0., 1.); forade = max(forade, smoothstep(2.95,3.3,vPM.y));
  vec3 livre = uCeuE*(.55+.45*nW.y);
  vec3 pI = sonda(vPM, nG, nW);
  float dentro = step(-4.1,vPM.x)*step(vPM.x,4.1)*step(-6.16,vPM.z)*step(vPM.z,9.16)*step(vPM.y,2.92);
  float ab = uAberto*max(dentro, step(-4.11,vPM.x)*step(vPM.x,4.11)*step(-9.16,vPM.z)*step(vPM.z,9.16));
  pI = mix(pI, max(pI, livre*(.30+.55*clamp(vPM.y/2.9,0.,1.))), ab*.85);
  irradiance = mix(pI, livre, forade);
  #if defined( RE_IndirectSpecular )
    vec3 rW = inverseTransformDirection( reflect(-geometryViewDir, normal), viewMatrix );
    vec3 rI = sonda(vPM, nG, rW)*RECIPROCAL_PI;
    float usa = dentro*(1.-uSala)*(1.-uAberto*.6);
    radiance = mix(radiance, rI, usa);
    #ifdef USE_CLEARCOAT
      clearcoatRadiance = mix(clearcoatRadiance, rI, usa);
    #endif
  #endif
}
#endif
`;
export function comSondas(m) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPM;').replace('#include <project_vertex>', '#include <project_vertex>\nvPM=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + DECL).replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\n' + FRAG);
  };
  m.customProgramCacheKey = () => 'sondas'; if (m.side === THREE.FrontSide) m.shadowSide = THREE.FrontSide; return m;
}

// ---------- texturas por codigo
const lin = v => Math.round(255 * Math.pow(Math.min(1, Math.max(0, v)), 1 / 2.2));
const css = (c, f = 1) => `rgb(${c.map(v => lin(v * f)).join()})`;
function ruido(n, sem, oit = 4, base = 4, ex = 1, ey = 1) { // ruido periodico 0..1
  const out = new Float32Array(n * n); let amp = 1, tot = 0;
  for (let o = 0; o < oit; o++) {
    const fx = Math.max(1, Math.round(base * ex * 2 ** o)), fy = Math.max(1, Math.round(base * ey * 2 ** o)), r = semente(sem + o * 17), g = Float32Array.from({ length: fx * fy }, r), s = t => t * t * (3 - 2 * t);
    for (let y = 0; y < n; y++) { const v = y / n * fy, y0 = v | 0, ty = s(v - y0), y1 = (y0 + 1) % fy; for (let x = 0; x < n; x++) { const u = x / n * fx, x0 = u | 0, tx = s(u - x0), x1 = (x0 + 1) % fx; out[y * n + x] += amp * ((g[y0 * fx + x0] * (1 - tx) + g[y0 * fx + x1] * tx) * (1 - ty) + (g[y1 * fx + x0] * (1 - tx) + g[y1 * fx + x1] * tx) * ty); } }
    tot += amp; amp *= .5;
  }
  return out.map(v => v / tot);
}
function tela(n, fn) { const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); fn(x, n); return c; }
function pintar(n, fn) { return tela(n, (x) => { const d = x.createImageData(n, n); for (let i = 0; i < n * n; i++) { const c = fn(i % n, i / n | 0, i); d.data[i * 4] = lin(c[0]); d.data[i * 4 + 1] = lin(c[1]); d.data[i * 4 + 2] = lin(c[2]); d.data[i * 4 + 3] = 255; } x.putImageData(d, 0, 0); }); }
function normalDe(n, h, forca) { return tela(n, x => { const d = x.createImageData(n, n), H = (a, b) => h[((b + n) % n) * n + (a + n) % n]; for (let y = 0; y < n; y++) for (let a = 0; a < n; a++) { const dx = (H(a - 1, y) - H(a + 1, y)) * forca, dy = (H(a, y + 1) - H(a, y - 1)) * forca, l = 1 / Math.hypot(dx, dy, 1), i = (y * n + a) * 4; d.data[i] = 127.5 + 127.5 * dx * l; d.data[i + 1] = 127.5 + 127.5 * dy * l; d.data[i + 2] = 127.5 + 127.5 * l; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); }); }
let ANI = 8;
function T(canvas, metros, srgb = true) { const t = new THREE.CanvasTexture(canvas); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.setScalar(1 / metros); t.anisotropy = ANI; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; }

export function placas(cor, nx, ny, metros, { junta = 2.2, jcor = .55, veio = .06, var_ = .04, n = 1024, sem = 1, amarrado = false } = {}) {
  const r1 = ruido(n, sem, 5, 3), r2 = ruido(n, sem + 50, 5, 5), rnd = semente(sem), tons = Array.from({ length: nx * ny * 2 }, () => 1 + (rnd() - .5) * 2 * var_), L = n / nx, A = n / ny, H = new Float32Array(n * n);
  const c = pintar(n, (x, y, i) => {
    const ly = y / A | 0, xx = amarrado && ly % 2 ? (x + L / 2) % n : x, lx = xx / L | 0, dx = Math.min(xx % L, L - xx % L), dy = Math.min(y % A, A - y % A), d = Math.min(dx, dy);
    const v = 1 - veio * Math.pow(Math.max(0, 1 - Math.abs(r1[i] - .5 + (r2[i] - .5) * .5) * 14), 2) + (r2[i] - .5) * veio * .9, j = d < junta ? 1 : 0; H[i] = Math.min(1, d / (junta * 1.6));
    const f = j ? jcor : v * tons[ly * nx + lx]; return cor.map(q => q * f);
  });
  return { map: T(c, metros), normalMap: T(normalDe(n, H, 1.2), metros, false) };
}
export function madeira(cor, metros, sem) {
  const n = 1024, a = ruido(n, sem, 4, 3, .35, 5), b = ruido(n, sem + 9, 4, 30, .12, 4), f = ruido(n, sem + 20, 2, 90, .06, 2);
  return { map: T(pintar(n, (x, y, i) => { const an = .5 + .5 * Math.sin((a[i] * 9 + y / n * 3) * 6.283), v = .74 + .24 * an + (b[i] - .5) * .5 - (f[i] > .66 ? .13 : 0); return [cor[0] * v, cor[1] * v * (.97 + .05 * an), cor[2] * v * (.92 + .1 * an)]; }), metros), roughnessMap: null };
}
export function grao(cor, metros, base, amp, sem, forcaN = 0, oit = 4, n = 512) { const r = ruido(n, sem, oit, base); const o = { map: T(pintar(n, (x, y, i) => cor.map(c => c * (1 + (r[i] - .5) * amp))), metros) }; if (forcaN) o.normalMap = T(normalDe(n, r, forcaN), metros, false); return o; }
function trama(cor, metros, sem) { const n = 512, r = ruido(n, sem, 3, 40), H = new Float32Array(n * n), p = 16; const c = pintar(n, (x, y, i) => { const a = Math.abs(Math.sin(x / p * Math.PI)), b = Math.abs(Math.sin(y / p * Math.PI)), q = ((x / p | 0) + (y / p | 0)) % 2, h = q ? a * .9 + .1 * b : b * .9 + .1 * a; H[i] = h; const v = .72 + .34 * h + (r[i] - .5) * .3; return cor.map(k => k * v); }); return { map: T(c, metros), normalMap: T(normalDe(n, H, 1.1), metros, false) }; }

export function criarMateriais(ani) {
  ANI = ani; const M = {}, C = COR;
  const S = (nome, o = {}) => M[nome] = comSondas(new THREE.MeshStandardMaterial({ name: nome, color: o.map ? 0xffffff : new THREE.Color(...C[nome]), roughness: .7, metalness: 0, ...o }));
  const F = (nome, o = {}) => M[nome] = comSondas(new THREE.MeshPhysicalMaterial({ name: nome, color: o.map ? 0xffffff : new THREE.Color(...C[nome]), ...o }));
  const nParede = T(normalDe(512, ruido(512, 3, 4, 60), .55), .6, false);
  S('parede', { roughness: .92, normalMap: nParede, normalScale: new THREE.Vector2(.35, .35) }); S('paredeExt', { roughness: .95, normalMap: nParede, normalScale: new THREE.Vector2(.7, .7) }); S('forro', { roughness: .95 });
  S('corte', { roughness: .9 }); S('barrado', { ...grao(C.barrado, 1.2, 8, .35, 4, .8), roughness: .9 });
  S('piso', { ...placas(C.piso, 2, 2, 1.6, { veio: .10, sem: 11 }), roughness: .24 }); S('pisoCer', { ...placas(C.pisoCer, 3, 3, 1.5, { veio: .07, var_: .05, junta: 2.6, sem: 21 }), roughness: .34 });
  S('pisoBanho', { ...placas(C.pisoBanho, 2, 2, 1.2, { veio: .16, var_: .03, sem: 31 }), roughness: .5 }); S('azulejo', { ...placas(C.azulejo, 2, 4, 1.2, { veio: .015, var_: .012, jcor: .8, junta: 1.8, sem: 41 }), roughness: .13 });
  S('pisoExt', { ...placas(C.pisoExt, 2, 2, 2, { veio: .035, var_: .09, jcor: .5, junta: 3, sem: 51 }), roughness: .88 }); S('concreto', { ...grao(C.concreto, 2, 5, .35, 6, .7), roughness: .92 }); S('asfalto', { ...grao(C.asfalto, 1.5, 60, .9, 7, 1.4, 3), roughness: .95 });
  S('rodape', { roughness: .4 }); S('telha', { ...grao(C.telha, 1.4, 14, .55, 8, .6), vertexColors: true, roughness: .86 });
  S('madeira', { ...madeira(C.madeira, 1.6, 61), roughness: .48 }); S('madeiraEsc', { ...madeira(C.madeiraEsc, 1.6, 71), roughness: .42 });
  S('preto', { roughness: .42, metalness: .3 }); S('inox', { roughness: .26, metalness: 1 }); S('pedra', { ...grao(C.pedra, .5, 90, 2.2, 9, 0, 2), roughness: .2 });
  F('louca', { roughness: .12, clearcoat: .6, clearcoatRoughness: .05 }); S('branco', { roughness: .38 });
  F('vidro', { color: 0xffffff, roughness: .02, transparent: true, opacity: .13, depthWrite: false, side: THREE.DoubleSide }); F('vidroBox', { color: new THREE.Color(.8, .95, .9), roughness: .02, transparent: true, opacity: .17, depthWrite: false, side: THREE.DoubleSide });
  S('grama', { ...grao(C.grama, 6.1, 11, 1, 10, .9, 6, 1024), roughness: 1 }); S('folha', { vertexColors: true, roughness: .62, side: THREE.DoubleSide }); S('folha2', { vertexColors: true, roughness: .7, side: THREE.DoubleSide }); S('tronco', { ...grao(C.tronco, .5, 12, .9, 12, 1.5), roughness: .95 });
  for (const [n, s] of [['tecido', 81], ['tecidoEsc', 82], ['terracota', 83]]) S(n, { ...trama(C[n], .16, s), roughness: .96 }); S('tapete', { ...trama(C.tapete, .5, 84), roughness: 1 });
  M.emissor = comSondas(new THREE.MeshStandardMaterial({ name: 'emissor', color: 0xffffff, emissive: new THREE.Color(1, .88, .74), emissiveIntensity: 0 }));
  S('tela', { roughness: .2, emissive: new THREE.Color(.16, .28, .45), emissiveIntensity: .35 }); S('telaTV', { roughness: .1 }); S('espelho', { roughness: .02, metalness: 1 });
  for (const n of ['campo', 'papel', 'folhaCapa']) S(n, { roughness: .8 }); for (const n of ['vermelho', 'azul', 'fruta']) S(n, { roughness: .4 });
  return M;
}
