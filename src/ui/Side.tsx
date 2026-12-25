import { useMemo } from "react";
import { assess, balanceTable, DEG, G, type Axle } from "../engine/index.ts";
import { DEFAULT_SETUP, GT3, ITEMS, sameSetup, VERDICT, type Control } from "../library/index.ts";
import { OLD, OLD_IDS, type OldId as ItemId } from "./old.ts";
import { settingOf } from "./bench.ts";
import { BenchPanel } from "./BenchPanel.tsx";
import { REF_G, shiftOf } from "./explain.ts";
import { GripChart } from "./GripChart.tsx";
import { useCorner, useLab } from "./store.ts";
import { Key } from "./Timeline.tsx";

function Slider({ c, hz }: { c: Control; hz?: number }) {
  const { a, b, setValue } = useLab();
  const pos = (v: number) => (v - c.min) / (c.max - c.min);
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label htmlFor={c.key} className="text-sm">{c.name}</label>
        <span className="text-xs text-dim">
          原始 <span className="font-num">{c.format(a[c.key])}</span>
          <span className="font-num ml-3 text-xl text-text">{c.format(b[c.key])}</span> {c.unit}
        </span>
      </div>
      <div className="relative">
        {/* 蓝色刻度标出原始设定；18px 是滑块直径 */}
        <span className="absolute top-1/2 h-4 w-0.5 -translate-x-1/2 -translate-y-1/2 bg-a" aria-hidden
          style={{ left: `calc(9px + (100% - 18px) * ${pos(a[c.key])})` }} />
        <input id={c.key} type="range" className="slider relative block" min={c.min} max={c.max} step={c.step}
          value={b[c.key]} aria-valuetext={`${c.format(b[c.key])} ${c.unit}，原始 ${c.format(a[c.key])}`}
          style={{ "--fill": "var(--color-b)", "--progress": `${pos(b[c.key]) * 100}%` } as React.CSSProperties}
          onChange={(e) => setValue(c.key, Number(e.target.value))} />
      </div>
      {hz !== undefined && <p className="-mt-1 mb-1 text-xs text-dim">自然频率 <span className="font-num text-text">{hz.toFixed(2)}</span> Hz</p>}
    </div>
  );
}

const diff = (d: number, digits: number, unit = "") => {
  const s = Math.abs(d).toFixed(digits);
  return Number(s) === 0 ? "不变" : `${d > 0 ? "↑" : "↓"} ${s}${unit}`;
};

export function Side() {
  const { a, b, cars, item, focus, view, setBoth, setItem, adoptB } = useLab(), { controls, presets, text } = ITEMS[item], { derived } = OLD[item];
  const corner = useCorner();
  const A = useMemo(() => assess(cars.a, REF_G, corner.radius), [cars, corner]), B = useMemo(() => assess(cars.b, REF_G, corner.radius), [cars, corner]);
  // 倾向读平衡表的弯中那一格，两处不会说法不同
  const [midA, midB] = [cars.a, cars.b].map((c) => balanceTable(c, [corner])[0].cells.mid);
  const moved = shiftOf(midA.balance, midB.balance);
  const same = sameSetup(a, b), bench = focus === "bench" && view === "part";
  // 讲解用户改动更大的那根轴
  const changed = (i: ItemId) => ITEMS[i].controls.filter((c) => a[c.key] !== b[c.key]);
  const others = OLD_IDS.filter((i) => i !== item && changed(i).length > 0), own = changed(item).length > 0;
  // 本项没有改动时，变化来自别的项，解释也跟着换
  const lead = others.length && !own ? others[0] : item;
  const partName = (i: ItemId) => OLD[i].partName;
  const move = (x: Axle) => Math.abs(settingOf(b, lead, x) / settingOf(a, lead, x) - 1);
  // 讲解改动更大的那根轴
  const ax: Axle = move("f") >= move("r") ? "f" : "r", axName = ax === "f" ? "前轴" : "后轴";
  const dCap = (B.capacity[ax] / A.capacity[ax] - 1) * 100, dTr = (B.transfer[ax] - A.transfer[ax]) / G;
  const deg = (x: number) => `${(x / DEG).toFixed(2)}°`, kg = (n: number) => `${(n / G).toFixed(0)} kg`, hz = (x: number) => `${x.toFixed(2)} Hz`;
  const rows: [string, string, string, string][] = [
    ["车身侧倾", deg(A.roll), deg(B.roll), diff((B.roll - A.roll) / DEG, 2, "°")],
    ["前轴载荷转移", kg(A.transfer.f), kg(B.transfer.f), diff((B.transfer.f - A.transfer.f) / G, 0, " kg")],
    ["后轴载荷转移", kg(A.transfer.r), kg(B.transfer.r), diff((B.transfer.r - A.transfer.r) / G, 0, " kg")],
    ["弯中极限", `${A.limit.toFixed(3)} g`, `${B.limit.toFixed(3)} g`, diff(B.limit - A.limit, 3, " g")],
    ...(derived ? (["f", "r"] as const).map((x): [string, string, string, string] =>
      [`${x === "f" ? "前" : "后"}自然频率`, hz(A[derived][x]), hz(B[derived][x]), diff(B[derived][x] - A[derived][x], 2)]) : []),
    ["弯中倾向", VERDICT[midA.verdict], VERDICT[midB.verdict], ""],
  ];
  return (
    <aside style={{ gridArea: "side" }} className="overflow-y-auto px-5 py-5" aria-label="设定与原理">
      <section>
        {/* 窄屏没有左侧导航，在这里切换调校项 */}
        <div className="mb-4 grid grid-cols-2 gap-1.5 min-[1080px]:hidden" role="group" aria-label="调校项目">
          {OLD_IDS.map((i) => (
            <button key={i} aria-pressed={i === item} onClick={() => setItem(i)}
              className={`rounded py-2 text-sm ${i === item ? "bg-text text-ink" : "bg-raised hover:bg-line"}`}>{ITEMS[i].name}</button>
          ))}
        </div>
        {controls.map((c) => <Slider key={c.key} c={c} hz={derived && B[derived][c.axle!]} />)}
        <div className="mt-2 grid grid-cols-4 gap-1.5">
          {presets.map((p) => (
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
        {others.length > 0 && !bench && (
          <p className="mt-3 rounded bg-raised px-3 py-2 text-xs leading-relaxed">
            {others.map((i) => `${partName(i)}（${changed(i).map((c) => `${c.name[0]} ${c.format(a[c.key])} → ${c.format(b[c.key])}`).join("，")}）`).join("、")}也改过，
            {own ? "下面是合在一起的结果。" : `${partName(item)}没有改动，下面的变化全部来自${others.map(partName).join("和")}。`}
            <button className="ml-1 underline underline-offset-4 hover:text-white"
              onClick={() => setBoth({ ...b, ...Object.fromEntries(others.flatMap((i) => ITEMS[i].controls).map((c) => [c.key, a[c.key]])) })}>
              只看{partName(item)}
            </button>
          </p>
        )}
      </section>

      {bench ? <BenchPanel /> : <>
      <section className="mt-5 border-t border-line pt-4">
        <h2 className="text-sm font-semibold">同样以 {REF_G}g 过{corner.name}（{(A.speed * 3.6).toFixed(0)} km/h）</h2>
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
            {OLD[lead].why}
            {deg(A.roll)} → {deg(B.roll)}。
          </li>
          <li>
            {lead === item ? OLD[item].together : "前后弹簧和防倾杆"}共同抵抗侧倾，哪根轴更硬，哪根轴分担更多。前轴分担的比例：
            {(A.frontRollShare * 100).toFixed(0)}% → {(B.frontRollShare * 100).toFixed(0)}%。
          </li>
          <li>
            {same || Math.abs(dTr) < 1
              ? "分担比例基本没变，所以两根轴左右轮的载荷差也基本没变。"
              : `${axName}左右轮的载荷差${dTr > 0 ? "拉大" : "缩小"}，这根轴的合计抓地${dCap < 0 ? "减少" : "增加"} ${Math.abs(dCap).toFixed(1)}%。`}
          </li>
          <li>
            抓地先用完的那根轴决定车的脾气。弯中后轮除了抓住弯道，还要出力维持车速，本来就更吃紧。
            {same ? "" : moved.toward === "none" ? "这次改动几乎没有移动弯中的平衡，" : `这次改动让弯中往${VERDICT[moved.toward]}移了 ${moved.by.toFixed(1)} 个百分点，`}
            {same ? "现在" : "改后"}表现为{VERDICT[midB.verdict]}
            {midB.verdict === "neutral" ? "，前后轮几乎同时到极限。"
              : midB.verdict === "understeer" ? "，前轮先到极限。" : "，后轮先到极限。"}
          </li>
        </ol>
        <div className="mt-4"><GripChart name={axName} a={A.load[ax]} b={B.load[ax]} capacity={(n) => cars.a.tyre.gripY(n, 0)} /></div>
      </section>

      </>}
      <p className="mt-5 border-t border-line pt-4 text-xs leading-relaxed text-dim">
        {GT3.note}{text.game}
      </p>
    </aside>
  );
}
