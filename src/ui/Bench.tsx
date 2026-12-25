import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { ITEMS } from "../library/index.ts";
import { C } from "../parts/shape.ts";
import { VIEWS } from "../assembly/view.ts";
import { partOf, readBench, settingOf } from "./bench.ts";
import { EXAGGERATION, useLab } from "./store.ts";

const NAME = { a: "原始", b: "改后" };

/** 跟着零件走的读数，直接写 DOM */
function Tag({ which, at }: { which: "a" | "b"; at: [number, number, number] }) {
  const item = useLab((s) => s.item), axle = useLab((s) => s.bench.axle), setup = useLab((s) => s[which]);
  const out = useRef<HTMLSpanElement>(null), { chart, tag } = partOf(item).bench;
  const { title, detail } = tag(axle, settingOf(setup, item, axle));
  // 固定挂在画布的父元素上。不指定时 Html 跟着 R3F 的事件目标走，而它在场景首次建好后会变一次：
  // 如果那时试验台已经打开，标签会在 React 提交途中卸载重挂，丢掉一个，下次切换时报错
  const canvas = useThree((s) => s.gl.domElement), home = useMemo(() => ({ current: canvas.parentElement! }), [canvas]);
  useFrame(() => {
    const p = readBench(which);
    if (out.current) out.current.textContent =
      `${(Math.abs(p.x) * chart.x.scale).toFixed(1)} ${chart.x.unit}　${(Math.abs(p.force) * chart.y.scale).toFixed(2)} ${chart.y.unit}`;
  });
  return (
    <Html portal={home} position={at} center zIndexRange={[5, 0]} style={{ pointerEvents: "none", whiteSpace: "nowrap" }}>
      <div className={`rounded border-l-2 bg-ink/85 px-2.5 py-1.5 text-xs ${which === "a" ? "max-sm:-translate-x-6" : "max-sm:translate-x-6"}`}
        style={{ borderColor: C[which] }}>
        <p className="font-semibold">{NAME[which]} {title}{detail && <span className="max-sm:hidden">　{detail}</span>}</p>
        <p className="font-num mt-0.5"><span ref={out} /></p>
      </div>
    </Html>
  );
}

function Stand({ which }: { which: "a" | "b" }) {
  const item = useLab((s) => s.item), axle = useLab((s) => s.bench.axle), setup = useLab((s) => s[which]);
  const view = VIEWS[ITEMS[item].part], read = useMemo(() => () => readBench(which), [which]);
  return (
    <group position={view.place[which]}>
      <view.Rig axle={axle} setting={settingOf(setup, item, axle)} color={C[which]} read={read} magnify={view.magnified ? EXAGGERATION : 1} />
      <Tag which={which} at={view.tag[which]} />
    </group>
  );
}

/** 单件试验台：同一个零件的原始与改后并排受力 */
export const Bench = () => {
  const item = useLab((s) => s.item);
  return <group key={item}><Stand which="a" /><Stand which="b" /></group>;
};
