/*
 * 把字母的 TeX（symbols.ts 里写的那一份）拆成图里能画的几小段。图里的字是 SVG，用不了 KaTeX，但是字体相同。
 * 认得：拉丁和希腊字母、ℓ，上标、下标（可以是几个字、希腊字母、中文），撇，横线，一点和两点。
 * 不认得的直接报错，不把 TeX 原样画出来。kit/glyph.test.tsx 把全书登记过的字母都试一遍。
 */
export interface Piece { t: string; /** 上标还是下标 */ at?: "sub" | "sup"; /** 撇：另一套字体 */ prime?: true; /** 整段上面一条横线 */ over?: true }

const NAMES: Record<string, string> = {
  alpha: "α", beta: "β", gamma: "γ", delta: "δ", epsilon: "ϵ", varepsilon: "ε", zeta: "ζ", eta: "η", theta: "θ", iota: "ι", kappa: "κ", lambda: "λ", mu: "μ", nu: "ν", xi: "ξ", pi: "π", rho: "ρ", sigma: "σ", tau: "τ", upsilon: "υ", phi: "ϕ", varphi: "φ", chi: "χ", psi: "ψ", omega: "ω",
  Gamma: "Γ", Delta: "Δ", Theta: "Θ", Lambda: "Λ", Xi: "Ξ", Pi: "Π", Sigma: "Σ", Phi: "Φ", Psi: "Ψ", Omega: "Ω", ell: "ℓ", times: "×", max: "max", min: "min",
};
/** 加在一个字头上的 */
const ACCENTS: Record<string, string> = { bar: "\u0304", dot: "\u0307", ddot: "\u0308" };

export function glyph(tex: string): Piece[] {
  let i = 0;
  const bad = () => new Error(`图里还不会写 ${tex}，去 kit/glyph.ts 里加上`), skip = () => { while (tex[i] === " ") i++; };
  /** 花括号里的一整段，或者紧跟着的一个 */
  const group = (): string => { skip(); if (tex[i] !== "{") return atom(); i++; let out = ""; for (skip(); tex[i] !== "}"; skip()) { if (i >= tex.length) throw bad(); out += atom(); } i++; return out; };
  const atom = (): string => {
    if (tex[i] !== "\\") { const c = tex[i++]; if (!c || !/[A-Za-z0-9|,*-]/.test(c)) throw bad(); return c === "-" ? " − " : c; }
    const name = tex.slice(i + 1).match(/^[A-Za-z]+/)?.[0] ?? ""; i += 1 + name.length;
    if (name === "text") { const end = tex.indexOf("}", i); if (tex[i] !== "{" || end < 0) throw bad(); const s = tex.slice(i + 1, end); i = end + 1; return s; }
    if (ACCENTS[name]) return (group() + ACCENTS[name]).normalize("NFC");
    if (!NAMES[name]) throw bad();
    return NAMES[name]!;
  };
  const out: Piece[] = [];
  for (skip(); i < tex.length; skip()) {
    const c = tex[i]!;
    if (c === "_" || c === "^") { if (!out.length) throw bad(); i++; out.push({ t: group(), at: c === "_" ? "sub" : "sup" }); }
    else if (c === "'") { i++; out.push({ t: "'", prime: true }); }
    else if (tex.startsWith("\\overline", i)) { i += 9; out.push({ t: group(), over: true }); }
    else { const t = atom(), last = out.at(-1); if (last && !last.at && !last.prime && !last.over) last.t += t; else out.push({ t }); }
  }
  if (!out.length) throw bad();
  return out;
}
