import { Art, It, line, Show, Span, Turn, Vec, type P2 } from "../../kit/draw.tsx";
import { during, path, until } from "../../kit/scrub.ts";
import { ARM, LUMP } from "../ballast/index.ts";
import { Bend, Car, ends, go, Inside, Mark, Ray, Way, type F } from "./car.tsx";

/** 每一屏的姿势，都是度：车头朝哪、前轮多打多少、车头和车尾各往哪走。角度都画大了，正负和 model.ts 一样 */
export const POSE = { psi: [0, 0, 26, 26, 26, 0], de: [0, 0, 20, 20, 20, 26], chf: [0, 0, 30, 30, 30, 26], chr: [0, 0, 8, 8, 8, 0] } as const;
const K = 112, SLOW: P2 = [636, 470], KS = 100;

/** rod：从上面看，一根杆连着两团质量。六屏依次量力、角度、角度变多快、车头转多快、方向打多少 */
export function Rod() {
  const at = (k: keyof typeof POSE): F => (t) => path(t, POSE[k]), psi = at("psi"), de = at("de"), chf = at("chf"), chr = at("chr"), k: F = (t) => path(t, [K, K, K, K, K, KS]);
  const cg = (t: number): P2 => [path(t, [392, 392, 430, 430, 430, SLOW[0]]), path(t, [290, 290, 384, 384, 384, SLOW[1] - ARM.r * KS])], e = (t: number) => ends(cg(t), psi(t), k(t)), f = (t: number) => e(t).f, r = (t: number) => e(t).r, g = (t: number) => e(t).g;
  const s: F[] = [0, 1, 2, 3, 4, 5].map((i) => (t: number) => during(t, i)), wheel: F = (t) => psi(t) + de(t), A0 = ends([392, 290], 0, K), P = ends([430, 384], 26, K), push = 150, pull = 92, bar = 170;
  /** 车头、车尾的方向每秒转过 a/v：速度的尖端加上一小段横着的 a */
  const turnBy = (p: P2, deg: number, by: number) => { const tip = go(p, deg, 170), side = go(tip, deg + 90, 170 * Math.tan((by * Math.PI) / 180)); return { tip, side }; }, nf = turnBy(P.f, 30, 13), nr = turnBy(P.r, 8, 13);
  const side = 170, sideways = (deg: number) => side * Math.tan((deg * Math.PI) / 180) * 1.5, wide = sideways(30), small = sideways(8), big = (ARM.f + ARM.r) * KS, R = big / Math.tan((26 * Math.PI) / 180), C: P2 = [SLOW[0] - R, SLOW[1]];
  return (
    <Art label="从上面看一辆左转的车：整车换成压在前后轴上的两团质量，中间一根没有重量的杆。前后各有自己的侧向力、自己走的方向和侧偏角">
      <Inside on={(t) => until(t, 4)} />
      <Car at={cg} k={k} head={psi} steer={de} four={s[0]} />
      {/* 第一屏：两团质量 */}
      <Mark s="Wf" on={s[0]} at={[A0.f[0] + 128, A0.f[1] + 6]} after={<>/<It>g</It></>} say="车头那一团" /><Mark s="Wr" on={s[0]} at={[A0.r[0] + 128, A0.r[1] + 6]} after={<>/<It>g</It></>} say="车尾那一团" />
      <Mark s="L" on={s[0]} anchor="end" at={[212, 296]} say=""><Span from={[226, A0.f[1]]} to={[226, A0.r[1]]} /><path className="span dash" d={line([218, A0.f[1]], [366, A0.f[1]]) + line([218, A0.r[1]], [366, A0.r[1]])} /></Mark>
      <Show on={s[0]}><rect className="front" x={60} y={528} width={bar * LUMP} height={14} /><rect className="rear" x={60} y={556} width={bar} height={14} /><text x={74 + bar} y={541}>真车转起来有多难</text><text x={74 + bar} y={570} className="dim">两团质量的</text></Show>
      <Mark s="kap" on={s[0]} at={[530, 556]} after=" = 上 ÷ 下" />
      {/* 第二屏：力和加速度 */}
      <Mark s="Ff" on={s[1]} anchor="middle" at={[A0.f[0] - push / 2 - 30, A0.f[1] - 16]}><Vec from={[A0.f[0] - 22, A0.f[1]]} to={[A0.f[0] - 22 - push, A0.f[1]]} /></Mark>
      <Mark s="Fr" on={s[1]} anchor="middle" at={[A0.r[0] - pull / 2 - 30, A0.r[1] - 16]}><Vec from={[A0.r[0] - 22, A0.r[1]]} to={[A0.r[0] - 22 - pull, A0.r[1]]} /></Mark>
      <Mark s="af" on={s[1]} anchor="end" at={[A0.f[0] - 176, A0.f[1] + 42]} say=""><Vec className="soft" from={[A0.f[0] - 22, A0.f[1] + 36]} to={[A0.f[0] - 22 - push * 0.93, A0.f[1] + 36]} /></Mark>
      <Mark s="ar" on={s[1]} anchor="end" at={[A0.r[0] - 124, A0.r[1] + 42]} say=""><Vec className="soft" from={[A0.r[0] - 22, A0.r[1] + 36]} to={[A0.r[0] - 22 - pull, A0.r[1] + 36]} /></Mark>
      <Mark s="dom" on={s[1]} at={[A0.g[0] + 124, 296]} say="往弯里转，越转越快"><Turn at={A0.g} r={112} from={-0.5} to={0.55} /></Mark>
      <Mark s="L" on={s[1]} at={[A0.g[0] + 14, 340]}>{null}</Mark>
      {/* 第三屏：角度从哪里量到哪里 */}
      <Show on={(t) => during(t, 2)}><Ray from={f} deg={0} long={200} className="faint" /><Ray from={r} deg={0} long={236} className="faint" /><text x={P.f[0] + 8} y={P.f[1] - 206}>直行时的方向：0</text></Show>
      <Show on={(t) => during(t, 2, 3)}><Ray from={f} deg={psi} long={150} /><Ray from={f} deg={wheel} long={214} /></Show>
      <Mark s="v" on={(t) => during(t, 2)} at={() => { const p = go(P.f, 30, 188); return [p[0] + 12, p[1] + 14]; }} anchor="start"><Way from={f} deg={chf} long={178} /></Mark><Mark s="v" on={(t) => during(t, 2)} at={() => { const p = go(P.r, 8, 188); return [p[0] - 14, p[1] + 14]; }} anchor="end"><Way from={r} deg={chr} long={178} /></Mark>
      <Mark s="chf" on={s[2]} at={go(P.f, 6, 116)} anchor="start"><Bend at={f} r={104} from={0} to={chf} /></Mark>
      <Mark s="de" on={s[2]} at={go(P.f, 60, 128)} anchor="end" say="前轮多打的"><Bend at={f} r={132} from={psi} to={wheel} /></Mark>
      <Mark s="alf" on={s[2]} at={go(P.f, 41, 224)} anchor="end"><Bend at={f} r={204} from={chf} to={wheel} /></Mark>
      <Mark s="psi" on={s[2]} at={go(P.r, -4, 214)}><Bend at={r} r={216} from={0} to={psi} /></Mark>
      <Mark s="chr" on={s[2]} at={go(P.r, -6, 84)}><Bend at={r} r={96} from={0} to={chr} /></Mark>
      <Mark s="alr" on={s[2]} at={go(P.r, 40, 128)} anchor="end"><Bend at={r} r={142} from={chr} to={psi} /></Mark>
      {/* 第四屏：角度变多快 */}
      <Mark s="v" on={s[3]} at={[P.f[0] - 20, P.f[1] - 128]} anchor="start"><Way from={P.f} deg={30} long={170} /><Vec from={nf.tip} to={nf.side} /><path className="span dash" d={line(P.f, nf.side)} /></Mark><Mark s="v" on={s[3]} at={[P.r[0] + 2, P.r[1] - 110]}><Way from={P.r} deg={8} long={170} /><Vec from={nr.tip} to={nr.side} /><path className="span dash" d={line(P.r, nr.side)} /></Mark>
      <Mark s="af" on={s[3]} anchor="middle" at={[(nf.tip[0] + nf.side[0]) / 2 + 14, (nf.tip[1] + nf.side[1]) / 2 - 16]} /><Mark s="ar" on={s[3]} anchor="middle" at={[(nr.tip[0] + nr.side[0]) / 2 + 6, nr.side[1] - 18]} />
      <Mark s="alfd" on={s[3]} at={go(P.f, 52, 224)} anchor="end" say="这个角每秒变多少"><Bend at={P.f} r={204} from={30} to={46} /></Mark><Mark s="alrd" on={s[3]} at={go(P.r, 33, 132)} anchor="end"><Bend at={P.r} r={128} from={8} to={26} /></Mark>
      <Mark s="om" on={s[3]} at={[P.g[0] + 118, P.g[1] - 34]} say="车头每秒转多少"><Turn at={P.g} r={106} from={-0.35} to={0.65} /></Mark>
      {/* 第五屏：两头横着走的快慢，差的就是杆在转 */}
      <Mark s="chf" on={s[4]} anchor="middle" at={[P.f[0] - 18 - wide / 2, P.f[1] - 20]} before={<It>v</It>}><Vec from={[P.f[0] - 18, P.f[1]]} to={[P.f[0] - 18 - wide, P.f[1]]} /></Mark>
      <Mark s="chr" on={s[4]} anchor="end" at={[P.r[0] - 30 - small, P.r[1] + 7]} before={<It>v</It>}><Vec from={[P.r[0] - 18, P.r[1]]} to={[P.r[0] - 18 - small, P.r[1]]} /></Mark>
      <Show on={s[4]}><path className="span dash" d={line([P.f[0] - 18 - small, P.f[1] - 6], [P.f[0] - 18 - small, P.f[1] + 48])} /><path className="span dash" d={line([P.f[0] - 18 - wide, P.f[1] + 6], [P.f[0] - 18 - wide, P.f[1] + 48])} /></Show>
      <Mark s="om" on={s[4]} anchor="middle" at={[P.f[0] - 18 - (wide + small) / 2, P.f[1] + 68]} before={<>多出来的 = <It>L</It></>}><Span from={[P.f[0] - 18 - wide, P.f[1] + 40]} to={[P.f[0] - 18 - small, P.f[1] + 40]} /></Mark>
      <Mark s="om" on={s[4]} at={[P.g[0] + 118, P.g[1] - 34]}><Turn at={P.g} r={106} from={-0.35} to={0.65} /></Mark>
      <Mark s="L" on={s[4]} at={[P.g[0] + 72, P.g[1] + 28]}><Span from={go(P.f, -64, 44)} to={go(P.r, -64, 44)} /></Mark>
      {/* 第六屏：开得很慢 */}
      <Show on={s[5]}><path className="span dash" d={line(C, SLOW) + line(C, [SLOW[0], SLOW[1] - big])} /><circle className="dot" cx={C[0]} cy={C[1]} r={5} /><text x={C[0]} y={C[1] - 18} textAnchor="middle">弯心</text><Ray from={f} deg={0} long={112} /><Ray from={f} deg={26} long={112} /></Show>
      <Mark s="R" on={s[5]} anchor="middle" at={[(C[0] + SLOW[0]) / 2, C[1] + 66]}><Span from={[C[0], C[1] + 36]} to={[SLOW[0], C[1] + 36]} /></Mark>
      <Mark s="L" on={s[5]} at={[SLOW[0] - 60, SLOW[1] - big / 2]} anchor="end"><Span from={[SLOW[0] - 46, SLOW[1]]} to={[SLOW[0] - 46, SLOW[1] - big]} /></Mark>
      <Mark s="de" on={s[5]} at={[SLOW[0] - 28, SLOW[1] - big - 104]} anchor="middle"><Bend at={f} r={92} from={0} to={26} /></Mark>
      <Mark s="de" on={s[5]} at={[C[0] + 130, C[1] - 18]}><Turn at={C} r={116} from={0} to={(26 * Math.PI) / 180} /></Mark>
    </Art>
  );
}
