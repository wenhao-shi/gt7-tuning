import { useEffect, useRef } from "react";
import { arbSteps, benchPoint, itemRate, MANUAL, rateOf, stepOf } from "../bench.ts";
import { arbState, bladeAngle } from "../components/arb.ts";
import { springState, wireOf } from "../components/spring.ts";
import { DEG } from "../physics/car.ts";
import { useLab } from "../store.ts";
import { Key } from "./Timeline.tsx";

const W = 306, H = 190, L = 34, R = 10, T = 10, B = 36;
const RANGE = { arb: { x: 20, y: 5, dx: 5, dy: 1 }, spring: { x: 100, y: 16, dx: 20, dy: 4 } } as const;

/** 受力—位移图。线的斜率就是刚度，圆点是试验台此刻的状态 */
function ForceChart() {
  const { a, b, item, bench } = useLab();
  const r = RANGE[item], dots = useRef<Record<string, SVGCircleElement | null>>({});
  const x = (mm: number) => L + (mm / r.x) * (W - L - R), y = (kn: number) => H - B - (kn / r.y) * (H - T - B);
  useEffect(() => {
    let id = 0;
    const tick = () => {
      for (const k of ["a", "b"] as const) {
        const p = benchPoint(k), d = dots.current[k];
        d?.setAttribute("cx", String(x(Math.min(Math.abs(p.x) * 1000, r.x))));
        d?.setAttribute("cy", String(y(Math.min(Math.abs(p.force) / 1000, r.y))));
      }
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [item]);
  const line = (k: number) => {
    // k 的单位 N/mm。线在碰到图框的一侧截断
    const end = Math.min(r.x, (r.y * 1000) / k);
    return `M${x(0)},${y(0)}L${x(end)},${y((k * end) / 1000)}`;
  };
  const kA = itemRate(item, a, bench.axle) / 1000, kB = itemRate(item, b, bench.axle) / 1000;
  const ticks = (max: number, d: number) => Array.from({ length: Math.round(max / d) + 1 }, (_, i) => i * d);
  return (
    <figure>
      <figcaption className="mb-1 flex items-center justify-between text-xs">
        <span>线越陡，零件越硬</span>
        <span className="flex gap-3 text-dim"><Key which="a" /><Key which="b" /></span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img"
        aria-label={`受力与位移的关系。原始 ${kA.toFixed(0)} 牛每毫米，改后 ${kB.toFixed(0)} 牛每毫米`}>
        <g fontSize="10" fill="var(--color-dim)" fontFamily="var(--font-num)">
          {ticks(r.y, r.dy).map((v) => (
            <g key={v}>
              <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="var(--color-line)" />
              <text x={L - 6} y={y(v) + 3.5} textAnchor="end">{v}</text>
            </g>
          ))}
          {ticks(r.x, r.dx).map((v) => <text key={v} x={x(v)} y={H - B + 15} textAnchor="middle">{v}</text>)}
        </g>
        <text x={(L + W - R) / 2} y={H - 5} fontSize="10" fill="var(--color-dim)" textAnchor="middle">
          {item === "arb" ? "杆端位移（mm），纵轴为杆端受力（kN）" : "压缩量（mm），纵轴为载荷（kN）"}
        </text>
        <path d={line(kA)} stroke="var(--color-a)" strokeWidth="2" strokeDasharray="5 3" fill="none" />
        <path d={line(kB)} stroke="var(--color-b)" strokeWidth="2" fill="none" />
        {(["a", "b"] as const).map((k) => (
          <circle key={k} ref={(n) => { dots.current[k] = n; }} r="5" fill={`var(--color-${k})`} stroke="var(--color-ink)" strokeWidth="2" />
        ))}
      </svg>
    </figure>
  );
}

/** 各档刚度：刀片转角均匀增加，刚度却不是 */
function Steps() {
  const { a, b, bench } = useLab(), x = bench.axle, rates = arbSteps(x), max = Math.max(...rates);
  const sa = stepOf(a, x), sb = stepOf(b, x);
  return (
    <div className="mt-5">
      <h3 className="text-xs">每一档的刚度（N/mm）</h3>
      <ol className="mt-2 flex h-28 items-end gap-1.5">
        {rates.map((k, i) => {
          const on = i + 1 === sb ? "b" : i + 1 === sa ? "a" : null;
          return (
            <li key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1 text-[11px]"
              aria-label={`D${i + 1}：${(k / 1000).toFixed(0)} 牛每毫米${i + 1 === sa ? "，原始" : ""}${i + 1 === sb ? "，改后" : ""}`}>
              <span className="font-num">{(k / 1000).toFixed(0)}</span>
              <span className="w-full max-w-6 rounded-t" style={{ height: `${(k / max) * 70}%`, background: on ? `var(--color-${on})` : "#59616f" }} />
              <span className={on ? "" : "text-dim"}>D{i + 1}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function BenchPanel() {
  const { a, b, item, bench, setBench } = useLab(), x = bench.axle, man = MANUAL[item];
  const pair = <T,>(f: (s: typeof a) => T) => [f(a), f(b)] as const;
  const rows: [string, readonly [string, string]][] = item === "arb" ? [
    ["刀片角度", pair((s) => `${(bladeAngle(x, stepOf(s, x)) / DEG).toFixed(0)}°`)],
    ["杆端刚度", pair((s) => `${(itemRate("arb", s, x) / 1000).toFixed(0)} N/mm`)],
    ["变形来自扭力管", pair((s) => `${(arbState(x, stepOf(s, x), 0.01).tubeShare * 100).toFixed(0)}%`)],
    ["变形来自刀片", pair((s) => `${((1 - arbState(x, stepOf(s, x), 0.01).tubeShare) * 100).toFixed(0)}%`)],
  ] : [
    ["钢丝直径", pair((s) => `${(wireOf(rateOf(s, x)) * 1000).toFixed(1)} mm`)],
    ["弹簧刚度", pair((s) => `${(rateOf(s, x) / 1000).toFixed(0)} N/mm`)],
    ["压 8 kN 缩短", pair((s) => `${(8e6 / rateOf(s, x)).toFixed(0)} mm`)],
    ["此时剪应力", pair((s) => `${(springState(rateOf(s, x), 8000 / rateOf(s, x)).shear / 1e6).toFixed(0)} MPa`)],
  ];
  const seg = (on: boolean) => `flex-1 rounded px-2 py-1.5 text-xs ${on ? "bg-text text-ink" : "bg-raised hover:bg-line"}`;
  return (
    <section className="mt-5 border-t border-line pt-4">
      <h2 className="text-sm font-semibold">单件试验台</h2>
      <div className="mt-2 flex gap-1.5" role="group" aria-label="前后轴">
        {(["f", "r"] as const).map((k) => (
          <button key={k} aria-pressed={x === k} className={seg(x === k)} onClick={() => setBench({ axle: k })}>
            {k === "f" ? "前" : "后"}{item === "arb" ? "防倾杆" : "弹簧"}
          </button>
        ))}
      </div>
      <div className="mt-1.5 flex gap-1.5" role="group" aria-label="加载方式">
        <button aria-pressed={!bench.follow} className={seg(!bench.follow)} onClick={() => setBench({ follow: false })}>手动加载</button>
        <button aria-pressed={bench.follow} className={seg(bench.follow)} onClick={() => setBench({ follow: true })}>跟随过弯</button>
      </div>
      {bench.follow ? (
        <p className="mt-3 text-xs leading-relaxed text-dim">
          {item === "arb" ? "两根杆各自按整车侧倾受力，和主画面过弯同步。" : "按弯外侧车轮的压缩量受力，和主画面过弯同步。"}
        </p>
      ) : (
        <div className="mt-3">
          <div className="flex items-baseline justify-between">
            <label htmlFor="load" className="text-sm">{item === "arb" ? "两端反向位移" : "压下去的力"}</label>
            <span className="text-xs text-dim"><span className="font-num text-base text-text">{bench.load[item]}</span> {man.unit}</span>
          </div>
          <input id="load" type="range" className="slider block" min={man.min} max={man.max} step={0.5} value={bench.load[item]}
            style={{ "--fill": "#F2F4F8", "--progress": `${((bench.load[item] - man.min) / (man.max - man.min)) * 100}%` } as React.CSSProperties}
            onChange={(e) => setBench({ load: { ...bench.load, [item]: Number(e.target.value) } })} />
        </div>
      )}
      <div className="mt-4"><ForceChart /></div>
      <table className="mt-3 w-full text-xs">
        <thead><tr className="text-dim">
          <th><span className="sr-only">项目</span></th>
          <th className="pb-1 text-right font-normal"><Key which="a" /></th><th className="pb-1 text-right font-normal"><Key which="b" /></th>
        </tr></thead>
        <tbody>
          {rows.map(([n, [p, q]]) => (
            <tr key={n} className="border-t border-line">
              <th className="py-1.5 text-left font-normal text-dim">{n}</th>
              <td className="font-num text-right">{p}</td><td className="font-num text-right">{q}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {item === "arb" && <Steps />}
      <p className="mt-4 text-sm leading-relaxed">
        {item === "arb"
          ? "刀片平放时像跳板一样容易弯，力传不到扭力管上，杆就软；立起来几乎不弯，变形全靠扭力管，杆就硬。中间几档每转一格变化最大，两头变化很小。"
          : "内径相同，钢丝越粗弹簧越硬：刚度大约随钢丝直径的四次方增长，所以粗一点点就硬很多。"}
      </p>
    </section>
  );
}
