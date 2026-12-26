import type { ReactNode } from "react";
import { A, line, type P2 } from "../../kit/draw.tsx";
import { kit } from "../../kit/kit.tsx";
import { REF, WHEELBASE as L } from "../../model/reference.ts";
import type { SimpleCar } from "../../model/car.ts";

/* 这一章反复用的几样：从上面看的车、从后面和侧面看的车、条和带。整章都是左转，弯心在左，外侧在右 */
export const { Mark, quote, of } = kit("again");
export type Num = (t: number) => number;
export const LF = L * (1 - REF.frontWeight), LR = L * REF.frontWeight, HT = REF.track / 2;

/** 从上面看，车头朝上；(x, y) 是重心，一米 k 格。lit 是正在讲的那根轴 */
export const Top = ({ x, y, k, lit }: { x: number; y: number; k: number; lit?: "f" | "r" }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path className="body solid" d={`M-0.93 ${-LF - 0.45}Q-0.93 ${-LF - 0.95} 0 ${-LF - 1}Q0.93 ${-LF - 0.95} 0.93 ${-LF - 0.45}V${LR + 0.55}Q0.93 ${LR + 0.8} 0.68 ${LR + 0.8}H-0.68Q-0.93 ${LR + 0.8} -0.93 ${LR + 0.55}Z`} />
    {([["f", -LF], ["r", LR]] as const).map(([a, at]) => <g key={a}><path className={lit === a ? "even" : "stem"} d={`M${-HT} ${at}H${HT}`} />{[-HT, HT].map((s) => <rect key={s} className={lit && lit !== a ? "patch" : a === "f" ? "front" : "rear"} x={s - 0.14} y={at - 0.33} width={0.28} height={0.66} rx={0.06} />)}</g>)}
    <circle className="dot" r={0.065} />
  </g>
);
const SHELL: P2[] = [[-0.78, 0.16], [-0.78, 0.44], [-0.7, 0.58], [-0.5, 0.64], [-0.38, 1.02], [-0.27, 1.1], [0.27, 1.1], [0.38, 1.02], [0.5, 0.64], [0.7, 0.58], [0.78, 0.44], [0.78, 0.16]];
/** 从后面看，按真的尺寸：地面在 y，中线在 x，一米 k 格。车身的宽和高跟着轮距和重心高走，只是示意；tone 是原来的蓝虚线还是现在的红线 */
export function Rear({ x, y, k, car, tone = "", lift = 0, bare }: { x: number; y: number; k: number; car: SimpleCar; tone?: "" | "a" | "b"; /** 内侧轮离地多高，画出来的 m */ lift?: number; /** 只画轮子和轴 */ bare?: boolean }) {
  const half = car.track / 2, wide = car.track / REF.track, up = car.cgHeight / REF.cgHeight, c = tone ? `line ${tone}` : "body solid", w = 0.15, tilt = (Math.atan(lift / car.track) * 180) / Math.PI;
  return (
    <g transform={`rotate(${tilt.toFixed(2)} ${x + half * k} ${y})`}>
      {[-1, 1].map((s) => <rect key={s} className={tone ? c : "patch"} x={x + (s * half - w) * k} y={y - 0.66 * k} width={2 * w * k} height={0.66 * k} rx={5} />)}
      <path className={tone ? c : "frame"} d={line([x - (half - w) * k, y - 0.33 * k], [x + (half - w) * k, y - 0.33 * k])} />
      {!bare && <path className={c} d={`${line(...SHELL.map(([u, v]): P2 => [x + u * wide * k, y - v * up * k]))}Z`} />}
    </g>
  );
}
/** 从左边看，车头朝左，前轴在 x */
export const Side = ({ x, y, k, car, tone = "" }: { x: number; y: number; k: number; car: SimpleCar; tone?: "" | "a" | "b" }) => {
  const up = car.cgHeight / REF.cgHeight, c = tone ? `line ${tone}` : "body solid", Y = (v: number) => y - v * up * k, X = (v: number) => x + v * k;
  return <g><path className={c} d={`${line([X(-0.8), y - 0.2 * k], [X(-0.82), Y(0.5)], [X(-0.3), Y(0.72)], [X(0.62), Y(0.86)], [X(1.15), Y(1.18)], [X(1.9), Y(1.2)], [X(L), Y(0.92)], [X(L + 0.8), Y(0.86)], [X(L + 0.8), y - 0.2 * k])}Z`} />{[0, L].map((v) => <circle key={v} className={tone ? c : "face"} cx={X(v)} cy={y - 0.33 * k} r={0.33 * k} />)}</g>;
};
/** 横条，从 a 到 b，不管哪头大 */
export const Bar = ({ a, b, y, h, c }: { a: number; b: number; y: number; h: number; c: string }) => <rect className={c} x={Math.min(a, b)} y={y} width={Math.max(1.5, Math.abs(b - a))} height={h} />;
export const dash = (...p: P2[]) => <path className="span dash" d={line(...p)} />;
/** 亮起来的一段：一直看得见，讲到它时才全亮 */
export const Bright = ({ on, children, ...rest }: { on: Num; children: ReactNode; [k: string]: unknown }) => <A as="text" opacity={(t: number) => (0.5 + 0.5 * on(t)).toFixed(3)} {...rest}>{children}</A>;
