import { Art, line, Show, Span, type P2 } from "../../kit/draw.tsx";
import { during } from "../../kit/scrub.ts";
import { GT3 } from "../../../library/index.ts";
import { DISC_SIZE as S, warm } from "./model.ts";
import { stopping } from "./numbers.ts";

type Num = (t: number) => number;
const only = (i: number, to = i): Num => (t) => during(t, i, to);
const mm = (x: number) => `${Math.round(x * 1000)} mm`;

/** heat：每秒要吃掉多少；一片前盘长什么样；前后两条油路 */
export function Heat() {
  const engine = GT3.engine.value.power, brakes = stopping(), W = (p: number) => (p / brakes) * 560, C: P2 = [230, 270], K = 1150, cut = 560, fin = 14;
  const face = (c: P2, k: number, hot = false) => <g><circle className={hot ? "slab hot" : "slab"} cx={c[0]} cy={c[1]} r={S.outer * k} /><circle className="hole" cx={c[0]} cy={c[1]} r={S.inner * k} /></g>;
  return (
    <Art h={560} label="200 公里每小时全力刹车，每秒变成热的能量大约是发动机最大功率的四倍；一片制动盘外圈是空心的铸铁环，中间是轻的支架；踏板后面分成两条油路，一条管前轮，一条管后轮">
      <Show on={only(0)}>
        {[["发动机全力", engine, 90, "rear"], ["200 km/h 全力刹车", brakes, 190, "front"]].map(([name, p, y, tone]) => <g key={name}><text x={40} y={+y! - 12}>{name}</text><rect className={`${tone}`} x={40} y={y} width={W(+p!)} height={40} /><text x={tone === "front" ? 28 + W(+p!) : 52 + W(+p!)} y={+y! + 27} className={tone === "front" ? "in" : undefined} textAnchor={tone === "front" ? "end" : "start"}>{(+p! / 1e6).toFixed(1)} MW</text></g>)}
        {[0, 1, 2, 3, 4].map((i) => <path key={i} className="mark" d={line([40 + W(engine * i), 90], [40 + W(engine * i), 138]) + line([40 + W(engine * i), 190], [40 + W(engine * i), 238])} />)}
        {face([200, 410], 620, true)}<text x={340} y={390}>一片前盘的铸铁环</text><text x={340} y={430} className="dim">一脚大约热 {Math.round(warm(200, 80) / 10) * 10} 度</text>
      </Show>
      <Show on={only(1)}>
        {face(C, K, true)}<circle className="bell" cx={C[0]} cy={C[1]} r={S.inner * K - 10} /><circle className="hole" cx={C[0]} cy={C[1]} r={34} />
        <text x={C[0]} y={C[1] - 60} textAnchor="middle">轻的支架</text><Span from={C} to={[C[0] + S.outer * K, C[1]]} /><text x={C[0] + 40} y={C[1] + 34}>{mm(S.outer)}</text>
        <text x={cut} y={32} textAnchor="middle" className="dim">切开看</text>
        {[-1, 1].map((s) => <g key={s}><rect className="slab" x={cut + (s > 0 ? fin : -fin - 24)} y={C[1] - S.outer * K} width={24} height={(S.outer - S.inner) * K} /><rect className="slab" x={cut + (s > 0 ? fin : -fin - 24)} y={C[1] + S.inner * K} width={24} height={(S.outer - S.inner) * K} /></g>)}
        {[-1, 1].map((s) => <path key={s} className="fin" d={line([cut - fin, C[1] + s * 146], [cut + fin, C[1] + s * 146])} />)}
        <text x={cut + 52} y={C[1] - 140}>两片铁</text><text x={cut + 52} y={C[1] + 150}>中间空着</text><path className="span dash" d={line([C[0], C[1] - S.inner * K], [cut - 44, C[1] - S.inner * K]) + line([C[0], C[1] - S.outer * K], [cut - 44, C[1] - S.outer * K])} />
        <text x={450} y={C[1] - S.inner * K + 34} className="dim">只有这一圈</text>
      </Show>
      <Show on={only(2)}>
        <text x={20} y={34} className="dim">从上面看，车头在左</text>
        <path className="pipe" d={line([330, 210], [330, 290], [170, 290]) + line([170, 130], [170, 450])} /><path className="pipe r" d={line([400, 210], [400, 290], [590, 290]) + line([590, 130], [590, 450])} />
        <path className="beam" d={line([318, 150], [412, 150])} /><rect className="face" x={314} y={160} width={32} height={62} rx={5} /><rect className="face" x={384} y={160} width={32} height={62} rx={5} /><text x={365} y={122} textAnchor="middle">平衡杆</text>
        {[130, 450].flatMap((y) => [[170, 74, "slab hot"], [590, 74, "slab"]].map(([x, h, c]) => <rect key={`${x}${y}`} className={`${c}`} x={+x! - +h!} y={y - 12} width={2 * +h!} height={24} rx={4} />))}
        <text x={170} y={520} textAnchor="middle">前轮，约七成</text><text x={590} y={520} textAnchor="middle">后轮，约三成</text><text x={365} y={400} textAnchor="middle" className="dim">漏了一条，</text><text x={365} y={434} textAnchor="middle" className="dim">另一条还能刹</text>
      </Show>
    </Art>
  );
}
