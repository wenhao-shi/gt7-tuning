import { A, Art, It, line, look, Show, Span, Sub, usePx, Vec, type P2 } from "../../kit/draw.tsx";
import { kit } from "../../kit/kit.tsx";
import { during, path, ramp, since, until } from "../../kit/scrub.ts";
import { give } from "./bench.ts";
import { SPEC } from "./mechanism.ts";
import { STEPS } from "./model.ts";

/* 拧管子、弯胳膊、整根杆：立体的线条图，都用 look 投影，转过去看断面时形状是对的 */
const { Mark } = kit("arb"), PI = Math.PI;
type See = (x: number, y: number, z: number) => P2;
const it = (s: string) => <It>{s}</It>, FB = <>{it("F")}<Sub>b</Sub></>;
const poly = (p: P2[]) => `${line(...p)}Z`;
/** 沿着一串点走的箭头 */
function Along({ pts }: { pts: (t: number) => P2[] }) {
  const px = usePx();
  return <g className="arrow turn"><A d={(t: number) => line(...pts(t))} /><A className="tip" d={(t: number) => { const p = pts(t), b = p.at(-1)!, a = p.at(-3)!, len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u: P2 = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], s = 11 * px, k = s * 0.42, m: P2 = [b[0] - u[0] * s, b[1] - u[1] * s]; return poly([b, [m[0] - u[1] * k, m[1] + u[0] * k], [m[0] + u[1] * k, m[1] - u[0] * k]]); }} /></g>;
}
const many = <T,>(n: number, f: (u: number) => T) => Array.from({ length: n + 1 }, (_, i) => f(i / n));

/* ---------- 管子 ---------- */
/** 内径和外径的比例是真的；管长画短了 */
const R = 88, IN = R * ((SPEC.od - 2 * SPEC.wall) / SPEC.od), RHO = (R + IN) / 2, LEN = 420, PSI = 0.95, A0 = 0.62;
export function Tube() {
  const pitch = 0.2, yaw = (t: number) => path(t, [0.52, 0.52, 1.24]), see = (t: number): See => { const f = look(yaw(t), pitch, [path(t, [340, 340, 350]), path(t, [250, 165, 270])], path(t, [1.18, 0.86, 1.6])), x0 = path(t, [0, 0, LEN / 2]); return (x, y, z) => f(x - x0, y, z); };
  const psi = (t: number) => path(t, [PSI], 0), end = LEN / 2, ring = (t: number, x: number, r: number, from = 0, to = 2 * PI) => many(48, (u) => { const a = from + (to - from) * u; return see(t)(x, r * Math.sin(a), r * Math.cos(a)); });
  /** 轮廓：看得见和看不见的分界在哪个角度 */
  const edge = (t: number) => Math.atan2(-Math.cos(yaw(t)) * Math.cos(pitch), Math.sin(pitch));
  const at = (t: number, u: number, turned: boolean, r = RHO) => { const a = A0 - (turned ? psi(t) * u : 0); return see(t)(-end + LEN * u, r * Math.sin(a), r * Math.cos(a)); };
  const first = (t: number) => during(t, 0), mat = (t: number) => during(t, 1), turn = (t: number) => ramp(t, 1.4, 1.95), cut = (t: number) => since(t, 2), S = 150, bx = 270, by = 556, g = 30;
  return (
    <Art label="一根管子左端不动，右端转过 ψ，离轴线 ρ 的一条直线歪了 γ；从管壁上取一小块，两边受剪应力 τ，歪 γ；转过去看断面，外径 D_o，内径 D_i，每一圈都出力">
      <A className="body solid" d={(t: number) => { const a = edge(t); return poly([...ring(t, end, R, a, a + PI), ...ring(t, -end, R, a + PI, a)]); }} />
      <A className="face" fillRule="evenodd" d={(t: number) => poly(ring(t, end, R)) + poly(ring(t, end, IN))} />
      <A className="line a" d={(t: number) => line(at(t, 0, false), at(t, 1, false))} opacity={(t: number) => 1 - 0.8 * turn(t)} /><A className="line b" d={(t: number) => line(...many(20, (u) => at(t, u, true)))} opacity={(t: number) => 1 - 0.7 * turn(t)} />
      <Mark s="M" on={(t) => first(t) + cut(t)} at={(t) => { const p = see(t)(end, -R * 1.16, R * 0.5); return [p[0] - path(t, [4, 4, 34]), p[1] + path(t, [22, 22, 30])]; }} anchor="end"><Along pts={(t) => ring(t, end, R * 1.2, 0.2, -1.35)} /><Along pts={(t) => ring(t, -end, R * 1.2, -0.5, 1.05)} /></Mark>
      <Mark s="Lt" on={first} anchor="middle" at={(t) => { const p = see(t)(0, -R - 84, 0); return [p[0], p[1] + 8]; }} say="两端胳膊夹住的地方之间"><Span from={(t) => see(t)(-end, -R - 62, 0)} to={(t) => see(t)(end, -R - 62, 0)} /></Mark>
      <Mark s="gam" on={first} at={(t) => { const p = at(t, 0.44, false), q = at(t, 0.44, true); return [(p[0] + q[0]) / 2 + 10, (p[1] + q[1]) / 2 + 5]; }}><A className="span" d={(t: number) => line(...many(8, (v) => { const a = A0 - psi(t) * 0.42 * v; return see(t)(-end + LEN * 0.42, RHO * Math.sin(a), RHO * Math.cos(a)); }))} /></Mark>
      <Mark s="psi" on={(t) => until(t, 0)} at={(t) => { const p = see(t)(end, 0, IN * 0.32); return [p[0] - 2, p[1] + 2]; }}><A className="span dash" d={(t: number) => line(see(t)(end, 0, 0), at(t, 1, false))} /><A className="span" d={(t: number) => line(see(t)(end, 0, 0), at(t, 1, true))} /><Along pts={(t) => ring(t, end, IN * 0.68, A0, A0 - psi(t)).slice(0)} /></Mark>
      <Mark s="rho" on={(t) => first(t) + cut(t)} at={(t) => { const p = see(t)(end, RHO * 0.5, -RHO * 0.55); return [p[0] - path(t, [12, 12, 30]), p[1] - path(t, [4, 4, 0])]; }}><Span from={(t) => see(t)(end, 0, 0)} to={(t) => see(t)(end, RHO * Math.sin(2.3), RHO * Math.cos(2.3))} /></Mark>
      <Show on={first}><A className="faint" d={(t: number) => line(...ring(t, end, RHO))} /></Show>
      {/* 管壁上的一小块，放大 */}
      <Show on={mat}>
        <A className="patchlit" d={(t: number) => poly([[0.42, 0.3], [0.58, 0.3], [0.58, -0.3], [0.42, -0.3]].map(([u, da]) => { const a = A0 - psi(t) * 0.5 + da! - psi(t) * (u! - 0.5); return see(t)(-end + LEN * u!, RHO * Math.sin(a), RHO * Math.cos(a)); }))} />
        <A className="span dash" d={(t: number) => line(at(t, 0.5, true), [bx + S / 2, by - S - 40])} />
        <path className="line a" d={poly([[bx, by], [bx + S, by], [bx + S, by - S], [bx, by - S]])} /><path className="face litline" d={poly([[bx, by], [bx + S, by], [bx + S + g, by - S], [bx + g, by - S]])} />
      </Show>
      <Mark s="tau" on={mat} at={[bx + S + g + 16, by - S - 6]} say="单位面积上的力"><Vec from={[bx + g + 8, by - S - 14]} to={[bx + S + g, by - S - 14]} /><Vec from={[bx + S - 8, by + 14]} to={[bx, by + 14]} /></Mark>
      <Mark s="gam" on={mat} anchor="end" at={[bx - 8, by - S * 0.6]}><path className="span" d={line(...many(8, (v): P2 => [bx + g * 0.62 * v, by - S * 0.62]))} /><path className="span dash" d={line([bx - 4, by - S * 0.62], [bx, by - S * 0.62])} /></Mark>
      <Mark s="Gs" on={mat} after={<> = {it("τ")} ÷ {it("γ")}</>} at={[bx + S + g + 16, by - S * 0.35]}><path className="span dash" d={line([bx + S + 6, by - S * 0.4], [bx + S + g + 8, by - S * 0.4])} /></Mark>
      {/* 断面 */}
      <Mark s="J" on={cut} at={[430, 572]} anchor="middle" say="每一圈的 ρ² × 面积，全部加起来"><A className="ringlit" fillRule="evenodd" d={(t: number) => poly(ring(t, end, RHO + 3)) + poly(ring(t, end, RHO - 3))} /></Mark>
      <Mark s="tau" on={cut} at={(t) => { const p = see(t)(end, R * 1.08, R * 0.45); return [p[0] - 6, p[1]]; }}>{many(7, (u) => <Along key={u} pts={(t) => ring(t, end, RHO, 0.4 + u * 1.75 * PI, 0.4 + u * 1.75 * PI - 0.42)} />)}</Mark>
      <Mark s="Dout" on={cut} at={(t) => { const p = see(t)(end, 0, -R); return [p[0] + 66, p[1] + 4]; }}><Span from={(t) => { const p = see(t)(end, R, 0), q = see(t)(end, 0, -R); return [q[0] + 54, p[1]]; }} to={(t) => { const p = see(t)(end, -R, 0), q = see(t)(end, 0, -R); return [q[0] + 54, p[1]]; }} />
        {[-1, 1].map((k) => <A key={k} className="span dash" d={(t: number) => { const p = see(t)(end, k * R, 0), q = see(t)(end, 0, -R); return line(p, [q[0] + 54, p[1]]); }} />)}</Mark>
      <Mark s="Din" on={cut} at={(t) => { const p = see(t)(end, -IN * 0.55, 0); return [p[0] + 10, p[1]]; }}><Span from={(t) => see(t)(end, IN, 0)} to={(t) => see(t)(end, -IN, 0)} /></Mark>
    </Art>
  );
}

/* ---------- 胳膊 ---------- */
/** 长、宽、厚的比例都是真的 */
const C = 420, W = (C * SPEC.width) / SPEC.arm, H = (C * SPEC.thick) / SPEC.arm, TH = (40 * PI) / 180;
export function Arm() {
  const pitch = 0.24, yaw = (t: number) => path(t, [0.42, 0.42, 1.36]), theta = (t: number) => path(t, [0, 0, TH]), sag = (t: number) => path(t, [62, 84, 10], 0);
  const see = (t: number): See => { const f = look(yaw(t), pitch, [path(t, [340, 340, 350]), path(t, [190, 330, 220])], path(t, [1, 1, 2.3])), x0 = path(t, [C / 2, C / 2, C]), y0 = path(t, [0, 0, 10]); return (x, y, z) => f(x - x0, y - y0, z); };
  /** 离根部 u、截面上宽 a 厚 b 的一点 */
  const pt = (t: number, u: number, a: number, b: number, bent = true) => { const q = theta(t); return see(t)(C * u, (bent ? sag(t) * (3 * u * u - u ** 3) / 2 : 0) + a * Math.sin(q) + b * Math.cos(q), a * Math.cos(q) - b * Math.sin(q)); };
  const corners: P2[] = [[W / 2, H / 2], [-W / 2, H / 2], [-W / 2, -H / 2], [W / 2, -H / 2]];
  const facing = (t: number, i: number) => { const q = theta(t), [ny, nz] = i % 2 ? [Math.sin(q) * (i === 1 ? -1 : 1), Math.cos(q) * (i === 1 ? -1 : 1)] : [Math.cos(q) * (i ? -1 : 1), -Math.sin(q) * (i ? -1 : 1)]; return ny! * Math.sin(pitch) + nz! * Math.cos(yaw(t)) * Math.cos(pitch) > 0; };
  const side = (t: number, i: number) => { const a = corners[i]!, b = corners[(i + 1) % 4]!; return facing(t, i) ? poly([...many(16, (u) => pt(t, u, ...a)), ...many(16, (u) => pt(t, 1 - u, ...b))]) : ""; };
  const cutAt = (t: number, u: number) => corners.map((c, i) => (facing(t, i) ? line(pt(t, u, ...c), pt(t, u, ...corners[(i + 1) % 4]!)) : "")).join("");
  const a = (t: number) => during(t, 0), b = (t: number) => during(t, 1), c = (t: number) => since(t, 2), turn = (t: number) => ramp(t, 1.45, 1.95), XS = 0.36, F = 58;
  const sx = 150, sy = 470, sw = 74, sh = 62, tilt = 20, qx = 500, qy = 470, qw = 200, qh = (qw * SPEC.thick) / SPEC.width, yy = 14;
  return (
    <Art label="一头夹死的胳膊，尖端受力 F_b，弯过去 δ，胳膊长 c；取一片放大，离中间层 y 的地方拉长 κy；截面宽 w_b 厚 t_b；再转过去看尖端，截面转了 θ，力分到薄和宽两个方向">
      <A className="wall" d={(t: number) => poly([[-1, -1], [-1, 1], [1, 1], [1, -1]].map(([k, l]) => see(t)(0, k! * 62, l! * 62)))} opacity={(t: number) => 1 - turn(t)} />
      <A className="line a" d={(t: number) => line(pt(t, 0, 0, 0, false), pt(t, 1, 0, 0, false))} opacity={(t: number) => 1 - turn(t)} />
      <g className="bladebody">{[2, 1, 3, 0].map((i) => <A key={i} d={(t: number) => side(t, i)} opacity={(t: number) => 1 - 0.55 * turn(t)} />)}<A className="faceb" d={(t: number) => poly(corners.map((k) => pt(t, 1, ...k)))} /></g>
      {/* 切成薄片；取一片放大 */}
      <Show on={a}>{many(12, (u) => <A key={u} className="slice" d={(t: number) => cutAt(t, 0.06 + u * 0.88)} />)}
        <A className="span dash" d={(t: number) => line(pt(t, 0.35, 0, -H), [sx + sw / 2, sy - sh - 26])} /><A className="span dash" d={(t: number) => line(pt(t, 1, 0, -H), [qx, qy - qh / 2 - 34])} />
        <path className="line a" d={poly([[sx, sy - sh], [sx + sw, sy - sh], [sx + sw, sy + sh], [sx, sy + sh]])} /><path className="face litline" d={poly([[sx, sy - sh], [sx + sw - tilt, sy - sh], [sx + sw + tilt, sy + sh], [sx, sy + sh]])} />
        <path className="span dash" d={line([sx - 16, sy], [sx + sw + 74, sy])} /><text className="dim" x={sx - 22} y={sy + 5} textAnchor="end">中间层</text>
        <Span from={[sx + 18, sy]} to={[sx + 18, sy + sh * 0.7]} /><text x={sx + 26} y={sy + sh * 0.4 + 4}>{it("y")}</text>
        <text className="say-more" x={sx + sw / 2} y={sy + sh + 24} textAnchor="middle">一片：下面每米拉长 {it("κy")}，上面压短</text></Show>
      <Mark s="E" on={a} after={<> · {it("κy")}</>} at={[sx + sw + 58, sy + sh * 0.78]}>{[-0.95, -0.5, 0.5, 0.95].map((k) => { const x = sx + sw + tilt * k + 3, l = 38 * Math.abs(k); return k > 0 ? <Vec key={k} from={[x, sy + sh * k]} to={[x + l, sy + sh * k]} /> : <Vec key={k} from={[x + l, sy + sh * k]} to={[x, sy + sh * k]} />; })}</Mark>
      <Show on={a}><rect className="face" x={qx - qw / 2} y={qy - qh / 2} width={qw} height={qh} /><path className="span dash" d={line([qx - qw / 2 - 18, qy], [qx + qw / 2 + 18, qy])} /></Show>
      <Mark s="I" on={a} anchor="middle" at={[qx, qy + qh / 2 + 28]} say="每一条的 y² × 面积，加起来"><rect className="ringlit" x={qx - qw / 2} y={qy + yy - 3} width={qw} height={6} /><Span from={[qx - 30, qy]} to={[qx - 30, qy + yy]} /><text x={qx - 20} y={qy - 6}>{it("y")}</text></Mark>
      <Mark s="wb" on={a} anchor="middle" at={[qx, qy - qh / 2 - 18]}><Span from={[qx - qw / 2, qy - qh / 2 - 12]} to={[qx + qw / 2, qy - qh / 2 - 12]} /></Mark>
      <Mark s="tb" on={a} at={[qx + qw / 2 + 24, qy + 22]}><Span from={[qx + qw / 2 + 14, qy - qh / 2]} to={[qx + qw / 2 + 14, qy + qh / 2]} /></Mark>
      {/* 尖端的力和位移 */}
      <Mark s="Fb" on={(t) => until(t, 1)} at={(t) => { const p = pt(t, 1, 0, -H / 2); return [p[0] + 12, p[1] + 60]; }}><Vec from={(t) => { const p = pt(t, 1, 0, -H / 2); return [p[0], p[1] + 74]; }} to={(t) => { const p = pt(t, 1, 0, -H / 2); return [p[0], p[1] + 8]; }} /></Mark>
      <Mark s="del" on={b} at={(t) => { const p = pt(t, 1, 0, 0), q = pt(t, 1, 0, 0, false); return [p[0] + 58, (p[1] + q[1]) / 2 + 5]; }}><Span from={(t) => { const p = pt(t, 1, 0, 0, false); return [p[0] + 46, p[1]]; }} to={(t) => { const p = pt(t, 1, 0, 0); return [p[0] + 46, p[1]]; }} /><A className="span dash" d={(t: number) => { const p = pt(t, 1, 0, 0, false), q = pt(t, 1, 0, 0); return line(p, [p[0] + 46, p[1]]) + line(q, [q[0] + 46, q[1]]); }} /></Mark>
      <Mark s="c" on={b} anchor="middle" at={(t) => { const p = see(t)(C * 0.5, -142, 0); return [p[0], p[1] + 8]; }} say="从管子轴线到连杆"><Span from={(t) => see(t)(0, -118, 0)} to={(t) => see(t)(C, -118, 0)} /></Mark>
      <Show on={b}><A className="patchlit" d={(t: number) => poly([...many(2, (u) => pt(t, XS + u * 0.03, W / 2, H / 2)), ...many(2, (u) => pt(t, XS + 0.03 - u * 0.03, W / 2, -H / 2))])} /><A className="span dash" d={(t: number) => line(pt(t, XS, 0, 0), see(t)(C * XS, 96, 0))} />
        <Span from={(t) => see(t)(0, 96, 0)} to={(t) => see(t)(C * XS, 96, 0)} /><Span from={(t) => see(t)(C * XS, 96, 0)} to={(t) => see(t)(C, 96, 0)} />
        <A as="text" textAnchor="middle" x={(t: number) => see(t)(C * XS * 0.5, 106, 0)[0]} y={(t: number) => see(t)(C * XS * 0.5, 106, 0)[1]}>{it("x")}</A><A as="text" textAnchor="middle" x={(t: number) => see(t)(C * 0.68, 106, 0)[0]} y={(t: number) => see(t)(C * 0.68, 106, 0)[1]}>{it("c")} − {it("x")}</A></Show>
      {/* 转过去看尖端 */}
      <Mark s="th" on={c} at={(t) => { const q = theta(t) / 2, p = see(t)(C, sag(t) - W * 1.08 * Math.sin(q), -W * 1.08 * Math.cos(q)); return [p[0] + 6, p[1] + 6]; }}><A className="span dash" d={(t: number) => line(see(t)(C, sag(t), 0), see(t)(C, sag(t), -W * 1.2))} /><A className="span" d={(t: number) => line(pt(t, 1, 0, 0), pt(t, 1, -W * 1.2, 0))} /><Along pts={(t) => many(16, (u) => { const q = theta(t) * u; return see(t)(C, sag(t) - W * Math.sin(q), -W * Math.cos(q)); })} /></Mark>
      <Mark s="Fb" on={c} at={(t) => { const p = see(t)(C, sag(t) + F, 0); return [p[0] + 10, p[1] + 4]; }}><Vec from={(t) => pt(t, 1, 0, 0)} to={(t) => see(t)(C, sag(t) + F, 0)} /></Mark>
      <Mark s="Fb" on={c} after={<> cos {it("θ")}</>} at={(t) => { const p = pt(t, 1, 0, F * Math.cos(theta(t))); return [p[0] + 10, p[1] + 14]; }} say="沿薄的方向"><Vec className="soft" from={(t) => pt(t, 1, 0, 0)} to={(t) => pt(t, 1, 0, F * Math.cos(theta(t)))} /></Mark>
      <Mark s="Fb" on={c} after={<> sin {it("θ")}</>} anchor="end" at={(t) => { const p = pt(t, 1, F * Math.sin(theta(t)), 0); return [p[0] - 16, p[1] + 44]; }} say="沿宽的方向"><Vec className="soft" from={(t) => pt(t, 1, 0, 0)} to={(t) => pt(t, 1, F * Math.sin(theta(t)), 0)} /></Mark>
      {([["Ia", 190, 104, 31, "平放，0°"], ["Ib", 530, 31, 104, "立起来，90°"]] as const).map(([k, x, w, h, name]) => <Mark key={k} s={k} on={c} at={[x + 66, 500]} say={name}><rect className="face" x={x - w / 2} y={496 - h / 2} width={w} height={h} /><path className="span dash" d={line([x - 60, 496], [x + 60, 496])} /><Vec from={[x, 578]} to={[x, 496 + h / 2 + 3]} /></Mark>)}
    </Art>
  );
}

/* ---------- 整根杆 ---------- */
const HALF = 215, REACH = 160;
export function Ends() {
  const see = look(0.5, 0.62, [404, 220], 1.12), root = (t: number) => path(t, [0.22], 0), bend = (t: number) => path(t, [0, 36], 0);
  const p = (t: number, k: number, u: number): P2 => see(k * HALF, k * (REACH * Math.sin(root(t)) * u + bend(t) * (3 * u * u - u ** 3) / 2), REACH * Math.cos(root(t)) * u), flat = (k: number, u: number) => see(k * HALF, 0, REACH * u), stiff = (t: number, k: number): P2 => see(k * HALF, k * REACH * Math.sin(root(t)), REACH * Math.cos(root(t)));
  const a = (t: number) => during(t, 0), b = (t: number) => during(t, 1), c = (t: number) => since(t, 2), bow = (x: number, from: number, to: number) => many(20, (u) => { const q = from + (to - from) * u; return see(x, 30 * Math.sin(q), 30 * Math.cos(q)); }), dx = -46;
  const rise = (y0: (t: number) => P2, y1: (t: number) => P2, k: number) => <Span from={(t) => { const q = y0(t); return [flat(k, 1)[0] + dx, q[1]]; }} to={(t) => { const q = y1(t); return [flat(k, 1)[0] + dx, q[1]]; }} />;
  const side = (y0: (t: number) => P2, y1: (t: number) => P2, k: number) => (t: number): P2 => [flat(k, 1)[0] + dx - 12, (y0(t)[1] + y1(t)[1]) / 2 + 5];
  return (
    <Art label="整根防倾杆，两端受大小相同、方向相反的力 F_b。管子被拧，每一端退 cψ/2；胳膊再弯 δ；两份加起来是杆端一共走的 z">
      {[-1, 1].map((k) => <path key={k} className="line a" d={line(flat(k, 0), flat(k, 1))} />)}
      <path className="tube big" d={line(see(-HALF, 0, 0), see(HALF, 0, 0))} />
      {[-1, 1].map((k) => <A key={k} className="blade big" d={(t: number) => line(...many(16, (u) => p(t, k, u)))} />)}
      <Mark s="Fb" at={(t) => { const q = p(t, 1, 1); return [q[0] + 12, q[1] + 66]; }}><Vec from={(t) => { const q = p(t, 1, 1); return [q[0], q[1] + 86]; }} to={(t) => { const q = p(t, 1, 1); return [q[0], q[1] + 9]; }} /></Mark>
      <Mark s="Fb" anchor="end" at={(t) => { const q = p(t, -1, 1); return [q[0] - 12, q[1] - 72]; }}><Vec from={(t) => { const q = p(t, -1, 1); return [q[0], q[1] - 86]; }} to={(t) => { const q = p(t, -1, 1); return [q[0], q[1] - 9]; }} /></Mark>
      <Mark s="M" on={a} after={<> = {FB}{it("c")}</>} anchor="middle" at={(() => { const q = see(0, 62, 0); return [q[0], q[1]]; })()}><Along pts={() => bow(70, -0.9, 1.7)} /><Along pts={() => bow(-70, 1.7, -0.9)} /></Mark>
      <Mark s="c" on={a} at={(() => { const q = see(HALF + 34, 0, REACH * 0.5); return [q[0] + 8, q[1] + 6]; })()}><Span from={see(HALF + 26, 0, 0)} to={see(HALF + 26, 0, REACH)} /></Mark>
      <Mark s="psi" on={a} anchor="end" after="/2" at={(t) => { const q = see(HALF, REACH * 0.5 * Math.sin(root(t) / 2), REACH * 0.55); return [q[0] - 20, q[1] + 2]; }}><Along pts={(t) => many(12, (u) => { const q = root(t) * u; return see(HALF, REACH * 0.6 * Math.sin(q), REACH * 0.6 * Math.cos(q)); })} /></Mark>
      {[-1, 1].map((k) => <g key={k}>
        <Mark s="psi" on={(t) => during(t, 0, 1)} before={it("c")} after="/2" anchor="end" at={side(() => flat(k, 1), (t) => stiff(t, k), k)}>{rise(() => flat(k, 1), (t) => stiff(t, k), k)}</Mark>
        <Mark s="del" on={b} anchor="end" at={side((t) => stiff(t, k), (t) => p(t, k, 1), k)}>{rise((t) => stiff(t, k), (t) => p(t, k, 1), k)}</Mark>
        <Show on={c}>{rise(() => flat(k, 1), (t) => p(t, k, 1), k)}<A as="text" textAnchor="end" x={(t: number) => side(() => flat(k, 1), (t) => p(t, k, 1), k)(t)[0]} y={(t: number) => side(() => flat(k, 1), (t) => p(t, k, 1), k)(t)[1]}>{it("z")}</A></Show>
      </g>)}
      <Mark s="kb" on={c} after={<> = {FB} ÷ {it("z")}</>} anchor="middle" at={[360, 560]} say="一端的力，除以这一端走的路"></Mark>
    </Art>
  );
}

/* ---------- 尺寸 ---------- */
/** hollow：一样硬的管子和实心杆，按同一个比例画；再看管壁上每一层使多大劲 */
export function Sizes({ solid, times, shear }: { solid: string; times: string; shear: string }) {
  const k = 6.2e3, ro = (SPEC.od / 2) * k, ri = ro - SPEC.wall * k, rs = (Number.parseFloat(solid) / 2000) * k, one = (t: number) => until(t, 0), two = (t: number) => during(t, 1), three = (t: number) => since(t, 2), x = (t: number) => path(t, [185, 330]), y = 270, z = (t: number) => path(t, [1, 1.9]);
  const circle = (t: number, r: number): P2[] => many(60, (u) => [x(t) + r * z(t) * Math.cos(2 * PI * u), y + r * z(t) * Math.sin(2 * PI * u)]);
  return (
    <Art label={`外径 ${SPEC.od * 1000} 毫米、内径 ${((SPEC.od - 2 * SPEC.wall) * 1000).toFixed(0)} 毫米的管子，和直径 ${solid} 的实心杆一样硬；拧的时候越靠外的钢剪应力越大；六个档位受一样大的力，管子让的一样多，胳膊越立让得越少`}>
      <A className="face" fillRule="evenodd" d={(t: number) => poly(circle(t, ro)) + poly(circle(t, ri))} opacity={(t: number) => until(t, 1)} />
      <Show on={one}><circle className="face" cx={530} cy={y} r={rs} /><text x={530} y={y + 5} textAnchor="middle">直径 {solid}</text><text x={185} y={440} textAnchor="middle">管子</text><text x={530} y={440} textAnchor="middle">实心杆，一样硬，重 {times} 倍</text></Show>
      <Mark s="Dout" on={one} anchor="middle" at={[185, y - ro - 28]} after={` = ${(SPEC.od * 1000).toFixed(0)} mm`}><Span from={[185 - ro, y - ro - 18]} to={[185 + ro, y - ro - 18]} /></Mark>
      <Mark s="Din" on={one} anchor="middle" at={[185, y - 12]} after={` = ${((SPEC.od - 2 * SPEC.wall) * 1000).toFixed(0)} mm`}><Span from={[185 - ri, y]} to={[185 + ri, y]} /></Mark>
      <Show on={two}><A className="span dash" d={(t: number) => line([x(t), y], [x(t) + ro * z(t), y])} /><A as="circle" className="dot" cx={x} cy={y} r={3} /><A className="faint" d={(t: number) => line([x(t), y], [x(t) + ro * z(t), y - 96])} /></Show>
      <Mark s="tau" on={two} at={(t) => [x(t) + ro * z(t) + 14, y - 92]} after={` 最大，${shear}`}>{many(4, (u) => { const r = ri + (ro - ri) * u; return <Vec key={u} from={(t) => [x(t) + r * z(t), y]} to={(t) => [x(t) + r * z(t), y - (96 * r) / ro]} />; })}</Mark>
      <Mark s="rho" on={two} anchor="middle" at={(t) => [x(t) + (ro * z(t)) / 2, y + 40]} say="离轴线多远"><Span from={(t) => [x(t), y + 18]} to={(t) => [x(t) + ((ro + ri) / 2) * z(t), y + 18]} /></Mark>
      {/* 每一档：管子让的、胳膊让的，叠起来 */}
      <Show on={three}><text x={360} y={96} textAnchor="middle" className="dim">前杆两端受 1 kN，杆端退多少（mm）</text>
        {Array.from({ length: STEPS.f }, (_, i) => { const { tube, blade } = give(i + 1), cx = 110 + i * 100, base = 470, u = 31; return (
          <g key={i}><rect className="rod" x={cx - 34} y={base - tube * u} width={68} height={tube * u} /><rect className="front" x={cx - 34} y={base - (tube + blade) * u} width={68} height={Math.max(1, blade * u - 3)} />
            <text x={cx} y={base + 30} textAnchor="middle">D{i + 1}</text><text x={cx} y={base - (tube + blade) * u - 12} textAnchor="middle">{(tube + blade).toFixed(1)}</text>
            {!i && <><text className="in" x={cx} y={base - (tube * u) / 2 + 6} textAnchor="middle">管子</text><text className="in" x={cx} y={base - (tube + blade / 2) * u + 6} textAnchor="middle">胳膊</text></>}</g>); })}
      </Show>
    </Art>
  );
}
