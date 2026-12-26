import { expect, test } from "bun:test";
import { clashes } from "./labels.tsx";

const svg = (body: string) => `<svg viewBox="0 0 200 100" role="img">${body}</svg>`;
test("字相碰、出画面都查得出来，藏起来的和写了理由的不算", () => {
  const a = '<text x="10" y="40">外侧轮</text>', b = (more = "") => `<text x="30" y="44"${more}>内侧轮</text>`, used = new Set<string>();
  expect(clashes(svg(a + b()))).toEqual(["“外侧轮”碰到“内侧轮”"]);
  expect(clashes(svg(`${a}<g transform="translate(60 0)">${b()}</g>`))).toEqual([]);
  expect(clashes(svg(`${a}<g visibility="hidden">${b()}</g>`))).toEqual([]);
  expect(clashes(svg('<text x="190" y="40">外侧轮</text><text x="190" y="80" text-anchor="end">外侧轮</text>'))).toEqual(["“外侧轮”出画面 29 px"]);
  expect(clashes(svg(a + b(' data-overlap="两个字轮流出现"')), used)).toEqual([]); expect([...used]).toEqual(["两个字轮流出现"]);
});
