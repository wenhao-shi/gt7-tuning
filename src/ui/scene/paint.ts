import * as THREE from "three";

/** 霓虹颜色，线性，不超过 1：再亮的话，边缘抗锯齿会失效，线就成了锯齿。鲜艳的颜色由 Render.tsx 加强光晕 */
const rgb = (r: number, g: number, b: number) => new THREE.Color().setRGB(r, g, b, THREE.LinearSRGBColorSpace);
export const INK = { a: rgb(0.01, 0.36, 1), b: rgb(1, 0.01, 0.06), warn: rgb(1, 0.42, 0.01), white: rgb(0.88, 0.94, 1), dim: rgb(0.3, 0.34, 0.42) };
export const flat = (color: THREE.Color) => new THREE.MeshBasicMaterial({ color, toneMapped: false, side: THREE.DoubleSide });
export const paint = { a: flat(INK.a), b: flat(INK.b), warn: flat(INK.warn), white: flat(INK.white), dim: flat(INK.dim) };

/** 画出来的光晕，不靠后期：只在线旁边亮，背景始终是黑的。uv.x 是离线多远（−1..1），uv.y 是多亮 */
export const halo = new THREE.ShaderMaterial({
  side: THREE.DoubleSide, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending, toneMapped: false,
  vertexShader: "varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
  fragmentShader: `varying vec2 u; void main() {
    float g = max(0., 1. - abs(u.x));
    gl_FragColor = vec4(vec3(.55, .72, 1.) * (.34 * g * g * g + .1 * g * g) * u.y, 1.);
    #include <colorspace_fragment>
  }`,
});

/** 边攒顶点边出面片 */
export class Sheet {
  private p: number[] = []; private u: number[] = []; private i: number[] = [];
  /** 四个角：左后、右后、左前、右前 */
  quad(...c: (readonly [number, number, number, number?, number?])[]) {
    const b = this.p.length / 3;
    for (const [x, y, z, u = 0, v = 0] of c) { this.p.push(x, y, z); this.u.push(u, v); }
    this.i.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
  }
  build() {
    const g = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(this.p, 3)).setAttribute("uv", new THREE.Float32BufferAttribute(this.u, 2));
    g.setIndex(this.i);
    return g;
  }
}
/** 沿 +y 从 0 到 1 的一条线，宽 w。dashes 是分成几段虚线 */
export function stroke(w: number, dashes = 0) {
  const s = new Sheet(), n = dashes || 1, fill = dashes ? 0.6 : 1;
  for (let k = 0; k < n; k++) { const y0 = k / n, y1 = (k + fill) / n; s.quad([-w / 2, y0, 0], [w / 2, y0, 0], [-w / 2, y1, 0], [w / 2, y1, 0]); }
  return s.build();
}
