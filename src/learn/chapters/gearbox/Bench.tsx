import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { settingOf } from "../../../assembly/index.ts";
import { VIEWS } from "../../../assembly/view.ts";
import { DEFAULT_SETUP } from "../../../library/index.ts";
import { C } from "../../../parts/shape.ts";
import { Scene } from "../../three/Scene.tsx";
import { BOX_VIEW } from "./bench.ts";
import { labCar } from "./lab.ts";

const { Rig } = VIEWS.gearbox;
/** 停手以后再转几毫秒就停，不一直占着显卡 */
const KEEP = 5000;
function One({ v }: { v: number }) {
  const invalidate = useThree((s) => s.invalidate), until = useRef(0), setting = useMemo(() => settingOf("gearbox", DEFAULT_SETUP, "r"), []);
  useEffect(() => { until.current = performance.now() + KEEP; invalidate(); }, [v, invalidate]);
  useFrame(() => { if (performance.now() < until.current && !matchMedia("(prefers-reduced-motion: reduce)").matches) invalidate(); });
  return <Rig axle="r" setting={setting} color={C.b} force={C.text} read={() => ({ x: v / 3.6, force: labCar().drive.push(v / 3.6) })} magnify={1} />;
}
/** 实验室里的那只变速箱，接着一个后轮。亮的一对正在传力 */
export default function Bench({ v }: { v: number }) {
  return <Scene label={`变速箱接着后轮，车速每小时 ${v} 公里`} view={BOX_VIEW}><One v={v} /></Scene>;
}
