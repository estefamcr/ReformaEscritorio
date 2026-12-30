import * as THREE from 'three'; import { writeFileSync } from 'node:fs';
// p = [camA(7), camB(7), o, hs, he, ha, zf, yb]  (cm; y a partir do piso)
const U = null;
const A = q => [ // foto da direita
 [579,222,1830,566,430],[706,222,1830,667,428],[579,97,1830,566,548],[706,97,1830,667,551],
 [369,U,1830,397,U],[459,U,1830,472,U],
 [820,222,1698,816,438],[820,97,1698,816,549],[820,222,1598,847,442],[820,U,1393,903,U],[820,U,1293,924,U],[820,U,1156,952,U],[820,U,1056,967,U],
 [820,q.hs,1830,766,362],[0,q.hs,1830,180,394],[820,q.yb,1830,761,691],[0,q.yb,1830,162,648],
 [820+q.o,q.he,1830+q.o,820,350],[-q.o,q.he,1830+q.o,78,374],[820+q.o,q.he,900-q.o,1040,430],[410,q.ha,q.zf,640,212]];
const B = q => [
 [0,224,1636,750,433],[0,97,1636,750,515],[0,224,1536,714,434],[0,97,1536,714,515],[0,224,1392,644,435],[0,97,1392,644,514],[0,224,1292,609,436],[0,97,1292,609,514],[0,224,1112,533,436],[0,97,1112,533,512],[0,224,1012,500,437],[0,97,1012,500,512],
 [579,222,1830,1111,431],[706,222,1830,1157,431],[579,97,1830,1111,508],[706,97,1830,1157,508],[820,U,1830,1205,U],[0,U,1830,842,U],
 [0,q.yb,1830,842,591],[820,q.yb,1830,1206,586],
 [-q.o,q.he,1830+q.o,845,383],[820+q.o,q.he,1830+q.o,1270,386],[-q.o,q.he,900-q.o,395,398],[410,q.ha,q.zf,850,210]];
const proj = (c, P) => { const e = new THREE.Euler(c[4], c[3], c[5], 'YXZ'), v = new THREE.Vector3(P[0]-c[0], P[1]-c[1], P[2]-c[2]).applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(e).transpose()); return [800 + v.x / -v.z * c[6], 450 - v.y / -v.z * c[6]]; };
const nomes = ['o','hs','he','ha','zf','yb'];
const res = p => { const q = Object.fromEntries(nomes.map((n, i) => [n, p[14 + i]])), r = [], rot = []; for (const [c, L] of [[p.slice(0,7), A(q)], [p.slice(7,14), B(q)]]) for (const [x,y,z,u,v] of L) { const [a,b] = proj(c, [x, y ?? 100, z]); r.push(a - u); rot.push([x,y,z]); if (v != null) r.push(b - v); } return r; };
function solve(M, b) { const n = b.length; for (let i = 0; i < n; i++) { let m = i; for (let j = i; j < n; j++) if (Math.abs(M[j][i]) > Math.abs(M[m][i])) m = j; [M[i], M[m]] = [M[m], M[i]]; [b[i], b[m]] = [b[m], b[i]]; for (let j = i + 1; j < n; j++) { const f = M[j][i] / M[i][i]; for (let k = i; k < n; k++) M[j][k] -= f * M[i][k]; b[j] -= f * b[i]; } } const x = Array(n); for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let k = i + 1; k < n; k++) s -= M[i][k] * x[k]; x[i] = s / M[i][i]; } return x; }
let p = [1200,220,2950,.35,0,0,1150, -1300,250,4000,-.6,0,0,1500, 80,290,295,560,1450,-45], lam = 1, H = [1,1,1,1e-4,1e-4,1e-4,1,1,1,1,1e-4,1e-4,1e-4,1,.1,.1,.1,.1,.1,.1];
const hub = r => r.reduce((s, v) => s + (Math.abs(v) < 6 ? v * v : 12 * Math.abs(v) - 36), 0);
let r = res(p), c = hub(r);
for (let it = 0; it < 600; it++) { const w = r.map(v => Math.abs(v) < 6 ? 1 : 6 / Math.abs(v)), J = p.map((_, i) => { const q = [...p]; q[i] += H[i]; return res(q).map((v, k) => (v - r[k]) / H[i]); }), M = p.map((_, i) => p.map((_, j) => J[i].reduce((s, v, k) => s + v * J[j][k] * w[k], 0))), g = p.map((_, i) => -J[i].reduce((s, v, k) => s + v * r[k] * w[k], 0)); M.forEach((l, i) => l[i] *= 1 + lam); const d = solve(M.map(l => [...l]), [...g]), n = p.map((v, i) => v + d[i]), rn = res(n), cn = hub(rn); if (cn < c) { p = n; r = rn; c = cn; lam = Math.max(1e-9, lam / 3); } else lam = Math.min(1e9, lam * 4); }
console.log('erro medio px', Math.sqrt(r.reduce((s, v) => s + v * v, 0) / r.length).toFixed(2), 'max', Math.max(...r.map(Math.abs)).toFixed(1)); console.log('cam A', p.slice(0,7).map(v => +v.toFixed(3))); console.log('cam B', p.slice(7,14).map(v => +v.toFixed(3))); console.log(nomes.map((n, i) => n + '=' + p[14 + i].toFixed(1)).join('  ')); console.log(r.map(v => v.toFixed(1)).join(' '));
writeFileSync('camera.json', JSON.stringify({ A: p.slice(0,7), B: p.slice(7,14) }));