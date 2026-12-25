import type { Bench, Part, Setting } from "../types.ts";
import { bestAlong, bestLean } from "./best.ts";
import { tyreModel, type TyreSpec } from "./law.ts";

const DEG = Math.PI / 180, deg = (rad: number) => `${(rad / DEG).toFixed(1)}°`, pct = (k: number) => `${(k * 100).toFixed(1)}%`;
/** 画面上把角度放大几倍。外倾有好几度，束角只有零点几度，所以两个倍数不同 */
export const LEAN_SCALE = 4, SLIP_SCALE = 10;
/** 弯中外侧车轮压多重：参考载荷（静止时）的几倍。只为看清曲线，假设 */
export const OUTER = 1.5;

export const tyre = (spec: TyreSpec): Part<"tyre"> => {
  const make = () => tyreModel(spec);
  /** 外倾角：倾斜多少时抓地最好 */
  function camberBench(model: ReturnType<typeof make>, { camber }: Setting<"tyre">): Bench {
    const load = spec.fz0 * OUTER, { grip: best, at, range } = bestLean(model, load), share = (lean: number) => model.gripY(load, lean) / best;
    return {
      tag: { title: `负外倾 ${camber.toFixed(1)}°`, detail: `画面放大 ${LEAN_SCALE} 倍` },
      load: { label: "过弯时车身把外侧车轮带歪", unit: "°", min: 0, max: 3, step: 0.1, start: 1 },
      manual: (lost) => (camber - lost) * DEG,
      hint: { manual: "车身往外倒，外侧车轮也被带着往外倒，调好的外倾角就用掉一些。这辆车弯中大约用掉 1°。看圆点离最高处还有多远。", follow: "弯道外侧那个车轮此刻相对路面斜多少，和回放同步。" },
      note: (lean) => { const lost = (1 - share(lean)) * 100; return lost < 0.05 ? "正好在最好的角度" : `比最好少 ${lost.toFixed(1)}%`; },
      curves: [{ law: share }],
      chart: {
        title: "车轮斜到哪里，过弯抓地最好", caption: "车轮相对路面的倾斜（°），往弯里倒为正；纵轴为过弯抓地占最好时的 %。最好的角度和线有多弯是假设",
        ...(range && { mark: { at, text: `最好 ${deg(at)}` } }),
        x: { name: "车轮斜", min: -3, max: 8, tick: 2, unit: "°", scale: 1 / DEG }, y: { name: "过弯抓地", min: 88, max: 100, tick: 4, unit: "%", scale: 100 },
      },
      facts: [
        { name: "抓地最好的倾斜", value: range ? deg(at) : "不受影响" },
        { name: "只差不到 0.5% 的范围", value: range ? `${deg(range[0])} 到 ${deg(range[1])}` : "不受影响" },
        { name: "车轮完全立直时", value: pct(share(0)) },
        // 直线刹车时车身不侧倾，外倾角原样留在路面上
        { name: "直线刹车时剩下的抓地", value: pct(model.gripX(spec.fz0, camber * DEG) / bestAlong(model, spec.fz0)) },
        { name: "画面里的倾斜放大", value: `${LEAN_SCALE} 倍` },
      ],
    };
  }
  /** 束角：车头正对前方时，车轮已经斜着滚了多少 */
  function toeBench(model: ReturnType<typeof make>, { camber, toe }: Setting<"tyre">): Bench {
    const grip = model.gripY(spec.fz0, camber * DEG), force = (slip: number) => Math.sign(slip) * model.grab(Math.abs(slip)) * grip;
    const side = Math.abs(force(toe * DEG)), way = Math.abs(toe) < 0.005 ? "不内不外" : toe > 0 ? "内束" : "外束";
    return {
      tag: { title: `${way}${way === "不内不外" ? "" : ` ${Math.abs(toe).toFixed(2)}°`}`, detail: `画面放大 ${SLIP_SCALE} 倍` },
      load: { label: "转弯时外侧车轮再斜过去", unit: "°", min: 0, max: 2.5, step: 0.1, start: 0 },
      manual: (more) => (more + toe) * DEG,
      hint: { manual: "拖到 0 是直着开，斜着滚的角度就是束角本身。往右拖，看转弯时再斜一点，力涨得多快。" },
      curves: [{ law: force }],
      chart: {
        title: "斜着滚，就有横着的力", caption: "车轮指向和前进方向差多少（°），朝弯里为正；纵轴为横着的力（kN）",
        x: { name: "斜着滚", min: -1, max: 9, tick: 2, unit: "°", scale: 1 / DEG }, y: { name: "横着的力", min: -2, max: 6, tick: 2, unit: "kN", scale: 1e-3 },
      },
      facts: [
        { name: "直着开时，每个车轮横着的力", value: `${side.toFixed(0)} N` },
        { name: "直着开时，两个车轮合计拖慢", value: `${(2 * side * Math.sin(Math.abs(toe) * DEG)).toFixed(1)} N` },
        { name: "画面里的角度放大", value: `${SLIP_SCALE} 倍` },
      ],
    };
  }
  return {
    model: make,
    bench(_axle, setting) {
      const model = make();
      return { ...camberBench(model, setting), byItem: { toe: toeBench(model, setting) } };
    },
  };
};
