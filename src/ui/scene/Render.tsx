import { useEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";
import { GLASS_LAYER, glassInput } from "../../assembly/view.ts";

/*
 * 一帧怎么画：
 * 1. 不透明的零件、霓虹线、路面，画进一张高动态范围的图
 * 2. 玻璃接着画在同一张图上，读第 1 步的结果来折射。整个场景只画这一遍，不像 three 自带的透射要画两遍
 * 3. 把最亮的部分缩小、逐级模糊，得到光晕，叠回去
 * simple（手机）只有第 1 步，直接画到屏幕上，玻璃只有反光。
 */
const quad = "varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0., 1.); }";
const pass = (uniforms: Record<string, THREE.IUniform>, body: string) => new THREE.ShaderMaterial({
  uniforms, vertexShader: quad, depthTest: false, depthWrite: false, toneMapped: false,
  fragmentShader: `varying vec2 u; ${Object.entries(uniforms).map(([k, v]) => `uniform ${v.value instanceof THREE.Vector2 ? "vec2" : typeof v.value === "number" ? "float" : "sampler2D"} ${k};`).join(" ")}\n${body}`,
});
/** 缩小时取 13 个点，亮线移动时光晕不闪 */
const DOWN = `vec3 get(float x, float y) { return texture2D(map, u + vec2(x, y) * px).rgb; }
  vec3 small() {
    vec3 c = get(0., 0.) * .125 + (get(-2., -2.) + get(2., -2.) + get(-2., 2.) + get(2., 2.)) * .03125;
    c += (get(0., -2.) + get(0., 2.) + get(-2., 0.) + get(2., 0.)) * .0625;
    return c + (get(-1., -1.) + get(1., -1.) + get(-1., 1.) + get(1., 1.)) * .125;
  }`;
/** 光晕从第一级（1/4 大小）往下共几级；越大的一级晕得越远 */
const LEVELS = 5, WEIGHT = [1, 0.8, 0.6, 0.4, 0.25];
/** 多亮才有光晕，光晕多强。白色只有一点，鲜艳的颜色加强到 vivid 倍，所以霓虹线自己不必超过 1 */
const BLOOM = { from: 0.6, gain: 0.4, vivid: 6 };

function pipeline() {
  // 11 位浮点就够，读写量是 16 位的一半
  const image = (samples = 0) => new THREE.WebGLRenderTarget(1, 1, { type: THREE.UnsignedInt101111Type, format: THREE.RGBFormat, samples, depthBuffer: samples > 0, generateMipmaps: false });
  const main = image(4), down = Array.from({ length: LEVELS }, () => image()), up = Array.from({ length: LEVELS - 1 }, () => image());
  const input = () => ({ map: { value: null as THREE.Texture | null }, px: { value: new THREE.Vector2() } });
  const pick = pass(input(), `${DOWN} void main() { vec3 c = small(); float l = max(c.r, max(c.g, c.b)); 
    float vivid = (l - min(c.r, min(c.g, c.b))) / max(l, .001);
    gl_FragColor = vec4(c * mix(vec3(1.), c * ${BLOOM.vivid.toFixed(1)}, vivid) * smoothstep(${BLOOM.from}, ${BLOOM.from + 0.3}, l), 1.); }`);
  const shrink = pass(input(), `${DOWN} void main() { gl_FragColor = vec4(small(), 1.); }`);
  const grow = pass({ ...input(), base: { value: null }, k: { value: 1 }, own: { value: 1 } }, `vec3 get(float x, float y) { return texture2D(map, u + vec2(x, y) * px).rgb; }
    void main() {
      vec3 c = get(0., 0.) * .25 + (get(-1., 0.) + get(1., 0.) + get(0., -1.) + get(0., 1.)) * .125 + (get(-1., -1.) + get(1., -1.) + get(-1., 1.) + get(1., 1.)) * .0625;
      gl_FragColor = vec4(texture2D(base, u).rgb * own + c * k, 1.);
    }`);
  // 抖动半级亮度，暗处的渐变不出现一圈圈的台阶；纯黑不抖
  const show = pass({ map: { value: null }, glow: { value: null } }, `void main() {
      vec3 c = texture2D(map, u).rgb + texture2D(glow, u).rgb * ${BLOOM.gain};
      gl_FragColor = linearToOutputTexel(vec4(min(c, 1.), 1.));
      float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5;
      gl_FragColor.rgb += n / 255. * step(.002, max(c.r, max(c.g, c.b)));
    }`);
  const screen = new FullScreenQuad();
  const run = (gl: THREE.WebGLRenderer, m: THREE.ShaderMaterial, to: THREE.WebGLRenderTarget | null) => { screen.material = m; gl.setRenderTarget(to); screen.render(gl); };
  const from = (m: THREE.ShaderMaterial, t: THREE.WebGLRenderTarget) => { m.uniforms.map.value = t.texture; m.uniforms.px.value.set(1 / t.width, 1 / t.height); };
  const size = new THREE.Vector2();
  return {
    render(gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera) {
      gl.getDrawingBufferSize(size);
      if (main.width !== size.x || main.height !== size.y) {
        main.setSize(size.x, size.y);
        down.forEach((t, i) => t.setSize(Math.max(1, size.x >> (i + 2)), Math.max(1, size.y >> (i + 2))));
        up.forEach((t, i) => t.setSize(down[i].width, down[i].height));
      }
      gl.setRenderTarget(main); gl.autoClear = false; gl.clear();
      camera.layers.set(0); gl.render(scene, camera);
      // 上一步结束时，图已经从多重采样缓冲写进 main.texture；接着画的是多重采样缓冲，不会边读边写同一张
      glassInput.behind.value = main.texture;
      camera.layers.set(GLASS_LAYER); scene.matrixWorldAutoUpdate = false; gl.render(scene, camera);
      scene.matrixWorldAutoUpdate = true; camera.layers.set(0);
      from(pick, main); run(gl, pick, down[0]);
      for (let i = 1; i < LEVELS; i++) { from(shrink, down[i - 1]); run(gl, shrink, down[i]); }
      for (let i = LEVELS - 2; i >= 0; i--) {
        const last = i === LEVELS - 2;
        from(grow, last ? down[i + 1] : up[i + 1]);
        grow.uniforms.base.value = down[i].texture; grow.uniforms.own.value = WEIGHT[i]; grow.uniforms.k.value = last ? WEIGHT[i + 1] : 1;
        run(gl, grow, up[i]);
      }
      show.uniforms.map.value = main.texture; show.uniforms.glow.value = up[0].texture;
      run(gl, show, null);
      gl.autoClear = true;
    },
    dispose() { for (const t of [main, ...down, ...up]) t.dispose(); for (const m of [pick, shrink, grow, show]) m.dispose(); screen.dispose(); },
  };
}

/** 四周的灯：几条又细又长的光带，每条在玻璃上变成一条流动的亮线。零件的反光也来自它们 */
function lights() {
  const room = new THREE.Scene();
  const strip = (power: number, at: [number, number, number], turn: [number, number], w: number, h: number, color: THREE.ColorRepresentation = "#fff") => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), toneMapped: false, side: THREE.DoubleSide }));
    m.position.set(...at); m.rotation.set(turn[0], turn[1], 0); room.add(m);
  };
  const flat = Math.PI / 2;
  strip(34, [-1.9, 5, 0], [flat, 0], 0.42, 16); strip(16, [2.6, 5, 0], [flat, 0], 0.3, 16); strip(2.4, [-1.2, 5.02, 0], [flat, 0], 1.6, 16);
  strip(16, [-6, 2.3, 0], [0, flat], 16, 0.26); strip(10, [6, 2.3, 0], [0, flat], 16, 0.26);
  strip(12, [0, 3, -6], [0, 0], 9, 0.3); strip(10, [0, 2.8, 6], [0, 0], 9, 0.3);
  // 地平线上一圈暗光：只有视线很斜时玻璃才反射它，正好勾出轮廓
  for (let q = 0; q < 4; q++) strip(0.85, [Math.sin(q * flat) * 6.5, 1.1, Math.cos(q * flat) * 6.5], [0, q * flat], 13, 1.5);
  return room;
}

export function Render({ simple }: { simple: boolean }) {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    const room = lights(), pmrem = new THREE.PMREMGenerator(gl), soft = pmrem.fromScene(room, 0, 0.1, 50);
    const cube = new THREE.WebGLCubeRenderTarget(1024, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
    new THREE.CubeCamera(0.1, 50, cube).update(gl, room);
    scene.environment = soft.texture; glassInput.around.value = cube.texture;
    pmrem.dispose();
    return () => {
      scene.environment = null; soft.dispose(); cube.dispose();
      room.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); o.material.dispose(); } });
    };
  }, [gl, scene]);
  const pipe = useMemo(() => (simple ? undefined : pipeline()), [simple]);
  useEffect(() => () => pipe?.dispose(), [pipe]);
  useFrame(() => { if (pipe) pipe.render(gl, scene, camera); else gl.render(scene, camera); }, 1);
  return null;
}
