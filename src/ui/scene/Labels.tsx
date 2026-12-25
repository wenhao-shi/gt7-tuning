import { useMemo, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { G, type Axle } from "../../engine/index.ts";
import { AXLE_Z, HALF, WHEELS } from "../../assembly/index.ts";
import { useLab } from "../lab.ts";
import { LIFT, N_PER_M, UP } from "./Forces.tsx";
import { BAR_Z, GAUGE } from "./Gauges.tsx";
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
          {item === "ride" && <><span className="text-white/80">{a === "f" ? "前" : "后"}底板离地 </span><b data-b className="text-xl" /><span className="ml-1 text-dim">mm </span><span data-a className="text-[#58a6ff]" /></>}
          <div data-note className="font-semibold text-warn" />
        </div>
      ))}
      <p data-scale className="absolute left-0 top-0 whitespace-nowrap text-[13px] text-white/75 [text-shadow:0_0_3px_#000,0_0_8px_#000] max-sm:text-[11px]" />
    </div>
  );
}

/** 放大了的东西都写出倍数 */
function scaleText(item: string, mode: string) {
  const { by } = live, times = (n: number) => String(Number(n.toFixed(1)));
  return [
    mode === "corner" ? by.roll > 1 && `侧倾放大 ${times(by.roll)} 倍` : by.bounce > 1 && `路面和车的起伏放大 ${times(by.bounce)} 倍`,
    item === "ride" && `车高标线放大 ${GAUGE.ride} 倍`, item === "camber" && `倾角线放大 ${GAUGE.camber} 倍`, item === "toe" && `束角线放大 ${GAUGE.toe} 倍`,
  ].filter(Boolean).join(" · ");
}

/** 每帧把文字放到位、写上数字。放在 Canvas 里，和画面同一帧更新 */
export function LabelSync({ layer, host }: { layer: RefObject<HTMLDivElement | null>; host: HTMLElement | null }) {
  const { camera, size } = useThree(), v = useMemo(() => new THREE.Vector3(), []), said = useRef(new WeakMap<Element, string>());
  /** 字没变就不碰 DOM */
  const write = (e: Element | null, text: string) => { if (e && said.current.get(e) !== text) { said.current.set(e, text); e.textContent = text; } };
  const place = (e: HTMLElement, x: number, y: number) => { e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; };
  useFrame(() => {
    const root = layer.current;
    if (!root) return;
    const { now, by } = live, { item, mode } = useLab.getState(), free = freeOf(host), small = size.width < 640;
    const lim = { x0: free.left + 4, x1: size.width - free.right - 4, y0: free.top + 2, y1: size.height - free.bottom - 24 };
    const screen = (x: number, y: number, z: number) => { v.set(x, y, z).project(camera); return [((v.x + 1) / 2) * size.width, ((1 - v.y) / 2) * size.height] as const; };
    const fit = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(x, hi));
    const wheels = root.querySelectorAll<HTMLElement>("[data-wheel]"), w = small ? 60 : 86, h = small ? 52 : 66, gap = small ? 4 : 10;
    WHEELS.forEach(({ side, axle }, i) => {
      const e = wheels[i], b = now.b.wheels[i], [here] = screen(side * HALF, 0, AXLE_Z[axle]), [other] = screen(-side * HALF, 0, AXLE_Z[axle]), left = here < other;
      let x: number, y: number;
      if (now.mode === "bump") {
        // 放在箭头外侧；旁边放不下就放到箭头脚下
        const at = side * UP.out(side), [cx, cy] = screen(at, by.bounce * now.b.wheels[i].road, AXLE_Z[axle]), reach = (UP.half * camera.projectionMatrix.elements[5] * size.height) / 2 / camera.position.distanceTo(v.set(at, 0, AXLE_Z[axle]));
        x = left ? cx - reach - gap - w : cx + reach + gap; y = left ? cy - h : cy - 30;
        if (x < lim.x0 || x + w > lim.x1) { x = cx - w / 2; y = cy + gap; }
      } else {
        // 先量出圈在屏幕上占了哪里：外侧的字放在圈的上方，内侧的字放在圈的旁边
        const [p, q] = [now.a.wheels[i], now.b.wheels[i]], rx = Math.max(p.gripY, q.gripY) / N_PER_M, rz = Math.max(p.gripX, q.gripX) / N_PER_M;
        const edge = Array.from({ length: 32 }, (_, k) => { const t = (k / 16) * Math.PI; return screen(side * HALF + rx * Math.cos(t), LIFT, AXLE_Z[axle] + rz * Math.sin(t)); });
        // 量角线、方向线也要让开
        const line = item === "camber" ? [-0.3, 0, 0.3].map((dx) => screen(side * HALF + dx, 1.06, AXLE_Z[axle] - 0.37)) : item === "toe" ? [-0.3, -0.6, -0.95].map((dz) => screen(side * HALF, 0.76, AXLE_Z[axle] + dz)) : [];
        const xs = edge.map((o) => o[0]), x0 = Math.min(...xs), x1 = Math.max(...xs);
        if (left) {
          x = fit(x0 - w * 0.55, lim.x0, lim.x1 - w);
          y = Math.min(...[...edge, ...line].filter((o) => o[0] > x - gap && o[0] < x + w + gap).map((o) => o[1]), screen(side * (HALF + rx), 0, AXLE_Z[axle])[1]) - h - gap;
        } else { x = x1 + gap; y = screen(side * HALF, 0, AXLE_Z[axle])[1] - 24; }
      }
      e.style.textAlign = left ? "right" : "left"; e.style.width = `${w}px`;
      place(e, fit(x, lim.x0, lim.x1 - w), fit(y, lim.y0, lim.y1 - h));
      write(e.querySelector("[data-b]"), kg(b.load)); write(e.querySelector("[data-a]"), kg(now.a.wheels[i].load));
      write(e.querySelector("[data-note]"), b.load <= 0 ? "车轮离地" : b.stop > 0 ? "顶到缓冲块" : now.mode === "corner" && now.b.wheels[i].use >= NEAR.from ? "快到极限" : "");
    });
    for (const a of ["f", "r"] as Axle[]) {
      const e = root.querySelector<HTMLElement>(`[data-axle=${a}]`)!, [x, y] = item === "ride" ? screen(0, now.b.ride[a] * GAUGE.ride, BAR_Z[a]) : screen(0, 0, AXLE_Z[a] + (a === "f" ? -1.25 : 1.1));
      place(e, fit(x - 70, lim.x0, lim.x1 - 150), fit(a === "f" ? y + (small ? 22 : 36) : y - (small ? 40 : 60), lim.y0, lim.y1 - 30));
      if (item === "ride") { write(e.querySelector("[data-b]"), (now.b.ride[a] * 1000).toFixed(0)); write(e.querySelector("[data-a]"), (now.a.ride[a] * 1000).toFixed(0)); }
      write(e.querySelector("[data-note]"), now.b.ride[a] <= 0 ? "底板擦地" : "");
    }
    const s = root.querySelector<HTMLElement>("[data-scale]")!;
    write(s, scaleText(item, mode)); place(s, lim.x0 + 8, lim.y1);
  });
  return null;
}
