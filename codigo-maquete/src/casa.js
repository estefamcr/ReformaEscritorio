import * as THREE from 'three';
import { PAREDES, PILARES, JANELAS, PORTAS, CORRER, LUZES, PE, LARG, COMP, alturaTerreno } from './planta.js';
import { Kit, semente, paraMundo } from './kit.js';

export function parede(k, mat, { eixo, c0, c1, a0, a1, v = [] }, y0 = 0, y1 = PE) {
  const b = (p, q, ya, yb) => { if (q - p > .01 && yb - ya > .01) eixo === 'x' ? k.bx(mat, p, ya, c0, q, yb, c1) : k.bx(mat, c0, ya, p, c1, yb, q); };
  let p = a0;
  for (const [i, f, ya, yb] of [...v].sort((m, n) => m[0] - n[0])) {
    const i2 = Math.max(i, a0), f2 = Math.min(f, a1); if (f2 <= i2) continue;
    b(p, i2, y0, y1); b(i2, f2, y0, Math.min(ya, y1)); b(i2, f2, Math.max(yb, y0), y1); p = f2;
  }
  b(p, a1, y0, y1);
}
// caixa num sistema (a = ao longo da parede, c = espessura)
const ac = (k, e) => (m, a0, a1, y0, y1, c0, c1) => e === 'x' ? k.bx(m, a0, y0, c0, a1, y1, c1) : k.bx(m, c0, y0, a0, c1, y1, a1);

function janela(k, j) {
  const b = ac(k, j.eixo), m = (j.c0 + j.c1) / 2, t = 4, { a0, a1, y0, y1 } = j;
  b('preto', a0, a1, y0, y0 + t, m - 4, m + 4); b('preto', a0, a1, y1 - t, y1, m - 4, m + 4);
  b('preto', a0, a0 + t, y0 + t, y1 - t, m - 4, m + 4); b('preto', a1 - t, a1, y0 + t, y1 - t, m - 4, m + 4);
  const L = (a1 - a0 - 2 * t) / j.n, f = 3.2;
  for (let i = 0; i < j.n; i++) {
    const p = a0 + t + i * L - (i ? 1.6 : 0), q = a0 + t + (i + 1) * L + (i < j.n - 1 ? 1.6 : 0);
    const c = m + (j.n === 4 ? (i === 1 || i === 2 ? 1.6 : -1.6) : j.n === 1 ? 0 : i ? 1.6 : -1.6);
    b('preto', p, q, y0 + t, y0 + t + f, c - 1.3, c + 1.3); b('preto', p, q, y1 - t - f, y1 - t, c - 1.3, c + 1.3);
    b('preto', p, p + f, y0 + t + f, y1 - t - f, c - 1.3, c + 1.3); b('preto', q - f, q, y0 + t + f, y1 - t - f, c - 1.3, c + 1.3);
    b('vidro', p + f, q - f, y0 + t + f, y1 - t - f, c - .3, c + .3);
  }
  // pingadeira/soleira em pedra
  const e = j.ext > 0; b('pedra', a0 - (0), a1, y0 - 2, y0 + .3, j.c0 - (e ? .5 : 3), j.c1 + (e ? 3 : .5));
}

function batente(k, d) {
  const b = ac(k, d.eixo), m = d.ext ? 'preto' : 'branco', { a0, a1, h, c0, c1 } = d;
  b(m, a0 - .1, a0 + 1.5, 0, h, c0 - .2, c1 + .2); b(m, a1 - 1.5, a1 + .1, 0, h, c0 - .2, c1 + .2); b(m, a0, a1, h - 1.5, h + .1, c0 - .2, c1 + .2);
  for (const [p, q] of [[c0 - 1.3, c0], [c1, c1 + 1.3]]) { b(m, a0 - 6, a0, 0, h + 6, p, q); b(m, a1, a1 + 6, 0, h + 6, p, q); b(m, a0, a1, h, h + 6, p, q); }
}

function folhaPorta(d) { // sistema local: dobradica na origem, folha para +x
  const k = new Kit(true), l = d.l - 3.4, m = d.ext ? 'madeiraEsc' : 'branco'; k.grupo = 'porta';
  k.cx(m, 1.7 + l / 2, .8, 0, l, d.h - 2.8, 3.5);
  if (d.ext) { for (let i = 1; i < 9; i++) k.cx('preto', 1.7 + l / 2, i * 23, 0, l, .5, 3.7); k.cil('inox', l - 6, 70, 5.5, 1.2, 1.2, 90); k.cil('inox', l - 6, 70, -5.5, 1.2, 1.2, 90); for (const y of [80, 150]) k.cil('inox', l - 6, y, 0, .7, .7, 11, 10, 'z'); }
  else for (const s of [-1, 1]) { k.cil('preto', l - 5, 102, s * 2.2, 2.6, 2.6, 1, 20, 'z'); k.cil('preto', l - 5, 102, s * 4, .9, .9, 4, 12, 'z'); k.cx('preto', l - 11, 101, s * 5.6, 13, 2, 1.6, .7); }
  return k;
}
function folhaCorrer(l, h) {
  const k = new Kit(true); k.grupo = 'porta'; const f = 6;
  k.bx('preto', 0, 1, -1.6, l, 1 + f, 1.6); k.bx('preto', 0, h - f, -1.6, l, h, 1.6); k.bx('preto', 0, 1 + f, -1.6, f, h - f, 1.6); k.bx('preto', l - f, 1 + f, -1.6, l, h - f, 1.6);
  k.bx('vidro', f, 1 + f, -.4, l - f, h - f, .4); return k;
}

export function telhado(k) {
  k.grupo = 'telhado';
  k.bx('forro', 0, PE, 0, LARG, PE + 12, COMP);
  // vigas da garagem
  k.bx('paredeExt', 0, 250, 0, LARG, PE, 15); k.bx('paredeExt', 0, 250, 15, 14, PE, 300); k.bx('paredeExt', 806, 250, 15, 820, PE, 300);
  const yb = PE + 12, inc = .3, beiral = 50, cume = yb + 410 * inc;
  for (const z of [0, COMP - 15]) {
    const s = new THREE.Shape([[0, yb], [820, yb], [410, cume]].map(p => new THREE.Vector2(...p)));
    const g = new THREE.ExtrudeGeometry(s, { depth: 15, bevelEnabled: false }); g.translate(0, 0, z); k.add('paredeExt', g);
  }
  const ang = Math.atan(inc), comp = (410 + beiral) / Math.cos(ang), z0 = -beiral, z1 = COMP + beiral, rnd = semente(21);
  for (const s of [-1, 1]) {
    // estrutura e forro do beiral
    const d = new THREE.BoxGeometry(comp, 4, z1 - z0); d.rotateZ(-s * ang);
    d.translate(410 + s * (410 + beiral) / 2, yb + inc * (410 - (410 + beiral) / 2) + 2, (z0 + z1) / 2); k.add('madeira', d);
    const xb = 410 + s * (410 + beiral), y = yb - inc * beiral; k.bx('branco', Math.min(xb, xb + s * 2.5), y - 9, z0, Math.max(xb, xb + s * 2.5), y + 9, z1);
    for (const z of [z0, z1 - 2.5]) { const t = new THREE.BoxGeometry(comp, 17, 2.5); t.rotateZ(-s * ang); t.translate(410 + s * (410 + beiral) / 2, yb + inc * (410 - (410 + beiral) / 2), z + 1.25); k.add('branco', t); }
    // telhas: fiadas onduladas sobrepostas
    const passo = 20, fi = 34, nF = Math.ceil(comp / fi), nO = Math.round((z1 - z0) / passo), S = 8, pos = [], nor = [], col = [], uvs = [];
    const P = (u, w, h) => [410 + s * (u * Math.cos(ang) + h * Math.sin(ang)), cume + 4 - u * Math.sin(ang) + h * Math.cos(ang), z0 + w];
    const perf = t => t < .62 ? 7.2 * Math.sin(t / .62 * Math.PI) ** .7 : -1.6 * Math.sin((t - .62) / .38 * Math.PI);
    const tri = (a, b, c, C) => {
      if (s < 0) [b, c] = [c, b];
      const A = new THREE.Vector3(...a), n = new THREE.Vector3(...b).sub(A).cross(new THREE.Vector3(...c).sub(A)).normalize();
      for (const q of [a, b, c]) { pos.push(...q); nor.push(n.x, n.y, n.z); col.push(...C); uvs.push(q[2] / 100, q[0] / 100); }
    };
    for (let f = 0; f < nF; f++) for (let o = 0; o < nO; o++) {
      const v = .74 + rnd() * .34, C = [v * (1 + rnd() * .08), v * (.97 + rnd() * .06), v * .97];
      const u0 = f * fi, u1 = Math.min(comp + 3, (f + 1) * fi + 5);
      for (let i = 0; i < S; i++) {
        const wa = (o + i / S) * passo, wb = (o + (i + 1) / S) * passo, ha = perf(i / S), hb = perf((i + 1) / S);
        const a = P(u0, wa, ha), b = P(u0, wb, hb), c = P(u1, wb, hb + 3), d = P(u1, wa, ha + 3), e = P(u1, wb, hb + .6), g = P(u1, wa, ha + .6);
        tri(a, b, c, C); tri(a, c, d, C); const E = C.map(q => q * .7); tri(d, c, e, E); tri(d, e, g, E);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    k.add('telha', g, { uv: false });
  }
  for (let z = z0; z < z1; z += 38) {
    const g = new THREE.CylinderGeometry(12.5, 11, 42, 14, 1, false, -Math.PI / 2, Math.PI); g.rotateX(-Math.PI / 2); g.scale(1, .8, 1); g.translate(410, cume + 3.5, z + 19);
    const v = .8 + rnd() * .25; k.add('telha', g, { cor: [v, v, v] });
  }
}

function luminarias(k) {
  k.grupo = 'telhado';
  for (const [x, z, t] of LUZES) {
    if (t === 'p') { k.cx('branco', x, PE - 1.5, z, 34, 1.5, 34, .5); k.cx('emissor', x, PE - 1.9, z, 30, .5, 30); }
    if (t === 'd') { k.cil('preto', x, 196, z, .35, .35, PE - 196, 6); k.cil('preto', x, PE - 2, z, 5, 5, 2); k.torno('preto', [[17, 0], [16.6, .3], [12, 9], [4, 15], [2, 19], [0, 19]], x, 180, z); k.torno('branco', [[0, 14], [4, 14], [11.6, 8.8], [16.4, .2]], x, 180, z); k.esf('emissor', x, 187, z, 4.5); }
    if (t === 'e') k.cx('emissor', x, PE - 3, z, 14, 2, 14);
  }
}

function azulejar(k, x0, z0, x1, z1, vaos) { // revestimento de 0,8 cm nas quatro faces internas
  const e = .2, f = (id, o) => parede(k, 'azulejo', { ...o, v: vaos[id] || [] }, 0, PE);
  f('n', { eixo: 'x', c0: z0, c1: z0 + e, a0: x0, a1: x1 }); f('s', { eixo: 'x', c0: z1 - e, c1: z1, a0: x0, a1: x1 });
  f('o', { eixo: 'z', c0: x0, c1: x0 + e, a0: z0, a1: z1 }); f('l', { eixo: 'z', c0: x1 - e, c1: x1, a0: z0, a1: z1 });
}

export function faixa(k, mat, x0, z0, x1, z1, dy, corte = 60) { // piso externo que acompanha o terreno
  const nx = Math.max(1, Math.round((x1 - x0) / 200)), nz = Math.max(1, Math.round((z1 - z0) / corte));
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, alturaTerreno(p.getZ(i)) + dy); g.computeVertexNormals(); k.add(mat, g);
}

export function folhagem(k, mat, cx, cy, cz, rx, ry, n, tam, rnd) {
  const pos = [], nor = [], uv = [], col = [];
  for (let i = 0; i < n; i++) {
    const u = rnd() * 2 - 1, a = rnd() * 6.283, q = Math.cbrt(.35 + .65 * rnd()), s = Math.sqrt(1 - u * u);
    const N = new THREE.Vector3(s * Math.cos(a), u, s * Math.sin(a)), c = new THREE.Vector3(cx + N.x * rx * q, cy + N.y * ry * q, cz + N.z * rx * q);
    const t = new THREE.Vector3(rnd() - .5, rnd() - .5, rnd() - .5).normalize(), b = new THREE.Vector3().crossVectors(N, t).normalize(), T = new THREE.Vector3().crossVectors(b, N).addScaledVector(N, (rnd() - .5) * 1.2).normalize();
    const L = tam * (.7 + rnd() * .6), W = L * .45, v = (.6 + .4 * q) * (.75 + rnd() * .4) * (.75 + .25 * u), P = (l, w) => c.clone().addScaledVector(T, l).addScaledVector(b, w);
    const A = P(-L / 2, 0), B = P(0, -W / 2), C = P(L / 2, 0), D = P(0, W / 2);
    for (const p of [A, B, C, A, C, D]) { pos.push(p.x, p.y, p.z); nor.push(N.x, N.y * .6 + .4, N.z); uv.push(0, 0); col.push(v, v, v * .9); }
  }
  const g = new THREE.BufferGeometry(); for (const [n2, d, s] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['color', col, 3]]) g.setAttribute(n2, new THREE.Float32BufferAttribute(d, s));
  k.add(mat, g, { uv: false });
}
export function vasoPlanta(k, x, z, h, sem) {
  const rnd = semente(sem); k.torno('branco', [[0, 0], [13, 0], [17, 32], [15.5, 32], [14, 27], [0, 27]], x, 0, z, 28);
  for (let i = 0; i < 5; i++) { const a = i * 1.26 + rnd(), r = 10 + rnd() * 16; k.tubo('tronco', [[x, 26, z], [x + Math.cos(a) * r * .4, h * .5, z + Math.sin(a) * r * .4], [x + Math.cos(a) * r, h * (.7 + rnd() * .25), z + Math.sin(a) * r]], .7, 6); }
  folhagem(k, 'folha', x, h * .74, z, 30, h * .3, 170, 17, rnd); k.solido(32, 32, x, z);
}

export function terreno(k) {
  k.grupo = 'terreno'; const rnd = semente(5);
  const g = new THREE.PlaneGeometry(9000, 9000, 60, 90); g.rotateX(-Math.PI / 2); g.translate(410, 0, 915);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, alturaTerreno(p.getZ(i)) - .5); g.computeVertexNormals(); k.add('grama', g);
  for (const [x0, z0, x1, z1] of [[-30000, -30000, 30000, -3585], [-30000, 5415, 30000, 30000], [-30000, -3585, -4090, 5415], [4910, -3585, 30000, 5415]]) faixa(k, 'grama', x0, z0, x1, z1, -.5, 3000);
  for (let i = 0; i < 64; i++) { const a = i / 64 * 6.283 + rnd() * .08, R = 6200 + rnd() * 2600, h = 480 + rnd() * 520, x = 410 + Math.cos(a) * R, z = 915 + Math.sin(a) * R; if (Math.abs(z - 3050) < 700) continue; k.cil('tronco', x, -45, z, 16, 10, h * .5, 6); folhagem(k, 'folha2', x, h * .62, z, h * .38, h * .4, 380, h * .11, rnd); }
  faixa(k, 'pisoExt', -80, 0, 0, 1910, 1.5); faixa(k, 'pisoExt', 820, 0, 900, 1910, 1.5);
  faixa(k, 'pisoExt', 0, 1830, 355, 1910, 1.5); faixa(k, 'pisoExt', 463, 1830, 820, 1910, 1.5); faixa(k, 'pisoExt', 355, 1900, 463, 1910, 1.5);
  faixa(k, 'pisoExt', 340, 1910, 480, 2560, 1.5); faixa(k, 'pisoExt', -80, -760, 900, 0, 1.5);
  faixa(k, 'pisoExt', -4000, 2560, 4800, 2700, 2); faixa(k, 'asfalto', -4000, 2712, 4800, 3400, -6);
  k.bx('concreto', -4000, -52, 2700, 4800, -37.5, 2712);
  const cerca = (x, z0, z1) => { for (let z = z0; z < z1; z += 90) folhagem(k, 'folha', x, alturaTerreno(z) + 52, z, 56, 62, 800, 7.5, rnd); };
  cerca(-330, -700, 2480); cerca(1150, -700, 2480);
  for (let x = -330; x < 1160; x += 90) folhagem(k, 'folha', x, alturaTerreno(-800) + 60, -800, 60, 72, 800, 7.5, rnd);
  for (const [x, z, r] of [[600, 1985, 32], [675, 2000, 38], [755, 1985, 30], [60, 1990, 36], [140, 2005, 30], [225, 1990, 34]]) folhagem(k, 'folha2', x, alturaTerreno(z) + r * .7, z, r, r * .8, 260, 9, rnd);
  for (const [x, z, h] of [[-190, 2330, 430], [1010, 2250, 500], [1700, 1200, 620], [-950, 700, 640], [-820, 1700, 560], [1560, -300, 600], [-700, -900, 620], [420, -1300, 660], [1300, -1200, 580], [2100, 2100, 600]]) {
    const y = alturaTerreno(z); k.tubo('tronco', [[x, y - 5, z], [x + 8, y + h * .3, z - 5], [x + 2, y + h * .62, z + 6]], h * .022, 10);
    for (let i = 0; i < 5; i++) { const a = i * 1.257 + rnd(), r = h * .17; folhagem(k, 'folha2', x + Math.cos(a) * r, y + h * (.68 + rnd() * .16), z + Math.sin(a) * r, h * .2, h * .16, 1500, h * .024, rnd); }
    folhagem(k, 'folha2', x, y + h * .88, z, h * .19, h * .14, 1500, h * .024, rnd);
  }
}

export function casa(k) {
  k.grupo = 'casa';
  // laje de piso, pisos acabados
  k.bx('concreto', 0, -62, 0, LARG, -3, COMP);
  k.bx('pisoExt', 0, -3, 0, LARG, -.6, 300); k.bx('piso', 0, -3, 300, LARG, 0, 917); k.bx('pisoCer', 0, -3, 917, LARG, 0, COMP);
  k.bx('pisoBanho', 14, 0, 740, 299, .25, 900); k.bx('pisoBanho', 17, 0, 1704, 338, .25, 1813);
  for (const [x0, z0, x1, z1] of [[421, 300, 771, 314], [369, 1813, 459, 1832], [299, 750, 313, 840], [338, 1722, 349, 1792]]) k.bx('pedra', x0, -1, z0, x1, .35, z1);
  // escada da entrada (3 espelhos de 13,3 cm)
  k.bx('concreto', 355.5, -62, 1830, 462.5, -15.3, 1874); k.bx('pedra', 355.5, -15.3, 1830, 462.5, -13.3, 1875.5);
  k.bx('concreto', 355.5, -62, 1874, 462.5, -28.6, 1900); k.bx('pedra', 355.5, -28.6, 1874, 462.5, -26.6, 1901.5);
  for (const p of PAREDES) {
    parede(k, 'parede', p);
    const M = p.eixo === 'x' ? [p.a0, p.c0, p.a1, p.c1] : [p.c0, p.a0, p.c1, p.a1];
    // colisao: trechos sem vao de passagem
    let s = p.a0; const add = (a, b) => { if (b - a > .5) p.eixo === 'x' ? k.solido(b - a, p.c1 - p.c0, (a + b) / 2, (p.c0 + p.c1) / 2) : k.solido(p.c1 - p.c0, b - a, (p.c0 + p.c1) / 2, (a + b) / 2); };
    for (const v of p.v.filter(v => v[2] === 0).sort((a, b) => a[0] - b[0])) { add(s, v[0]); s = v[1]; } add(s, p.a1);
    // rodape interno
    if (!/pcd|bwc/.test(p.id)) {
      const R = (c0, c1) => parede(k, 'rodape', { ...p, c0, c1, v: p.v.filter(v => v[2] === 0).map(v => [v[0] - 6, v[1] + 6, 0, 9]) }, .1, 8);
      const ext = { 'esq-ampl': -1, esq: -1, 'dir-ampl': 1, dir: 1, frente: 1, fundos: 0 }[p.id];
      if (ext !== -1) R(p.c0 - (ext === 0 ? 0 : 1.2), p.c0); if (ext !== 1) R(p.c1, p.c1 + 1.2);
    }
    k.grupo = 'corte'; k.bx('corte', M[0], PE, M[1], M[2], PE + .6, M[3]); k.grupo = 'casa';
  }
  for (const [x0, z0, x1, z1] of PILARES) { k.bx('parede', x0, -4, z0, x1, PE, z1); k.solido(x1 - x0, z1 - z0, (x0 + x1) / 2, (z0 + z1) / 2); k.grupo = 'corte'; k.bx('corte', x0, PE, z0, x1, PE + .6, z1); k.grupo = 'casa'; }
  k.solidos.push({ g: 'casa', ...(() => { const a = paraMundo(355, 0, 1830), b = paraMundo(355.1, 0, 1899); return { x0: a.x, z0: a.z, x1: b.x, z1: b.z }; })() });
  k.solidos.push({ g: 'casa', ...(() => { const a = paraMundo(462.9, 0, 1830), b = paraMundo(463, 0, 1899); return { x0: a.x, z0: a.z, x1: b.x, z1: b.z }; })() });
  // barrado externo protegendo a base
  k.bx('barrado', -1, -62, 300, 0, 22, COMP); k.bx('barrado', 820, -62, 300, 821, 22, COMP);
  k.bx('barrado', 0, -62, 1830, 355.5, 22, 1831); k.bx('barrado', 462.5, -62, 1830, 820, 22, 1831);
  JANELAS.forEach(j => janela(k, j)); PORTAS.forEach(d => batente(k, d));
  azulejar(k, 14, 740, 299, 900, { o: [[785, 855, 170, 210]], l: [[750, 840, 0, 210]] });
  azulejar(k, 17, 1704, 338, 1813, { o: [[1714, 1792, 170, 210]], l: [[1722, 1792, 0, 210]] });
  // porta de correr: marco e folhas fixas
  const c = CORRER; k.bx('preto', c.a0, 0, c.c0 + 1, c.a0 + 4, c.h, c.c1 - 1); k.bx('preto', c.a1 - 4, 0, c.c0 + 1, c.a1, c.h, c.c1 - 1); k.bx('preto', c.a0, c.h - 4, c.c0 + 1, c.a1, c.h, c.c1 - 1); k.bx('preto', c.a0, 0, c.c0 + 1, c.a1, .9, c.c1 - 1);
  luminarias(k);
}

export function portas(mats) {
  const l = [];
  const obj = kit => { const g = kit.montar(mats).porta; return g; };
  for (const d of PORTAS) {
    const g = obj(folhaPorta(d)); g.position.copy(paraMundo(d.piv[0], 0, d.piv[1]));
    const [a, b] = [d.fech, d.aber].map(v => v * Math.PI / 180), A = d.eixo === 'x' ? paraMundo(d.a0, 0, d.c0) : paraMundo(d.c0, 0, d.a0), B = d.eixo === 'x' ? paraMundo(d.a1, 0, d.c1) : paraMundo(d.c1, 0, d.a1);
    l.push({ id: d.id, g, t: 1, alvo: 1, aplicar(t) { g.rotation.y = a + (b - a) * t; }, caixa: { x0: A.x, z0: A.z, x1: B.x, z1: B.z } });
  }
  const L = 91, h = CORRER.h - 4;
  for (const [x, z] of [[425, 304.5], [767 - L, 304.5]]) { const g = obj(folhaCorrer(L, h)); g.position.copy(paraMundo(x, 0, z)); l.push({ fixa: true, g, caixaFixa: true, ...cx(x, x + L) }); }
  for (const [ab, fe] of [[467, 596 - L], [725 - L, 596]]) {
    const g = obj(folhaCorrer(L, h));
    l.push({ id: 'Porta de correr', g, t: 1, alvo: 1, aplicar(t) { g.position.copy(paraMundo(fe + (ab - fe) * t, 0, 309)); }, ...cx(fe, fe + L), aberta: cx(ab, ab + L).caixa });
  }
  return l;
  function cx(a, b) { const A = paraMundo(a, 0, 302), B = paraMundo(b, 0, 312); return { caixa: { x0: A.x, z0: A.z, x1: B.x, z1: B.z } }; }
}
