import * as THREE from "three";
import { once } from "./geometry.ts";

const std = (color: string, metalness: number, roughness: number) =>
  new THREE.MeshStandardMaterial({ color, metalness, roughness });

/** 零件一律用中性色；红、蓝、琥珀留给有含义的地方 */
export const M = once(() => ({
  steel: std("#AEB5C1", 0.95, 0.28),
  forged: std("#9BA3B1", 0.85, 0.42),
  cast: std("#767E8D", 0.75, 0.6),
  painted: std("#343B49", 0.35, 0.48),
  zinc: std("#D9DEE7", 0.95, 0.22),
  spring: std("#C3C9D4", 0.55, 0.32),
  rubber: std("#15181D", 0, 0.86),
  disc: std("#B4BAC5", 0.95, 0.34),
  caliper: std("#4A5264", 0.55, 0.38),
  mark: std("#7C8596", 0, 0.8),
}));
export type MaterialId = keyof ReturnType<typeof M>;

/**
 * 正在讲的零件：自己发光，但仍看得出形状。蓝色看起来比红色暗，所以给得更亮。
 * 试验台的辉光只晕开鲜艳的颜色，中性色的零件再亮也不会发光。用完要 dispose
 */
export function glow(color: string, more: THREE.MeshStandardMaterialParameters = {}): THREE.MeshStandardMaterial {
  const c = new THREE.Color(color);
  return new THREE.MeshStandardMaterial({ color, emissive: c, emissiveIntensity: c.b > c.r ? 0.5 : 0.42, roughness: 0.5, metalness: 0, envMapIntensity: 0.35, ...more });
}

/** 透明外壳：只有边缘亮，里面的零件看得清。颜色是中性的，不表示任何含义 */
export const clear = once(() => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide,
  vertexShader: "varying vec3 n, e; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); n = normalMatrix * normal; e = -p.xyz; gl_Position = projectionMatrix * p; }",
  fragmentShader: "varying vec3 n, e; void main() { float k = 1.0 - abs(dot(normalize(n), normalize(e))); gl_FragColor = vec4(vec3(0.62, 0.68, 0.8), 0.045 + 0.5 * k * k * k); }",
}));
