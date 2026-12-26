import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { BOOK } from "../book.ts";
import { Letter } from "./draw.tsx";
import { glyph } from "./glyph.ts";

test("字母拆成几段：希腊字母、几个字的下标、撇、横线、点", () => {
  const flat = (tex: string) => glyph(tex).map((p) => `${p.at ? `${p.at}:` : p.over ? "over:" : ""}${p.t}`).join("|");
  expect(["k_w", "\\zeta", "\\omega_{\\text{锁}}", "\\omega_\\times", "K'_f", "F_{\\max}", "\\ell", "K_{s,f}", "\\chi_0^{*}", "\\dot\\alpha_f", "\\delta W_r", "\\bar F", "\\overline{|\\dot y-\\dot z|}"].map(flat))
    .toEqual(["k|sub:w", "ζ", "ω|sub:锁", "ω|sub:×", "K|'|sub:f", "F|sub:max", "ℓ", "K|sub:s,f", "χ|sub:0|sup:*", "α̇|sub:f", "δW|sub:r", "F̄", "over:|ẏ − ż|"]);
});
test("不认得的写法报错，不把 TeX 原样画出来", () => { for (const tex of ["\\hat F", "\\mathcal{L}", "k_{", "_f", "", "\\frac{a}{b}", "\\"]) expect(() => glyph(tex)).toThrow("图里还不会写"); });
test("全书登记过的字母，每一个图里都会写，而且没有漏出来的反斜杠和括号", () => {
  const bad: string[] = [];
  for (const { id, symbols } of BOOK.pages) for (const s of Object.keys(symbols)) { try { if (/[\\{}_^]/.test(renderToStaticMarkup(<svg><text><Letter s={`${id}/${s}`} /></text></svg>).replace(/<[^>]*>/g, ""))) bad.push(`${id}/${s}`); } catch { bad.push(`${id}/${s}`); } }
  expect(bad).toEqual([]);
});
