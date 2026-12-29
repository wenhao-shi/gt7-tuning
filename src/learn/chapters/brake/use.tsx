import { Art, Letter, line, Show, Vec, type P2 } from "../../kit/draw.tsx";
import { share } from "../../kit/format.ts";
import { during } from "../../kit/scrub.ts";
import { G, REF } from "../../model/reference.ts";
import { atTyres, bestShare, DRAGGED, hardware, MAX, MIN, safeShare, STOCK, WET } from "./model.ts";
import { LR, Mark, of, SideCar } from "./car.tsx";

type Num = (t: number) => number;
const only = (i: number, to = i): Num => (t) => during(t, i, to);

/** dial：往前挪、往后挪各得到什么；然后在直道上试一次方向 */
export function Dial() {
  const X = (p: number) => 60 + ((p - MIN) / (MAX - MIN)) * 600, y = 250, ticks = [["雨天", bestShare(WET).beta * 100, "end", 10], ["默认", STOCK, "start", -10], ["干地入弯最多退到这里", safeShare(), "start", -10]] as const;
  return (
    <Art h={560} label="前轴出几成，从 50% 到 85%。往后挪车头更肯进弯，过头了车尾先失守；往前挪车尾更稳，过头了推头。只管带着刹车入弯这一段">
      <Show on={only(0)}>
        <path className="beam" d={line([X(MIN), y], [X(MAX), y])} />{ticks.map(([name, p, anchor, by]) => <g key={name}><path className="tickmark" d={line([X(p), y - 18], [X(p), y + 18])} /><text x={X(p) + by} y={y + (name.length > 2 ? 84 : -34)} textAnchor={anchor}>{name}</text><text x={X(p) + by} y={y + 48} textAnchor={anchor} className="dim">{p.toFixed(0)}%</text></g>)}
        <Vec from={[330, 120]} to={[70, 120]} /><Vec from={[390, 120]} to={[650, 120]} /><text x={70} y={64}>往后挪</text><text x={70} y={96} className="dim">车头更肯进弯</text><text x={650} y={64} textAnchor="end">往前挪</text><text x={650} y={96} textAnchor="end" className="dim">车尾更稳</text>
        <text x={60} y={382}>过头：后轮锁，掉头</text><text x={660} y={382} textAnchor="end">过头：前轮锁，推头</text>
        {[["入弯", "管用", true], ["弯中", "不管", false], ["出弯", "不管", false]].map(([name, does, on], i) => <g key={i}><circle className={on ? "here" : "hollow"} cx={110 + i * 220} cy={470} r={10} /><text x={132 + i * 220} y={477}>{name}<tspan className="dim">{` ${does}`}</tspan></text></g>)}<path className="thin" d={line([60, 412], [660, 412])} />
      </Show>
      <Show on={only(1)}>
        <text x={20} y={40} className="dim">← 直道上踩死，关掉 ABS</text>
        <text x={20} y={90}>拉到最前：前轮先锁</text><SideCar x={330} y={240} k={92} f="lock" r="roll" /><text x={20} y={340}>拉到最后：后轮先锁</text><SideCar x={330} y={490} k={92} f="roll" r="lock" />
        {[[330 - 1.368 * 92, 240], [330 + LR * 92, 490]].map(([x, y]) => [0, 1, 2].map((i) => <circle key={`${x}${i}`} className="smoke" cx={x! + 44 + i * 26} cy={y! - 12 - i * 9} r={12 + i * 6} />))}
      </Show>
    </Art>
  );
}

/** engine：后轮的制动力里有发动机的一份；踩得轻，这一份就显得大 */
export function Engine() {
  const k = 100, x: P2 = [350, 230], hard = hardware(STOCK / 100, 1.4), rows = [["干地全力", 1.4], ["雨天全力", 0.85], ["轻轻一点", 0.4]] as const, L = 190, W = 480, X = (s: number) => L + W * s;
  return (
    <Art h={580} label={`后轮的制动力里有发动机拖住的一份 E。制动器固定给前轴 ${share(hard)}，轮胎处前轴的那一份，干地全力时 ${share(atTyres(hard, 1.4))}，雨天 ${share(atTyres(hard, 0.85))}，轻点一下只有 ${share(atTyres(hard, 0.4))}`}>
      <SideCar x={x[0]} y={x[1]} k={k} f="roll" r="roll" /><rect className="slab" x={x[0] - 0.95 * k} y={x[1] - 0.68 * k} width={62} height={34} rx={4} /><path className="shaft" d={line([x[0] - 0.33 * k, x[1] - 0.5 * k], [x[0] + LR * k, x[1] - 0.33 * k])} /><text x={x[0] - 0.95 * k} y={x[1] - 1.12 * k} textAnchor="middle">发动机</text>
      <Mark s="E" at={[x[0] + LR * k + 98, x[1] + 52]}><Vec className="b" from={[x[0] + LR * k, x[1] + 40]} to={[x[0] + LR * k + 88, x[1] + 40]} /></Mark>
      <text x={x[0] + LR * k + 70} y={x[1] + 20}>制动器</text><Vec from={[x[0] + LR * k, x[1] + 12]} to={[x[0] + LR * k + 62, x[1] + 12]} />
      <Mark s="beh" at={[0, 340]} before="制动器始终分给前轴 " after={` = ${share(hard)}`} />
      {rows.map(([name, d], i) => { const v = atTyres(hard, d), y = 366 + i * 62, X0 = DRAGGED / (REF.mass * G * d); return <g key={name}><text x={0} y={y + 26}>{name}</text><rect className="front" x={L} y={y} width={W * v - 2} height={38} /><rect className="rear" x={X(v)} y={y} width={W * (1 - v - X0) - 1} height={38} /><rect className="more" x={X(1 - X0)} y={y} width={W * X0} height={38} /><text className="in" x={L + 10} y={y + 26}>前轴 {share(v)}</text></g>; })}
      <text x={X(1)} y={340} textAnchor="end" className="dim">红的是 <Letter s={of("E")} /></text><Mark s="be" at={[L, 572]} before="轮胎处，" after="：浅灰那一段" />
    </Art>
  );
}
