import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { N8AOPass } from 'n8ao';
import { FXAAPass } from 'three/examples/jsm/postprocessing/FXAAPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { computeBoundsTree, acceleratedRaycast } from 'three-mesh-bvh';
import { AMBIENTES, LUZES, HORAS_SOL, direcaoSol, alturaTerreno, PE } from './planta.js';
import { Kit, paraMundo, semente } from './kit.js';
import { casa, telhado, terreno, portas } from './casa.js';
import { moveisPlanta, moveisIlustrativos } from './moveis.js';
import { criarMateriais, U } from './materiais.js';
import { GRADE } from './cores.js';
import { fotoDisponivel, prepararFoto, amostrar, contar } from './foto.js';
import LUZ from '../luz.json';

THREE.BufferGeometry.prototype.computeBoundsTree = computeBoundsTree; THREE.Mesh.prototype.raycast = acceleratedRaycast;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], lerp = (a, b, t) => a + (b - a) * t, sst = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const toque = matchMedia('(pointer: coarse)').matches, respira = () => new Promise(r => setTimeout(r, 20));
const passo = async (t, p) => { $('#carga p').textContent = t; $('#carga i').style.width = p + '%'; await respira(); };

const E = { modo: 'maquete', hora: 10, telhado: false, ilustrativo: true, nomes: true, cotas: false, luzes: false, luzAuto: true, medir: false, qualidade: 'alta', foto: false };
let renderer, scene, camera, orbita, composer, gtao, mats, grupos, listaPortas, solidos, sol, pmrem, envCeu, envSala, eqr, sondas, tex3, pedidos = 3, tween = null, salaAtual = null, sujoSala = true, medidas, cotasG;
const andar = { x: 0, z: 0, y: 0, yaw: 0, pitch: 0, t: {}, jx: 0, jy: 0 };
const pedir = (n = 2) => { pedidos = Math.max(pedidos, n); if (E.foto) pararFoto(); };

iniciar().catch(e => { console.error(e); $('#carga p').textContent = 'Não foi possível abrir a maquete neste navegador. Use o Chrome ou o Edge atualizado, com a aceleração de vídeo ligada.'; });

async function iniciar() {
  await passo('Preparando o motor 3D', 5);
  renderer = new THREE.WebGLRenderer({ canvas: $('#tela'), antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 45, 260); camera = new THREE.PerspectiveCamera(38, 1, .05, 400);
  await passo('Criando pisos, madeiras e tecidos', 15); mats = criarMateriais(Math.min(8, renderer.capabilities.getMaxAnisotropy()));
  await passo('Levantando as paredes', 45);
  const k = new Kit(); casa(k); telhado(k); terreno(k); await passo('Mobiliando os ambientes', 60); moveisPlanta(k); moveisIlustrativos(k);
  solidos = k.solidos; grupos = k.montar(mats); Object.values(grupos).forEach(g => scene.add(g));
  listaPortas = portas(mats); listaPortas.forEach(p => { p.aplicar?.(1); p.g.traverse(o => { o.userData.porta = p; }); scene.add(p.g); });
  await passo('Acendendo as luzes', 75); await carregarSondas();
  scene.traverse(o => { if (o.isMesh) o.geometry.computeBoundsTree(); });
  sol = new THREE.DirectionalLight(0xffffff, 1); sol.castShadow = true; const s = sol.shadow; s.camera.left = -13; s.camera.right = 13; s.camera.top = 12; s.camera.bottom = -12; s.camera.near = 1; s.camera.far = 70; s.bias = -.0002; s.normalBias = .025; s.radius = 2.2; scene.add(sol, sol.target);
  pmrem = new THREE.PMREMGenerator(renderer); medidas = new THREE.Group(); scene.add(medidas); criarCotas(); criarEtiquetas();
  orbita = new OrbitControls(camera, renderer.domElement); orbita.enableDamping = true; orbita.dampingFactor = .09; orbita.addEventListener('change', () => pedir());
  await passo('Ajustando a iluminação', 88); qualidade(E.qualidade); interface_(); aplicarVisibilidade(); aplicarHora(true); irModo('maquete', true);
  addEventListener('resize', tamanho); tamanho(); renderer.compile(scene, camera);
  await passo('Pronto', 100); requestAnimationFrame(quadro); setTimeout(() => $('#carga').classList.add('fim'), 250); window.MAQUETE = { E, camera, scene, orbita, andar, irModo, irAmbiente, aplicarHora, pedir, grupos, solidos, listaPortas, livre, renderer, qualidade, aplicarVisibilidade, get fps() { return fps; }, THREE, U, quadro };
}

// ---------------- luz
async function carregarSondas() {
  const bin = Uint8Array.from(atob(LUZ.b64), c => c.charCodeAt(0)); LUZ.b64 = null;
  const u = new Uint8Array(await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
  const N = GRADE.n[0] * GRADE.n[1] * GRADE.n[2]; for (let p = 0; p < LUZ.S * 18; p++) for (let i = 1; i < N; i++) u[p * N + i] = (u[p * N + i] + u[p * N + i - 1]) & 255;
  const quad = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2); sondas = { u, N, quad, mix: new Float32Array(N * 18) };
  tex3 = new THREE.Data3DTexture(new Uint16Array(N * 6 * 4), GRADE.n[0], GRADE.n[1], GRADE.n[2] * 6); tex3.format = THREE.RGBAFormat; tex3.type = THREE.HalfFloatType; tex3.minFilter = tex3.magFilter = THREE.LinearFilter; tex3.unpackAlignment = 1; U.uSonda.value = tex3;
}
function misturarSondas(pesos) { // pesos: [estado, r, g, b]
  const { u, N, quad, mix } = sondas; mix.fill(0);
  for (const [s, ...rgb] of pesos) for (let f = 0; f < 6; f++) for (let c = 0; c < 3; c++) { const w = rgb[c] * LUZ.esc[s]; if (w < 1e-5) continue; const o = (s * 18 + f * 3 + c) * N, d = (f * 3 + c) * N; for (let i = 0; i < N; i++) mix[d + i] += w * quad[u[o + i]]; }
  const T = tex3.image.data, H = THREE.DataUtils.toHalfFloat; for (let f = 0; f < 6; f++) for (let i = 0; i < N; i++) { const t = (f * N + i) * 4; T[t] = H(mix[f * 3 * N + i]); T[t + 1] = H(mix[(f * 3 + 1) * N + i]); T[t + 2] = H(mix[(f * 3 + 2) * N + i]); T[t + 3] = 15360; } tex3.needsUpdate = true;
}
function estadoCeu(h) {
  const d = direcaoSol(h), y = h < 6 || h > 18.5 ? -Math.abs(d[1]) : d[1], dia = sst(-.14, .32, y), w = Math.exp(-(((y - .03) / .16) ** 2)), L = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
  const zen = L([.022, .034, .080], [.17, .36, .80], dia), hor = L([.042, .050, .088], [.66, .80, .98], dia).map((v, i) => v + [.62, .24, .05][i] * w);
  return { d, y, zen, hor, w, dia, cor: L([1, .42, .15], [1, .93, .82], sst(0, .5, y)), I: 5.6 * sst(-.015, .22, y), media: (m => { const g = m[0] * .3 + m[1] * .5 + m[2] * .2; return m.map(v => lerp(v, g, .55)); })(zen.map((z, i) => .45 * z + .55 * hor[i])) };
}
let nuvem; function ceuEquirret(c) {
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
function aplicarHora(completo) {
  const h = E.hora, c = estadoCeu(h); if (E.luzAuto) { const l = c.y < .17; if (l !== E.luzes) { E.luzes = l; $('#c-luzes').checked = l; } }
  sol.color.setRGB(...c.cor); sol.intensity = c.I; posicionarSol(c); sol.castShadow = c.I > .02; sol.visible = c.I > .02;
  const P = [[0, ...c.media]]; let i = HORAS_SOL.findIndex(q => q >= h); if (i < 0) i = HORAS_SOL.length; const a = Math.max(0, i - 1), b = Math.min(HORAS_SOL.length - 1, i), t = a === b ? 0 : (h - HORAS_SOL[a]) / (HORAS_SOL[b] - HORAS_SOL[a]), cs = c.cor.map(v => v * c.I);
  P.push([1 + a, ...cs.map(v => v * (1 - t))]); if (b !== a) P.push([1 + b, ...cs.map(v => v * t)]); if (E.luzes) P.push([7, 1.9, 1.9, 1.9]); misturarSondas(P);
  mats.emissor.emissiveIntensity = E.luzes ? 5 : 0; U.uCeuE.value.setRGB(...c.media.map(v => v * Math.PI));
  if (completo) { const n = ceuEquirret(c); eqr?.dispose(); envCeu?.dispose(); eqr = n; envCeu = pmrem.fromEquirectangular(n); scene.background = n; scene.fog.color.setRGB(...c.hor.map(v => v * .93)); if (!salaAtual) scene.environment = envCeu.texture; }
  const hh = Math.floor(h), mm = Math.round((h - hh) * 60 / 5) * 5; $('#hora b').textContent = `${String(hh + (mm === 60)).padStart(2, '0')}:${String(mm % 60).padStart(2, '0')}`;
  renderer.shadowMap.needsUpdate = true; sujoSala = true; E.ceu = c; pedir(3);
}
function posicionarSol(c) { if (E.modo === 'planta') sol.position.set(4, 32, 3); else sol.position.set(...c.d.map(v => v * 32)); }
const lum = (r, g, b) => .2126 * r + .7152 * g + .0722 * b;
function exposicaoAlvo() {
  const c = E.ceu, fora = lum(...c.media) * Math.PI + c.I * lum(...c.cor) * Math.max(0, c.d[1]) * .75;
  let e = fora; if (E.modo === 'passeio') { const p = camera.position, [nx, ny, nz] = GRADE.n, g = [0, 1, 2].map(a => Math.round((p.getComponent(a) - GRADE.min[a]) / GRADE.passo)); if (g[0] >= 0 && g[0] < nx && g[2] >= 0 && g[2] < nz) { const i = g[0] + nx * (Math.min(ny - 1, Math.max(0, g[1])) + ny * g[2]), { mix, N } = sondas; let s = 0; for (let f = 0; f < 6; f++) s += lum(mix[f * 3 * N + i], mix[(f * 3 + 1) * N + i], mix[(f * 3 + 2) * N + i]) / 6; const d = dentro(p.x, p.z); e = d ? s * .8 : Math.max(s, fora * .6); } }
  else if (E.luzes) e = Math.max(fora, .55);
  return (E.modo === 'passeio' ? 2.35 : 2.6) / Math.pow(e + .06, .76);
}
const dentro = (x, z) => x > -4.1 && x < 4.1 && z > -6.15 && z < 9.15;

// ---------------- qualidade e tamanho
function qualidade(q) {
  E.qualidade = q; const alta = q === 'alta'; $$('[data-q]').forEach(b => b.setAttribute('aria-pressed', b.dataset.q === q));
  const m = alta ? 4096 : 2048; if (sol.shadow.mapSize.x !== m) { sol.shadow.mapSize.set(m, m); sol.shadow.map?.dispose(); sol.shadow.map = null; } renderer.shadowMap.needsUpdate = true;
  composer?.dispose(); composer = null; gtao?.dispose?.(); gtao = null;
  if (alta) { const rt = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType, samples: 0 }); composer = new EffectComposer(renderer, rt); gtao = new N8AOPass(scene, camera, 8, 8); Object.assign(gtao.configuration, { aoRadius: .7, distanceFalloff: .5, intensity: 2.2, halfRes: false, aoSamples: 12, denoiseSamples: 6, denoiseRadius: 8, gammaCorrection: false }); gtao.beautyRenderTarget.samples = 4; composer.addPass(gtao); composer.addPass(new OutputPass()); composer.addPass(new FXAAPass()); }
  tamanho();
}
function tamanho() { const w = innerWidth, h = innerHeight, r = Math.min(devicePixelRatio, E.qualidade === 'alta' ? 1.5 : 1); renderer.setPixelRatio(r); renderer.setSize(w, h); if (composer) { composer.setPixelRatio(r); composer.setSize(w, h); } camera.aspect = w / h; if (E.modo === 'planta') enquadrarPlanta(); camera.updateProjectionMatrix(); pedir(3); }

// ---------------- modos
function aplicarVisibilidade() {
  const t = E.modo === 'passeio' || (E.telhado && E.modo !== 'planta'); grupos.telhado.visible = t; grupos.corte.visible = !t; grupos.ilustrativo.visible = E.ilustrativo; U.uAberto.value = t ? 0 : 1; cotasG.visible = E.cotas && !t || E.cotas && E.modo === 'planta';
  document.body.classList.toggle('cotas', cotasG.visible); document.body.classList.toggle('nomes', E.nomes && !t); renderer.shadowMap.needsUpdate = true; sujoSala = true; pedir(3);
}
function enquadrarPlanta() { scene.fog.near = 1e4; scene.fog.far = 2e4; const a = camera.aspect, alt = Math.max(24, 11.8 / a); camera.fov = 8; const d = alt / 2 / Math.tan(4 * Math.PI / 180); camera.position.set(0, d, .751); orbita?.target.set(0, 0, .75); camera.near = d - 14; camera.far = d + 30; }
function irModo(m, direto) {
  E.modo = m; $$('#modos button').forEach(b => b.setAttribute('aria-pressed', b.dataset.modo === m)); document.body.dataset.modo = m; camera.up.set(0, 1, 0); orbita.enabled = m !== 'passeio';
  if (m !== 'passeio') { salaAtual = null; U.uSala.value = 0; if (envCeu) scene.environment = envCeu.texture; }
  scene.fog.near = 45; scene.fog.far = 260; if (m === 'maquete') { camera.near = .3; camera.far = 400; camera.fov = 34; orbita.enableRotate = true; orbita.minDistance = 4; orbita.maxDistance = 85; orbita.maxPolarAngle = 1.5; orbita.minPolarAngle = 0; orbita.mouseButtons.LEFT = THREE.MOUSE.ROTATE; orbita.touches.ONE = THREE.TOUCH.ROTATE; const f = Math.max(1, 1.25 / camera.aspect); camera.position.set(14.5 * f, 16.5 * f, 13.5 * f); orbita.target.set(0, 0, -.3); }
  if (m === 'planta') { orbita.enableRotate = false; orbita.minDistance = 40; orbita.maxDistance = 400; orbita.mouseButtons.LEFT = THREE.MOUSE.PAN; orbita.touches.ONE = THREE.TOUCH.PAN; enquadrarPlanta(); }
  if (m === 'passeio') { camera.near = .05; camera.far = 300; camera.fov = camera.aspect < 1 ? 78 : 66; if (!direto) irAmbiente(AMBIENTES[2], true); }
  camera.updateProjectionMatrix(); if (m !== 'passeio') orbita.update(); if (grupos) aplicarVisibilidade(); if (E.ceu) posicionarSol(E.ceu); dica(); exp = null; pedir(4);
}

function irAmbiente(a, direto) {
  const [x, z] = a.cam, p = paraMundo(x, 0, z), q = paraMundo(a.alvo[0], 0, a.alvo[1]), yaw = Math.atan2(-(q.x - p.x), -(q.z - p.z));
  if (E.modo !== 'passeio') { irModo('passeio', true); direto = true; }
  busca: for (let r = 0; r < .7; r += .04) for (let g = 0; g < 6.28; g += .4) { const X = p.x + Math.cos(g) * r, Z = p.z + Math.sin(g) * r; if (livre(X, Z)) { p.x = X; p.z = Z; break busca; } }
  const y = piso(p.x, p.z); if (direto) { tween = null; Object.assign(andar, { x: p.x, z: p.z, y, yaw, pitch: -.12 }); aplicarAndar(); } else { let dy = (yaw - andar.yaw) % (2 * Math.PI); if (dy > Math.PI) dy -= 2 * Math.PI; if (dy < -Math.PI) dy += 2 * Math.PI; tween = { t: 0, d: .9, de: { ...andar }, x: p.x, z: p.z, y, yaw: andar.yaw + dy, pitch: -.12 }; }
  exp = direto ? null : exp; fecharPaineis(); pedir(4);
}

// ---------------- passeio
function piso(x, z) { const X = x * 100 + 410, Z = z * 100 + 915; if (X > 0 && X < 820 && Z > 0 && Z < 1832) return 0; if (X > 355 && X < 463 && Z < 1901) return Z < 1875 ? -.133 : -.266; return (alturaTerreno(Z) + 1.5) / 100; }
const R = .18;
function livre(x, z) {
  for (const s of solidos) if ((s.g !== 'ilustrativo' || E.ilustrativo) && x > s.x0 - R && x < s.x1 + R && z > s.z0 - R && z < s.z1 + R) return false;
  for (const p of listaPortas) { const c = p.fixa ? p.caixa : p.aberta ? (p.alvo > .5 ? p.aberta : p.caixa) : p.alvo < .5 ? p.caixa : null; if (c && x > c.x0 - R && x < c.x1 + R && z > c.z0 - R && z < c.z1 + R) return false; }
  return Math.abs(x) < 9 && z > -16 && z < 24;
}
function aplicarAndar() { camera.position.set(andar.x, andar.y + 1.65, andar.z); camera.rotation.set(andar.pitch, andar.yaw, 0, 'YXZ'); }
function mover(dt) {
  if (tween) { tween.t = Math.min(1, tween.t + dt / tween.d); const e = sst(0, 1, tween.t); for (const c of ['x', 'z', 'y', 'yaw', 'pitch']) andar[c] = lerp(tween.de[c], tween[c], e); if (tween.t === 1) tween = null; aplicarAndar(); return true; }
  const t = andar.t; let f = (t.w || t.arrowup ? 1 : 0) - (t.s || t.arrowdown ? 1 : 0) - andar.jy, l = (t.d ? 1 : 0) - (t.a ? 1 : 0) + andar.jx; const g = (t.arrowleft || t.q ? 1 : 0) - (t.arrowright || t.e ? 1 : 0);
  if (g) andar.yaw += g * dt * 1.7; const n = Math.hypot(f, l); if (n > 1) { f /= n; l /= n; }
  if (n > .05) { const v = (t.shift ? 3 : 1.55) * dt, s = Math.sin(andar.yaw), c = Math.cos(andar.yaw), dx = (-s * f + c * l) * v, dz = (-c * f - s * l) * v, preso = !livre(andar.x, andar.z); if (preso || livre(andar.x + dx, andar.z)) andar.x += dx; if (preso || livre(andar.x, andar.z + dz)) andar.z += dz; }
  const y = piso(andar.x, andar.z), dy = y - andar.y; if (Math.abs(dy) > .001) andar.y += dy * Math.min(1, dt * 9);
  const m = n > .05 || g || Math.abs(dy) > .002; if (m) aplicarAndar(); return m;
}
let cubo; function atualizarSala() { // reflexos do ambiente em volta de quem caminha
  const X = camera.position.x * 100 + 410, Z = camera.position.z * 100 + 915, a = AMBIENTES.find(a => a.r?.some(([x0, z0, x1, z1]) => X > x0 && X < x1 && Z > z0 && Z < z1)), id = a && dentro(camera.position.x, camera.position.z) ? a.id : dentro(camera.position.x, camera.position.z) ? 'corredor' + (Z / 300 | 0) : null;
  if (id === salaAtual && !sujoSala) return; salaAtual = id; sujoSala = false;
  if (!id) { U.uSala.value = 0; scene.environment = envCeu.texture; return; }
  cubo ??= new THREE.CubeCamera(.05, 100, new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }));
  U.uSala.value = 0; scene.environment = envCeu.texture; const cr = a && a.id !== 'Copa' && a.id !== 'Área de convivência' ? a.r[0] : null; const c = cr ? paraMundo((cr[0] + cr[2]) / 2, 135, (cr[1] + cr[3]) / 2) : camera.position.clone().setY(1.35); cubo.position.copy(c); const v = medidas.visible; medidas.visible = false; cubo.update(renderer, scene); medidas.visible = v;
  const n = pmrem.fromCubemap(cubo.renderTarget.texture); envSala?.dispose(); envSala = n; scene.environment = n.texture; U.uSala.value = 1;
}

// ---------------- laco
let ant = 0, exp = null, fps = 60, lentos = 0, amostras = 0;
function quadro(t) {
  requestAnimationFrame(quadro); const bruto = (t - ant) / 1000; ant = t; const dt = Math.min(.05, bruto || .016);
  if (E.foto) return passoFoto(t);
  let vivo = false; if (E.modo === 'passeio') vivo = mover(tween ? Math.min(.3, bruto) : dt); else orbita.update();
  for (const p of listaPortas) if (!p.fixa && p.t !== p.alvo) { p.t = Math.abs(p.alvo - p.t) < .01 ? p.alvo : lerp(p.t, p.alvo, Math.min(1, dt * 5)); p.aplicar(p.t); renderer.shadowMap.needsUpdate = true; vivo = true; }
  const alvo = exposicaoAlvo(); if (exp == null) exp = alvo; else if (Math.abs(alvo / exp - 1) > .006) { exp = lerp(exp, alvo, Math.min(1, Math.min(.3, bruto) * 4)); vivo = true; } renderer.toneMappingExposure = exp;
  if (vivo) pedidos = Math.max(pedidos, 1); if (pedidos <= 0) { lentos = 0; return; } pedidos--;
  if (E.modo === 'passeio') atualizarSala(); composer ? composer.render() : renderer.render(scene, camera); posicionarEtiquetas();
  if (bruto < .5) { fps = lerp(fps, 1 / Math.max(bruto, .001), .1); amostras++; if (amostras > 30 && E.qualidade === 'alta' && !E.qualFixa) { lentos = bruto > .062 ? lentos + 1 : Math.max(0, lentos - 1); if (lentos > 25) { qualidade('leve'); aviso('Mudei para a qualidade leve para a maquete rodar mais solta.'); } } }
}

// ---------------- etiquetas, cotas e medicao
let etiquetas = []; const fmt = v => v.toFixed(2).replace('.', ',');
function etiqueta(html, pos, cls) { const d = document.createElement('div'); d.className = 'et ' + cls; d.innerHTML = html; $('#etiquetas').append(d); const e = { d, pos }; etiquetas.push(e); return e; }
function criarEtiquetas() { for (const a of AMBIENTES) { if (!a.r) continue; const [x0, z0, x1, z1] = a.r[0], ar = a.area ?? (x1 - x0) * (z1 - z0) / 1e4; etiqueta(`<b>${a.id}</b><span>${fmt((x1 - x0) / 100)} × ${fmt((z1 - z0) / 100)} m · ${fmt(ar)} m²</span>`, paraMundo((x0 + x1) / 2, 60, (z0 + z1) / 2), 'nome').d.onclick = () => irAmbiente(a); } }
function criarCotas() {
  cotasG = new THREE.Group(); scene.add(cotasG); const m = new THREE.LineBasicMaterial({ color: 0xb4532a, depthTest: false, transparent: true }), pts = [];
  const cota = (x0, z0, x1, z1, y = 5, txt) => { const a = paraMundo(x0, y, z0), b = paraMundo(x1, y, z1), d = b.clone().sub(a).normalize(), n = new THREE.Vector3(-d.z, 0, d.x).multiplyScalar(.13); pts.push(a, b); for (const p of [a, b]) pts.push(p.clone().add(n), p.clone().sub(n)); etiqueta(txt ?? fmt(a.distanceTo(b)), a.clone().add(b).multiplyScalar(.5), 'cota'); };
  cota(0, -110, 820, -110); cota(30, -55, 790, -55); cota(-130, 0, -130, 300); cota(-130, 300, -130, 900); cota(-130, 900, -130, 1830); cota(950, 0, 950, 1830); cota(0, 1950, 820, 1950);
  cota(14, 655, 299, 655); cota(110, 314, 110, 726); cota(660, 314, 660, 900); cota(120, 740, 120, 900); cota(17, 1130, 336, 1130); cota(290, 917, 290, 1206); cota(349, 1180, 803, 1180); cota(290, 1219, 290, 1468); cota(484, 1420, 803, 1420); cota(590, 1219, 590, 1468); cota(484, 1740, 803, 1740); cota(590, 1481, 590, 1813); cota(17, 1520, 338, 1520); cota(240, 1481, 240, 1691); cota(200, 1704, 200, 1813); cota(349, 1640, 471, 1640); cota(369, 1822, 459, 1822); cota(421, 307, 771, 307);
  const l = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), m); l.renderOrder = 9; cotasG.add(l);
}
const vt = new THREE.Vector3();
function posicionarEtiquetas() { const w = innerWidth, h = innerHeight; for (const e of etiquetas) { vt.copy(e.pos).project(camera); const f = vt.z < 1 && Math.abs(vt.x) < 1.1 && Math.abs(vt.y) < 1.1; e.d.style.visibility = f ? 'visible' : 'hidden'; if (f) e.d.style.transform = `translate(-50%,-50%) translate(${((vt.x + 1) / 2 * w).toFixed(1)}px,${((1 - vt.y) / 2 * h).toFixed(1)}px)`; } }
const raio = new THREE.Raycaster(); raio.firstHitOnly = true;
function acertar(ev) { const m = new THREE.Vector2(ev.clientX / innerWidth * 2 - 1, 1 - ev.clientY / innerHeight * 2); raio.setFromCamera(m, camera); raio.near = camera.near; const vis = []; scene.traverseVisible(o => { if (o.isMesh && !medidas.children.includes(o) && o.name !== 'corte') vis.push(o); }); return raio.intersectObjects(vis, false).filter(q => !E.medir || !/vidro/.test(q.object.name))[0]; }
let pend = null;
function ponto(p) { const s = new THREE.Mesh(new THREE.SphereGeometry(.035, 16, 10), new THREE.MeshBasicMaterial({ color: 0xb4532a, depthTest: false, transparent: true })); s.position.copy(p); s.renderOrder = 10; medidas.add(s); }
function clicar(ev) {
  const q = acertar(ev); if (!q) return;
  if (E.medir) { ponto(q.point); if (!pend) { pend = q.point.clone(); aviso('Agora clique no segundo ponto.'); } else { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([pend, q.point]), new THREE.LineBasicMaterial({ color: 0xb4532a, depthTest: false, transparent: true })); l.renderOrder = 10; medidas.add(l); etiqueta(fmt(pend.distanceTo(q.point)) + ' m', pend.clone().add(q.point).multiplyScalar(.5), 'med'); pend = null; } pedir(3); return; }
  const p = q.object.userData.porta; if (p && !p.fixa && (E.modo !== 'passeio' || q.distance < 5)) { const novo = p.alvo > .5 ? 0 : 1; const irmas = p.aberta ? listaPortas.filter(o => o.aberta) : [p]; irmas.forEach(o => o.alvo = novo); sujoSala = true; pedir(3); }
}
function limparMedidas() { medidas.clear(); pend = null; etiquetas = etiquetas.filter(e => { if (e.d.classList.contains('med')) { e.d.remove(); return false; } return true; }); pedir(3); }

// ---------------- foto realista (tracado de raios)
fotoDisponivel().then(v => { $('#b-foto').hidden = !v; });
async function iniciarFoto() {
  if (E.foto || E.preparando) return; E.preparando = true; const txt = $('#foto span'); $('#foto').hidden = false; txt.textContent = 'Preparando a foto. Leva alguns segundos.'; await new Promise(r => setTimeout(r, 80));
  try {
    const esc = Math.min(1, 1000 / Math.max(innerWidth, innerHeight));
    await prepararFoto({ canvas: $('#telafoto'), cena: scene, camera, ceu: eqr, sol, exposicao: exp, luzes: E.luzes, largura: Math.round(innerWidth * esc), altura: Math.round(innerHeight * esc), lampada: 32, aoProgresso: e => { if (e.stage === 'compiling') txt.textContent = 'Preparando os raios de luz. A primeira foto demora mais.'; } });
    if (!E.preparando) return; E.foto = true; E.amostras = 0; $('#telafoto').hidden = false; document.body.classList.add('fotografando');
  } catch (e) { console.error(e); $('#foto').hidden = true; $('#b-foto').hidden = true; aviso('A foto realista não funciona neste computador. O restante continua normal.'); }
  E.preparando = false;
}
let contando = 0; const META = 500;
function passoFoto(t) {
  try { if (E.amostras >= META) return; amostrar(); if (t - contando > 900) { contando = t; contar().then(c => { if (!E.foto) return; E.amostras = c.avg; $('#foto span').textContent = c.avg >= META ? 'Foto pronta.' : c.avg < 1 ? 'Preparando os raios de luz. A primeira foto demora mais.' : `Refinando: ${Math.min(99, Math.round(c.avg / META * 100))}%. A granulação some em alguns minutos.`; }).catch(() => { }); } }
  catch (e) { console.error(e); pararFoto(); $('#b-foto').hidden = true; aviso('A foto realista não funciona neste computador. O restante continua normal.'); }
}
function pararFoto() { E.foto = E.preparando = false; document.body.classList.remove('fotografando'); $('#foto').hidden = true; $('#telafoto').hidden = true; pedidos = 3; }
function salvar() {
  let c = renderer.domElement; if (E.foto) { amostrar(); c = $('#telafoto'); } else composer ? composer.render() : renderer.render(scene, camera);
  c.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'maquete-escritorio.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); aviso('Imagem salva na pasta de downloads.'); });
}
// ---------------- interface
let tAviso; function aviso(t) { const a = $('#aviso'); a.textContent = t; a.classList.add('on'); clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove('on'), 4200); }
function dica() { $('#dica').textContent = { maquete: toque ? 'Arraste para girar · pinça para aproximar' : 'Arraste para girar · role para aproximar · botão direito para deslocar', planta: 'Arraste para deslocar · role para aproximar', passeio: toque ? 'Arraste a tela para olhar · use o controle para andar' : 'W A S D para andar · arraste para olhar · clique nas portas' }[E.modo]; }
const fecharPaineis = () => { if (innerWidth < 860) $$('.painel').forEach(p => p.classList.remove('on')); };
function interface_() {
  $$('#modos button').forEach(b => b.onclick = () => { irModo(b.dataset.modo); }); $$('[data-q]').forEach(b => b.onclick = () => { E.qualFixa = true; qualidade(b.dataset.q); });
  const ul = $('#lista'); AMBIENTES.forEach(a => { const b = document.createElement('button'); b.textContent = a.id; b.onclick = () => irAmbiente(a); ul.append(b); });
  const H = $('#h'); H.value = E.hora; let th; H.oninput = () => { E.hora = +H.value; aplicarHora(false); clearTimeout(th); th = setTimeout(() => aplicarHora(true), 90); };
  $$('[data-h]').forEach(b => b.onclick = () => { H.value = E.hora = +b.dataset.h; E.luzAuto = true; aplicarHora(true); });
  const ch = (id, f) => { const c = $(id); c.onchange = () => { f(c.checked); }; };
  ch('#c-telhado', v => { E.telhado = v; aplicarVisibilidade(); if (E.modo !== 'maquete') aviso(E.modo === 'passeio' ? 'No passeio o telhado fica sempre no lugar.' : 'O telhado aparece no modo Maquete.'); }); ch('#c-moveis', v => { E.ilustrativo = v; aplicarVisibilidade(); }); ch('#c-nomes', v => { E.nomes = v; aplicarVisibilidade(); }); ch('#c-cotas', v => { E.cotas = v; if (v && E.nomes) { E.nomes = false; $('#c-nomes').checked = false; } aplicarVisibilidade(); if (v && E.modo === 'passeio') aviso('As cotas aparecem nos modos Maquete e Planta.'); }); ch('#c-luzes', v => { E.luzes = v; E.luzAuto = false; aplicarHora(false); });
  $('#b-medir').onclick = () => { E.medir = !E.medir; $('#b-medir').setAttribute('aria-pressed', E.medir); document.body.classList.toggle('medindo', E.medir); if (E.medir) aviso('Clique em dois pontos para medir a distância.'); else limparMedidas(); $('#aviso').classList.toggle('on', E.medir); fecharPaineis(); };
  $('#b-foto').onclick = () => { fecharPaineis(); iniciarFoto(); }; $('#foto button').onclick = () => { pararFoto(); pedir(3); }; $('#b-salvar').onclick = salvar; $('#b-sobre').onclick = () => $('#sobre').showModal(); $('#sobre button').onclick = () => $('#sobre').close();
  $$('[data-abre]').forEach(b => b.onclick = () => { const p = $(b.dataset.abre), on = !p.classList.contains('on'); fecharPaineis(); p.classList.toggle('on', on); }); if (innerWidth >= 860) $$('.painel').forEach(p => p.classList.add('on'));
  const c = renderer.domElement; let ini = null, mov = 0; c.addEventListener('pointerdown', e => { ini = [e.clientX, e.clientY, e.pointerId]; mov = 0; if (E.foto) pararFoto(); if (E.modo === 'passeio') { try { c.setPointerCapture(e.pointerId); } catch { } } });
  c.addEventListener('pointermove', e => { if (!ini || e.pointerId !== ini[2]) return; const dx = e.clientX - ini[0], dy = e.clientY - ini[1]; mov += Math.abs(dx) + Math.abs(dy); ini[0] = e.clientX; ini[1] = e.clientY; if (E.modo === 'passeio' && !tween) { const s = .0042; andar.yaw += dx * s; andar.pitch = Math.min(1.35, Math.max(-1.35, andar.pitch + dy * s)); aplicarAndar(); pedir(); } });
  c.addEventListener('pointerup', e => { if (ini && mov < 6 && e.button === 0) clicar(e); ini = null; }); c.addEventListener('pointercancel', () => ini = null);
  const TK = ['w', 'a', 's', 'd', 'q', 'e', 'shift', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright']; addEventListener('keydown', e => { const k = e.key.toLowerCase(); if (k === 'escape') { if (E.foto) pararFoto(); if (E.medir) $('#b-medir').click(); } if (E.modo !== 'passeio' || !TK.includes(k) || e.target.type === 'range' || $('#sobre').open) return; if (E.foto) pararFoto(); andar.t[k] = true; e.preventDefault(); }); addEventListener('keyup', e => { andar.t[e.key.toLowerCase()] = false; }); addEventListener('blur', () => andar.t = {});
  const J = $('#joy'), B = $('#joy i'); let jid = null; const jm = e => { const r = J.getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) / (r.width / 2), y = (e.clientY - r.top - r.height / 2) / (r.height / 2), n = Math.max(1, Math.hypot(x, y)); andar.jx = x / n; andar.jy = y / n; B.style.transform = `translate(${andar.jx * 34}px,${andar.jy * 34}px)`; }; J.onpointerdown = e => { jid = e.pointerId; try { J.setPointerCapture(jid); } catch { } jm(e); }; J.onpointermove = e => { if (e.pointerId === jid) jm(e); }; J.onpointerup = J.onpointercancel = () => { jid = null; andar.jx = andar.jy = 0; B.style.transform = ''; };
  if (toque) document.body.classList.add('toque');
}
