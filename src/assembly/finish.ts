import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { C, M, once, type MaterialId } from "../parts/shape.ts";

/*
 * 一起动的零件合成一个网格，画面才跑得动：几百个网格变成几十个。
 * 颜色、金属感、粗糙度写在顶点上，所以不同材料的零件也能合在一起。
 */
export interface Piece { geo: THREE.BufferGeometry; mat: MaterialId; at?: THREE.Matrix4 }

/** 顶点上的颜色按 sRGB 存：深色用 8 位才够细 */
function tinted({ geo, mat, at }: Piece): THREE.BufferGeometry {
  const m = M()[mat], flat = geo.index ? geo.toNonIndexed() : geo, n = flat.attributes.position.count, g = new THREE.BufferGeometry();
  g.setAttribute("position", flat.attributes.position.clone()); g.setAttribute("normal", flat.attributes.normal.clone());
  if (at) g.applyMatrix4(at);
  const c = m.color.getRGB({ r: 0, g: 0, b: 0 }, THREE.SRGBColorSpace);
  const tint = new Uint8Array(n * 4), rough = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) { tint.set([c.r * 255, c.g * 255, c.b * 255, m.metalness * 255], i * 4); rough[i * 4] = m.roughness * 255; }
  g.setAttribute("aTint", new THREE.BufferAttribute(tint, 4, true)); g.setAttribute("aRough", new THREE.BufferAttribute(rough, 4, true));
  return g;
}
export const join = (pieces: Piece[]) => mergeGeometries(pieces.map(tinted))!;

/** 平时的样子：中性色，颜色从顶点读 */
export const plain = once(() => {
  const m = new THREE.MeshStandardMaterial();
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("void main() {", "attribute vec4 aTint; attribute vec4 aRough; varying vec4 vTint; varying float vRough;\nvoid main() {\n vTint = vec4(pow(aTint.rgb, vec3(2.2)), aTint.a); vRough = aRough.x;");
    s.fragmentShader = s.fragmentShader.replace("void main() {", "varying vec4 vTint; varying float vRough;\nvoid main() {")
      .replace("#include <color_fragment>", "diffuseColor.rgb = vTint.rgb;")
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = vRough;")
      .replace("#include <metalnessmap_fragment>", "float metalnessFactor = vTint.a;");
  };
  return m;
});
/** 正在讲的零件：红，朝外的边更亮，看得出形状 */
const glowing = (color: string, base: number, rim: number) => once(() => {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.4, metalness: 0.1 });
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>",
      `{ float edge = pow(1. - abs(dot(normal, normalize(vViewPosition))), 2.); totalEmissiveRadiance = vec3(1., .012, .04) * (${base.toFixed(2)} + ${rim.toFixed(2)} * edge); }`);
  };
  m.customProgramCacheKey = () => `glow${base}/${rim}`;
  return m;
});
export const glow = glowing(C.b, 0.06, 0.32);
/** 轮胎又大又圆，整个亮起来会盖住别的，只亮边 */
const glowTyre = glowing("#30060E", 0.03, 1.3);
/** 前唇和尾翼的玻璃太薄，斜着看断断续续，用一条很暗的细线描出轮廓 */
export const outline = once(() => new THREE.MeshBasicMaterial({ color: new THREE.Color(0.1, 0.115, 0.135), toneMapped: false }));
/** 细线：比零件亮得多，看着像灯管 */
export const lit = once(() => new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.01, 0.06), toneMapped: false }));
/** 发动机、变速箱、配重是大块：底色压暗，光晕才不会糊成一团 */
const glowBlock = glowing("#8A1024", 0.42, 0.9);
/** 这个零件正在讲时用哪种红 */
export const glowOf = (part?: string) => (part === "tyre" ? glowTyre() : part === "engine" || part === "gearbox" || part === "ballast" ? glowBlock() : glow());
