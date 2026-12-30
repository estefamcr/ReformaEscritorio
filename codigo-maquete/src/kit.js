import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const paraMundo = (x, y, z) => new THREE.Vector3((x - 410) / 100, y / 100, (z - 915) / 100);
const BASE = new THREE.Matrix4().makeTranslation(-4.1, 0, -9.15).multiply(new THREE.Matrix4().makeScale(.01, .01, .01));

export function semente(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// Junta geometrias por grupo e material. Tudo em cm, no sistema da planta.
export class Kit {
  constructor(local = false) { this.lotes = new Map(); this.solidos = []; this.M = local ? new THREE.Matrix4().makeScale(.01, .01, .01) : BASE.clone(); this.grupo = 'casa'; this.rnd = semente(7); this.solidoLigado = true; }
  em(x, z, rot, fn, y = 0) {
    const g = this.M; this.M = g.clone().multiply(new THREE.Matrix4().makeTranslation(x, y, z)).multiply(new THREE.Matrix4().makeRotationY(rot * Math.PI / 180));
    fn(); this.M = g; return this;
  }
  add(mat, geo, { uv = true, comp = false, cor = null } = {}) {
    let g = geo.index ? geo.toNonIndexed() : geo;
    const p = g.attributes.position, n = g.attributes.normal;
    if (uv) {
      const a = new Float32Array(p.count * 2); g.computeBoundingBox();
      const s = g.boundingBox.getSize(new THREE.Vector3()), maior = s.x >= s.y && s.x >= s.z ? 0 : s.y >= s.z ? 1 : 2;
      const o = comp ? this.rnd() * 3 : 0;
      for (let i = 0; i < p.count; i++) {
        const nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i)), nz = Math.abs(n.getZ(i));
        let u, v, tr;
        if (nx > ny && nx > nz) { u = p.getZ(i); v = p.getY(i); tr = maior === 1; }
        else if (ny > nz) { u = p.getX(i); v = p.getZ(i); tr = maior === 2; }
        else { u = p.getX(i); v = p.getY(i); tr = maior === 1; }
        if (comp && tr) [u, v] = [v, u];
        a[i * 2] = u / 100 + o; a[i * 2 + 1] = v / 100 + o * .37;
      }
      g.setAttribute('uv', new THREE.BufferAttribute(a, 2));
    }
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k);
    if (cor) { const c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) c.set(cor, i * 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); }
    g.applyMatrix4(this.M);
    const ch = this.grupo + '|' + mat; if (!this.lotes.has(ch)) this.lotes.set(ch, []); this.lotes.get(ch).push(g);
  }
  // caixa por centro (cx, base y, cz)
  cx(mat, cx, y, cz, w, h, d, r = 0, rot = null) {
    const g = r > 0 ? new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d);
    if (rot) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rot.map(v => v * Math.PI / 180))));
    g.translate(cx, y + h / 2, cz); this.add(mat, g, { comp: /madeira|inox/.test(mat) });
  }
  // caixa por limites
  bx(mat, x0, y0, z0, x1, y1, z1) { this.cx(mat, (x0 + x1) / 2, y0, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0); }
  cil(mat, cx, y, cz, r0, r1, h, seg = 20, eixo = 'y') { // r0 base, r1 topo
    const g = new THREE.CylinderGeometry(r1, r0, h, seg);
    if (eixo === 'x') { g.rotateZ(-Math.PI / 2); g.translate(cx, y, cz); }
    else if (eixo === 'z') { g.rotateX(Math.PI / 2); g.translate(cx, y, cz); }
    else g.translate(cx, y + h / 2, cz);
    this.add(mat, g);
  }
  tubo(mat, pts, r, seg = 24) {
    const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'catmullrom', .15);
    this.add(mat, new THREE.TubeGeometry(c, seg, r, 10));
  }
  torno(mat, pts, cx, y, cz, seg = 32, sx = 1, sz = 1) {
    const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), seg); g.scale(sx, 1, sz); g.computeVertexNormals(); g.translate(cx, y, cz); this.add(mat, g);
  }
  esf(mat, cx, cy, cz, r, sy = 1, seg = 16) { const g = new THREE.SphereGeometry(r, seg, seg * .7 | 0); g.scale(1, sy, 1); g.translate(cx, cy, cz); this.add(mat, g); }
  solido(w, d, cx = 0, cz = 0) {
    if (!this.solidoLigado) return;
    const b = new THREE.Box3();
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.expandByPoint(new THREE.Vector3(cx + sx * w / 2, 0, cz + sz * d / 2).applyMatrix4(this.M));
    this.solidos.push({ g: this.grupo, x0: b.min.x, z0: b.min.z, x1: b.max.x, z1: b.max.z });
  }
  montar(mats) { // devolve { grupo: THREE.Group }
    const out = {};
    for (const [ch, l] of this.lotes) {
      const [gr, m] = ch.split('|'); out[gr] ??= Object.assign(new THREE.Group(), { name: gr });
      const mesh = new THREE.Mesh(mergeGeometries(l), mats[m]); if (!mats[m]) throw Error('material ' + m);
      mesh.name = m; mesh.castShadow = !/vidro|emissor|grama|corte|sombra/.test(m); mesh.receiveShadow = !/emissor/.test(m); out[gr].add(mesh);
    }
    return out;
  }
}
