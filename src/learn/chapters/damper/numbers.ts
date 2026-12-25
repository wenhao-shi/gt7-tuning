import type { BumpId } from "../../../library/index.ts";
import type { BumpRun } from "../../../engine/index.ts";
import { num, once, share } from "../../kit/format.ts";
import { AT_KNEE, FACE, HOLE, holeOnly, KNEE, leftAt, PIPE, twoLines, withValve } from "./oil.ts";
import { calm, caseOf, ceiling, critical, crossHz, FRONT, heightOf, lab, lockHz, MEAN, modesOf, overshoot, ratios, REAR, rollDamping, STOCK, unbent, VALVE, type Valve } from "./model.ts";
import { alone } from "./ride.ts";
import { solved } from "./checks.ts";

const own = Math.sqrt(FRONT.kw / FRONT.ms), hz = (w: number) => w / (2 * Math.PI), series = (FRONT.kw * FRONT.kt) / (FRONT.kw + FRONT.kt);
const front = once(() => modesOf(FRONT)), rear = once(() => modesOf(REAR)), now = once(() => ratios(FRONT, MEAN)), top = once(() => ceiling(FRONT));
const wheelAlone = 2 * Math.sqrt((FRONT.kw + FRONT.kt) * FRONT.mu), kmh = 100 / 3.6;
const REBOUND: Valve = { bump: 30, rebound: 105 }, FLIP: Valve = { bump: VALVE.rebound, rebound: VALVE.bump };
const pc = (x: number) => share(x, 1), wave = (id: BumpId, v = VALVE, i = 1) => pc(lab(v, id).variation[i]!), jolt = (r: BumpRun) => num(r.jolt, 1);
const pistons = (id: BumpId) => lab(VALVE, id).frames.map((f) => f.wheels[1].piston);
/** 四支减振器一共把多少功率变成热 W */
const heat = () => { const f = lab(VALVE, "rough").frames; return f.reduce((s, x) => s + x.wheels.reduce((t, w, i) => t + STOCK.axle[i < 2 ? "f" : "r"].damper(w.piston) * w.piston, 0), 0) / f.length; };
const mm = (x: number, d = 1) => num(x * 1000, d, "mm");

/** 第一个实验里算出来的阻尼 % */
const FOUND = Math.round(solved);
const pair = (v: Valve) => `${v.bump}/${v.rebound}`, teeth = caseOf("teeth");
export const numbers = {
  /* 车和路上现成的数 */
  mu: () => num(FRONT.mu, 0, "kg"), kt: () => num(FRONT.kt / 1000, 0, "N/mm"), bump: () => `${VALVE.bump}%`, rebound: () => `${VALVE.rebound}%`, stock: () => pair(VALVE), flip: () => pair(FLIP), more: () => pair(REBOUND),
  slowRoad: () => num(caseOf("kerb").speed * 3.6, 0, "km/h"), fastRoad: () => num(caseOf("rough").speed * 3.6, 0, "km/h"), tap: () => num(teeth.speed / (teeth.road.kind === "teeth" ? teeth.road.pitch : 1), 0, "下"),
  ms: () => num(FRONT.ms, 0, "kg"), kw: () => num(FRONT.kw / 1000, 0, "N/mm"), own: () => num(hz(own), 2, "Hz"), stuck: () => mm(500 / FRONT.kw),
  /* 油 */
  face: () => num(FACE.bump * 1e4, 1, "cm²"), knee: () => num(KNEE * 1000, 0, "mm/s"), kneeForce: () => num(AT_KNEE, 0, "N"), bar: () => num(AT_KNEE / FACE.bump / 1e6, 2, "MPa"),
  hole: () => num(Math.sqrt((4 * HOLE) / Math.PI) * 1000, 1, "mm"), pipe: () => num(PIPE * 100, 0, "cm"), burst: () => num(holeOnly(1) / 1000, 0, "kN"), times: () => num(holeOnly(1) / (1440 * 9.81), 0, "倍"),
  fitWorst: () => share(Math.max(...Array.from({ length: 27 }, (_, i) => Math.abs(withValve(0.04 + i * 0.01) / twoLines(0.04 + i * 0.01) - 1)))), heat: () => num(heat(), 0, "W"),
  /* 一个质量 */
  i: () => num(FRONT.i, 3), square: () => num(FRONT.i ** 2, 2), cc: () => num(critical(FRONT), 0, "N·s/m"), ccR: () => num(critical(REAR), 0, "N·s/m"), mean: () => `${MEAN}%`,
  found: () => `${FOUND}%`, best: () => num(calm(FOUND / 100, own) * 1000, 0, "ms"), atHundred: () => num(calm(1, own) * 1000, 0, "ms"), overStock: () => pc(overshoot(MEAN / 100)),
  /* 两个质量 */
  slow: () => num(front().slow.hz, 2, "Hz"), fast: () => num(front().fast.hz, 1, "Hz"), slowR: () => num(rear().slow.hz, 2, "Hz"), fastR: () => num(rear().fast.hz, 1, "Hz"),
  slowNear: () => num(hz(Math.sqrt(series / FRONT.ms)), 2, "Hz"), fastNear: () => num(hz(Math.sqrt((FRONT.kw + FRONT.kt) / FRONT.mu)), 1, "Hz"),
  give: () => num(FRONT.kt / (FRONT.kw + FRONT.kt), 2), wheelC: () => num(wheelAlone, 0, "N·s/m"), wheelAt: () => share(wheelAlone / critical(FRONT)),
  promise: () => num(MEAN / 100, 2), body: () => num(now().body, 2), top: () => num(top().body, 2), topAt: () => share(top().at / 100), twice: () => num(ratios(FRONT, 2 * FOUND).body, 2), once: () => num(ratios(FRONT, FOUND).body, 2), topR: () => num(ceiling(REAR).body, 2),
  lock: () => num(lockHz(FRONT), 2, "Hz"), lockR: () => num(lockHz(REAR), 2, "Hz"),
  /* 接地力 */
  cross: () => num(crossHz(FRONT), 1, "Hz"), crossR: () => num(crossHz(REAR), 1, "Hz"), long: () => num(kmh / crossHz(FRONT), 1, "m"), longR: () => num(kmh / crossHz(REAR), 1, "m"),
  humpLab: () => wave("hump"), humpOwn: () => pc(alone(FRONT, "f", "hump", 1)), roughLab: () => wave("rough"), roughOwn: () => pc(alone(FRONT, "f", "rough", 1)), kerbLab: () => wave("kerb"), kerbOwn: () => pc(alone(FRONT, "f", "kerb", 1)),
  /* 压缩和回弹 */
  kerbFlip: () => wave("kerb", FLIP), roughFlip: () => wave("rough", FLIP), joltKerb: () => jolt(lab(VALVE, "kerb")), joltFlip: () => jolt(lab(FLIP, "kerb")), joltHump: () => jolt(lab(VALVE, "hump")), joltHumpFlip: () => jolt(lab(FLIP, "hump")),
  kerbMore: () => wave("kerb", REBOUND), roughMore: () => wave("rough", REBOUND), airStock: () => num(lab(VALVE, "hump").airborne[1] * 1000, 0, "ms"), airMore: () => num(lab(REBOUND, "hump").airborne[1] * 1000, 0, "ms"),
  sink: () => mm(heightOf(lab({ bump: MEAN, rebound: MEAN }, "rough")) - heightOf(lab(VALVE, "rough"))), sinkHard: () => mm(heightOf(lab(VALVE, "rough")) - heightOf(lab({ bump: VALVE.bump, rebound: 150 }, "rough"))),
  /* 弯的曲线 */
  roughSpeed: () => { const v = pistons("rough"); return num(Math.sqrt(v.reduce((s, x) => s + x * x, 0) / v.length) * 1000, 0, "mm/s"); }, kerbSpeed: () => num(Math.max(...pistons("kerb").map(Math.abs)), 1, "m/s"),
  roughLeft: () => share(leftAt(0.042)), kerbLeft: () => share(leftAt(1.2)), kerbStraight: () => pc(unbent("kerb").variation[1]), joltStraight: () => jolt(unbent("kerb")),
  /* 留给后面 */
  rollF: () => num(rollDamping("f") / 1000, 1), rollR: () => num(rollDamping("r") / 1000, 1),
};
