import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Room, type Size } from "./kit/room.tsx";

/*
 * 查图里的字：有没有两个叠在一起，有没有出画面。不开浏览器：字宽按字的种类估，和浏览器量的差不多。
 * 只查字和字。字压到线上由黑边断开线，要靠眼睛看。
 */
/** 1280×800 和 390×844 上，左边那张图有多大（像素，在浏览器里量的） */
export const SCREENS: { name: string; size: Size }[] = [{ name: "1280", size: { w: 676, h: 649, phone: false } }, { name: "390", size: { w: 350, h: 343, phone: true } }];

type M = [number, number, number, number, number, number];
const mul = ([a, b, c, d, e, f]: M, [g, h, i, j, k, l]: M): M => [a * g + c * h, b * g + d * h, a * i + c * j, b * i + d * j, a * k + c * l + e, b * k + d * l + f];
/** SVG 的 transform。不认得的写法直接报错，免得漏查 */
export function matrix(s: string): M {
  let m: M = [1, 0, 0, 1, 0, 0];
  for (const [all, name, args] of s.matchAll(/(\w+)\(([^)]*)\)/g)) {
    const [a = 0, b, c] = args!.trim().split(/[\s,]+/).map(Number), r = (a * Math.PI) / 180;
    if (name === "translate") m = mul(m, [1, 0, 0, 1, a, b ?? 0]);
    else if (name === "scale") m = mul(m, [a, 0, 0, b ?? a, 0, 0]);
    else if (name === "rotate") m = mul(mul(mul(m, [1, 0, 0, 1, b ?? 0, c ?? 0]), [Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), 0, 0]), [1, 0, 0, 1, -(b ?? 0), -(c ?? 0)]);
    else if (name === "skewX") m = mul(m, [1, 0, Math.tan(r), 1, 0, 0]);
    else throw new Error(`labels.tsx 不认得 ${all}`);
  }
  return m;
}
/** 一个字有几个字号宽 */
const wide = (c: string) => (/[\u0300-\u036f]/.test(c) ? 0 : c === "\u200a" ? 0.07 : /[\u2e80-\u9fff\uff00-\uffef\u3000-\u303f\u2018-\u201f]/.test(c) ? 1 : /[\s.,:;|'’·°il]/.test(c) ? 0.29 : /[mwMW%→←]/.test(c) ? 0.86 : /[\d+−=×<>≈–]/.test(c) ? 0.62 : /[A-Z]/.test(c) ? 0.68 : 0.55);
export const widthOf = (s: string) => [...s].reduce((n, c) => n + wide(c), 0);

interface Word { say: string; /** 屏幕上的像素，从图的左上角量：左、上、右、下 */ box: [number, number, number, number]; over: string }
interface Sheet { words: Word[]; w: number; h: number }
const plain = (s: string) => s.replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&quot;", '"').replaceAll("&#x27;", "'").replaceAll("&amp;", "&");
const attr = (s: string, name: string) => s.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];

/** 一段 HTML 里每张图各有哪些看得见的字，各在哪里 */
export function sheets(html: string): Sheet[] {
  const out: Sheet[] = [];
  for (const [, art, head, body] of html.matchAll(/(?:<div class="art"([^>]*)>)?<svg((?:\s[^>]*)?\srole="img"[^>]*)>([\s\S]*?)<\/svg>/g)) {
    const [x0 = 0, y0 = 0, w = 0, h = 0] = attr(head!, "viewBox")!.split(/[\s,]+/).map(Number), k = +(attr(art ?? "", "data-k") ?? 1), base = art !== undefined ? +head!.match(/font-size:([\d.]+)/)![1]! : 13, small = /data-small/.test(art ?? "");
    const words: Word[] = [], stack: { tag: string; m: M; show: boolean; size: number; axis: boolean; seen: boolean; over: string }[] = [{ tag: "svg", m: [1, 0, 0, 1, -x0, -y0], show: true, size: base, axis: false, seen: false, over: "" }];
    // 正在排的一段字：从 x、y 起，已经有多宽。换了 x 就是新的一段
    let run: { x: number; y: number; w: number; top: number; bottom: number; say: string; anchor: string } | undefined;
    const flush = () => {
      const s = stack.at(-1)!; if (!run) return; const { x, w: long, top, bottom, say, anchor } = run; run = undefined; if (!say.trim() || !s.show) return;
      const left = x - (anchor === "end" ? long : anchor === "middle" ? long / 2 : 0), [a, b, c, d, e, f] = s.m, p = [[left, top], [left + long, top], [left, bottom], [left + long, bottom]].map(([u, v]) => [a * u! + c * v! + e, b * u! + d * v! + f]), xs = p.map((q) => q[0]! * k), ys = p.map((q) => q[1]! * k);
      words.push({ say: say.trim().replace(/\s+/g, " "), box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], over: s.over });
    };
    for (const [tag, close, name = "", attrs = "", text] of body!.matchAll(/<(\/?)([\w]+)((?:\s[^>]*?)?)\/?>|([^<]+)/g)) {
      const up = stack.at(-1)!;
      if (text !== undefined) { if (run && up.show) { const s = plain(text), long = widthOf(s) * up.size; run.top = Math.min(run.top, run.y - 0.8 * up.size); run.bottom = Math.max(run.bottom, run.y + 0.1 * up.size); run.w += long; run.say += s; } continue; }
      if (close) { if (name === "text") flush(); if (up.tag === name) stack.pop(); continue; }
      const cls = ` ${attr(attrs, "class") ?? ""} `, is = (c: string) => cls.includes(` ${c} `), hidden = /\svisibility="hidden"/.test(attrs) || +(attr(attrs, "opacity") ?? 1) < 0.05 || (is("say-more") && small);
      const axis = up.axis || is("axis"), seen = up.seen || is("seen");
      let size = up.size; if (name === "text") size = is("in") ? (art !== undefined ? 0.82 * base : 12) : axis ? (art !== undefined ? 0.86 * base : 12) : seen ? 12 : base; else if (name === "tspan" && is("it")) size *= is("sub") ? 0.8 : 1.12;
      const own = attr(attrs, "font-size"); if (own) size = own.endsWith("em") ? up.size * parseFloat(own) : parseFloat(own);
      const t = attr(attrs, "transform"), next = { tag: name, m: t ? mul(up.m, matrix(t)) : up.m, show: up.show && !hidden, size, axis, seen, over: attr(attrs, "data-overlap") ?? up.over };
      if (name === "text" || (name === "tspan" && attr(attrs, "x") !== undefined && next.show)) { const y = +(attr(attrs, "y") ?? run?.y ?? 0), anchor = attr(attrs, "text-anchor") ?? (name === "tspan" ? run!.anchor : "start"); if (name === "tspan") flush(); run = { x: +(attr(attrs, "x") ?? 0), y, w: 0, top: Infinity, bottom: -Infinity, say: "", anchor }; }
      if (run && next.show) { const by = (v: string | undefined) => (v ? (v.endsWith("em") ? parseFloat(v) * size : +v) : 0); run.y += by(attr(attrs, "dy")); run.w += by(attr(attrs, "dx")); }
      if (!tag.endsWith("/>") && !["path", "circle", "rect", "line", "ellipse", "polygon", "polyline"].includes(name)) stack.push(next); 
    }
    out.push({ words, w: w * k, h: h * k });
  }
  return out;
}

/** 两个字至少叠了这么多像素才算碰到；出画面也留这么多 */
const SLACK = 1.5;
/** 相碰和出画面的字。写了 data-overlap="理由" 的不报，用到的理由记在 used 里 */
export function clashes(html: string, used?: Set<string>): string[] {
  const bad: string[] = [];
  for (const { words, w, h } of sheets(html)) words.forEach(({ say, box: a, over }, i) => {
    const out = Math.max(-a[0], a[2] - w, -a[1] - 6, a[3] - h - 6); if (out > SLACK) { if (over) used?.add(over); else bad.push(`“${say}”出画面 ${out.toFixed(0)} px`); }
    for (const { say: other, box: b, over: too } of words.slice(i + 1)) if (Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > SLACK && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > SLACK) { const why = over || too; if (why) used?.add(why); else bad.push(`“${say}”碰到“${other}”`); }
  });
  return bad;
}

/** 每一张图：名字、第几屏（实验没有）、画出来的样子 */
export function shots(Body: ComponentType, size: Size): { fig: string; step: string; html: string }[] {
  return renderToStaticMarkup(<Room value={size}><Body /></Room>).split('<div data-shot="').slice(1).map((part) => { const [name] = part.split('"'), [fig, step] = name!.split("@"); return { fig: fig!, step: step!, html: part }; });
}
