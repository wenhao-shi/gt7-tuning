import { createContext, createElement, useContext, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { BOOK } from "../book.ts";
import { At } from "./Beside.tsx";
import { glyph } from "./glyph.ts";
import { Room } from "./room.tsx";

/*
 * 画定义图用的几样东西。属性可以写成 (t) => 值：t 是读到第几段（kit/scrub.ts），滚动时直接写进 DOM，不重新渲染。
 * 整张图画在一个固定的格子里再缩放；字和线不跟着缩，手机上也看得清。
 */
export type Live<T> = T | ((t: number) => T);
export type P2 = [number, number];
const now = <T,>(x: Live<T>, t: number) => (typeof x === "function" ? (x as (t: number) => T)(t) : x);
/** 格子里的一格是屏幕上几个像素 */
const Scale = createContext(1);
export const usePx = () => 1 / useContext(Scale);

/** 一个 SVG 元素，属性可以跟着 t 走。只用 React 和 SVG 名字相同的属性：d、transform、opacity、x、y…… */
export function A({ as = "path", children, ...attrs }: { as?: string; children?: ReactNode; className?: string; [name: string]: unknown }) {
  const at = useContext(At), el = useRef<SVGElement>(null), last = useRef(attrs); last.current = attrs;
  useLayoutEffect(() => {
    const draw = (t: number) => { for (const [k, v] of Object.entries(last.current)) if (typeof v === "function") el.current!.setAttribute(k, String(v(t))); };
    draw(at.t); return at.on(draw);
  }, [at]);
  return createElement(as, { ...Object.fromEntries(Object.entries(attrs).map(([k, v]) => [k, now(v, at.t)])), ref: el }, children);
}

/** 画布，w × h 格。字号按缩放补回来：放大时跟着大一点，缩小时不小于 13 像素 */
export function Art({ w = 720, h = 600, label, children }: { w?: number; h?: number; label: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null), room = useContext(Room), [k, setK] = useState(room ? Math.min(room.w / w, room.h / h) : 1);
  useLayoutEffect(() => { const el = box.current!, set = () => { const x = Math.min(el.clientWidth / w, el.clientHeight / h); if (x > 0) setK(x); }, o = new ResizeObserver(set); set(); o.observe(el); return () => o.disconnect(); }, [w, h]);
  return <div className="art" ref={box} data-small={k < 0.62 || undefined} data-k={room ? k : undefined}><svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label} style={{ fontSize: Math.max(13, Math.min(18, 16 * k)) / k }}><Scale value={k}>{children}</Scale></svg></div>;
}

/** 图里没有登记成字母的量，比如 z、κy。和公式用同一套字体 */
export const It = ({ children }: { children: string }) => <tspan className="it">{children}</tspan>;
export const Sub = ({ children }: { children: string }) => <><tspan className="it sub" dy="0.25em">{children}</tspan><tspan dy="-0.2em">{"\u200a"}</tspan></>;
const Sup = ({ children }: { children: string }) => <><tspan className="it sub" dy="-0.5em">{children}</tspan><tspan dy="0.4em">{"\u200a"}</tspan></>;
/** 一个登记过的字母在图里的写法，从 symbols.ts 里的 TeX 来。s 是全名，比如 "arb/psi" */
export const Letter = ({ s }: { s: string }) => <>{glyph(BOOK.sym(s).tex).map(({ t, at, prime, over }, i) => (at === "sub" ? <Sub key={i}>{t}</Sub> : at ? <Sup key={i}>{t}</Sup> : <tspan key={i} className={prime ? "prime" : over ? "it over" : "it"}>{t}</tspan>))}</>;

/**
 * 图里画出来的一个量：尺寸线、箭头或弧，加上它的字母。s 是 "arb/psi"。
 * 指着字母，正文里的同一个字母会亮；指着正文、式子或滑块的名字，它也会亮。测试靠它确认每个量都画了。
 * before、after 写在字母前后，比如 “k_b · eφ”；say 是短说明，屏幕小的时候不显示。
 */
export function Mark({ s, at, anchor, on, before, after, say, inside, children }: { s: string; at: Live<P2>; anchor?: "start" | "middle" | "end"; /** 什么时候看得见，0 到 1 */ on?: (t: number) => number; before?: ReactNode; after?: ReactNode; say?: string; /** 字写在浅色的色块里面，用深色 */ inside?: boolean; children?: ReactNode }) {
  return (
    <Show on={on}><g className="def" data-s={s}>{children}
      <A as="text" className={inside ? "in" : undefined} x={(t: number) => now(at, t)[0]} y={(t: number) => now(at, t)[1]} textAnchor={anchor}>{before}<Letter s={s} />{after}{say && <tspan className="say-more">{`\u2002${say}`}</tspan>}</A>
    </g></Show>
  );
}
/** 只在某几段看得见的一组 */
export const Show = ({ on, children }: { on?: (t: number) => number; children: ReactNode }) => (on ? <A as="g" opacity={(t: number) => on(t).toFixed(3)} visibility={(t: number) => (on(t) < 0.01 ? "hidden" : "visible")}>{children}</A> : <g>{children}</g>);

const n = (x: number) => x.toFixed(1);
export const line = (...p: P2[]) => p.map(([x, y], i) => `${i ? "L" : "M"}${n(x)} ${n(y)}`).join("");
/** 绕 c 的一段弧，角度从右边起、往上为正（弧度） */
export const arc = ([cx, cy]: P2, r: number, from: number, to: number, ry = r) => line(...Array.from({ length: 25 }, (_, i): P2 => { const a = from + ((to - from) * i) / 24; return [cx + r * Math.cos(a), cy - ry * Math.sin(a)]; }));
const head = (from: P2, to: P2, size: number) => { const len = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1, s = Math.min(size, len), ux = (to[0] - from[0]) / len, uy = (to[1] - from[1]) / len, b: P2 = [to[0] - ux * s, to[1] - uy * s], k = s * 0.42; return `M${n(to[0])} ${n(to[1])}L${n(b[0] - uy * k)} ${n(b[1] + ux * k)}L${n(b[0] + uy * k)} ${n(b[1] - ux * k)}Z`; };
/** 力和位移：从 from 指向 to */
export function Vec({ from, to, className = "" }: { from: Live<P2>; to: Live<P2>; className?: string }) {
  const px = usePx();
  return <g className={`arrow ${className}`}><A d={(t: number) => { const a = now(from, t), b = now(to, t), len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, s = Math.min(8 * px, len); return line(a, [b[0] - ((b[0] - a[0]) / len) * s, b[1] - ((b[1] - a[1]) / len) * s]); }} /><A className="tip" d={(t: number) => head(now(from, t), now(to, t), 11 * px)} /></g>;
}
/** 尺寸线：从哪里量到哪里，两头各有一道短线 */
export function Span({ from, to }: { from: Live<P2>; to: Live<P2> }) {
  const px = usePx();
  return <A className="span" d={(t: number) => { const a = now(from, t), b = now(to, t), len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (-(b[1] - a[1]) / len) * 5 * px, ny = ((b[0] - a[0]) / len) * 5 * px; return line(a, b) + line([a[0] - nx, a[1] - ny], [a[0] + nx, a[1] + ny]) + line([b[0] - nx, b[1] - ny], [b[0] + nx, b[1] + ny]); }} />;
}
/** 转过的角度或者力矩：一段弧，末端带箭头 */
export function Turn({ at, r, from, to, ry, className = "" }: { at: Live<P2>; r: Live<number>; ry?: Live<number>; from: Live<number>; to: Live<number>; className?: string }) {
  const px = usePx(), all = (t: number) => [now(at, t), now(r, t), now(from, t), now(to, t), ry === undefined ? now(r, t) : now(ry, t)] as const, pt = (c: P2, R: number, a: number, Ry: number): P2 => [c[0] + R * Math.cos(a), c[1] - Ry * Math.sin(a)];
  return <g className={`arrow turn ${className}`}><A d={(t: number) => arc(...all(t))} /><A className="tip" d={(t: number) => { const [c, R, a, b, Ry] = all(t), back = Math.sign(b - a) * Math.min(Math.abs(b - a), (11 * px) / Math.max(1, R)); return Math.abs(b - a) * R < 4 * px ? "" : head(pt(c, R, b - back, Ry), pt(c, R, b, Ry), 11 * px); }} /></g>;
}

/** 斜着看一个立体的东西，近大远小不算。yaw 是往右端转过多少，pitch 是从上往下看多少（弧度）。x 往右，y 往上，z 朝着人 */
export const look = (yaw: number, pitch: number, [cx, cy]: P2, k = 1) => (x: number, y: number, z: number): P2 => [cx + k * (x * Math.cos(yaw) - z * Math.sin(yaw)), cy - k * (y * Math.cos(pitch) - (x * Math.sin(yaw) + z * Math.cos(yaw)) * Math.sin(pitch))];
