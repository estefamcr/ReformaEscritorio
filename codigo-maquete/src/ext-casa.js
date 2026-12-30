import * as THREE from 'three';
import { PAREDES, JANELAS, CORRER, PE } from './planta.js';
import { semente } from './kit.js';
import { parede, folhagem } from './casa.js';

// Telhado atual: valores tirados das duas fotos (cm, a partir do piso interno)
export const T = { beiral: 76, borda: 292, inc: .6, forro: 284, corte: 917, solo: -40 };
T.meia = 410 + T.beiral; T.topo = T.borda + T.meia * T.inc; T.zf = 1830 + T.beiral - T.meia; T.zt = 900 - T.beiral + T.meia;
// Proposta: platibanda 1,00 m acima do teto; telha sanduiche com queda para os fundos
export const N = { plat: PE + 100, z0: 900, z1: 917, esp: 5, nerv: 4, q: .05, lado: 15, fundo: 40, terca: 10, viga: 20 };
N.sob = z => 362 - (900 - z) * N.q; N.sobre = z => N.sob(z) + N.esp + N.nerv;

function telhaAntiga(k) {
  k.grupo = 'telhadoAntigo'; const rnd = semente(31), pos = [], nor = [], uv = [], col = [], fi = 17, la = 17, c = Math.cos(Math.atan(T.inc)), s = Math.sin(Math.atan(T.inc));
  const Q = (a, b, d, e, C) => { const A = new THREE.Vector3(...a), n = new THREE.Vector3(...b).sub(A).cross(new THREE.Vector3(...d).sub(A)).normalize(); for (const q of [a, b, d, a, d, e]) { pos.push(...q); nor.push(n.x, n.y, n.z); uv.push(q[0] / 100 + q[1] / 90, q[2] / 100); col.push(...C); } };
  // cada agua: P(d, w, h) com d = distancia horizontal da cumeeira, w ao longo da fiada; lim(d) = extremos
  const agua = (P, lim, dMax) => {
    const n = Math.ceil(dMax / fi), rk = rnd;
    for (let f = 0; f < n; f++) {
      const d0 = f * fi, d1 = Math.min(dMax + 3, d0 + fi + 2.5), [a0, b0] = lim(d0), [a1, b1] = lim(Math.min(dMax, d1)), of = f % 2 ? la / 2 : 0;
      for (let i = Math.floor((a1 - of) / la); i * la + of < b1; i++) {
        const w0 = i * la + of + .25, w1 = w0 + la - .5, cl = (w, a, b) => Math.min(b, Math.max(a, w)); if (w1 <= a1 || w0 >= b1) continue;
        const v = .62 + rk() * .5, m = rk() < .16 ? .35 : 0, C = [v * (1 - m * .1) + m * .25, v * (.97 + m * .15) + m * .3, v * (.95 + m * .1) + m * .28], h = 2.2 + rk() * .9;
        const p = P(d0, cl(w0, a0, b0), .3), q = P(d0, cl(w1, a0, b0), .3), r = P(d1, cl(w1, a1, b1), h), t = P(d1, cl(w0, a1, b1), h), r2 = P(d1, cl(w1, a1, b1), -.4), t2 = P(d1, cl(w0, a1, b1), -.4), E = C.map(x => x * .45);
        Q(p, t, r, q, C); Q(t, t2, r2, r, E);
      }
    }
  };
  const y = (d, h) => T.topo - d * T.inc + h * c;
  agua((d, w, h) => [w, y(d, h), T.zf + d + h * s], d => [410 - d, 410 + d], T.meia);                               // frente
  agua((d, w, h) => [820 - w, y(d, h), T.zt - d - h * s], d => [410 - d, 410 + d], T.zt - T.corte - 24);              // fundos, cortada na platibanda
  agua((d, w, h) => [410 + d + h * s, y(d, h), -w], d => [-(T.zf + d), -Math.max(T.corte, T.zt - d)], T.meia);       // direita
  agua((d, w, h) => [410 - d - h * s, y(d, h), w], d => [Math.max(T.corte, T.zt - d), T.zf + d], T.meia);            // esquerda
  const g = new THREE.BufferGeometry(); for (const [n, a, i] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['color', col, 3]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, i)); k.add('telhaVelha', g, { uv: false });
  // cumeeira e espigoes
  const capa = (A, B) => { const a = new THREE.Vector3(...A), b = new THREE.Vector3(...B), L = a.distanceTo(b), dir = b.clone().sub(a).normalize(), n = Math.max(1, Math.round(L / 33)); for (let i = 0; i < n; i++) { const g = new THREE.CylinderGeometry(9.5, 11.5, L / n + 5, 12, 1, false); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir)); const p = a.clone().lerp(b, (i + .5) / n); g.translate(p.x, p.y - 2.5, p.z); const v = .85 + rnd() * .45; k.add('capa', g, { cor: [v, v, v * .97] }); } };
  const D = T.meia, yb = T.borda, dc = T.zt - T.corte - 24;
  capa([410, T.topo, T.zt], [410, T.topo, T.zf]); capa([410, T.topo, T.zf], [410 - D, yb, T.zf + D]); capa([410, T.topo, T.zf], [410 + D, yb, T.zf + D]);
  capa([410, T.topo, T.zt], [410 - dc, T.topo - dc * T.inc, T.zt - dc]); capa([410, T.topo, T.zt], [410 + dc, T.topo - dc * T.inc, T.zt - dc]);
  // forro do beiral, testeira e fechamento da ponta cortada
  const o = T.beiral, zF = 1830 + o; k.bx('forroBeiral', -o, T.forro, T.corte, 0, T.forro + 3, zF); k.bx('forroBeiral', 820, T.forro, T.corte, 820 + o, T.forro + 3, zF); k.bx('forroBeiral', 0, T.forro, 1830, 820, T.forro + 3, zF);
  k.bx('testeira', -o - 2, T.forro - 1, T.corte, -o, T.borda + 1, zF + 2); k.bx('testeira', 820 + o, T.forro - 1, T.corte, 822 + o, T.borda + 1, zF + 2); k.bx('testeira', -o, T.forro - 1, zF, 820 + o, T.borda + 1, zF + 2);
  k.grupo = 'platibanda';
  for (const e of [0, 1]) { const X = x => e ? 820 - x : x, S = new THREE.Shape([[X(-o), T.forro], [X(0), T.forro], [X(0), T.borda + o * T.inc - 1], [X(-o), T.borda - 1]].map(p => new THREE.Vector2(...p))), g = new THREE.ExtrudeGeometry(S, { depth: 2, bevelEnabled: false }); g.translate(0, 0, T.corte - 2); k.add('paredeN', g); }
}

function cobertura(k) {
  // platibanda sobre a antiga parede dos fundos
  k.grupo = 'platibanda'; k.bx('paredeN', 0, PE - 2, N.z0, 820, N.plat, N.z1); k.bx('rufo', -3, N.plat, N.z0 - 3, 823, N.plat + 2, N.z1 + 3); for (const z of [N.z0 - 3, N.z1 + 2.2]) k.bx('rufo', -3, N.plat - 5, z, 823, N.plat, z + .8);
  // calha interna entre o telhado antigo e a platibanda
  const yc = T.topo - (T.zt - T.corte - 24) * T.inc; k.bx('rufo', 0, yc - 13, N.z1, 820, yc - 11.5, N.z1 + 26); k.bx('rufo', 0, yc - 13, N.z1 + 25, 820, yc - 1, N.z1 + 26); k.bx('rufo', 0, yc - 13, N.z1, 820, yc + 14, N.z1 + .8);
  k.grupo = 'telhadoNovo';
  // telha sanduiche: nervuras no sentido da queda
  const x0 = -N.lado, x1 = 820 + N.lado, P = [[x0, 0], [x0, N.esp]], pas = 25; for (let x = x0 + 2; x + 9 < x1; x += pas) P.push([x, N.esp], [x + 2.2, N.esp + N.nerv], [x + 5.2, N.esp + N.nerv], [x + 7.4, N.esp]); P.push([x1, N.esp], [x1, 0]);
  const L = 900 + N.fundo, g = new THREE.ExtrudeGeometry(new THREE.Shape(P.map(p => new THREE.Vector2(...p))), { depth: L, bevelEnabled: false }); g.translate(0, 0, -N.fundo); const a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, a.getY(i) + N.sob(a.getZ(i))); g.computeVertexNormals(); k.add('sanduiche', g);
  k.bx('rufo', 0, N.sobre(900) - 3, 893, 820, N.sobre(900) + 9, 900); k.bx('rufo', 0, N.sobre(885), 880, 820, N.sobre(885) + 1, 900);
  for (const x of [x0 - 1, x1]) { const R = new THREE.BoxGeometry(1, 13, L); R.translate(x + .5, 0, -N.fundo + L / 2); const b = R.attributes.position; for (let i = 0; i < b.count; i++) b.setY(i, b.getY(i) + N.sob(b.getZ(i)) + 4); R.computeVertexNormals(); k.add('rufo', R); }
  // calha dos fundos e descidas
  const yf = N.sob(-N.fundo); k.bx('rufo', x0, yf - 12, -N.fundo - 13, x1, yf - 11, -N.fundo + 1); k.bx('rufo', x0, yf - 12, -N.fundo - 13, x1, yf + 1, -N.fundo - 12); k.bx('rufo', x0, yf - 12, -N.fundo, x1, yf - 1, -N.fundo + 1); for (const x of [x0, x1 - 1]) k.bx('rufo', x, yf - 12, -N.fundo - 13, x + 1, yf + 1, -N.fundo + 1);
  for (const x of [15, 805]) { k.tubo('rufo', [[x, yf - 12, -N.fundo - 6], [x, yf - 24, -N.fundo - 6], [x, yf - 46, -6], [x, yf - 60, -6]], 4.5, 20); k.cil('rufo', x, T.solo, -6, 4.5, 4.5, yf - 58 - T.solo, 14); }
  // face inferior lisa e branca da telha, com as juntas entre paineis de 1 m
  const incl = (m, xa, xb, za, zb, y0, y1) => { const b = new THREE.BoxGeometry(xb - xa, y1 - y0, zb - za); b.translate((xa + xb) / 2, (y0 + y1) / 2, (za + zb) / 2); const p = b.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + N.sob(p.getZ(i))); b.computeVertexNormals(); k.add(m, b); };
  incl('forroT', x0 + .5, x1 - .5, -N.fundo + .5, 899, -.6, .2); for (let x = x0 + 100; x < x1 - 20; x += 100) incl('juntaT', x - .4, x + .4, -N.fundo + 1, 299, -.8, -.5);
  // estrutura metalica: pilares, vigas no sentido da queda, viga dos fundos e tercas
  k.grupo = 'estrutura'; const a1 = -.6 - N.terca, a0 = a1 - N.viga;
  for (const x of [7.5, 275, 545, 812.5]) { incl('aco', x - 5, x + 5, -N.fundo + 8, 899, a1 - 1.2, a1); incl('aco', x - 5, x + 5, -N.fundo + 8, 899, a0, a0 + 1.2); incl('aco', x - .5, x + .5, -N.fundo + 8, 899, a0, a1); }
  for (let i = 0; i < 7; i++) { const z = i ? i * 150 - 8 : -22, d = z > 300 ? 15 : -10; incl('aco', d, 820 - d, z - 2.5, z + 2.5, -.6 - N.terca, -.6); }
  const yt = N.sob(7.5) + a1, yv = N.sob(7.5) + a0; k.bx('aco', 12, yt - 1.2, 2.5, 808, yt, 12.5); k.bx('aco', 12, yv, 2.5, 808, yv + 1.2, 12.5); k.bx('aco', 12, yv, 7, 808, yt, 8);
  for (const x of [7.5, 812.5]) { k.bx('aco', x - 7.5, 0, 0, x + 7.5, yv, 15); k.bx('aco', x - 7.5, 0, 0, x + 7.5, 1.5, 22); }
  // fechamento das paredes ate a telha: so na parte fechada
  k.grupo = 'nova'; for (const x of [0, 806]) { const S = new THREE.Shape([[300, PE], [900, PE], [900, N.sob(900)], [300, N.sob(300)]].map(p => new THREE.Vector2(...p))), f = new THREE.ExtrudeGeometry(S, { depth: 14, bevelEnabled: false }); f.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 1, 0), new THREE.Vector3(-1, 0, 0))); f.translate(x + 14, 0, 0); k.add('paredeN', f); }
  k.bx('paredeN', 14, PE, 300, 806, N.sob(300), 314);
}

// caixa na face externa: a ao longo, y altura, d para fora da face
const face = (k, e, f, s) => (m, a0, a1, y0, y1, d0, d1) => { const p = f + s * d0, q = f + s * d1, c0 = Math.min(p, q), c1 = Math.max(p, q); e === 'x' ? k.bx(m, a0, y0, c0, a1, y1, c1) : k.bx(m, c0, y0, a0, c1, y1, a1); };
const moldura = (b, a0, a1, y0, y1, l = 9) => { b('moldura', a0 - l, a0, y0, y1 + l, -10, 2); b('moldura', a1, a1 + l, y0, y1 + l, -10, 2); b('moldura', a0, a1, y1, y1 + l, -10, 2); };
function janelaAntiga(k, j) {
  const b = face(k, j.eixo, j.ext > 0 ? j.c1 : j.c0, j.ext), { a0, a1, y0, y1 } = j; moldura(b, a0, a1, y0, y1); b('moldura', a0 - 15, a1 + 15, y0 - 12, y0, -12, 8);
  b('vidroE', a0, a1, y0, y1, -9, -8); const n = a1 - a0 > 110 ? 3 : 2, L = (a1 - a0) / n;
  for (let i = 0; i < n; i++) { const p = a0 + i * L, q = p + L, t = 4.5; b('esquadria', p, p + t, y0, y1, -9, -4); b('esquadria', q - t, q, y0, y1, -9, -4); b('esquadria', p, q, y0, y0 + t + 2, -9, -4); b('esquadria', p, q, y1 - t, y1, -9, -4); b('esquadria', (p + q) / 2 - 1, (p + q) / 2 + 1, y0, y1, -8, -5); for (let r = 1; r < 5; r++) { const y = y0 + 6 + (y1 - y0 - 10) * r / 5; b('esquadria', p, q, y - 1, y + 1, -8, -5); } }
}
function janelaNova(k, j) {
  const b = face(k, j.eixo, j.ext > 0 ? j.c1 : j.c0, j.ext), { a0, a1, y0, y1, n } = j, L = (a1 - a0) / n; b('vidroE', a0, a1, y0, y1, -8, -7); b('pedra', a0 - 2, a1 + 2, y0 - 2.5, y0, -12, 4);
  for (let i = 0; i < n; i++) { const p = a0 + i * L, q = p + L, t = 4; b('preto', p, p + t, y0, y1, -8, -4); b('preto', q - t, q, y0, y1, -8, -4); b('preto', p, q, y0, y0 + t, -8, -4); b('preto', p, q, y1 - t, y1, -8, -4); }
}

// Painel da antiga varanda: 2,40 x 1,80 m, topo alinhado a moldura da porta, 60 cm livres de cada lado
export const Q = { x0: 60, x1: 300, y0: 39, y1: 219, z: 1830 };
function acabamentos(k) {
  const { x0, x1, y0, y1, z } = Q, W = x1 - x0, H = y1 - y0, f = 4;
  const quadro = (d, m = 'quadro') => { k.bx(m, x0, y0, z, x0 + f, y1, z + d); k.bx(m, x1 - f, y0, z, x1, y1, z + d); k.bx(m, x0 + f, y0, z, x1 - f, y0 + f, z + d); k.bx(m, x0 + f, y1 - f, z, x1 - f, y1, z + d); };
  const ix = x0 + f, iy = y0 + f, iw = W - 2 * f, ih = H - 2 * f;
  { // 1. cobogo iluminado por tras
    k.grupo = 'ac-cobogo'; quadro(13); k.bx('emissorFundo', ix, iy, z, ix + iw, iy + ih, z + 1.5);
    const nx = 12, ny = 9, a = iw / nx, b = ih / ny, rnd = semente(3);
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      const s = new THREE.Shape([[0, 0], [a, 0], [a, b], [0, b]].map(p => new THREE.Vector2(...p))), e = 1.7, v = (i + j) % 2, h = new THREE.Path(), X = u => v ? a - u : u;
      h.moveTo(X(e), e); h.quadraticCurveTo(X(e), b - e, X(a - e), b - e); h.quadraticCurveTo(X(a - e), e, X(e), e); s.holes.push(h);
      const g = new THREE.ExtrudeGeometry(s, { depth: 7, bevelEnabled: false, curveSegments: 10 }); g.translate(ix + i * a, iy + j * b, z + 4.5); const c = .88 + rnd() * .24; k.add('ceramica', g, { cor: [c, c, c] });
    }
  }
  { // 2. mural de azulejos: quartos de circulo girados formando desenho livre
    k.grupo = 'ac-azulejo'; quadro(5); k.bx('rejunte', ix, iy, z, ix + iw, iy + ih, z + 1.4); const nx = 12, ny = 9, a = iw / nx, b = ih / ny, rnd = semente(19), C = { creme: [.80, .76, .66], disco: [.061, .06, .0585], terra: [.43, .15, .07], azul: [.05, .16, .20] };
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      const X = ix + i * a, Y = iy + j * b, q = rnd(), cor = q < .52 ? C.disco : q < .74 ? C.terra : q < .9 ? C.azul : null, g0 = new THREE.BoxGeometry(a - .35, b - .35, .9); g0.translate(X + a / 2, Y + b / 2, z + 1.8); k.add('esmalte', g0, { cor: C.creme }); if (!cor) continue;
      const w = a - .35, h = b - .35, r = Math.min(w, h), rot = Math.floor(rnd() * 4), s = new THREE.Shape(); s.moveTo(-w / 2, -h / 2); s.lineTo(-w / 2 + r, -h / 2); s.absarc(-w / 2, -h / 2, r, 0, Math.PI / 2, false); s.lineTo(-w / 2, -h / 2);
      const g = new THREE.ShapeGeometry(s, 14); g.scale(rot & 1 ? -1 : 1, rot & 2 ? -1 : 1, 1); if (rot === 1 || rot === 2) { const p = g.index.array; for (let n = 0; n < p.length; n += 3) [p[n], p[n + 1]] = [p[n + 1], p[n]]; const no = g.attributes.normal; for (let n = 0; n < no.count; n++) no.setXYZ(n, 0, 0, 1); } g.translate(X + a / 2, Y + b / 2, z + 2.32); k.add('esmalte', g, { cor });
    }
  }
  { // 3. jardim vertical emoldurado
    k.grupo = 'ac-jardim'; quadro(16); k.bx('quadro', ix, iy, z, ix + iw, iy + ih, z + 3); const rnd = semente(8);
    for (let i = 0; i < 230; i++) { const x = ix + 11 + (iw - 22) * ((i * .7549 + .3) % 1), y = iy + 10 + (ih - 20) * ((i * .5698 + .6) % 1), s = Math.sin(x * .032 + y * .021) + .55 * Math.sin(y * .05 - x * .017), m = s > .55 ? 'folhaC' : s > -.35 ? 'folhaA' : 'folhaB'; folhagem(k, m, x + rnd() * 6 - 3, y + rnd() * 6 - 3, z + 7 + rnd() * 5, 9 + rnd() * 6, 9 + rnd() * 5, 60, m === 'folhaB' ? 12 : 6 + rnd() * 4, rnd); }
  }
  { // 4. placa de aco corten afastada da parede, com letras em relevo
    k.grupo = 'ac-letreiro'; k.bx('corten', x0, y0, z + 5, x1, y1, z + 6.2); for (const [x, y] of [[x0 + 20, y0 + 20], [x1 - 20, y0 + 20], [x0 + 20, y1 - 20], [x1 - 20, y1 - 20]]) k.bx('quadro', x - 4, y - 4, z, x + 4, y + 4, z + 5);
    for (let i = 0; i < 6; i++) { const g = new THREE.PlaneGeometry(W - 48, 24); g.translate((x0 + x1) / 2, y0 + 41, z + 6.6 + i * .4); k.add('emissorTexto', g, { uv: false }); }
    k.bx('emissorLetra', x0 + 24, y0 + 22, z + 6.2, x1 - 24, y0 + 23, z + 7);
  }
  { // 5. laminas verticais com perfil em onda
    k.grupo = 'ac-onda'; k.bx('quadro', x0, y0, z + 3, x1, y1, z + 4.5); const n = 37, p = W / n;
    for (let i = 0; i < n; i++) { const pts = [[0, y0]], N_ = 36; for (let j = 0; j <= N_; j++) { const v = j / N_, u = i / (n - 1), d = 11 + 8.5 * Math.sin(u * 5.6 + v * 3.6 + 1.2 * Math.sin(v * 3.1 + u * 2)); pts.push([d, y0 + v * H]); } pts.push([0, y1]); const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(q => new THREE.Vector2(...q))), { depth: 2.4, bevelEnabled: false }); g.rotateY(-Math.PI / 2); g.translate(x0 + i * p + (p + 2.4) / 2, 0, z + 4.5); k.add('madeiraR', g, { comp: true }); }
  }
  { // 6. janela gemea: falsa janela igual a da direita, venezianas e floreiras nas duas
    k.grupo = 'ac-gemea'; const rnd = semente(4), J = JANELAS.find(j => j.eixo === 'x' && j.a0 === 579), L = J.a1 - J.a0, c = (x0 + x1) / 2;
    janelaAntiga(k, { ...J, a0: c - L / 2, a1: c + L / 2, c0: J.c0 + 9.5, c1: J.c1 + 9.5 }); for (const s of [-1, 1]) k.bx('quadro', c + s * (L / 2 + 4.5) - 4.5, J.y0, z, c + s * (L / 2 + 4.5) + 4.5, J.y1 + 9, z + 10);
    for (const m of [c, (J.a0 + J.a1) / 2]) { for (const s of [-1, 1]) { const a = m + s * (L / 2 + 10), b = a + s * 46, p = Math.min(a, b), q = Math.max(a, b); for (const [i0, i1, j0, j1] of [[p, p + 5, J.y0, J.y1 + 9], [q - 5, q, J.y0, J.y1 + 9], [p + 5, q - 5, J.y0, J.y0 + 7], [p + 5, q - 5, J.y1 + 2, J.y1 + 9], [p + 5, q - 5, 158, 164]]) k.bx('madeiraR', i0, j0, z, i1, j1, z + 4); for (let y = J.y0 + 9; y < J.y1 + 1; y += 5.2) if (y < 154 || y > 165) k.cx('madeiraR', (p + q) / 2, y, z + 2, 36, 1, 4.6, 0, [38, 0, 0]); }
      k.bx('quadro', m - L / 2 - 6, 60, z, m + L / 2 + 6, 80, z + 20); for (let i = 0; i < 9; i++) folhagem(k, i % 3 === 1 ? 'flor' : i % 2 ? 'folhaA' : 'folhaC', m - L / 2 + 6 + i * (L - 12) / 8, 85, z + 11, 9.5, 9, 90, i % 3 === 1 ? 4.5 : 7, rnd); }
  }
}
export function casaExterna(k) {
  const W = Object.fromEntries(PAREDES.map(p => [p.id, p])), so = T.solo;
  k.grupo = 'antiga';
  const vao = [1714, 1792, 97, 224];
  parede(k, 'paredeV', { ...W.esq, a1: 1830, v: [...W.esq.v.filter(v => v[0] !== 1714), vao] }, 0); parede(k, 'paredeV', { ...W.dir, a1: 1813 }, 0);
  parede(k, 'paredeV', { ...W.frente, a0: 17, v: [...W.frente.v, [40, 312, 97, 224]] }, 0);
  k.bx('base', -3, so - 10, 917, 823, 0, 1833); JANELAS.slice(3).filter(j => j.a0 !== 1714).forEach(j => janelaAntiga(k, j));
  k.bx('base', 340, so - 10, 1833, 488, -13.3, 1868); k.bx('base', 340, so - 10, 1868, 488, -26.6, 1900);
  { const b = face(k, 'x', 1830, 1); moldura(b, 369, 459, 0, 210); }
  // banheiro da frente: varanda fechada
  k.grupo = 'nova'; k.bx('paredeB', 40, 97, 1813, 312, 224, 1830); k.bx('paredeB', 0, 97, 1714, 17, 170, 1792); k.bx('paredeB', 0, 210, 1714, 17, 224, 1792); janelaNova(k, JANELAS.find(j => j.a0 === 1714));
  { const b = face(k, 'x', 1830, 1); b('porta', 369, 459, 0, 210, -9, -5); for (let i = 1; i < 6; i++) b('preto', 369, 459, i * 35, i * 35 + .6, -5, -4.8); b('inox', 376, 379, 70, 160, -5, 0); }
  // ampliacao dos fundos
  for (const id of ['fundos', 'esq-ampl', 'dir-ampl']) parede(k, 'paredeN', W[id], 0); JANELAS.slice(0, 3).forEach(j => janelaNova(k, j));
  k.bx('paredeN', 0, 0, 900, 17, PE, 917); k.bx('paredeN', 803, 0, 900, 820, PE, 917);
  k.bx('baseN', 0, so - 10, 0, 820, 0, 917); k.bx('pisoN', 0, 0, 0, 820, .4, 300);
  { const c = CORRER, b = face(k, 'x', c.c0, -1), L = (c.a1 - c.a0) / 4; b('vidroE', c.a0, c.a1, 0, c.h, -8, -7); for (let i = 0; i < 4; i++) { const p = c.a0 + i * L, q = p + L, t = 6; b('preto', p, p + t, 0, c.h, -8, -3); b('preto', q - t, q, 0, c.h, -8, -3); b('preto', p, q, 0, t, -8, -3); b('preto', p, q, c.h - t, c.h, -8, -3); } }
  { const S = new THREE.Shape([[0, so - 4], [0, 0], [260, so - 1], [260, so - 4]].map(p => new THREE.Vector2(...p))), g = new THREE.ExtrudeGeometry(S, { depth: 760, bevelEnabled: false }); g.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0, 0))); g.translate(30, 0, 0); k.add('baseN', g); }
  telhaAntiga(k); cobertura(k); acabamentos(k);
}

export function entorno(k) {
  k.grupo = 'terreno'; const rnd = semente(9), so = T.solo;
  const plano = (m, x0, z0, x1, z1, y) => { const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, y, (z0 + z1) / 2); k.add(m, g); };
  plano('grama', -200000, -200000, 200000, 200000, so - 3);
  const forma = (m, pts, y) => { const g = new THREE.ShapeGeometry(new THREE.Shape(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], -p[1], 0)), true, 'catmullrom', .4).getPoints(90).map(p => new THREE.Vector2(p.x, p.y)))); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); k.add(m, g); };
  forma('brita', [[-420, -900], [1300, -900], [1500, 300], [1750, 1700], [1900, 3000], [900, 3500], [-700, 3300], [-750, 2300], [-330, 1500]], so - 1); forma('saibro', [[1130, 500], [1330, 560], [1440, 200], [1480, -900], [1700, -2600], [2100, -4200], [1700, -4300], [1330, -2700], [1130, -900]], so);
  // galpao de tijolos ao fundo, so como referencia
  k.bx('tijolo', 1750, so, -4300, 5600, 560, -2700); k.bx('sanduiche', 1700, 560, -4350, 5650, 585, -2650); for (let x = 2000; x < 5400; x += 480) k.bx('vidroE', x, 400, -2700, x + 260, 470, -2698);
  // morro
  { const g = new THREE.PlaneGeometry(26000, 13000, 90, 46); g.rotateX(-Math.PI / 2); g.translate(-1500, 0, -13500); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.exp(-(((x + 3500) / 4200) ** 2 + ((z + 13500) / 3300) ** 2)) * 5000, b = Math.exp(-(((x - 6000) / 5200) ** 2 + ((z + 15000) / 3300) ** 2)) * 3300; p.setY(i, so - 60 + Math.max(0, (a + b) * (1 + .09 * Math.sin(x * .004 + z * .003) + .07 * Math.sin(z * .007 - x * .006)) - 60)); } g.computeVertexNormals(); k.add('mata', g);
    const h = (x, z) => Math.exp(-(((x + 3500) / 4200) ** 2 + ((z + 13500) / 3300) ** 2)) * 5000 + Math.exp(-(((x - 6000) / 5200) ** 2 + ((z + 15000) / 3300) ** 2)) * 3300;
    for (let i = 0; i < 1500; i++) { const x = -12000 + rnd() * 24000, z = -18500 + rnd() * 10500, y = h(x, z); if (y < 350) continue; const r = 210 + rnd() * 260, e = new THREE.IcosahedronGeometry(r, 1); e.scale(1, 1.1 + rnd() * .5, 1); e.translate(x, y + r * .3, z); const v = .6 + rnd() * .7; k.add('copa', e, { cor: [v * (.9 + rnd() * .3), v, v * .8] }); } }
  const arv = (x, z, a) => { k.cil('tronco', x, so, z, a * .035, a * .022, a * .5, 9); for (let i = 0; i < 26; i++) { const t = rnd() * 6.283, q = Math.sqrt(rnd()) * a * .32, r = a * (.10 + rnd() * .08), e = new THREE.IcosahedronGeometry(r, 1); e.translate(x + Math.cos(t) * q, so + a * (.5 + rnd() * .42 * (1 - q / a)), z + Math.sin(t) * q); const v = .7 + rnd() * .6; k.add('copa', e, { cor: [v, v * 1.05, v * .7] }); } };
  for (const [x, z, a] of [[-1700, -700, 760], [-2100, -300, 900], [-1200, -1500, 700], [-3300, -2600, 800], [3300, -2300, 600]]) arv(x, z, a);
}
