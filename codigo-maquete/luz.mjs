// Calcula a iluminacao indireta numa grade 3D de sondas. Estados: 0 ceu, 1..6 sol rebatido, 7 luminarias.
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads';
import { writeFileSync } from 'node:fs'; import { deflateSync } from 'node:zlib'; import { availableParallelism } from 'node:os';
import * as THREE from 'three'; import { MeshBVH } from 'three-mesh-bvh'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Kit, semente, paraMundo } from './src/kit.js'; import { casa, telhado, terreno } from './src/casa.js'; import { moveisPlanta, moveisIlustrativos } from './src/moveis.js';
import { COR, GRADE } from './src/cores.js'; import { LUZES, PE, HORAS_SOL, direcaoSol } from './src/planta.js';
const S = 1 + HORAS_SOL.length + 1, [NX, NY, NZ] = GRADE.n, N = NX * NY * NZ, h = GRADE.passo, NS = HORAS_SOL.length;
const EIX = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];

if (isMainThread) {
  const t0 = Date.now(), sab = n => new SharedArrayBuffer(n * 4), mem = { E: sab(N * S * 18), F: sab(N * S * 18), V: sab(N), sol: sab(N * NS), lig: sab(N * 3) };
  const nt = Math.max(2, Math.min(12, availableParallelism() - 3)), ws = [...Array(nt)].map((_, id) => new Worker(new URL(import.meta.url), { workerData: { id, nt, mem } }));
  const fase = m => Promise.all(ws.map(w => new Promise((ok, er) => { w.once('message', ok); w.once('error', er); w.postMessage(m); })));
  await fase({ f: 'prep' }); console.log('direta', ((Date.now() - t0) / 1000).toFixed(1));
  const E = new Float32Array(mem.E), F = new Float32Array(mem.F), V = new Float32Array(mem.V), lig = new Float32Array(mem.lig);
  console.log('sondas validas', V.reduce((a, b) => a + b, 0), 'de', N);
  const viz = [1, NX, NX * NY];
  for (const [it, raios] of [[0, 128], [1, 160], [2, 700]]) {
    await fase({ f: 'raios', raios, it }); E.set(F);
    // suavizacao so entre sondas que se enxergam
    for (let pas = 0; pas < (it === 2 ? 1 : 1); pas++) for (let e = 0; e < 3; e++) {
      const v = viz[e]; F.set(E);
      for (let i = 0; i < N; i++) if (V[i]) {
        const a = i - v >= 0 && lig[(i - v) * 3 + e] ? i - v : i, b = lig[i * 3 + e] ? i + v : i; if (a === i && b === i) continue;
        for (let c = 0; c < S * 18; c++) E[i * S * 18 + c] = .5 * F[i * S * 18 + c] + .25 * F[a * S * 18 + c] + .25 * F[b * S * 18 + c];
      }
    }
    // preenche sondas dentro das paredes
    const ok = Float32Array.from(V);
    for (let p = 0; p < 3; p++) { const nv = []; for (let z = 0; z < NZ; z++) for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const i = x + NX * (y + NY * z); if (ok[i]) continue; const l = []; if (x) l.push(i - 1); if (x < NX - 1) l.push(i + 1); if (y) l.push(i - NX); if (y < NY - 1) l.push(i + NX); if (z) l.push(i - NX * NY); if (z < NZ - 1) l.push(i + NX * NY); const u = l.filter(j => ok[j]); if (!u.length) continue; for (let st = 0; st < S; st++) { let m = 1e9, w = u[0]; for (const j of u) { let s = 0; for (let c = 0; c < 18; c++) s += E[(j * S + st) * 18 + c]; if (s < m) { m = s; w = j; } } for (let c = 0; c < 18; c++) E[(i * S + st) * 18 + c] = E[(w * S + st) * 18 + c]; } nv.push(i); } nv.forEach(i => ok[i] = 1); }
    console.log('passada', it, ((Date.now() - t0) / 1000).toFixed(1));
  }
  ws.forEach(w => w.terminate());
  const out = new Uint8Array(N * S * 18), esc = [];
  for (let s = 0; s < S; s++) {
    const vals = []; for (let i = 0; i < N; i += 3) for (let c = 0; c < 18; c++) vals.push(E[(i * S + s) * 18 + c]); vals.sort((a, b) => a - b); const mx = vals[vals.length * .9995 | 0] || 1; esc.push(mx);
    for (let c = 0; c < 18; c++) for (let i = 0; i < N; i++) out[(s * 18 + c) * N + i] = Math.round(255 * Math.sqrt(Math.min(1, E[(i * S + s) * 18 + c] / mx)));
  }
  for (let p = 0; p < S * 18; p++) for (let i = N - 1; i > 0; i--) out[p * N + i] = (out[p * N + i] - out[p * N + i - 1]) & 255; // delta comprime melhor
  const z = deflateSync(out, { level: 9 }); writeFileSync('luz.json', JSON.stringify({ esc, S, b64: z.toString('base64') }));
  const amostra = (nome, x, z) => { const p = paraMundo(x, 100, z), i = Math.round((p.x - GRADE.min[0]) / h) + NX * (5 + NY * Math.round((p.z - GRADE.min[2]) / h)); console.log(nome.padEnd(14), [0, 1, 3, 6, 7].map(s => E[(i * S + s) * 18 + 7].toFixed(3)).join('  ')); };
  console.log('E para cima:   ceu  sol7h  sol11h  sol17h  luz'); amostra('convivencia', 660, 650); amostra('garagem', 410, 150); amostra('bwc', 200, 1760); amostra('escritorio1', 200, 1060); amostra('corredor', 410, 1350); amostra('fora', -40, 700);
  console.log('MB', (z.length / 1e6).toFixed(2), 'total s', ((Date.now() - t0) / 1000).toFixed(1));
} else {
  const { id, nt, mem } = workerData, E = new Float32Array(mem.E), F = new Float32Array(mem.F), V = new Float32Array(mem.V), VS = new Float32Array(mem.sol), lig = new Float32Array(mem.lig);
  const k = new Kit(); casa(k); telhado(k); moveisPlanta(k); moveisIlustrativos(k); terreno(k);
  const gs = [], alb = []; for (const [ch, l] of k.lotes) { const m = ch.split('|')[1]; if (/vidro|emissor|corte|folha|tronco|telha$/.test(m)) continue; for (const g of l) { const q = new THREE.BufferGeometry(); q.setAttribute('position', g.attributes.position); gs.push(q); const c = COR[m]; for (let i = 0; i < g.attributes.position.count / 3; i++) alb.push(c); } }
  const geo = mergeGeometries(gs), nTri = geo.attributes.position.count / 3; geo.setIndex([...Array(nTri * 3).keys()]);
  const bvh = new MeshBVH(geo, { indirect: true }), ray = new THREE.Ray(), D = THREE.DoubleSide, rnd = semente(100 + id);
  const pos = i => [GRADE.min[0] + (i % NX) * h, GRADE.min[1] + ((i / NX | 0) % NY) * h, GRADE.min[2] + (i / (NX * NY) | 0) * h];
  const livre = (o, d, dist) => { ray.origin.set(...o); ray.direction.set(...d); return !bvh.raycastFirst(ray, D, 0, dist); };
  const suns = HORAS_SOL.map(direcaoSol), lamp = LUZES.map(([x, z, t]) => { const p = paraMundo(x, t === 'd' ? 178 : t === 'e' ? 284 : PE - 3, z); return { p: [p.x, p.y, p.z], I: t === 'd' ? .75 : t === 'e' ? .8 : 1.5 }; });
  const LW = [1, .86, .70], LD = new Float32Array(N * 0 + 1);
  const dirL = {}; // luz direta das luminarias por sonda
  parentPort.on('message', m => {
    if (m.f === 'prep') for (let i = id; i < N; i += nt) {
      const p = pos(i); let tr = 0; const nd = 26; for (let r = 0; r < nd; r++) { const u = 1 - 2 * (r + .5) / nd, a = r * 2.39996, s = Math.sqrt(1 - u * u); ray.origin.set(...p); ray.direction.set(s * Math.cos(a), u, s * Math.sin(a)); const q = bvh.raycastFirst(ray, D); if (q && q.face.normal.dot(ray.direction) > 0) tr++; }
      const pr = bvh.closestPointToPoint(new THREE.Vector3(...p)); V[i] = tr > nd * .3 || (pr && pr.distance < .035) ? 0 : 1; if (!V[i]) continue;
      const ix = i % NX, iy = (i / NX | 0) % NY, iz = i / (NX * NY) | 0;
      if (ix < NX - 1) lig[i * 3] = +livre(p, [1, 0, 0], h); if (iy < NY - 1) lig[i * 3 + 1] = +livre(p, [0, 1, 0], h); if (iz < NZ - 1) lig[i * 3 + 2] = +livre(p, [0, 0, 1], h);
      suns.forEach((s, j) => { let v = 0; for (let q = 0; q < 6; q++) v += livre([p[0] + (rnd() - .5) * h * .9, p[1] + (rnd() - .5) * h * .9, p[2] + (rnd() - .5) * h * .9], s, 60); VS[i * NS + j] = v / 6; });
      const d6 = dirL[i] = new Float32Array(6);
      for (const l of lamp) { const d = [0, 1, 2].map(c => l.p[c] - p[c]), r = Math.hypot(...d); if (r > 9) continue; const u = d.map(v => v / r), cs = u[1]; if (cs <= 0 || !livre(p, u, r - .06)) continue; const e = l.I * cs / Math.max(.16, r * r); EIX.forEach((a, q) => { const c = a[0] * u[0] + a[1] * u[1] + a[2] * u[2]; if (c > 0) d6[q] += e * c; }); }
    } else {
      const R = m.raios, L = new Float32Array(S * 3), ac = new Float32Array(S * 18);
      for (let i = id; i < N; i += nt) {
        if (!V[i]) continue; const p = pos(i), gi = rnd() * 6.283, gu = rnd(); ac.fill(0);
        for (let r = 0; r < R; r++) {
          const u = 1 - 2 * (r + gu) / R, a = r * 2.399963 + gi, s = Math.sqrt(Math.max(0, 1 - u * u)), dx = s * Math.cos(a), dy = u, dz = s * Math.sin(a);
          ray.origin.set(...p); ray.direction.set(dx, dy, dz); const q = bvh.raycastFirst(ray, D); L.fill(0);
          if (!q) { if (dy > -.02) L[0] = L[1] = L[2] = 1; }
          else {
            const n = q.face.normal; if (n.x * dx + n.y * dy + n.z * dz > 0) { if (q.distance < .25) continue; n.negate(); }
            const c = alb[q.faceIndex], P = [q.point.x + n.x * .13, q.point.y + n.y * .13, q.point.z + n.z * .13];
            const G = [0, 1, 2].map(e => Math.round((P[e] - GRADE.min[e]) / h + rnd() - .5)), fora = G[0] < 0 || G[0] >= NX || G[2] < 0 || G[2] >= NZ || G[1] >= NY;
            if (fora) { const up = .5 + .5 * n.y; for (let e = 0; e < 3; e++) L[e] = c[e] * up; for (let j = 0; j < NS; j++) { const nl = Math.max(0, n.x * suns[j][0] + n.y * suns[j][1] + n.z * suns[j][2]); for (let e = 0; e < 3; e++) L[(1 + j) * 3 + e] = c[e] * nl / Math.PI; } }
            else {
              G[1] = Math.max(0, G[1]); let g = G[0] + NX * (G[1] + NY * G[2]); const n2 = [n.x * n.x, n.y * n.y, n.z * n.z], f = [n.x > 0 ? 0 : 1, n.y > 0 ? 2 : 3, n.z > 0 ? 4 : 5];
              for (let st = 0; st < S; st++) for (let e = 0; e < 3; e++) { let v = 0; for (let w = 0; w < 3; w++) v += n2[w] * E[(g * S + st) * 18 + f[w] * 3 + e]; L[st * 3 + e] = v * c[e] / Math.PI; }
              for (let j = 0; j < NS; j++) { const nl = Math.max(0, n.x * suns[j][0] + n.y * suns[j][1] + n.z * suns[j][2]) * VS[g * NS + j]; if (nl) for (let e = 0; e < 3; e++) L[(1 + j) * 3 + e] += c[e] * nl / Math.PI; }
            }
          }
          const w = 4 * Math.PI / R, cs = [dx > 0 ? dx : 0, dx < 0 ? -dx : 0, dy > 0 ? dy : 0, dy < 0 ? -dy : 0, dz > 0 ? dz : 0, dz < 0 ? -dz : 0];
          for (let st = 0; st < S; st++) for (let e = 0; e < 3; e++) { const l = L[st * 3 + e]; if (l) for (let q2 = 0; q2 < 6; q2++) ac[st * 18 + q2 * 3 + e] += l * cs[q2] * w; }
        }
        const d6 = dirL[i]; for (let q = 0; q < 6; q++) for (let e = 0; e < 3; e++) ac[(S - 1) * 18 + q * 3 + e] += d6[q] * LW[e];
        F.set(ac, i * S * 18);
      }
    }
    parentPort.postMessage(1);
  });
}
