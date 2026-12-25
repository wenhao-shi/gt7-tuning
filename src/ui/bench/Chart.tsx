import { useLayoutEffect, useRef, useState } from "react";
import type { Axle } from "../../engine/index.ts";
import type { Bench, PartId } from "../../parts/index.ts";
import { minus } from "../words.ts";
import { benchFor, NAME, readNow, useTick, type Which } from "./state.ts";

const L = 38, R = 10, T = 14, B = 20, N = 180;
const SIDES: Which[] = ["a", "b"];
const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);
const ticks = (lo: number, hi: number, d: number) => { const out: number[] = []; for (let v = Math.ceil(lo / d - 1e-9) * d; v <= hi + 1e-9; v += d) out.push(Number(v.toFixed(6))); return out; };

/** 数字挤不下就隔几格写一个 */
const thin = (all: number[], d: number, room: number) => { const wide = Math.max(...all.map((v) => String(v).length)) * 6.5 + 8, n = Math.ceil(wide / room); return all.filter((v) => Math.round(v / d) % n === 0); };

/** 受力规律图：所有曲线，加上两个跟着台架走的圆点。蓝色虚线是原始，红色实线是改后 */
export function Chart({ part, axle, a, b, wide }: { part: PartId; axle: Axle; a: Bench; b: Bench; wide: boolean }) {
  // 按实际宽度画，字才不会跟着图一起缩放
  const box = useRef<HTMLElement>(null), [W, setW] = useState(300), H = Math.round(clamp(W * 0.66, 190, 260));
  useLayoutEffect(() => {
    const watch = new ResizeObserver(() => setW(Math.max(200, Math.round(box.current!.clientWidth))));
    watch.observe(box.current!);
    return () => watch.disconnect();
  }, []);
  const { chart } = b, { x: X, y: Y } = (wide && b.wide) || chart, x0 = X.min ?? 0, y0 = Y.min ?? 0, dots = useRef<Partial<Record<Which, SVGCircleElement | null>>>({});
  const x = (v: number) => L + ((v - x0) / (X.max - x0)) * (W - L - R), y = (v: number) => H - B - ((v - y0) / (Y.max - y0)) * (H - T - B);
  // 只有单向的图：防倾杆往哪边扭都一样，圆点取大小
  const put = (v: number, lo: number, hi: number) => clamp(lo < 0 ? v : Math.abs(v), lo, hi);
  useTick(() => SIDES.forEach((k) => {
    const p = readNow(k, part, axle), d = dots.current[k];
    d?.setAttribute("cx", x(put(p.x * X.scale, x0, X.max)).toFixed(1));
    d?.setAttribute("cy", y(put(p.force * Y.scale, y0, Y.max)).toFixed(1));
  }));
  const path = (law: (v: number) => number) => {
    let d = "", on = false;
    for (let i = 0; i <= N; i++) {
      const vx = x0 + (i / N) * (X.max - x0), vy = law(vx / X.scale) * Y.scale;
      if (Number.isNaN(vy)) { on = false; continue; }
      // 远远超出图框的点拉回来一些，剩下的由 clipPath 截掉
      d += `${on ? "L" : "M"}${x(vx).toFixed(1)},${y(clamp(vy, y0 - 3 * (Y.max - y0), Y.max + 3 * (Y.max - y0))).toFixed(1)}`; on = true;
    }
    return d;
  };
  /** 曲线的名字写在它在图框里的最右端 */
  const end = (law: (v: number) => number) => {
    for (let i = N; i >= 0; i--) { const vx = x0 + (i / N) * (X.max - x0), vy = law(vx / X.scale) * Y.scale; if (vy >= y0 && vy <= Y.max) return { x: x(vx), y: y(vy) }; }
  };
  /** 每条线的名字放哪里。右边写不下就靠右写在线的上方；两个名字挨得太近，后一个再往上挪一行 */
  const names: { name: string; x: number; y: number; from: number; to: number; out: boolean }[] = [];
  // 从最低的线排起，名字的上下顺序才和线一致
  for (const { c, p } of b.curves.map((c) => ({ c, p: c.name ? end(c.law) : undefined })).sort((m, n) => (n.p?.y ?? 0) - (m.p?.y ?? 0))) {
    if (!p) continue;
    const wide = c.name!.length * 11, out = p.x + 3 + wide > W, from = out ? W - wide : p.x + 3, at = { name: c.name!, x: out ? W : p.x + 3, y: Math.max(10, p.y - (out ? 9 : 4)), from, to: from + wide, out };
    for (let hit; (hit = names.find((n) => Math.abs(n.y - at.y) < 12 && n.from < at.to && at.from < n.to)); ) at.y = hit.y - 13;
    names.push(at);
  }
  return (
    <figure className="bench-chart" ref={box}>
      <figcaption>{chart.title}</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${chart.caption}。${NAME.a} ${a.tag.title}，${NAME.b} ${b.tag.title}`}>
        <clipPath id="bench-frame"><rect x={L} y={T - 2} width={W - L - R} height={H - T - B + 4} /></clipPath>
        {ticks(y0, Y.max, Y.tick).map((v) => (
          <g key={v}><line x1={L} x2={W - R} y1={y(v)} y2={y(v)} data-zero={v === 0 || undefined} /><text x={L - 6} y={y(v) + 3.5} textAnchor="end">{minus(String(v))}</text></g>
        ))}
        {thin(ticks(x0, X.max, X.tick), X.tick, x(x0 + X.tick) - L).map((v) => <text key={v} x={x(v)} y={H - B + 15} textAnchor="middle">{minus(String(v))}</text>)}
        {x0 < 0 && <line x1={x(0)} x2={x(0)} y1={T} y2={H - B} data-zero />}
        {chart.sides && <><text x={x(x0 / 2)} y={T - 4} textAnchor="middle">{chart.sides[0]}</text><text x={x(X.max / 2)} y={T - 4} textAnchor="middle">{chart.sides[1]}</text></>}
        {chart.mark && (() => { const at = x(chart.mark.at * X.scale); return <><line x1={at} x2={at} y1={T} y2={H - B} data-mark /><text x={at + 5} y={H - B - 6} className="bench-name">{chart.mark.text}</text></>; })()}
        <g clipPath="url(#bench-frame)">
          {SIDES.flatMap((k) => { const { curves } = k === "a" ? a : b; return curves.map((c, i) => <path key={k + i} d={path(c.law)} data-which={k} data-main={i === 0 || undefined} />); })}
        </g>
        {names.map((n) => <text key={n.name} x={n.x} y={n.y} textAnchor={n.out ? "end" : "start"} className="bench-name">{n.name}</text>)}
        {SIDES.map((k) => <circle key={k} ref={(n) => { dots.current[k] = n; }} r="5" data-which={k} />)}
      </svg>
      <p>{chart.caption}</p>
    </figure>
  );
}

/** 有固定档位的零件：每一档的数值 */
export function Steps({ a, b }: { a: Bench; b: Bench }) {
  if (!a.steps || !b.steps) return null;
  const { list, at: now, title } = b.steps, was = a.steps.at, most = Math.max(...list.map((s) => s.value));
  return (
    <section className="bench-steps">
      <h3>{title}</h3>
      <ol>
        {list.map(({ name, value }, i) => (
          <li key={name} data-which={i === now ? "b" : i === was ? "a" : undefined} aria-label={`${name}：${value.toFixed(0)}${i === was ? "，原始" : ""}${i === now ? "，改后" : ""}`}>
            <span>{value.toFixed(0)}</span><i style={{ height: `${(value / most) * 62}%` }} /><span>{name}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
