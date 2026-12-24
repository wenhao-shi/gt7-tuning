import * as THREE from "three";
import { wireOf, type SpringSpec } from "./law.ts";

const SEG = 26, RAD = 12;
/**
 * 螺旋弹簧，钢丝直径由刚度算出。set(len) 改变长度时只移动钢丝中心，
 * 截面始终是圆的；两端各有一圈并紧，不参与伸缩。
 */
export function buildSpring(spec: SpringSpec, k: number) {
  const d = wireOf(spec, k), R = (spec.id + d) / 2, n = spec.turns, N = n * SEG;
  const pos = new Float32Array((N + 1) * RAD * 3), nor = new Float32Array(pos.length);
  const idx: number[] = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < RAD; j++) {
    const m = (j + 1) % RAD, a = i * RAD, b = a + RAD;
    idx.push(a + j, a + m, b + j, a + m, b + m, b + j);
  }
  for (let j = 1; j < RAD - 1; j++) idx.push(0, j + 1, j, N * RAD, N * RAD + j, N * RAD + j + 1);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute("normal", new THREE.BufferAttribute(nor, 3).setUsage(THREE.DynamicDrawUsage));
  g.setIndex(idx);
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.15, 0), 0.4);
  let last = -1;
  const set = (len: number) => {
    if (Math.abs(len - last) < 1e-6) return;
    last = len;
    // 端圈略微压进弹簧座（sink），画面上不留缝。中心从 0.5d 爬到 d 多一点；中间 n-2 圈平分剩余高度
    const end = 1.02 * d, sink = 0.0008, y0 = d / 2 - sink, free = Math.max(len - d + 2 * sink - 2 * end, (n - 2) * d * 0.98) / (n - 2);
    for (let i = 0; i <= N; i++) {
      const t = i / SEG, a = t * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      const y = y0 + (t < 1 ? t * end : t > n - 1 ? end + (n - 2) * free + (t - n + 1) * end : end + (t - 1) * free);
      const rise = (t < 1 || t > n - 1 ? end : free) / (2 * Math.PI * R), h = Math.hypot(1, rise);
      for (let j = 0; j < RAD; j++) {
        const b = (j / RAD) * Math.PI * 2, u = Math.cos(b), v = Math.sin(b), o = (i * RAD + j) * 3;
        // 截面内的两个方向：径向，和垂直于钢丝走向的方向
        const nx = u * c + (v * s * rise) / h, ny = v / h, nz = u * s - (v * c * rise) / h;
        nor.set([nx, ny, nz], o);
        pos.set([R * c + (nx * d) / 2, y + (ny * d) / 2, R * s + (nz * d) / 2], o);
      }
    }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
  };
  return { g, set, wire: d };
}
