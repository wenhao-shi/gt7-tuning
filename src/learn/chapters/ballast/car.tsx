import { A, line, type P2 } from "../../kit/draw.tsx";
import { kit } from "../../kit/kit.tsx";
import { path } from "../../kit/scrub.ts";
import { REF, WHEELBASE as L } from "../../model/reference.ts";
import { ARM } from "./model.ts";

/*
 * 这一章从头到尾是同一辆车：从左边看、从上往下看，车头都朝左，用同一把尺子；从车后面看时是同一个高度。
 * 图里的位置都从前轴量起，单位 m，往后是正。
 */
export const { Mark, quote, of } = kit("ballast");
export type Num = (t: number) => number;
/** 前轴画在 x，一米 k 格；side 是地面在多高，top 是上面那张图的中线在多高 */
export interface Spot { x: number; k: number; side: number; top: number }
export const at = (s: Spot, back: number) => s.x + s.k * back;
/** 重心离前轴 */
export const CG = ARM.f;
const HALF = REF.track / 2;

/** 从左边看，车停在地上 */
export const Side = ({ s }: { s: Spot }) => (
  <g>
    <path className="thin" d={line([at(s, -1.15), s.side], [at(s, L + 1.1), s.side])} />
    <g transform={`translate(${s.x} ${s.side}) scale(${s.k})`}>
      <path className="body solid" vectorEffect="non-scaling-stroke" d={`M-0.86 -0.2Q-0.93 -0.42 -0.8 -0.52C-0.4 -0.74 0.2 -0.84 0.62 -0.88C0.95 -1.12 1.25 -1.23 1.6 -1.22C${L - 0.45} -1.2 ${L + 0.1} -1.02 ${L + 0.62} -0.9L${L + 0.84} -0.86Q${L + 0.92} -0.6 ${L + 0.82} -0.32L${L + 0.8} -0.2Z`} />
      {[0, L].map((x) => <circle key={x} className="face" vectorEffect="non-scaling-stroke" cx={x} cy={-0.33} r={0.33} />)}
    </g>
  </g>
);
/** 从上往下看，车头朝左 */
export const Top = ({ s }: { s: Spot }) => (
  <g transform={`translate(${s.x} ${s.top}) scale(${s.k})`}>
    <path className="body solid" vectorEffect="non-scaling-stroke" d={`M-0.45 -0.93Q-0.9 -0.88 -0.95 0Q-0.9 0.88 -0.45 0.93H${L + 0.6}Q${L + 0.86} 0.93 ${L + 0.86} 0.68V-0.68Q${L + 0.86} -0.93 ${L + 0.6} -0.93Z`} />
    <path className="body" vectorEffect="non-scaling-stroke" d="M1.02 -0.66Q0.62 0 1.02 0.66L1.4 0.56V-0.56ZM2.4 -0.56V0.56L2.75 0.64V-0.64Z" />
    {[0, L].flatMap((x) => [-HALF, HALF].map((y) => <rect key={`${x}${y}`} className="patch" x={x - 0.33} y={y - 0.14} width={0.66} height={0.28} rx={0.06} />))}
  </g>
);
/** 从车后面看。中线在 x，地面在 y */
export function Rear({ x, y, k }: { x: number; y: number; k: number }) {
  const h = HALF * 0.94;
  return (
    <g>
      <path className="thin" d={line([x - 1.05 * k, y], [x + 1.05 * k, y])} />
      <g transform={`translate(${x} ${y}) scale(${k})`}>
        <path className="body solid" vectorEffect="non-scaling-stroke" d={`M${-h} -0.12V-0.72Q${-h} -0.84 ${-h * 0.8} -0.86L${-h * 0.58} -1.18Q0 -1.26 ${h * 0.58} -1.18L${h * 0.8} -0.86Q${h} -0.84 ${h} -0.72V-0.12Z`} />
        {[-1, 1].map((s) => <rect key={s} className="patch" x={s * h * 0.95 - 0.12} y={-0.66} width={0.24} height={0.66} rx={0.05} />)}
      </g>
    </g>
  );
}
/** 一块钢板，中心在 (x, y) */
export const Steel = ({ x, y, w = 34, h = 16, was }: { x: number; y: number; w?: number; h?: number; was?: boolean }) => <rect className={was ? "steel was" : "steel"} x={x - w / 2} y={y - h / 2} width={w} height={h} rx={2} />;

const FOUR = ["总重", "前后分配", "重心高低", "转动难易"] as const, SPOT = [40, 150, 320, 490];
/** 四个数写成一行，正在讲的那个亮着。on 是每一屏亮哪几个（0 到 3） */
export const Four = ({ on, y = 592 }: { on: readonly (readonly number[])[]; y?: number }) => (
  <g>{FOUR.map((name, i) => { const lit: Num = (t) => path(t, on.map((x) => (x.includes(i) ? 1 : 0.38))); return <A key={name} as="text" x={SPOT[i]} y={y} opacity={(t: number) => lit(t).toFixed(2)}>{name}</A>; })}</g>
);
/** 一段横条，从 a 到 b，哪头在前都行 */
export const Bar = ({ a, b, y, h = 30, c }: { a: number; b: number; y: number; h?: number; c: string }) => <rect className={c} x={Math.min(a, b)} y={y} width={Math.max(0, Math.abs(b - a))} height={h} />;
/** 一头尖的横条，从 a 指到 b */
export const Point = ({ a, b, y, h = 26, c = "front" }: { a: number; b: number; y: number; h?: number; c?: string }) => { const d = Math.sign(b - a), n = b - d * Math.min(12, Math.abs(b - a)); return <path className={c} d={`${line([a, y], [n, y], [b, y + h / 2], [n, y + h], [a, y + h])}Z`} />; };
export const dash = (...p: P2[]) => <path className="span dash" d={line(...p)} />;
export const signed = (x: number, digits = 1) => `${x < 0 ? "−" : "+"}${Math.abs(x).toFixed(digits)}`;
