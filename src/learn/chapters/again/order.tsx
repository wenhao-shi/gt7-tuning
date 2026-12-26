import { Read, Reads } from "../../kit/controls.tsx";
import { Art, line, Turn, Vec, type P2 } from "../../kit/draw.tsx";
import { num, pct, pts } from "../../kit/format.ts";
import { Cell } from "../../kit/room.tsx";
import { CAUSE, CAUSES } from "../../model/gap.ts";
import { hands } from "../../state.ts";
import { Bar, dash, HT, LF, LR, Mark, Top } from "./car.tsx";
import { behind } from "./model.ts";
import { start } from "./start.ts";
import { STILL } from "./trials.ts";

const { use, put } = hands("again");
/** 差速器前面先打开哪几件。总是按原来的次序写，点的先后不算数 */
export const Switches = () => { const on = use((s) => s.on); return <div className="pick switch" role="group" aria-label="在差速器之前先打开哪几件"><span>先打开这几件，再装上差速器：</span>{CAUSES.filter((c) => c !== "diff").map((c) => <button key={c} type="button" role="switch" aria-checked={on.includes(c)} onClick={() => put({ on: CAUSES.filter((x) => (x === c ? !on.includes(c) : on.includes(x))) })}>{CAUSE[c]}</button>)}</div>; };
/** order：左边是整车从上面看，两个后轮各推多少；右边是这一推从哪两份来，又让两根轴各变几成 */
export function Order() {
  const on = use((s) => s.on), now = behind(on), was = behind(start.on), same = !on.length, X = 210, Y = 262, K = 104, ry = Y + LR * K, k = 116 / 2112;
  const sides = [{ s: "Fxi" as const, x: X - HT * K, f: now.in, f0: was.in, name: "内侧后轮", tx: 0, anchor: "start" as const }, { s: "Fxo" as const, x: X + HT * K, f: now.out, f0: was.out, name: "外侧后轮", tx: 420, anchor: "end" as const }];
  // 车头被往哪边拧：内侧多推就往弯外（右），画成一段弧
  const swing = (Pd: number) => Math.PI / 2 - Math.max(-1.2, Math.min(1.2, Pd / 520)), Z = 210, F = (v: number) => Z + v / 11.5, G = (v: number) => Z + v * 7600;
  const push = on.includes("push"), camber = push && on.includes("camber"), rows = [
    { name: push ? "路不一样长，内侧多推" : "初始扭矩，内侧多推", from: 0, to: now.path, c: "front", say: num(now.path, 0, "N"), old: was.path },
    { name: "压得不一样重，还给外侧", from: now.path, to: now.path + now.weight, c: "rear", say: num(-now.weight, 0, "N"), old: undefined },
    ...(camber ? [{ name: "轮子斜着，再差一点", from: now.path + now.weight, to: now.Pd, c: "front", say: num(now.lean, 0, "N"), old: undefined }] : []),
    { name: now.Pd < 0 ? "剩下：外侧多推" : "剩下：内侧多推", from: 0, to: now.Pd, c: "more", say: num(Math.abs(now.Pd), 0, "N"), old: was.Pd },
  ];
  const ends = [{ name: "前轴的极限", v: now.f, v0: was.f }, { name: "后轴的极限", v: now.r, v0: was.r }], top = 344;
  return (
    <>
      <div className="pair sheet twin">
        <Cell wide={0.48} tall={540}><Art w={420} h={560} label={`从上面看，车头朝上，左转。内侧后轮推 ${num(now.in, 0, "N")}，外侧后轮推 ${num(now.out, 0, "N")}`}>
          <text x={0} y={20} className="dim">← 弯心</text><Top x={X} y={Y} k={K} />
          <Turn className="a" at={[X, Y]} r={64} from={Math.PI / 2} to={swing(was.Pd)} />{!same && <Turn className="b" at={[X, Y]} r={84} from={Math.PI / 2} to={swing(now.Pd)} />}
          <text x={X} y={Y + 44} textAnchor="middle">{Math.abs(now.Pd) < 60 ? "车头几乎不被拧" : now.Pd > 0 ? "车头往弯外拧" : "车头往弯里拧"}</text>
          {sides.map(({ s, x, f, f0, name, tx, anchor }) => { const d = anchor === "start" ? -1 : 1; return <g key={s}><Vec className="a" from={[x + d * 22, ry]} to={[x + d * 22, ry - f0 * k]} /><Mark s={s} at={[tx, 536]} anchor={anchor} after={` ${num(f, 0, "N")}`}>{!same && <Vec className="b" from={[x + d * 32, ry]} to={[x + d * 32, ry - f * k]} />}</Mark><text x={tx} y={508} textAnchor={anchor}>{name}</text></g>; })}
        </Art></Cell>
        <Cell wide={0.48} tall={540}><Art w={420} h={560} label={`${rows.map((r) => `${r.name} ${r.say}`).join("；")}；${ends.map((r) => `${r.name} ${pct(r.v)}`).join("；")}；平衡 ${pts(now.step)}`}>
          <text x={Z - 8} y={20} textAnchor="end" className="dim">← 外侧多推</text><text x={Z + 8} y={20} className="dim">内侧多推 →</text>
          {rows.map((r, i) => { const y = 44 + i * 68; return <g key={i}><text x={0} y={y + 14}>{r.name}</text><text x={420} y={y + 14} textAnchor="end">{r.say}</text>{r.old !== undefined && <path className="line a" d={box(F(0), F(r.old), y + 20, 30)} />}{r.from !== r.to && !(same && i === rows.length - 1) && <Bar a={F(r.from)} b={F(r.to)} y={y + 24} h={22} c={r.c} />}{i < rows.length - 2 && !same && dash([F(r.to), y + 46], [F(r.to), y + 92])}</g>; })}
          <path className="mark" d={line([Z, 28], [Z, 314])} /><path className="thin" d={line([0, 326], [420, 326])} />
          <text x={Z - 8} y={top + 6} textAnchor="end" className="dim">← 降低</text><text x={Z + 8} y={top + 6} className="dim">升高 →</text>
          {ends.map((r, i) => { const y = 358 + i * 62; return <g key={r.name}><text x={0} y={y + 14}>{r.name}</text><text x={420} y={y + 14} textAnchor="end">{pct(r.v)}</text><path className="line a" d={box(G(0), G(r.v0), y + 20, 30)} />{!same && <Bar a={G(0)} b={G(r.v)} y={y + 24} h={22} c="more" />}</g>; })}
          <path className="mark" d={line([Z, top + 14], [Z, 474])} />
          <Mark s="dB" at={[0, 512]} before="后减前，平衡动 " after={` ${pts(now.step)}`} /><text x={0} y={542}>{Math.abs(now.step) < STILL ? "几乎不动" : now.step > 0 ? "往推头" : "往甩尾"}</text>
        </Art></Cell>
      </div>
      <p className="key"><i className="a" />什么都不先开<i className="b" />现在<span>前轴快用满的那一刻。后轴更早用满的组合，车到不了这里，是按后轴还撑得住算的</span></p>
    </>
  );
}
const box = (a: number, b: number, y: number, h: number) => { const p: P2[] = [[a, y], [b, y], [b, y + h], [a, y + h]]; return `${line(...p)}Z`; };
export function OrderReads() { const on = use((s) => s.on), now = behind(on), was = behind(start.on); return <Reads><Read name="差速器这一步" was={`什么都不先开 ${pts(was.step)}`}>{pts(now.step)} 点</Read><Read name="装上以前">{pct(now.before.r / now.before.f - 1)}</Read><Read name="装上以后">{pct(now.after.r / now.after.f - 1)}</Read></Reads>; }
