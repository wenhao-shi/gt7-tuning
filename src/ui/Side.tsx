import { useMemo } from "react";
import { ARB } from "../components/arb.ts";
import { SPRING } from "../components/spring.ts";
import { DEFAULT_SETUP, sameSetup, type Setup } from "../physics/car.ts";
import { rideFrequency } from "../physics/rates.ts";
import { useLab, type Item } from "../store.ts";
import { BenchPanel } from "./BenchPanel.tsx";
import { facts, REF_G, VERDICT } from "./explain.ts";
import { GripChart } from "./GripChart.tsx";
import { Key } from "./Timeline.tsx";

interface Control { key: keyof Setup; name: string; min: number; max: number; step: number; show: (s: Setup) => string; unit: string }
const CONTROLS: Record<Item, Control[]> = {
  arb: [
    { key: "arbF", name: "前防倾杆", min: 1, max: ARB.f.steps, step: 1, show: (s) => `D${s.arbF}`, unit: "" },
    { key: "arbR", name: "后防倾杆", min: 1, max: ARB.r.steps, step: 1, show: (s) => `D${s.arbR}`, unit: "" },
  ],
  spring: [
    { key: "springF", name: "前弹簧", min: SPRING.min.f, max: SPRING.max.f, step: SPRING.step, show: (s) => String(s.springF), unit: "N/mm" },
    { key: "springR", name: "后弹簧", min: SPRING.min.r, max: SPRING.max.r, step: SPRING.step, show: (s) => String(s.springR), unit: "N/mm" },
  ],
};
const ITEM: Record<Item, { title: string; part: string }> = {
  arb: { title: "防倾杆", part: "防倾杆" }, spring: { title: "自然频率", part: "弹簧" },
};
const PRESETS: Record<Item, { name: string; b: Partial<Setup> }[]> = {
  arb: [
    { name: "前硬后软", b: { arbF: 6, arbR: 1 } }, { name: "前软后硬", b: { arbF: 1, arbR: 7 } },
    { name: "都硬", b: { arbF: 6, arbR: 7 } }, { name: "都软", b: { arbF: 1, arbR: 1 } },
  ],
  spring: [
    { name: "前硬后软", b: { springF: 280, springR: 160 } }, { name: "前软后硬", b: { springF: 160, springR: 240 } },
    { name: "都硬", b: { springF: 300, springR: 270 } }, { name: "都软", b: { springF: 160, springR: 160 } },
  ],
};

function Slider({ c }: { c: Control }) {
  const { a, b, setValue } = useLab();
  const pos = (v: number) => (v - c.min) / (c.max - c.min);
  const hz = c.key === "springF" ? "f" : c.key === "springR" ? "r" : null;
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label htmlFor={c.key} className="text-sm">{c.name}</label>
        <span className="text-xs text-dim">
          原始 <span className="font-num">{c.show(a)}</span>
          <span className="font-num ml-3 text-xl text-text">{c.show(b)}</span> {c.unit}
        </span>
      </div>
      <div className="relative">
        {/* 蓝色刻度标出原始设定；18px 是滑块直径 */}
        <span className="absolute top-1/2 h-4 w-0.5 -translate-x-1/2 -translate-y-1/2 bg-a" aria-hidden
          style={{ left: `calc(9px + (100% - 18px) * ${pos(a[c.key])})` }} />
        <input id={c.key} type="range" className="slider relative block" min={c.min} max={c.max} step={c.step}
          value={b[c.key]} aria-valuetext={`${c.show(b)} ${c.unit}，原始 ${c.show(a)}`}
          style={{ "--fill": "var(--color-b)", "--progress": `${pos(b[c.key]) * 100}%` } as React.CSSProperties}
          onChange={(e) => setValue(c.key, Number(e.target.value))} />
      </div>
      {hz && <p className="-mt-1 mb-1 text-xs text-dim">自然频率 <span className="font-num text-text">{rideFrequency(b, hz).toFixed(2)}</span> Hz</p>}
    </div>
  );
}

const diff = (d: number, digits: number, unit = "") => {
  const s = Math.abs(d).toFixed(digits);
  return Number(s) === 0 ? "不变" : `${d > 0 ? "↑" : "↓"} ${s}${unit}`;
};

export function Side() {
  const { a, b, item, focus, view, setBoth, setItem, adoptB } = useLab();
  const A = useMemo(() => facts(a), [a]), B = useMemo(() => facts(b), [b]);
  const same = sameSetup(a, b), bench = focus === "bench" && view === "part";
  // 讲解用户改动更大的那根轴
  const other: Item = item === "arb" ? "spring" : "arb";
  const changed = (i: Item) => CONTROLS[i].some((c) => a[c.key] !== b[c.key]);
  const mixed = changed(other), lead = mixed && !changed(item) ? other : item;
  const move = (k: "F" | "R") => Math.abs(b[`${lead}${k}`] / a[`${lead}${k}`] - 1);
  const front = move("F") >= move("R");
  const ax = front ? "f" : "r", axName = front ? "前轴" : "后轴";
  const dCap = ((front ? B.capF / A.capF : B.capR / A.capR) - 1) * 100;
  const dTr = front ? B.transferF - A.transferF : B.transferR - A.transferR;
  const rows: [string, string, string, string][] = [
    ["车身侧倾", `${A.roll.toFixed(2)}°`, `${B.roll.toFixed(2)}°`, diff(B.roll - A.roll, 2, "°")],
    ["前轴载荷转移", `${A.transferF.toFixed(0)} kg`, `${B.transferF.toFixed(0)} kg`, diff(B.transferF - A.transferF, 0, " kg")],
    ["后轴载荷转移", `${A.transferR.toFixed(0)} kg`, `${B.transferR.toFixed(0)} kg`, diff(B.transferR - A.transferR, 0, " kg")],
    ["弯中极限", `${A.limit.toFixed(3)} g`, `${B.limit.toFixed(3)} g`, diff(B.limit - A.limit, 3, " g")],
    ...(item === "spring" ? [
      ["前自然频率", `${A.freqF.toFixed(2)} Hz`, `${B.freqF.toFixed(2)} Hz`, diff(B.freqF - A.freqF, 2)],
      ["后自然频率", `${A.freqR.toFixed(2)} Hz`, `${B.freqR.toFixed(2)} Hz`, diff(B.freqR - A.freqR, 2)],
    ] as [string, string, string, string][] : []),
    ["弯中倾向", VERDICT[A.verdict], VERDICT[B.verdict], ""],
  ];
  return (
    <aside style={{ gridArea: "side" }} className="overflow-y-auto px-5 py-5" aria-label="设定与原理">
      <section>
        {/* 窄屏没有左侧导航，在这里切换调校项 */}
        <div className="mb-4 grid grid-cols-2 gap-1.5 min-[1080px]:hidden" role="group" aria-label="调校项目">
          {(["arb", "spring"] as const).map((i) => (
            <button key={i} aria-pressed={i === item} onClick={() => setItem(i)}
              className={`rounded py-2 text-sm ${i === item ? "bg-text text-ink" : "bg-raised hover:bg-line"}`}>{ITEM[i].title}</button>
          ))}
        </div>
        {CONTROLS[item].map((c) => <Slider key={c.key} c={c} />)}
        <div className="mt-2 grid grid-cols-4 gap-1.5">
          {PRESETS[item].map((p) => (
            <button key={p.name} onClick={() => setBoth({ ...b, ...p.b })}
              className="rounded bg-raised px-1 py-1.5 text-xs hover:bg-line">{p.name}</button>
          ))}
        </div>
        <div className="mt-2 flex gap-4 text-xs text-dim">
          <button className="py-1 underline underline-offset-4 hover:text-text disabled:opacity-40"
            disabled={same} onClick={adoptB}>把改后设为原始</button>
          <button className="py-1 underline underline-offset-4 hover:text-text"
            onClick={() => { setBoth(DEFAULT_SETUP); adoptB(); }}>全部重置</button>
        </div>
        {mixed && !bench && (
          <p className="mt-3 rounded bg-raised px-3 py-2 text-xs leading-relaxed">
            {ITEM[other].part}也改过（{CONTROLS[other].filter((c) => a[c.key] !== b[c.key]).map((c) => `${c.name[0]} ${c.show(a)} → ${c.show(b)}`).join("，")}），
            {changed(item) ? "下面是两项合在一起的结果。" : `${ITEM[item].part}没有改动，下面的变化全部来自${ITEM[other].part}。`}
            <button className="ml-1 underline underline-offset-4 hover:text-white"
              onClick={() => setBoth({ ...b, ...Object.fromEntries(CONTROLS[other].map((c) => [c.key, a[c.key]])) })}>
              只看{ITEM[item].part}
            </button>
          </p>
        )}
      </section>

      {bench ? <BenchPanel /> : <>
      <section className="mt-5 border-t border-line pt-4">
        <h2 className="text-sm font-semibold">同样以 {REF_G}g 过弯</h2>
        <table className="mt-2 w-full text-xs">
          <thead><tr className="text-dim">
            <th><span className="sr-only">项目</span></th>
            <th className="pb-1 text-right font-normal"><Key which="a" /></th>
            <th className="pb-1 text-right font-normal"><Key which="b" /></th>
            <th className="pb-1 text-right font-normal">变化</th>
          </tr></thead>
          <tbody>
            {rows.map(([n, x, y, d]) => (
              <tr key={n} className="border-t border-line">
                <th className="py-1.5 text-left font-normal text-dim">{n}</th>
                <td className="font-num text-right">{x}</td>
                <td className="font-num text-right">{y}</td>
                <td className="font-num text-right">{d}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="mt-5 border-t border-line pt-4">
        <h2 className="text-sm font-semibold">为什么</h2>
        <ol className="mt-2 list-decimal space-y-2.5 pl-4 text-sm leading-relaxed marker:text-dim">
          <li>
            {lead === "arb"
              ? "车身侧倾时，左右车轮一高一低，带着两片刀片反向摆动，把扭力管拧紧。刀片立得越直，杆越硬，侧倾就越小："
              : "车身侧倾时，外侧弹簧压短、内侧伸长。弹簧越硬，同样的力压得越少，侧倾就越小："}
            {A.roll.toFixed(2)}° → {B.roll.toFixed(2)}°。
          </li>
          <li>
            {lead === "arb" && item === "arb" ? "前后两根杆" : "前后弹簧和防倾杆"}共同抵抗侧倾，哪根轴更硬，哪根轴分担更多。前轴分担的比例：
            {A.share.toFixed(0)}% → {B.share.toFixed(0)}%。
          </li>
          <li>
            {same || Math.abs(dTr) < 1
              ? "分担比例基本没变，所以两根轴左右轮的载荷差也基本没变。"
              : `${axName}左右轮的载荷差${dTr > 0 ? "拉大" : "缩小"}，这根轴的合计抓地${dCap < 0 ? "减少" : "增加"} ${Math.abs(dCap).toFixed(1)}%。`}
          </li>
          <li>
            抓地先用完的那根轴决定车的脾气。改后弯中表现为{VERDICT[B.verdict]}
            {B.verdict === "neutral" ? "，前后轮几乎同时到极限。"
              : B.verdict === "understeer" ? "，前轮先到极限。" : "，后轮先到极限。"}
          </li>
        </ol>
        <div className="mt-4"><GripChart name={axName} a={A.load[ax]} b={B.load[ax]} /></div>
      </section>

      </>}
      <p className="mt-5 border-t border-line pt-4 text-xs leading-relaxed text-dim">
        参考车是一辆虚构的前置后驱 GT3，含车手和燃油 1440 kg。防倾杆档位、弹簧范围来自 iRacing 的 GT3 手册，
        杆件尺寸、重心和轮胎是假设值。目前没有计入下压力、车身俯仰和轮胎压缩。GT7 用级数和自然频率表示同样的设定。
      </p>
    </aside>
  );
}
