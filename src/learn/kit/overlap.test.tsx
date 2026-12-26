import { describe, expect, test } from "bun:test";
import { alike } from "./overlap.ts";

const at = (tag: string, place: Record<string, string>) => ({ tagName: tag, getAttribute: (a: string) => place[a] ?? null });
describe("红线和蓝线重合", () => {
  test("画得完全一样的放在一组；差一点、种类不同的不算", () => {
    const blue = at("path", { d: "M0 0L10 5" }), red = at("path", { d: "M0 0L10 5" }), off = at("path", { d: "M0 0L10 5.1" }), dot = at("circle", { cx: "3", cy: "4", r: "6" }), ring = at("circle", { cx: "3", cy: "4", r: "5" }), bar = at("rect", { x: "3", y: "4", width: "6", height: "2" });
    expect(alike([blue, dot, red, off, ring, bar])).toEqual([[blue, red], [dot, ring]]);
  });
  test("数字写在哪个属性里也算在内", () => { expect(alike([at("line", { x1: "1", y1: "2" }), at("line", { x2: "1", y2: "2" })])).toEqual([]); });
});
