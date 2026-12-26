import { line, type P2 } from "../../kit/draw.tsx";
import { REF, WHEELBASE } from "../../model/reference.ts";

/* 从左边看这辆车，车往左开。单位 m：z 朝后，前轴是 0；h 从地面往上。轴距、重心高和轮子半径是真的，外形是示意 */
const SHELL: P2[] = [[-0.95, 0.14], [-0.98, 0.42], [-0.8, 0.54], [0, 0.8], [0.72, 0.92], [1.4, 1.2], [2.02, 1.21], [2.85, 0.98], [3.5, 0.86], [3.58, 0.42], [3.5, 0.18]];
export const TYRE = 0.35;
/** 画布上的一点：前轴在 x，地面在 y，一米 k 格 */
export const spot = (x: number, y: number, k: number) => (z: number, h: number): P2 => [x + z * k, y - h * k];
export function Side({ x, y, k }: { x: number; y: number; k: number }) {
  const p = spot(x, y, k);
  return (
    <g>
      <path className="ground" d={line(p(-1.3, 0), p(3.95, 0))} /><path className="body solid" d={`${line(...SHELL.map(([z, h]) => p(z, h)))}Z`} />
      {[0, WHEELBASE].map((z) => <g key={z}><circle className="face" cx={p(z, 0)[0]} cy={p(z, TYRE)[1]} r={TYRE * k} /><circle className="rim" cx={p(z, 0)[0]} cy={p(z, TYRE)[1]} r={TYRE * k * 0.55} /></g>)}
    </g>
  );
}
/** 重心：黑白相间的圆 */
export function Centre({ at: [x, y], r = 9 }: { at: P2; r?: number }) {
  return <g><circle className="cog" cx={x} cy={y} r={r} /><path className="cogin" d={`M${x} ${y}V${y - r}A${r} ${r} 0 0 1 ${x + r} ${y}ZM${x} ${y}V${y + r}A${r} ${r} 0 0 1 ${x - r} ${y}Z`} /></g>;
}
/** 重心离前轴多远 */
export const COG = WHEELBASE * (1 - REF.frontWeight);
/** 从车前面看的外形，宽 2 m。中线是 0 */
export const FRONT: P2[] = [[-1, 0.14], [-1, 0.62], [-0.9, 0.78], [-0.7, 0.86], [-0.52, 1.16], [-0.4, 1.21], [0.4, 1.21], [0.52, 1.16], [0.7, 0.86], [0.9, 0.78], [1, 0.62], [1, 0.14]];
