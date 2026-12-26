import { Art, Letter, line, Show, Span, Turn, Vec, type P2 } from "../../kit/draw.tsx";
import { during, since } from "../../kit/scrub.ts";
import { STOCK } from "./model.ts";
import { Mark, of, Wheel } from "./car.tsx";

type Num = (t: number) => number;
const only = (i: number, to = i): Num => (t) => during(t, i, to), rad = (deg: number) => (deg * Math.PI) / 180;

/** 平衡杆的两头和踩的那一点，格子数 */
const L = 130, R = 590, BAR = 250;
/** pedal：平衡杆，两头各顶一个主缸。左边是前 */
export function Pedal() {
  const f = STOCK / 100, x = L + (R - L) * (1 - f), all = 170;
  return (
    <Art h={560} label="平衡杆横着，两头各顶一个主缸，踏板推在杆上离前主缸近的地方；离前主缸 x_f，离后主缸 x_r，前主缸受的力 S_f 大，后主缸受的力 S_r 小">
      {[[L, "前主缸", "管两个前轮"], [R, "后主缸", "管两个后轮"]].map(([at, name, does]) => <g key={name}><rect className="face" x={+at! - 26} y={BAR + 26} width={52} height={150} rx={8} /><path className="stem" d={line([+at!, BAR], [+at!, BAR + 26])} /><text x={+at!} y={BAR + 210} textAnchor="middle">{name}</text><text x={+at!} y={BAR + 244} textAnchor="middle" className="dim">{does}</text></g>)}
      <path className="beam" d={line([L, BAR], [R, BAR])} />{[L, R].map((at) => <circle key={at} className="tipdot" cx={at} cy={BAR} r={8} />)}
      <Vec className="b" from={[x, BAR - 170]} to={[x, BAR - 14]} /><rect className="fork" x={x - 11} y={BAR - 13} width={22} height={26} rx={5} /><text x={x + 16} y={BAR - 146}>踏板往下推</text>
      <Mark s="xf" anchor="middle" at={[(L + x) / 2, BAR - 62]}><Span from={[L, BAR - 44]} to={[x, BAR - 44]} /></Mark>
      <Mark s="xr" anchor="middle" at={[(x + R) / 2, BAR - 62]}><Span from={[x, BAR - 44]} to={[R, BAR - 44]} /></Mark>
      <Mark s="Sf" at={[L + 44, BAR + 100]}><Vec from={[L, BAR + 16]} to={[L, BAR + 16 + all * f]} /></Mark>
      <Mark s="Sr" anchor="end" at={[R - 44, BAR + 100]}><Vec from={[R, BAR + 16]} to={[R, BAR + 16 + all * (1 - f)]} /></Mark>
    </Art>
  );
}

/** disc：卡钳夹盘，得到力矩；力矩和地面的力在一个轮子上平衡；地面给到头，轮子就停 */
export function Disc() {
  const cut: P2 = [150, 280], C: P2 = [500, 280], D = 150, IN = 88, mid = 121, W: P2 = [360, 262], RW = 178, floor = W[1] + RW, one: P2 = [190, 420], two: P2 = [530, 420], r = 92;
  return (
    <Art label="第一步，刹车片从两面夹住制动盘，每面压力是油压乘活塞面积，摩擦力离轴线 r_d，得到力矩 M；第二步，一个轮子上，M 往停的方向拧，地面往后的力 X 往转的方向拧，力臂是轮子半径；第三步，力矩太大，地面给不出更多，轮子停转，拖着滑">
      <Show on={only(0)}>
        <text x={cut[0]} y={60} textAnchor="middle" className="dim">迎面看盘边</text><text x={C[0]} y={60} textAnchor="middle" className="dim">从侧面看</text>
        <rect className="slab" x={cut[0] - 13} y={cut[1] - D} width={26} height={2 * D} rx={3} />{[-1, 1].map((s) => <g key={s}><rect className="pad" x={cut[0] + (s > 0 ? 15 : -33)} y={cut[1] - D + 8} width={18} height={62} rx={3} /></g>)}
        <circle className="slab" cx={C[0]} cy={C[1]} r={D} /><circle className="hole" cx={C[0]} cy={C[1]} r={IN} /><circle className="tipdot" cx={C[0]} cy={C[1]} r={5} />
        <path className="pad" d={`M${C[0] + D * Math.cos(rad(-20))} ${C[1] + D * Math.sin(rad(-20))}A${D} ${D} 0 0 1 ${C[0] + D * Math.cos(rad(20))} ${C[1] + D * Math.sin(rad(20))}L${C[0] + 94 * Math.cos(rad(20))} ${C[1] + 94 * Math.sin(rad(20))}A94 94 0 0 0 ${C[0] + 94 * Math.cos(rad(-20))} ${C[1] + 94 * Math.sin(rad(-20))}Z`} />
      </Show>
      <Mark s="pb" on={only(0)} anchor="middle" after={<Letter s={of("Ac")} />} at={[cut[0], cut[1] - D - 32]} say="每面"><Vec from={[cut[0] - 120, cut[1] - D + 39]} to={[cut[0] - 36, cut[1] - D + 39]} /><Vec from={[cut[0] + 120, cut[1] - D + 39]} to={[cut[0] + 36, cut[1] - D + 39]} /></Mark>
      <Mark s="Ac" on={only(0)} anchor="middle" at={[cut[0], cut[1] + D + 46]} before="活塞面积 " say="只算一侧" />
      <Mark s="mup" on={only(0)} anchor="end" at={[712, C[1] + 122]} after={<><Letter s={of("pb")} /><Letter s={of("Ac")} /></>} before="摩擦力 "><Vec from={[C[0] + mid, C[1]]} to={[C[0] + mid, C[1] + 96]} /></Mark>
      <Mark s="rd" on={only(0)} anchor="middle" at={[C[0] + 52, C[1] - 12]}><Span from={C} to={[C[0] + mid, C[1]]} /></Mark>
      <Mark s="M" on={only(0)} at={[C[0] - 26, C[1] - D - 40]}><Turn at={C} r={D + 22} from={rad(130)} to={rad(50)} /></Mark>
      <Show on={only(0)}><Turn at={C} r={60} from={rad(200)} to={rad(340)} /><text x={C[0]} y={C[1] + D + 46} textAnchor="middle" className="dim">盘跟着轮子转</text></Show>

      <Show on={only(1)}><path className="ground" d={line([60, floor], [660, floor])} /><Wheel x={W[0]} y={floor} r={RW} state="plain" /><text x={60} y={40} className="dim">← 车往这边开</text></Show>
      <g className="bare"><Mark s="M" on={only(1)} anchor="middle" at={[W[0], W[1] - RW * 0.72 + 42]} say="制动器让它停"><Turn at={W} r={RW * 0.72} from={rad(125)} to={rad(35)} /></Mark></g>
      <Mark s="X" on={only(1)} at={[W[0] + 40, floor + 58]} say="地面往后拉，让它接着转"><Vec from={[W[0], floor + 14]} to={[W[0] + 210, floor + 14]} /></Mark>
      <Mark s="rw" on={only(1)} at={[W[0] + 12, W[1] + RW * 0.62]}><Span from={W} to={[W[0], floor]} /></Mark>

      <Show on={(t) => since(t, 2)}>
        <path className="ground" d={line([40, one[1]], [700, one[1]])} /><Wheel x={one[0]} y={one[1]} r={r} state="roll" /><Wheel x={two[0]} y={two[1]} r={r} state="lock" trail={1.7} />
        <text x={one[0]} y={120} textAnchor="middle">还在滚</text><text x={two[0]} y={120} textAnchor="middle">锁死，拖着滑</text>
        <text x={one[0]} y={160} textAnchor="middle" className="dim">踩得轻</text><text x={two[0]} y={160} textAnchor="middle" className="dim">踩得太重</text>
        <path className="span dash" d={line([one[0] + 140, one[1] + 10], [one[0] + 140, one[1] + 46]) + line([two[0] + 140, two[1] + 10], [two[0] + 140, two[1] + 46])} />
      </Show>
      <Mark s="N" on={(t) => since(t, 2)} at={[one[0] + 14, 214]}><Vec from={[one[0], 176]} to={[one[0], 230]} /></Mark>
      <Mark s="N" on={(t) => since(t, 2)} at={[two[0] + 14, 214]}><Vec from={[two[0], 176]} to={[two[0], 230]} /></Mark>
      <Mark s="X" on={(t) => since(t, 2)} at={[one[0] - 10, one[1] + 66]}><Vec from={[one[0], one[1] + 26]} to={[one[0] + 84, one[1] + 26]} /></Mark>
      <Mark s="mu" on={(t) => since(t, 2)} after={<Letter s={of("N")} />} before="最多 " anchor="middle" at={[one[0] + 140, one[1] + 110]} />
      <Mark s="mu" on={(t) => since(t, 2)} after={<><Letter s={of("N")} />，到头了</>} before="" anchor="middle" at={[two[0] + 70, two[1] + 74]}><Vec from={[two[0], two[1] + 26]} to={[two[0] + 140, two[1] + 26]} /></Mark>
    </Art>
  );
}
