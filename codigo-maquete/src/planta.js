// Medidas em cm, lidas do PDF vetorial. x: da face externa esquerda; z: do fundo (garagem) para a frente (rua).
export const LARG = 820, COMP = 1830, PE = 290;

// eixo: direcao em que a parede corre; c0..c1 espessura; a0..a1 extensao; v: vaos [a0,a1,y0,y1]
export const PAREDES = [
  // ampliacao dos fundos
  { id: 'fundos', eixo: 'x', c0: 300, c1: 314, a0: 0, a1: 820, v: [[421, 771, 0, 210]] },
  { id: 'esq-ampl', eixo: 'z', c0: 0, c1: 14, a0: 314, a1: 900, v: [[414, 614, 97, 222], [785, 855, 170, 210]] },
  { id: 'dir-ampl', eixo: 'z', c0: 806, c1: 820, a0: 314, a1: 900, v: [[414, 614, 97, 222]] },
  { id: 'pcd-topo', eixo: 'x', c0: 726, c1: 740, a0: 14, a1: 313, v: [] },
  { id: 'pcd-lado', eixo: 'z', c0: 299, c1: 313, a0: 740, a1: 900, v: [[750, 840, 0, 210]] },
  // casa existente
  { id: 'antiga-fundos', eixo: 'x', c0: 900, c1: 917, a0: 0, a1: 820, v: [[369, 469, 0, 210]] },
  { id: 'esq', eixo: 'z', c0: 0, c1: 17, a0: 917, a1: 1802, v: [[1012, 1112, 97, 224], [1292, 1392, 97, 224], [1536, 1636, 97, 224], [1714, 1792, 170, 210]] },
  { id: 'dir', eixo: 'z', c0: 803, c1: 820, a0: 917, a1: 1813, v: [[1056, 1156, 97, 222], [1293, 1393, 97, 222], [1598, 1698, 97, 222]] },
  { id: 'corr-esq', eixo: 'z', c0: 336, c1: 349, a0: 917, a1: 1481, v: [[988, 1132, 0, 210], [1229, 1309, 0, 195]] },
  { id: 'div-e1', eixo: 'x', c0: 1206, c1: 1219, a0: 17, a1: 336, v: [] },
  { id: 'div-e2', eixo: 'x', c0: 1468, c1: 1481, a0: 17, a1: 336, v: [] },
  { id: 'div-d1', eixo: 'x', c0: 1206, c1: 1219, a0: 471, a1: 803, v: [] },
  { id: 'div-d2', eixo: 'x', c0: 1468, c1: 1481, a0: 484, a1: 803, v: [] },
  { id: 'corr-dir', eixo: 'z', c0: 471, c1: 484, a0: 1219, a1: 1813, v: [[1378, 1458, 0, 195], [1491, 1571, 0, 195]] },
  { id: 'bwc-topo', eixo: 'x', c0: 1691, c1: 1704, a0: 17, a1: 349, v: [] },
  { id: 'bwc-lado', eixo: 'z', c0: 338, c1: 349, a0: 1704, a1: 1802, v: [[1722, 1792, 0, 210]] },
  { id: 'frente', eixo: 'x', c0: 1813, c1: 1830, a0: 31, a1: 820, v: [[369, 459, 0, 210], [579, 706, 97, 222]] },
];
export const PILARES = [[0, 0, 30, 15], [790, 0, 820, 15], [0, 1802, 31, 1830], [321, 1802, 349, 1830]];

export const JANELAS = [
  { eixo: 'z', c0: 0, c1: 14, a0: 414, a1: 614, y0: 97, y1: 222, n: 4, ext: -1 },
  { eixo: 'z', c0: 806, c1: 820, a0: 414, a1: 614, y0: 97, y1: 222, n: 4, ext: 1 },
  { eixo: 'z', c0: 0, c1: 14, a0: 785, a1: 855, y0: 170, y1: 210, n: 1, ext: -1 },
  { eixo: 'z', c0: 0, c1: 17, a0: 1012, a1: 1112, y0: 97, y1: 224, n: 2, ext: -1 },
  { eixo: 'z', c0: 0, c1: 17, a0: 1292, a1: 1392, y0: 97, y1: 224, n: 2, ext: -1 },
  { eixo: 'z', c0: 0, c1: 17, a0: 1536, a1: 1636, y0: 97, y1: 224, n: 2, ext: -1 },
  { eixo: 'z', c0: 0, c1: 17, a0: 1714, a1: 1792, y0: 170, y1: 210, n: 1, ext: -1 },
  { eixo: 'z', c0: 803, c1: 820, a0: 1056, a1: 1156, y0: 97, y1: 222, n: 2, ext: 1 },
  { eixo: 'z', c0: 803, c1: 820, a0: 1293, a1: 1393, y0: 97, y1: 222, n: 2, ext: 1 },
  { eixo: 'z', c0: 803, c1: 820, a0: 1598, a1: 1698, y0: 97, y1: 222, n: 2, ext: 1 },
  { eixo: 'x', c0: 1813, c1: 1830, a0: 579, a1: 706, y0: 97, y1: 222, n: 2, ext: 1 },
];

// piv: dobradica; fech/aber: angulos em graus (0 = +x, 90 = -z, 180 = -x, -90 = +z)
export const PORTAS = [
  { id: 'BWC PCD', piv: [311, 750], l: 90, h: 210, fech: -90, aber: 0, eixo: 'z', c0: 299, c1: 313, a0: 750, a1: 840 },
  { id: 'Escritório 2', piv: [338, 1229], l: 80, h: 195, fech: -90, aber: -180, eixo: 'z', c0: 336, c1: 349, a0: 1229, a1: 1309 },
  { id: 'Escritório 3', piv: [482, 1458], l: 80, h: 195, fech: 90, aber: 0, eixo: 'z', c0: 471, c1: 484, a0: 1378, a1: 1458 },
  { id: 'Escritório 4', piv: [482, 1491], l: 80, h: 195, fech: -90, aber: 0, eixo: 'z', c0: 471, c1: 484, a0: 1491, a1: 1571 },
  { id: 'BWC', piv: [340, 1792], l: 70, h: 210, fech: 90, aber: 180, eixo: 'z', c0: 338, c1: 349, a0: 1722, a1: 1792 },
  { id: 'Entrada', piv: [459, 1815], l: 90, h: 210, fech: 180, aber: 90, eixo: 'x', c0: 1813, c1: 1830, a0: 369, a1: 459, ext: true },
];
export const CORRER = { a0: 421, a1: 771, h: 210, c0: 300, c1: 314 };

// r: retangulos internos usados na area, na etiqueta e nos atalhos. cam/alvo em cm
export const AMBIENTES = [
  { id: 'Garagem / Área de festas', r: [[0, 0, 820, 300]], cam: [770, 60], alvo: [250, 330] },
  { id: 'Copa', r: [[14, 314, 313, 726]], cam: [470, 690], alvo: [90, 400] },
  { id: 'Área de convivência', r: [[313, 314, 806, 900]], cam: [385, 340], alvo: [680, 740] },
  { id: 'BWC PCD', r: [[14, 740, 299, 900]], cam: [279, 760], alvo: [90, 870] },
  { id: 'Sala de trabalho', r: [[349, 917, 803, 1206]], cam: [375, 940], alvo: [700, 1130], il: true },
  { id: 'Escritório 1', r: [[17, 917, 336, 1206]], cam: [318, 940], alvo: [80, 1130], il: true },
  { id: 'Escritório 2', r: [[17, 1219, 336, 1468]], cam: [318, 1440], alvo: [80, 1280], il: true },
  { id: 'Escritório 3', r: [[484, 1219, 803, 1468]], cam: [530, 1444], alvo: [745, 1290], il: true },
  { id: 'Escritório 4', r: [[484, 1481, 803, 1813]], cam: [510, 1790], alvo: [730, 1580], il: true },
  { id: 'Escritório da frente', r: [[17, 1481, 471, 1691]], cam: [440, 1510], alvo: [90, 1610] },
  { id: 'BWC', r: [[17, 1704, 338, 1813]], cam: [318, 1775], alvo: [110, 1738], area: 3.45, larg: 321 },
  { id: 'Fachada', r: null, cam: [900, 2480], alvo: [360, 1780] },
];

// luminarias: x, z, tipo (p = painel no forro, d = pendente, e = externa)
export const LUZES = [
  [420, 400, 'p'], [670, 400, 'p'], [420, 620, 'p'], [670, 620, 'p'], [420, 810, 'p'], [670, 810, 'p'],
  [100, 420, 'p'], [100, 620, 'p'], [302, 380, 'd'], [302, 472, 'd'], [302, 564, 'd'], [156, 820, 'p'],
  [200, 150, 'p'], [620, 150, 'p'],
  [410, 1060, 'p'], [560, 1060, 'p'], [710, 1060, 'p'], [110, 1060, 'p'], [245, 1060, 'p'],
  [410, 1300, 'p'], [410, 1500, 'p'], [410, 1690, 'p'],
  [110, 1343, 'p'], [245, 1343, 'p'], [575, 1343, 'p'], [710, 1343, 'p'], [575, 1650, 'p'], [710, 1650, 'p'],
  [110, 1586, 'p'], [245, 1586, 'p'], [180, 1760, 'p'], [414, 1855, 'e'],
];

export function alturaTerreno(z) { // cm: fundos quase no nivel do piso, rua a -40
  const t = Math.min(1, Math.max(0, (z - 330) / 970));
  return -4 - 36 * t * t * (3 - 2 * t);
}
export function direcaoSol(h) { // orientacao ilustrativa: nasce a direita, meio-dia na frente
  const a = (h - 6) / 12.5 * Math.PI, e = 58 * Math.PI / 180;
  return [Math.cos(a), Math.sin(a) * Math.sin(e), Math.sin(a) * Math.cos(e)];
}
export const HORAS_SOL = [7, 9, 11, 13.5, 15.5, 17.4];
