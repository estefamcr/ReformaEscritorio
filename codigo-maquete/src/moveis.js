import { vasoPlanta } from './casa.js';
// Moveis em cm. Origem no centro, no piso; frente voltada para +z.

function cadeiraJantar(k) {
  k.cx('tecido', 0, 43, 1, 47, 7, 46, 3); k.cx('tecido', 0, 52, -21, 45, 33, 6, 3, [-9, 0, 0]);
  for (const s of [-1, 1]) {
    k.tubo('madeira', [[s * 21, 44, 18], [s * 24, 0, 23]], 1.5, 4); k.tubo('madeira', [[s * 21, 44, -17], [s * 24, 0, -24]], 1.5, 4);
    k.tubo('madeira', [[s * 23, 44, 14], [s * 25, 64, 12], [s * 24.5, 66, -6], [s * 21, 68, -22]], 1.4, 14);
  }
  k.solido(44, 44);
}
function cadeiraEsc(k) {
  for (let i = 0; i < 5; i++) { const a = i * 1.2566; k.tubo('preto', [[0, 9, 0], [Math.cos(a) * 28, 6, Math.sin(a) * 28]], 1.8, 4); k.esf('preto', Math.cos(a) * 28, 3, Math.sin(a) * 28, 3); }
  k.cil('inox', 0, 9, 0, 2.4, 2.4, 32); k.cx('preto', 0, 40, 0, 24, 4, 24, 1.5); k.cx('tecidoEsc', 0, 43.5, 1, 49, 7, 48, 3);
  k.cx('tecidoEsc', 0, 58, -23, 45, 52, 4.5, 2.2, [-7, 0, 0]); k.cx('preto', 0, 40, -24, 6, 32, 2.5, 1);
  for (const s of [-1, 1]) { k.cx('preto', s * 27, 47, 0, 3, 18, 5, 1); k.cx('preto', s * 27, 65, 1, 6, 2.6, 26, 1.2); }
  k.solido(46, 46);
}
function estofado(k, n, mat) { // modulos de 70 cm, 90 cm de profundidade, encosto em -z (como na planta)
  const w = 70 * n; k.cx(mat, 0, 14, 3, w, 20, 84, 3); k.cx(mat, 0, 14, -37.5, w, 56, 15, 4);
  for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 70; k.cx(mat, x, 32, 14.5, 68.5, 15, 61, 5); k.cx(mat, x, 45, -21, 67, 40, 17, 6, [-10, 0, 0]); }
  for (const sx of [-1, 1]) for (const z of [-34, 36]) k.cil('madeira', sx * (w / 2 - 7), 0, z, 1.6, 2.4, 14, 12);
  k.solido(w, 90);
}
function almofada(k, mat, x, z, y = 48, r = 14) { k.cx(mat, x, y, z, 42, 38, 12, 5.5, [-20, r, 4]); }

function pebolim(k) { // 84 x 137, varoes ao longo de x
  const W = 84, L = 137, y = 78;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { k.cx('madeiraEsc', sx * 35, 0, sz * 60, 9, 62, 9, 1); k.cil('preto', sx * 35, 0, sz * 60, 5.5, 5.5, 2); }
  k.cx('madeiraEsc', 0, 60, 0, W, 6, L); k.cx('campo', 0, 74, 0, 66, 1, 116); k.cx('madeiraEsc', 0, 66, 0, 66, 8, 116);
  for (const s of [-1, 1]) { k.cx('madeiraEsc', s * 37.5, 66, 0, 9, 24, L, 1); k.cx('madeiraEsc', 0, 66, s * 63.2, 66, 24, 10.6, 1); k.cx('preto', 0, 75, s * 57.6, 22, 9, 1); k.cx('branco', 0, 75.05, s * 48, 34, .1, .8); }
  k.cx('branco', 0, 75.05, 0, 66, .1, .8);
  const linhas = [[1, 'vermelho'], [2, 'vermelho'], [3, 'azul'], [5, 'vermelho'], [5, 'azul'], [3, 'vermelho'], [2, 'azul'], [1, 'azul']];
  linhas.forEach(([n, c], i) => {
    const z = -50.5 + i * 14.43, l = c === 'vermelho' ? -1 : 1; k.cil('inox', l * 6, y + 6.5, z, .8, .8, 112, 10, 'x'); k.cil('preto', l * 66, y + 6.5, z, 1.7, 1.7, 12, 14, 'x');
    for (let j = 0; j < n; j++) { const x = (j - (n - 1) / 2) * (n > 3 ? 12 : 18); k.cx(c, x, y - 1.6, z, 2.6, 11, 1.8, .7); k.esf(c, x, y + 11, z, 1.7); k.cx(c, x, y - 2.4, z, 2.8, 2.4, 3, .6); }
  });
  k.esf('branco', 9, 76.7, 8, 1.7); k.solido(W, L);
}
function mesaEsc(k, w = 140, d = 70, notebook = false) { // usuario em -z
  k.cx('madeira', 0, 72, 0, w, 3, d, .6);
  for (const s of [-1, 1]) { k.cx('preto', s * (w / 2 - 5), 0, 0, 4, 2.5, d - 8); k.cx('preto', s * (w / 2 - 5), 2.5, d / 2 - 8, 4, 69.5, 4); k.cx('preto', s * (w / 2 - 5), 2.5, -d / 2 + 8, 4, 69.5, 4); }
  k.cx('branco', 0, 38, d / 2 - 7, w - 16, 32, 1.8); k.cx('branco', w / 2 - 30, 8, -4, 38, 54, 48, .6);
  for (let i = 0; i < 3; i++) k.cx('preto', w / 2 - 30, 22 + i * 17, -28.6, 12, 1, 1.2);
  k.cx('preto', -8, 75, 14, 24, 1.2, 17, .5); k.cx('preto', -8, 76, 17, 4, 16, 3); k.cx('preto', -8, 88, 14, 60, 35, 2.2, .8); k.cx('tela', -8, 89.5, 12.75, 57.5, 32, .2);
  k.cx('preto', -8, 75, -14, 43, 1.6, 13, .6); k.cx('preto', 22, 75, -13, 6, 2.6, 10, 1.2); k.cx('papel', -48, 75, -6, 21, 1.4, 29.7, 0, [0, 9, 0]);
  k.torno('branco', [[0, 0], [3.6, 0], [4, 9], [3.6, 9], [3.3, 1], [0, 1]], 40, 75, 6); k.solido(w, d);
}
function armario(k, w, h, d = 38, portas = 3) {
  k.cx('madeira', 0, 0, 0, w, h, d); const L = w / portas;
  for (let i = 0; i < portas; i++) { k.cx('branco', (i - (portas - 1) / 2) * L, 5, d / 2 + .9, L - .6, h - 8, 1.8, .3); k.cx('preto', (i - (portas - 1) / 2) * L + (i % 2 ? -1 : 1) * (L / 2 - 5), h * .5, d / 2 + 2.8, 1.2, 18, 1.6, .4); }
  k.solido(w, d);
}
function estante(k, w, h, d, sem) {
  for (const s of [-1, 1]) k.cx('madeira', s * (w / 2 - 1), 0, 0, 2, h, d); k.cx('madeira', 0, 0, -d / 2 + .6, w, h, 1.2);
  const n = Math.round(h / 36); for (let i = 0; i <= n; i++) k.cx('madeira', 0, i * (h - 2) / n, 0, w, 2, d);
  const cores = ['branco', 'tecidoEsc', 'azul', 'papel', 'vermelho', 'preto', 'papel', 'folhaCapa']; let r = sem;
  const R = () => (r = (r * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) { const y = i * (h - 2) / n + 2; let x = -w / 2 + 4; while (x < w / 2 - 8) { if (R() < .17) { x += 10 + R() * 14; continue; } const l = 2.5 + R() * 4; k.cx(cores[R() * cores.length | 0], x + l / 2, y, 1, l - .3, 21 + R() * 7, d * .62); x += l; } }
  k.solido(w, d);
}
function quadro(k, w, h, y, cor) { k.cx('preto', 0, y, 0, w, h, 2.4); k.cx('papel', 0, y + 2, 1.3, w - 4, h - 4, .3); k.cx(cor, -w * .08, y + h * .2, 1.6, w * .42, h * .42, .1); k.cx('madeira', w * .14, y + h * .42, 1.7, w * .3, h * .34, .1); }

function bancada(k) { // na planta: x 16..76, z 390..722; frente voltada para +x
  k.em(46, 556, 90, () => { // local: x ao longo (332), z profundidade (60)
    k.cx('preto', 0, 0, -3, 332, 10, 52); k.cx('branco', 0, 10, -1, 332, 77, 57);
    for (let i = 0; i < 6; i++) { const x = -166 + 55.33 * (i + .5); k.cx('branco', x, 11, 28.4, 54.6, 75, 1.8, .3); k.cx('preto', x, 82, 29.6, 40, 1.2, 1, .3); }
    // tampo com recorte da cuba (cuba em z 493..536 da planta)
    const a = 556 - 536, b = 556 - 493; // local x = -(z-556)
    k.bx('pedra', -166, 87, -30, a, 90, 30); k.bx('pedra', b, 87, -30, 166, 90, 30); k.bx('pedra', a, 87, -30, b, 90, -17.5); k.bx('pedra', a, 87, 19, b, 90, 30);
    k.bx('inox', a, 70, -17.5, b, 71, 19); k.bx('inox', a, 70, -17.5, a + .8, 89.4, 19); k.bx('inox', b - .8, 70, -17.5, b, 89.4, 19); k.bx('inox', a, 70, -17.5, b, 89.4, -16.7); k.bx('inox', a, 70, 18.2, b, 89.4, 19);
    const m = (a + b) / 2; k.cil('preto', m, 71, 0, 3, 3, .4); k.tubo('preto', [[m, 90, -22], [m, 118, -22], [m, 124, -14], [m, 118, -5], [m, 113, -4]], 1.2, 26); k.cx('preto', m + 4, 94, -22, 6, 1.4, 1.4, .5);
    k.cx('pedra', 0, 90, -29, 332, 6, 2); // rodabanca, abaixo do peitoril
    // armario alto entre a janela e a parede do BWC
    k.cx('madeira', -112, 150, -13.5, 106, 72, 33); for (const x of [-138.5, -85.5]) { k.cx('branco', x, 151, 4, 52, 70, 1.8, .3); k.cx('preto', x + (x < -112 ? 20 : -20), 152, 5.4, 1.2, 16, 1.4, .4); }
    // cafeteira e micro-ondas ilustrativos
    k.cx('preto', -120, 90, -4, 48, 28, 36, 1.5); k.cx('tela', -126, 93, 14.2, 30, 22, .3); k.cx('preto', -60, 90, -8, 20, 32, 26, 2); k.cil('branco', -60, 92, 8, 3.6, 4, 8);
    k.cil('madeira', 118, 90, -6, 13, 15, 5, 28); for (const [x, z, c] of [[113, -8, 'vermelho'], [121, -10, 'fruta'], [119, -1, 'fruta'], [115, 0, 'vermelho']]) k.esf(c, x, 97, z, 4);
    k.solido(332, 60);
  });
}
function geladeira(k) { k.cx('inox', 0, 3, -2, 65, 178, 58, 1); k.cx('preto', 0, 0, -3, 60, 3, 52); k.cx('inox', 0, 4, 28.2, 64.5, 60, 4.6, 1); k.cx('inox', 0, 65, 28.2, 64.5, 116, 4.6, 1); k.cx('preto', -25, 72, 32, 2, 50, 3, .8); k.cx('preto', -25, 42, 32, 2, 18, 3, .8); k.solido(65, 62); }

function vaso(k, acess) { // encosto em -z; 37 x 70
  const h = acess ? 46 : 41, z0 = -35;
  k.cx('louca', 0, h - 3, z0 + 9.5, 37, 36, 18, 3); k.cx('louca', 0, h + 33, z0 + 9.5, 38.5, 3, 19.5, 1.3); k.cil('inox', 0, h + 36, z0 + 9.5, 2.2, 2.2, .8);
  k.torno('louca', [[0, 0], [13, 0], [12.5, 8], [13, 20], [18, h - 6], [18.5, h - 2], [17.5, h - 1.5], [0, h - 1.5]], 0, 0, z0 + 43, 36, 1, 1.42); k.cx('louca', 0, 0, z0 + 20, 22, h - 3, 28, 5);
  k.torno('branco', [[0, 0], [18.4, 0], [18.8, 1.4], [18, 2.8], [0, 3.2]], 0, h - 1.4, z0 + 43, 36, 1, 1.42); k.solido(37, 70);
}
function lavatorio(k, w, d, coluna) { // encosto em -z
  const y = 80, z = -d / 2;
  k.torno('louca', [[0, 62], [9, 62], [20, 70], [26, 80.5], [25.4, 82], [23, 81.5], [17, 72], [6, 69], [0, 68.6]], 0, 0, z + d * .55, 40, w / 52, d * .45 / 26); k.cx('louca', 0, 71, z + 6, w * .8, 11, 12, 3);
  if (coluna) k.torno('louca', [[0, 0], [11, 0], [9, 10], [8, 60], [10, 66], [0, 66]], 0, 0, z + d * .42, 28); else k.cil('inox', 0, 45, z + 10, 1.6, 1.6, 20);
  k.tubo('inox', [[0, 81, z + 7], [0, 96, z + 7], [0, 99, z + 13], [0, 95, z + 19]], 1.1, 18); k.cil('inox', 0, 81, z + 7, 2.4, 2.2, 2); k.cx('inox', 0, 99, z + 6, 1.6, 1.2, 9, .5); k.solido(w, d);
}
const espelho = (k, w, h, y, z) => { k.cx('preto', 0, y - 1.5, z, w + 3, h + 3, 1.6, .5); k.cx('espelho', 0, y, z + .9, w, h, .4); };
const barra = (k, x0, z0, x1, z1, px, pz, y = 75) => { // barra de apoio; px,pz = deslocamento da parede
  k.tubo('inox', [[x0 - px, y, z0 - pz], [x0, y, z0], [x1, y, z1], [x1 - px, y, z1 - pz]], 1.7, 40); for (const [x, z] of [[x0 - px, z0 - pz], [x1 - px, z1 - pz]]) k.cil('inox', x + Math.sign(px) * .6, y, z + Math.sign(pz) * .6, 3.8, 3.8, 1.2, 20, px ? 'x' : 'z');
};

export function moveisPlanta(k) {
  k.grupo = 'mobilia';
  bancada(k); k.em(50, 351.5, 90, () => geladeira(k));
  // mesa de 8 lugares: 80 x 302
  k.em(302, 472, 0, () => { k.cx('madeira', 0, 71, 0, 80, 4, 302, 1); for (const z of [-115, 115]) { k.cx('preto', 0, 0, z, 62, 3, 7); k.cx('preto', -24, 3, z, 5, 68, 7); k.cx('preto', 24, 3, z, 5, 68, 7); k.cx('preto', 0, 68, z, 56, 3, 7); } k.cx('preto', 0, 60, 0, 5, 5, 226); k.solido(80, 302);
    k.torno('branco', [[0, 0], [8, 0], [15, 6], [16, 9], [15, 9], [7, 2], [0, 2]], 0, 75, 8); for (const [x, z] of [[-4, 5], [4, 6], [1, 12]]) k.esf('fruta', x, 80, z, 3.9); });
  for (const z of [355, 435, 515, 595]) { k.em(233, z, 90, () => cadeiraJantar(k)); k.em(371, z, -90, () => cadeiraJantar(k)); }
  k.em(583, 507.5, 0, () => pebolim(k));
  k.em(747, 443, 0, () => { estofado(k, 1, 'terracota'); almofada(k, 'tecido', 4, -6); }); k.em(747, 579, 180, () => { estofado(k, 1, 'terracota'); almofada(k, 'tecido', -4, -6, 48, -12); });
  k.em(555, 787, 90, () => { estofado(k, 3, 'tecido'); almofada(k, 'terracota', -78, -4); almofada(k, 'tecidoEsc', 76, -5, 48, -16); });
  // rack e TV na parede direita
  k.em(791.5, 802, -90, () => { k.cx('madeira', 0, 18, 0, 120, 34, 29, .5); for (const x of [-30, 30]) k.cx('branco', x, 20, 14.8, 58, 30, 1.4, .3); for (const x of [-52, 52]) k.cx('preto', x, 0, 0, 3, 18, 22); k.solido(120, 29);
    k.cx('preto', 0, 78, -10, 90, 52, 5, 1); k.cx('telaTV', 0, 79.5, -7.4, 87, 49, .2); });
  k.em(652, 787, 0, () => { k.cx('tapete', -32, 0, 0, 150, 1.2, 230, .5); });
  // BWC PCD
  k.em(74.5, 865, 180, () => vaso(k, true)); k.em(245, 875, 180, () => { lavatorio(k, 54, 48, false); espelho(k, 50, 90, 92, -23.2); });
  barra(k, 21, 787, 21, 865, 6, 0); barra(k, 50, 893, 128, 893, 0, -6, 90);
  // BWC da frente
  k.em(161.5, 1739, 0, () => vaso(k, false)); k.em(251, 1727, 0, () => { lavatorio(k, 52, 45, true); espelho(k, 55, 80, 105, -21.2); });
  k.bx('vidroBox', 106.5, 3, 1705, 107.5, 193, 1767); k.bx('preto', 106, .3, 1705, 108, 3, 1812); k.bx('preto', 106, 193, 1705, 108, 196, 1812); k.bx('preto', 106.2, 3, 1766, 107.8, 193, 1768); k.solidos.push();
  k.em(107, 1736, 0, () => k.solido(2, 62));
  k.cx('preto', 62, 212, 1755, 25, 1.6, 25, .6); k.tubo('preto', [[62, 218, 1705], [62, 218, 1755], [62, 213, 1755]], 1.1, 14); k.cil('preto', 62, 110, 1706.5, 3.4, 3.4, 4, 20, 'z'); k.cx('inox', 62, .2, 1755, 12, .3, 12);
  // bebedouro
  k.em(304, 1666, 180, () => { k.cx('inox', 0, 0, 0, 38, 92, 38, 2); k.cx('preto', 0, 92, 0, 39.5, 5, 39.5, 1.5); k.cx('inox', 0, 97, 2, 28, .6, 26); k.tubo('inox', [[-10, 97, -10], [-10, 112, -10], [-8, 116, -6], [-6, 113, -1]], 1, 16); k.cx('preto', 0, 60, 19.2, 18, 9, .6); k.solido(40, 40); });
}

export function moveisIlustrativos(k) {
  k.grupo = 'ilustrativo';
  const desk = (x, z, r, w) => k.em(x, z, r, () => { mesaEsc(k, w); k.em(-6, -56, 0, () => cadeiraEsc(k)); });
  // sala de trabalho: ilha de 4
  desk(549, 1026, 0, 140); desk(691, 1026, 0, 140); desk(549, 1097, 180, 140); desk(691, 1097, 180, 140); k.cx('tecidoEsc', 620, 75, 1061.5, 270, 32, 2, .8);
  vasoPlanta(k, 775, 945, 165, 3); k.em(560, 918.5, 0, () => quadro(k, 90, 60, 135, 'terracota')); k.em(670, 918.5, 0, () => quadro(k, 60, 60, 135, 'azul'));
  // escritorio 1
  desk(118, 1062, 90, 150); k.em(196, 1030, -90, () => cadeiraJantar(k)); k.em(196, 1094, -90, () => cadeiraJantar(k)); k.em(170, 1186, 180, () => estante(k, 190, 182, 34, 11)); vasoPlanta(k, 45, 947, 140, 9);
  k.em(180, 918.5, 0, () => quadro(k, 80, 56, 135, 'folhaCapa'));
  // escritorio 2
  desk(118, 1342, 90, 150); k.em(192, 1372, -90, () => cadeiraJantar(k)); k.em(180, 1448, 180, () => armario(k, 180, 110)); vasoPlanta(k, 45, 1247, 140, 17); k.em(150, 1220.5, 0, () => quadro(k, 80, 56, 135, 'azul'));
  // escritorio 3
  desk(702, 1343, -90, 150); k.em(626, 1311, 90, () => cadeiraJantar(k)); k.em(626, 1375, 90, () => cadeiraJantar(k)); k.em(640, 1239, 0, () => estante(k, 200, 182, 34, 29)); vasoPlanta(k, 775, 1440, 140, 23); k.em(670, 1466.5, 180, () => quadro(k, 90, 60, 135, 'terracota'));
  // escritorio 4
  desk(702, 1648, -90, 150); k.em(626, 1616, 90, () => cadeiraJantar(k)); k.em(626, 1680, 90, () => cadeiraJantar(k)); k.em(690, 1501, 0, () => armario(k, 190, 110)); k.em(690, 1482.5, 0, () => quadro(k, 90, 60, 138, 'folhaCapa')); vasoPlanta(k, 772, 1783, 150, 31);
  // escritorio da frente (recepcao)
  desk(118, 1586, 90, 140); k.em(196, 1586, -90, () => cadeiraJantar(k)); k.em(290, 1486 + 14, 0, () => { k.cx('madeira', 0, 0, 0, 70, 80, 30); k.cx('branco', 0, 4, 15.6, 66, 72, 1.6, .3); k.solido(70, 32); }); vasoPlanta(k, 43, 1662, 120, 37); k.em(150, 1482.5, 0, () => quadro(k, 90, 60, 135, 'azul'));
}
