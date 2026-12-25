import { useMemo, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { G, type Axle } from "../../engine/index.ts";
import { AXLE_Z, floorEdge, HALF, WHEELS } from "../../assembly/index.ts";
import { useLab } from "../lab.ts";
import { LIFT, N_PER_M, N_PER_M_UP, UP } from "./Forces.tsx";
import { BAR_X, BAR_Z, GAUGE } from "./Gauges.tsx";
import { live, NEAR } from "./live.ts";
import { freeOf } from "./View.tsx";

/** 过弯都是左弯，左边是内侧 */
const NAMES = { corner: ["内侧前轮", "外侧前轮", "内侧后轮", "外侧后轮"], bump: ["左前轮", "右前轮", "左后轮", "右后轮"] };
const kg = (n: number) => String(Math.round(n / G));

/** 画在三维画面上面的文字。数字每帧直接写进 DOM，不经过 React */
export function Labels({ layer }: { layer: RefObject<HTMLDivElement | null> }) {
  const mode = useLab((s) => s.mode), item = useLab((s) => s.item);
  return (
    <div ref={layer} className="pointer-events-none absolute inset-0 overflow-hidden" data-scene-labels>
      {WHEELS.map((_, i) => (
        <div key={i} data-wheel className="absolute left-0 top-0 whitespace-nowrap leading-tight will-change-transform [text-shadow:0_0_3px_#000,0_0_12px_#000]">
          <div className="text-[13px] text-white/80 max-sm:text-[11px]">{NAMES[mode][i]}</div>
          <div><b data-b className="text-[28px] font-[650] leading-none max-sm:text-lg" /><span className="ml-1 text-[13px] text-dim">kg</span></div>
          <div data-a className="text-[15px] text-[#58a6ff] max-sm:text-xs" />
          <div data-note className="text-[13px] font-semibold text-warn" />
        </div>
      ))}
      {(["f", "r"] as const).map((a) => (
        <div key={a} data-axle={a} className="absolute left-0 top-0 whitespace-nowrap text-[13px] [text-shadow:0_0_3px_#000,0_0_12px_#000]">
          {item === "ride" && <><span className="text-white/80">{a === "f" ? "前" : "后"}底板<span className="max-sm:hidden">离地</span> </span><b data-b className="text-xl" /><span className="ml-1 text-dim">mm </span><span data-a className="text-[#58a6ff]" /></>}
          <div data-note className="font-semibold text-warn" />
        </div>
      ))}
      {item === "ride" && <div data-edge className="absolute left-0 top-0 whitespace-pre leading-tight text-[13px] font-semibold text-warn [text-shadow:0_0_3px_#000,0_0_12px_#000]" />}
      <p data-scale className="absolute left-0 top-0 whitespace-nowrap text-[13px] text-white/75 [text-shadow:0_0_3px_#000,0_0_8px_#000] max-sm:text-[11px]" />
    </div>
  );
}

type P = readonly [x: number, y: number];
type Box = readonly [x0: number, y0: number, x1: number, y1: number];
const bounds = (p: P[]): Box => { const x = p.map((o) => o[0]), y = p.map((o) => o[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
/** 放大了的东西都写出倍数 */
function scaleText(item: string, mode: string) {
  const { by } = live, times = (n: number) => String(Number(n.toFixed(1)));
  return [
    item === "ride" ? "车身按真实比例" : mode === "corner" ? by.roll > 1 && `侧倾放大 ${times(by.roll)} 倍${item === "aero" ? "，前唇和车底的边会画到路面下面" : ""}` : by.bounce > 1 && `路面和车的起伏放大 ${times(by.bounce)} 倍`,
    (item === "camber" || item === "toe") && "车轮按真实角度", item === "ballast" && "配重放在重心的高度算，画在底板上只是示意",
    item === "ride" && `车高标线放大 ${GAUGE.ride} 倍`, item === "camber" && `倾角线放大 ${GAUGE.camber} 倍`, item === "toe" && `束角线放大 ${GAUGE.toe} 倍`,
  ].filter(Boolean).join(" · ");
}

/** 每帧把文字放到位、写上数字。放在 Canvas 里，和画面同一帧更新 */
export function LabelSync({ layer, host }: { layer: RefObject<HTMLDivElement | null>; host: HTMLElement | null }) {
  const { camera, size } = useThree(), v = useMemo(() => new THREE.Vector3(), []), said = useRef(new WeakMap<Element, string>()), chosen = useRef(new WeakMap<Element, number>());
  /** 字没变就不碰 DOM */
  const write = (e: Element | null, text: string) => { if (e && said.current.get(e) !== text) { said.current.set(e, text); e.textContent = text; } };
  const place = (e: HTMLElement, x: number, y: number) => { e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; };
  useFrame(() => {
    const root = layer.current;
    if (!root) return;
    const { now, by } = live, { item, mode } = useLab.getState(), free = freeOf(host), small = size.width < 640;
    const lim = { x0: free.left + 4, x1: size.width - free.right - 4, y0: free.top + 2, y1: size.height - free.bottom - 30 };
    const screen = (x: number, y: number, z: number) => { v.set(x, y, z).project(camera); return [((v.x + 1) / 2) * size.width, ((1 - v.y) / 2) * size.height] as P; };
    const fit = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(x, hi));
    const wheels = root.querySelectorAll<HTMLElement>("[data-wheel]"), w = small ? 60 : 86, h = small ? 52 : 66, gap = small ? 4 : 10;
    const taken: Box[] = [], busy: P[] = [];
    // 先把不能挡住的东西都投到屏幕上：圈或箭头、量角线、方向线、车高标线、尾翼
    const spots = WHEELS.map(({ side, axle }, i) => {
      const z = AXLE_Z[axle], own: P[] = [];
      let box: Box;
      if (now.mode === "bump") {
        const at = side * UP.out(side), road = by.bounce * now.b.wheels[i].road, long = Math.max(now.a.wheels[i].load, now.b.wheels[i].load) / N_PER_M_UP;
        const [cx, cy] = screen(at, road, z), top = screen(at, road + long, z)[1], reach = (UP.half * camera.projectionMatrix.elements[5] * size.height) / 2 / camera.position.distanceTo(v.set(at, 0, z));
        for (let k = 0; k <= 8; k++) for (const x of [-reach, 0, reach]) own.push([cx + x, cy + ((top - cy) * k) / 8]);
        box = [cx - reach, Math.min(cy, top), cx + reach, Math.max(cy, top)];
      } else {
        const [p, q] = [now.a.wheels[i], now.b.wheels[i]], rx = Math.max(p.gripY, q.gripY) / N_PER_M, rz = Math.max(p.gripX, q.gripX) / N_PER_M;
        for (const r of [1, 0.7]) for (let k = 0; k < 32; k++) { const t = (k / 16) * Math.PI; own.push(screen(side * HALF + r * rx * Math.cos(t), LIFT, z + r * rz * Math.sin(t))); }
        box = bounds(own);
      }
      if (item === "camber") for (const dx of [-0.3, 0, 0.3]) for (const y of [0.35, 0.7, 1.06]) own.push(screen(side * HALF + dx * (y / 1.06), y, z - 0.37));
      if (item === "toe") for (const dz of [-0.3, -0.6, -0.95]) own.push(screen(side * HALF, 0.76, z + dz));
      busy.push(...own);
      const left = screen(side * HALF, 0, z)[0] < screen(-side * HALF, 0, z)[0], foot = screen(side * HALF, 0, z);
      return { box, left, foot, own };
    });
    if (item === "ride") for (const a of ["f", "r"] as Axle[]) for (let k = -4; k <= 4; k++) busy.push(screen((BAR_X * k) / 4, now.b.ride[a] * GAUGE.ride, BAR_Z[a]));
    if (item === "ride") for (let k = -4; k <= 4; k++) { busy.push(screen(k * 0.22, 1.3, 2.1)); if (Math.abs(k) === 2) for (const y of [0.95, 1.12]) busy.push(screen(k * 0.16, y, 1.85)); }
    /** 从几个位置里挑一个最不挡东西的。离现在的位置差不多好就不换，播放和转车时字不会跳来跳去 */
    const settle = (e: Element, wide: number, high: number, options: P[]) => {
      const was = chosen.current.get(e);
      let best = 0, least = Infinity, at: P = [0, 0];
      options.forEach(([ox, oy], k) => {
        const x = fit(ox, lim.x0, lim.x1 - wide), y = fit(oy, lim.y0, lim.y1 - high), near = gap / 2;
        let cost = k * 0.6 - (k === was ? 3 : 0) + (Math.abs(x - ox) + Math.abs(y - oy)) * 0.02;
        for (const [px, py] of busy) if (px > x - near && px < x + wide + near && py > y - near && py < y + high + near) cost += 1;
        for (const t of taken) if (x < t[2] + near && x + wide > t[0] - near && y < t[3] + near && y + high > t[1] - near) cost += 40;
        if (cost < least) { least = cost; best = k; at = [x, y]; }
      });
      chosen.current.set(e, best); taken.push([at[0], at[1], at[0] + wide, at[1] + high]);
      return { x: at[0], y: at[1] };
    };
    WHEELS.forEach((_, i) => {
      const e = wheels[i], b = now.b.wheels[i], { box: [x0, y0, x1, y1], left, foot, own } = spots[i], mid = (x0 + x1) / 2 - w / 2;
      let options: P[];
      if (now.mode === "bump") {
        const out: P = [left ? x0 - gap - w : x1 + gap, left ? y1 - h : y1 - 30], other: P = [left ? x1 + gap : x0 - gap - w, y1 - h];
        options = [out, [mid, y1 + gap], other, [mid, y0 - gap - h]];
      } else {
        // 外侧的字放在圈的上方，内侧的字放在圈的旁边
        const x = fit(x0 - w * 0.55, lim.x0, lim.x1 - w), above = Math.min(...own.filter((o) => o[0] > x - gap && o[0] < x + w + gap).map((o) => o[1]), y1) - h - gap;
        const beside: P[] = [[x1 + gap, foot[1] - 24], [x0 - gap - w, foot[1] - 24]];
        options = left ? [[x, above], beside[1], [mid, y1 + gap], beside[0], [mid, y0 - gap - h]] : [beside[0], [mid, y1 + gap], beside[1], [x1 - w * 0.45, y0 - gap - h], [mid, y0 - gap - h]];
      }
      const at = settle(e, w, h, options), flush = at.x + w / 2 < (x0 + x1) / 2;
      e.style.textAlign = flush ? "right" : "left"; e.style.width = `${w}px`;
      place(e, at.x, at.y);
      write(e.querySelector("[data-b]"), kg(b.load)); write(e.querySelector("[data-a]"), kg(now.a.wheels[i].load));
      const note = b.load <= 0 ? "车轮离地" : b.stop > 0 ? "顶到缓冲块" : now.mode === "corner" && now.b.wheels[i].use >= NEAR.from ? "快到极限" : "";
      write(e.querySelector("[data-note]"), note);
      if (note) taken.push([at.x, at.y + h, at.x + w, at.y + h + 16]); // 多出来的这一行也占地方
    });
    for (const a of ["f", "r"] as Axle[]) {
      const e = root.querySelector<HTMLElement>(`[data-axle=${a}]`)!, touch = now.b.ride[a] <= 0;
      if (item === "ride") {
        const y = now.b.ride[a] * GAUGE.ride, wide = small ? 112 : 170, high = (small ? 20 : 26) + (touch ? 18 : 0), step = small ? 6 : 12;
        const ends = [-1, 1].map((s) => screen(s * BAR_X, y, BAR_Z[a])).sort((p, q) => p[0] - q[0]), [cx] = screen(0, y, BAR_Z[a]);
        /** 横杆是斜的：按字实际占的那一段算，字刚好在杆的上面或下面 */
        const bar = (x: number) => { const [p, q] = ends, t = q[0] - p[0] < 1 ? 0.5 : Math.min(1, Math.max(0, (x - p[0]) / (q[0] - p[0]))); return p[1] + (q[1] - p[1]) * t; };
        const along = (ox: number, up: boolean): P => { const x = fit(ox, lim.x0, lim.x1 - wide), y = [bar(x), bar(x + wide)]; return [x, up ? Math.min(...y) - high - step : Math.max(...y) + step]; };
        const right: P = [ends[1][0] + step, ends[1][1] - high / 2], left: P = [ends[0][0] - wide - step, ends[0][1] - high / 2], up = a === "r";
        const at = settle(e, wide, high, [along(up ? cx : ends[0][0], up), along(cx - wide / 2, up), along(cx - wide / 2, !up), along(ends[1][0] - wide, up), along(ends[1][0] - wide, !up), along(ends[0][0], !up), right, left]);
        place(e, at.x, at.y);
        write(e.querySelector("[data-b]"), (now.b.ride[a] * 1000).toFixed(0)); write(e.querySelector("[data-a]"), (now.a.ride[a] * 1000).toFixed(0));
      } else if (touch) {
        const [x, y] = screen(0, 0, AXLE_Z[a] + (a === "f" ? -1.25 : 1.1)), at = settle(e, 60, 20, [[x - 30, y + 12], [x - 30, y - 42]]);
        place(e, at.x, at.y);
      }
      write(e.querySelector("[data-note]"), touch ? "底板擦地" : "");
    }
    const edge = root.querySelector<HTMLElement>("[data-edge]");
    if (edge) {
      const low = floorEdge(live.b), under = low.y < 0;
      if (under) { const [x, y] = screen(low.x, 0, low.z), wide = 160, at = settle(edge, wide, 36, [[x - wide / 2, y + 12], [x + 14, y - 16], [x - wide - 14, y - 16], [x - wide / 2, y - 52]]); place(edge, at.x, at.y); }
      write(edge, under ? "底板的边低于路面\n计算只看轴正中，没有算它" : "");
    }
    const s = root.querySelector<HTMLElement>("[data-scale]")!;
    write(s, scaleText(item, mode)); place(s, lim.x0 + 8, lim.y1 + 6);
  });
  return null;
}
