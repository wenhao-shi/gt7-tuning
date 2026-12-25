import * as THREE from "three";
import { once } from "../parts/shape.ts";
import { ARCH } from "./body-shape.ts";
import { AXLE_Z } from "./linkage.ts";

/*
 * 车身的玻璃：一整块透明的厚玻璃，折弯背后的画面，只在边缘和高光处反光。
 *
 * three 自带的透射材质要把整个场景多画一遍。这里直接读已经画好的那张画面（behind），省掉那一遍，折射也是全分辨率。
 * 所以玻璃必须最后画，放在 GLASS_LAYER 层，由 ui/scene/Render.tsx 控制顺序。
 */
export const GLASS_LAYER = 1;
export const glassInput = {
  /** 不含玻璃的画面 */
  behind: { value: null as THREE.Texture | null },
  /** 四周的灯 */
  around: { value: null as THREE.Texture | null },
};
/** 车身的反光最亮到多少。正在讲的零件是 1 左右的红，光晕从 0.6 开始，都比它高得多 */
const LINE = 0.42;
const near = Object.values(AXLE_Z).map((z) => `length(vHere.yz - vec2(${ARCH.y.toFixed(4)}, ${z.toFixed(4)})) < ${ARCH.r}`).join(" || ");

/** thick 是玻璃多厚 m；split 是折射把颜色分开多少；cut 挖掉轮拱；small 是又细又小的零件，整圈边缘都亮一点才看得出形状；simple 不折射，只画反光，给手机用 */
function glassMaterial({ thick, split = 0, cut = false, simple = false, small = false, edge = 0.075 }: { thick: number; small?: boolean; edge?: number; split?: number; cut?: boolean; simple?: boolean }) {
  return new THREE.ShaderMaterial({
    uniforms: glassInput, toneMapped: false,
    ...(simple && { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
    vertexShader: /* glsl */ `
      varying vec3 vHere; centroid varying vec3 vWorld; centroid varying vec3 vN;
      void main() {
        vHere = position;
        vec4 w = modelMatrix * vec4(position, 1.);
        vWorld = w.xyz; vN = mat3(modelMatrix) * normal;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D behind; uniform samplerCube around;
      varying vec3 vHere; centroid varying vec3 vWorld; centroid varying vec3 vN;
      uniform mat4 projectionMatrix;
      vec2 seen(vec3 v, vec3 n, float ior) {
        vec4 p = projectionMatrix * viewMatrix * vec4(vWorld + refract(-v, n, 1. / ior) * ${thick.toFixed(4)}, 1.);
        return p.xy / p.w * .5 + .5;
      }
      void main() {
        ${cut ? `if (abs(vHere.x) > ${ARCH.x} && (${near})) discard;` : ""}
        vec3 v = normalize(cameraPosition - vWorld), n = normalize(vN);
        vec3 turn = fwidth(vN);
        float facing = clamp(dot(n, v), 0., 1.), shine = .018 + .432 * pow(1. - facing, 5.);
        vec3 r = reflect(-v, n), e = textureCube(around, vec3(-r.x, r.yz)).rgb;
        // 只有灯带留下亮线。暗的环境光只在最边缘反射，不然整片玻璃会蒙上一层灰，看着像黑玻璃
        float rim = pow(1. - facing, 5.), lamp = smoothstep(1.5, 5., max(e.r, max(e.g, e.b)));
        // 灯带的亮线：越斜着看越亮，正对着看就淡下去。鼓起来的叶子板上，灯带会绕成一整圈，这样靠近人的半圈消失，只剩顺着车身走的线。
        // 再压到 LINE 以下：车身只交代形状，不能比正在讲的零件亮
        vec3 line = e / (1. + .12 * max(e.r, max(e.g, e.b))) * (.004 + .4 * pow(1. - facing, 3.2));
        line /= 1. + max(line.r, max(line.g, line.b)) / ${LINE.toFixed(2)};
        vec3 light = mix(min(e * shine * rim, vec3(${LINE.toFixed(2)})), line, lamp) + vec3(.75, .87, 1.) * ${edge.toFixed(3)} * rim * rim;
        // 一个像素里就转过一大截的窄边，反光只会断断续续地冒出亮点，所以越窄越淡
        ${small ? "light = min(light, vec3(.5)) + vec3(.14, .155, .175) * pow(1. - facing, 1.5);" : "light /= 1. + 6. * dot(turn, turn);"}
        ${cut ? "light *= smoothstep(.1, .22, vHere.y); // 门槛翻到车底的窄边只剩碎点，讲空力时由 sillLines 画线" : ""}
        ${simple ? "vec3 c = light;" : `
        vec3 back = vec3(texture2D(behind, seen(v, n, ${(1.5 - split).toFixed(4)})).r, texture2D(behind, seen(v, n, 1.5)).g, texture2D(behind, seen(v, n, ${(1.5 + split).toFixed(4)})).b);
        vec3 c = back * vec3(.985, .99, 1.) * (1. - shine) + light;`}
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  });
}
export const glasses = once(() => ({
  full: { hull: glassMaterial({ thick: 0.09, split: 0.028, cut: true }), pane: glassMaterial({ thick: 0.03, edge: 0.22 }), small: glassMaterial({ thick: 0.01, small: true }) },
  simple: { hull: glassMaterial({ thick: 0.09, cut: true, simple: true }), pane: glassMaterial({ thick: 0.03, simple: true }), small: glassMaterial({ thick: 0.01, small: true, simple: true }) },
}));
