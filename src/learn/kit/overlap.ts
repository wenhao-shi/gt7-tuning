/*
 * 红线和蓝线正好重合时，只画蓝的。
 * 设定还等于原来的那一套，两条线叠在一起会混成图例里没有的紫色。红的先收起来，一有不同就出来。
 * 看的是画出来的形状，不看滑块：只动了一个和这条线无关的滑块，它也还是原来那条。
 */
const SHAPES = "path, line, rect, circle, polyline, polygon", PLACE = ["d", "points", "x", "y", "width", "height", "cx", "cy", "r", "x1", "y1", "x2", "y2"];
/** 画面里这些一变，就要再看一次 */
const WATCH = { subtree: true, childList: true, attributes: true, attributeFilter: [...PLACE, "transform", "class", "style"] };
const rgb = (hex: string) => { const n = parseInt(hex.trim().slice(1), 16); return `rgb(${n >> 16}, ${(n >> 8) & 255}, ${n & 255})`; };
const matrix = (el: SVGGraphicsElement) => { const m = el.getScreenCTM(); return m ? [m.a, m.b, m.c, m.d, m.e, m.f].map((x) => x.toFixed(2)).join() : ""; };

interface Shape { tagName: string; getAttribute(name: string): string | null }
/** 形状和位置写得一字不差的，放在一组；没有伴的不要。两个点同心就算，大小可以不同 */
export function alike<T extends Shape>(shapes: Iterable<T>): T[][] {
  const groups = new Map<string, T[]>();
  for (const el of shapes) { const key = el.tagName + PLACE.map((a) => (a === "r" ? "" : el.getAttribute(a) ?? "")).join("|"), all = groups.get(key); if (all) all.push(el); else groups.set(key, [el]); }
  return [...groups.values()].filter((all) => all.length > 1);
}
/** 把 root 里和蓝线完全重合的红线收起来，不重合的放出来 */
function sweep(root: HTMLElement, blue: string, red: string) {
  const hide = new Set<Element>();
  for (const all of alike(root.querySelectorAll<SVGGraphicsElement>(SHAPES))) {
    const painted = all.map((el) => { const { stroke, fill } = getComputedStyle(el); return { el, blue: stroke === blue || fill === blue, red: stroke === red || fill === red }; }), originals = painted.filter((x) => x.blue).map((x) => matrix(x.el));
    if (originals.length) for (const x of painted) if (x.red && originals.includes(matrix(x.el))) hide.add(x.el);
  }
  for (const el of root.querySelectorAll("[data-same]")) if (!hide.has(el)) el.removeAttribute("data-same");
  for (const el of hide) el.setAttribute("data-same", "");
}
/** 一直看着 root，直到返回的函数被叫 */
export function watchOverlap(root: HTMLElement) {
  const css = getComputedStyle(root), blue = rgb(css.getPropertyValue("--a")), red = rgb(css.getPropertyValue("--b")), look = () => sweep(root, blue, red), seen = new MutationObserver(look);
  look(); seen.observe(root, WATCH);
  return () => seen.disconnect();
}
