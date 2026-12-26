import { A, Art, It, Letter, line, Show, Span, Turn, Vec, type P2 } from "../../kit/draw.tsx";
import { num } from "../../kit/format.ts";
import { kit } from "../../kit/kit.tsx";
import { during, since } from "../../kit/scrub.ts";
import { at, carOf } from "../../model/gap.ts";
import { RADIUS } from "../../model/reference.ts";
import { FACE_AT, FACES, PLATE, SLOPE } from "./inside.ts";
import { standing } from "./model.ts";
import { STOCK } from "./numbers.ts";
import { MOMENT } from "./start.ts";

/* 差速器里面的定义图：坡道、一叠离合片、扛得住多少 */
const { Mark, of } = kit("diff");
type Num = (t: number) => number;
const { diff, wheelRadius, engineBrake } = carOf(at()).drive, rad = (d: number) => (d * Math.PI) / 180;

/** clamp：先看十字轴的一个头卡在两个压盘中间，再看一叠离合片 */
export function Clamp() {
  const one: Num = (t) => during(t, 0), two: Num = (t) => during(t, 1), C: P2 = [360, 232], r = 46, APEX = r * Math.hypot(1, SLOPE.ramp), low = C[1] + (APEX - 16) / SLOPE.ramp, high = C[1] - (APEX - 16) / SLOPE.coast, touch: P2 = [C[0] - r * Math.SQRT1_2, C[1] + r * Math.SQRT1_2], U = 84;
  const ring = (s: number) => `${line([C[0] + s * 220, 96], [C[0] + s * 16, 96], [C[0] + s * 16, high], [C[0] + s * APEX, C[1]], [C[0] + s * 16, low], [C[0] + s * 16, 400], [C[0] + s * 220, 400])}Z`;
  const I: P2 = [150, 524], Q = 88, AX = 352, MM = 4400, x = (i: number) => 214 + i * 38, top = (i: number) => AX - PLATE.r1[i % 2]! * MM, mean = AX - FACE_AT * MM, D: P2 = [130, 520];
  return (
    <Art h={650} label="十字轴的头压在坡道上，坡道和转动方向夹角 ε；力的一半落在一个压盘上，往外撑的一份是 F_c。F_c 压着一叠离合片，每一个面都受到同样的压力，擦着的地方平均离轴线 r_m">
      <Show on={one}>
        <text x={20} y={30} className="dim">从外往里看一个头，往上是转动的方向</text><path className="ring" d={ring(-1)} /><path className="ring" d={ring(1)} /><circle className="face" cx={C[0]} cy={C[1]} r={r} />
        <text x={C[0] - 206} y={126}>压盘</text><text x={C[0] + 206} y={126} textAnchor="end">压盘</text><text x={C[0]} y={C[1] + 6} textAnchor="middle">十字轴</text>
        <Vec className="soft" from={touch} to={[touch[0] - U, touch[1] + U]} />
        <circle className="face" cx={I[0]} cy={I[1]} r={Q} /><path className="cross0" d={line([I[0] - 74, I[1]], [I[0] + 74, I[1]]) + line([I[0], I[1] - 74], [I[0], I[1] + 74])} /><text x={270} y={618} className="dim">顺着半轴看，四个头合起来算</text>
      </Show>
      <Mark s="Fc" on={one} anchor="end" at={[touch[0] - U - 10, touch[1] + 2]}><Vec from={touch} to={[touch[0] - U, touch[1]]} /></Mark>
      <Mark s="Fc" on={one} at={[C[0] * 2 - touch[0] + U + 10, touch[1] + 2]}><Vec from={[C[0] * 2 - touch[0], touch[1]]} to={[C[0] * 2 - touch[0] + U, touch[1]]} /></Mark>
      <Mark s="Md" on={one} after={<> / 2<Letter s={of("rp")} /></>} anchor="end" at={[C[0] - 24, touch[1] + U + 38]}><Vec from={touch} to={[touch[0], touch[1] + U]} /></Mark>
      <Mark s="ep" on={one} at={[C[0] + APEX + 12, C[1] + 74]}><path className="span dash" d={line([C[0] + APEX, C[1]], [C[0] + APEX, C[1] + 118])} /><Turn at={[C[0] + APEX, C[1]]} r={52} from={-Math.PI / 2} to={-Math.PI / 2 - Math.atan(SLOPE.ramp)} /></Mark>
      <Mark s="rp" on={one} at={[270, 520]} say="轴线到压着坡道的地方"><Span from={I} to={[I[0] + 62, I[1]]} /><path className="faint" d={line([I[0] + 66, I[1]], [262, 516])} /></Mark>
      <Mark s="Md" on={one} at={[270, 568]} say="送进来的扭矩"><Turn at={I} r={Q + 14} from={rad(-70)} to={rad(20)} /></Mark>

      <Show on={two}>
        <text x={20} y={30} className="dim">切开看一侧，只画轴线以上的一半</text><path className="span dash" d={line([60, AX], [690, AX])} /><text x={690} y={AX + 28} textAnchor="end" className="dim">半轴的轴线</text>
        {Array.from({ length: PLATE.count }, (_, i) => <rect key={i} className={i % 2 ? "plateb" : "platea"} x={x(i)} y={top(i)} width={28} height={AX - PLATE.r0 * MM - top(i)} />)}
        {Array.from({ length: FACES }, (_, i) => <text key={i} x={x(i) + 33} y={top(0) - 14} textAnchor="middle">{i + 1}</text>)}
        <path className="frame" d={line([x(6) + 34, top(0) - 6], [x(6) + 34, AX - PLATE.r0 * MM])} /><text x={x(6) + 48} y={top(0) + 14} className="dim">壳体</text>
        <Vec from={[x(6) + 118, mean]} to={[x(6) + 38, mean]} /><text x={x(6) + 126} y={mean + 6}>顶回来</text>
        <circle className="platea" cx={D[0]} cy={D[1]} r={PLATE.r1[1]! * 2000} /><circle className="bore" cx={D[0]} cy={D[1]} r={PLATE.r0 * 2000} /><circle className="span dash" cx={D[0]} cy={D[1]} r={FACE_AT * 2000} /><text x={250} y={622} className="dim">顺着轴看其中一个面</text>
      </Show>
      <Mark s="Fc" on={two} anchor="end" at={[104, mean + 6]}><Vec from={[114, mean]} to={[x(0) - 6, mean]} /></Mark>
      <Mark s="fc" on={two} at={[x(6) + 20, top(0) - 44]} anchor="end" after={` = ${FACES} 个面`} />
      <Mark s="rm" on={two} at={[x(3) + 40, AX - 12]} say="轴线到面的正中"><Span from={[x(3) + 33, AX]} to={[x(3) + 33, mean]} /></Mark>
      <Mark s="rm" on={two} at={[250, 574]} say="从轴线量"><Span from={D} to={[D[0] + FACE_AT * 2000, D[1]]} /><path className="faint" d={line([D[0] + FACE_AT * 1000, D[1] + 4], [242, 568])} /></Mark>
      <Mark s="mc" on={two} after={<> <Letter s={of("Fc")} /></>} at={[250, 446]} say="一个面上擦着的力"><Vec from={[D[0], D[1] - FACE_AT * 2000]} to={[D[0] + 104, D[1] - FACE_AT * 2000]} /></Mark>
    </Art>
  );
}

/** law：扛得住的扭矩随送进来的扭矩怎么变；再除以车轮半径 */
export function Law() {
  const one: Num = (t) => during(t, 0), two: Num = (t) => since(t, 1), X = (m: number) => 312 + m * 0.24, Y = (m: number) => 510 - m * 0.42, end = 1450, holdAt = (m: number) => diff.preload + (m > 0 ? diff.power : diff.coast) * Math.abs(m), M = 1150;
  const s = standing({ n: MOMENT, R: RADIUS }, STOCK), Z = 0.166, x0 = 372, pre = diff.preload / wheelRadius, W: P2 = [168, 300], r = 118;
  return (
    <Art h={650} label={`送进来的扭矩越大，离合片扛得住的左右差越大；不送的时候还有预紧 ${diff.preload} 牛米。除以车轮半径 ${wheelRadius} 米，就是地上的力`}>
      <Show on={one}><g className="axis">
        {[0, 200, 400, 600, 800].map((v) => <g key={v}><path d={line([X(-engineBrake), Y(v)], [X(end), Y(v)])} /><text x={X(-engineBrake) - 8} y={Y(v) + 6} textAnchor="end">{v}</text></g>)}
        {[-1000, -500, 0, 500, 1000].map((v) => <text key={v} x={X(v)} y={Y(0) + 30} textAnchor="middle">{num(v)}</text>)}<path className="base" d={line([X(-engineBrake), Y(0)], [X(end), Y(0)]) + line([X(0), Y(0)], [X(0), Y(860)])} />
        <text x={20} y={36}>左右最多能差多少扭矩（N·m）</text><text x={X(end)} y={Y(0) + 118} textAnchor="end">送进来的扭矩（N·m）</text></g>
        <path className="line" d={line([X(-engineBrake), Y(holdAt(-engineBrake))], [X(0), Y(diff.preload)], [X(end), Y(holdAt(end))])} />
        <text x={X(-engineBrake)} y={84} className="dim">← 松油门</text><text x={X(end)} y={84} textAnchor="end" className="dim">给油 →</text>
      </Show>
      <Mark s="Mz" on={one} anchor="end" at={[X(0) - 22, Y(diff.preload / 2) + 6]}><Span from={[X(0) - 12, Y(0)]} to={[X(0) - 12, Y(diff.preload)]} /></Mark>
      <Mark s="Md" on={one} anchor="middle" at={[X(M / 2), Y(0) + 84]}><Span from={[X(0), Y(0) + 54]} to={[X(M), Y(0) + 54]} /></Mark>
      <Mark s="Mh" on={one} at={[X(M) + 12, Y(110)]}><Span from={[X(M), Y(0)]} to={[X(M), Y(holdAt(M))]} /></Mark>
      <Mark s="be" on={one} at={[X(800) + 70, Y(200) + 32]} anchor="end" before="多送 1，多扛 "><path className="span dash" d={line([X(0), Y(diff.preload)], [X(800), Y(diff.preload)])} /><Vec from={[X(800), Y(diff.preload)]} to={[X(800), Y(holdAt(800))]} /></Mark>

      <Show on={two}>
        <text x={20} y={30} className="dim">从侧面看一个后轮</text><circle className="face" cx={W[0]} cy={W[1]} r={r} /><path className="thin" d={line([20, W[1] + r], [320, W[1] + r])} /><circle className="dot" cx={W[0]} cy={W[1]} r={5} />
        <text x={x0} y={120} className="dim">横向 {MOMENT} g，除过车轮半径以后</text>
        <rect className="front" x={x0} y={172} width={s.want * Z} height={36} />
        <text x={x0} y={262}>预紧：{diff.preload} ÷ {wheelRadius} = {num(pre)} N</text><rect className="platea" x={x0} y={276} width={pre * Z} height={36} />
        <text x={x0 + pre * Z + 8} y={366}>坡道：{num(s.can - pre)} N</text><rect className="platea" x={x0 + pre * Z} y={380} width={(s.can - pre) * Z} height={36} />
        <path className="span dash" d={line([x0 + pre * Z, 276], [x0 + pre * Z, 422])} /><path className="span dash" d={line([x0 + s.want * Z, 166], [x0 + s.want * Z, 230]) + line([x0 + s.want * Z, 276], [x0 + s.want * Z, 470])} /><path className="span dash" d={line([x0 + s.can * Z, 380], [x0 + s.can * Z, 470])} />
        <Span from={[x0 + s.can * Z, 456]} to={[x0 + s.want * Z, 456]} /><text x={x0 + s.want * Z} y={496} textAnchor="end">还差 {num(s.want - s.can)} N，所以在打滑</text>
      </Show>
      <Mark s="rw" on={two} at={[W[0] + 12, W[1] + 64]}><Span from={W} to={[W[0], W[1] + r]} /></Mark>
      <Mark s="Mh" on={two} anchor="middle" at={[W[0], W[1] - r - 34]} say="两个后轮最多差的扭矩"><Turn at={W} r={r + 16} from={rad(140)} to={rad(46)} /></Mark>
      <Mark s="Mh" on={two} anchor="middle" after={<> / <Letter s={of("rw")} /></>} at={[W[0] + 40, W[1] + r + 58]}><Vec from={[W[0], W[1] + r + 18]} to={[W[0] + 120, W[1] + r + 18]} /></Mark>
      <Mark s="Pd" on={two} before="锁住要扛 " after={` = ${num(s.want)} N`} at={[x0, 160]} />
    </Art>
  );
}
