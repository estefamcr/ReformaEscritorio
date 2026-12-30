// Foto realista: tracado de raios em WebGPU, numa tela propria por cima da maquete
import * as THREE from 'three/webgpu';
import { WebGPUPathTracer } from 'three-gpu-pathtracer/webgpu';

let R = null, pt = null, copias = new Map();
export async function fotoDisponivel() { try { return !!(navigator.gpu && await navigator.gpu.requestAdapter()); } catch { return false; } }

export async function prepararFoto({ canvas, cena, camera, grupos, ceu, sol, exposicao, luzes, largura, altura, lampada, aoProgresso }) {
  if (!R) {
    const ad = await navigator.gpu.requestAdapter(), L = ad.limits;
    R = new THREE.WebGPURenderer({ canvas, antialias: false, requiredLimits: { maxStorageBufferBindingSize: L.maxStorageBufferBindingSize, maxBufferSize: L.maxBufferSize, maxStorageBuffersPerShaderStage: Math.min(16, L.maxStorageBuffersPerShaderStage) } });
    await R.init(); R.toneMapping = THREE.ACESFilmicToneMapping;
    pt = new WebGPUPathTracer(R); pt.maxBounces = 6; pt.maxTransparentBounces = 12; pt.targetFrameTime = 140; pt.clampIndirect = 6; pt.dynamicLowRes = true;
    pt.addEventListener('progress', e => aoProgresso(e));
  }
  R.setPixelRatio(1); R.setSize(largura, altura, false); R.toneMappingExposure = exposicao;
  const S = new THREE.Scene(); S.background = S.environment = ceu;
  const mat = m => { let c = copias.get(m); if (!c) { c = m.isMeshPhysicalMaterial ? new THREE.MeshPhysicalMaterial() : new THREE.MeshStandardMaterial(); c.copy(m); copias.set(m, c); } if (m.name === 'emissor') { c.emissive.copy(m.emissive); c.emissiveIntensity = luzes ? lampada : 0; } return c; };
  cena.updateMatrixWorld(true);
  cena.traverseVisible(o => { if (!o.isMesh || !o.material.isMeshStandardMaterial) return; const n = new THREE.Mesh(o.geometry, mat(o.material)); n.matrixAutoUpdate = false; n.matrix.copy(o.matrixWorld); n.matrixWorld.copy(o.matrixWorld); if (/vidro/.test(o.material.name)) n.visibleToShadowRays = false; S.add(n); });
  if (sol.visible) { const d = new THREE.DirectionalLight(sol.color.clone(), sol.intensity); d.position.copy(sol.position); S.add(d, d.target); }
  S.updateMatrixWorld(true); const c = camera.clone(); c.updateProjectionMatrix(); c.updateMatrixWorld(true);
  await pt.setScene(S, c);
}
export const amostrar = () => { pt.renderSample(); return pt; };
export const contar = () => pt.getSampleCountsAsync();
