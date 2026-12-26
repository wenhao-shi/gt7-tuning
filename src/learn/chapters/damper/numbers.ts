import type { BumpId } from "../../../library/index.ts";
import type { BumpRun } from "../../../engine/index.ts";
import { num, once, share } from "../../kit/format.ts";
import { AT_KNEE, FACE, HOLE, holeOnly, KNEE, leftAt, PIPE, twoLines, withValve } from "./oil.ts";
import { bothSides, calm, caseOf, ceiling, critical, crossHz, eaten, endHz, FRONT, heightOf, lab, lockHz, MEAN, modesOf, OWN, overshoot, ratios, REAR, rollDamping, solved, STOCK, unbent, VALVE, type Valve } from "./model.ts";
import { alone, answer } from "./ride.ts";

const own = OWN, hz = (w: number) => w / (2 * Math.PI), series = (FRONT.kw * FRONT.kt) / (FRONT.kw + FRONT.kt);
const front = once(() => modesOf(FRONT)), rear = once(() => modesOf(REAR)), now = once(() => ratios(FRONT, MEAN)), top = once(() => ceiling(FRONT));
const wheelAlone = 2 * Math.sqrt((FRONT.kw + FRONT.kt) * FRONT.mu), kmh = 100 / 3.6;
const REBOUND: Valve = { bump: 30, rebound: 105 }, FLIP: Valve = { bump: VALVE.rebound, rebound: VALVE.bump };
const pc = (x: number) => share(x, 1), wave = (id: BumpId, v = VALVE, i = 1) => pc(lab(v, id).variation[i]!), jolt = (r: BumpRun) => num(r.jolt, 1);
const pistons = (id: BumpId) => lab(VALVE, id).frames.map((f) => f.wheels[1].piston);
const mm = (x: number, d = 1) => num(x * 1000, d, "mm");

/** 正好冲过头 5% 的阻尼 % */
const FOUND = Math.round(solved);
const pair = (v: Valve) => `${v.bump}/${v.rebound}`, teeth = caseOf("teeth");
export const numbers = {
  /* 车和路上现成的数 */
  mu: () => num(FRONT.mu, 0, "kg"), kt: () => num(FRONT.kt / 1000, 0, "N/mm"), bump: () => `${VALVE.bump}%`, rebound: () => `${VALVE.rebound}%`, stock: () => pair(VALVE), flip: () => pair(FLIP), more: () => pair(REBOUND),
  slowRoad: () => num(caseOf("kerb").speed * 3.6, 0, "km/h"), tap: () => num(teeth.speed / (teeth.road.kind === "teeth" ? teeth.road.pitch : 1), 0, "下"),
  ms: () => num(FRONT.ms, 0, "kg"), kw: () => num(FRONT.kw / 1000, 0, "N/mm"), own: () => num(hz(own), 2, "Hz"), stuck: () => mm(500 / FRONT.kw),
  /* 油 */
  face: () => num(FACE.bump * 1e4, 1, "cm²"), knee: () => num(KNEE * 1000, 0, "mm/s"), kneeForce: () => num(AT_KNEE, 0, "N"),
  hole: () => num(Math.sqrt((4 * HOLE) / Math.PI) * 1000, 1, "mm"), pipe: () => num(PIPE * 100, 0, "cm"), times: () => num(holeOnly(1) / (1440 * 9.81), 0, "倍"),
  fitWorst: () => share(Math.max(...Array.from({ length: 27 }, (_, i) => Math.abs(withValve(0.04 + i * 0.01) / twoLines(0.04 + i * 0.01) - 1)))),
  /* 一个质量 */
  i: () => num(FRONT.i, 3), square: () => num(FRONT.i ** 2, 2), cc: () => num(critical(FRONT), 0, "N·s/m"), ccR: () => num(critical(REAR), 0, "N·s/m"), mean: () => `${MEAN}%`,
  found: () => `${FOUND}%`, best: () => num(calm(FOUND / 100, own) * 1000, 0, "ms"), quick: () => num(calm(0.7, own) * 1000, 0, "ms"), atHundred: () => num(calm(1, own) * 1000, 0, "ms"),
  /* 两个质量 */
  slow: () => num(front().slow.hz, 2, "Hz"), fast: () => num(front().fast.hz, 1, "Hz"), slowR: () => num(rear().slow.hz, 2, "Hz"), fastR: () => num(rear().fast.hz, 1, "Hz"),
  slowNear: () => num(hz(Math.sqrt(series / FRONT.ms)), 2, "Hz"), fastNear: () => num(hz(Math.sqrt((FRONT.kw + FRONT.kt) / FRONT.mu)), 1, "Hz"),
  give: () => num(FRONT.kt / (FRONT.kw + FRONT.kt), 2), wheelC: () => num(wheelAlone, 0, "N·s/m"), wheelAt: () => share(wheelAlone / critical(FRONT)),
  promise: () => num(MEAN / 100, 2), body: () => num(now().body, 2), bodyR: () => num(ratios(REAR, MEAN).body, 2), top: () => num(top().body, 2), twice: () => num(ratios(FRONT, 2 * FOUND).body, 2), once: () => num(ratios(FRONT, FOUND).body, 2), peak: () => `${top().at}%`, topR: () => num(ceiling(REAR).body, 2),
  lock: () => num(lockHz(FRONT), 2, "Hz"),
  /* 接地力 */
  cross: () => num(crossHz(FRONT), 1, "Hz"), long: () => num(kmh / crossHz(FRONT), 1, "m"), end: () => num(endHz(FRONT), 1, "Hz"), endLong: () => num(kmh / endHz(FRONT), 0, "m"), swayLow: () => num(answer(FRONT, 0.35, 5).body, 1, "倍"), swayHigh: () => num(answer(FRONT, 1.4, 5).body, 1, "倍"),
  humpLab: () => wave("hump"), humpOwn: () => pc(alone(FRONT, "f", "hump", 1)), roughLab: () => wave("rough"), roughOwn: () => pc(alone(FRONT, "f", "rough", 1)), kerbLab: () => wave("kerb"), kerbOwn: () => pc(alone(FRONT, "f", "kerb", 1)), teethLab: () => wave("teeth"), teethOwn: () => pc(alone(FRONT, "f", "teeth", 1)), kerbBoth: () => pc(bothSides().variation[1]),
  /* 压缩和回弹 */
  kerbFlip: () => wave("kerb", FLIP), roughFlip: () => wave("rough", FLIP), joltKerb: () => jolt(lab(VALVE, "kerb")), joltFlip: () => jolt(lab(FLIP, "kerb")), joltHump: () => jolt(lab(VALVE, "hump")), joltHumpFlip: () => jolt(lab(FLIP, "hump")),
  joltTeeth: () => jolt(lab(VALVE, "teeth")), joltTeethFlip: () => jolt(lab(FLIP, "teeth")), joltRough: () => jolt(lab(VALVE, "rough")), joltRoughFlip: () => jolt(lab(FLIP, "rough")),
  kerbMore: () => wave("kerb", REBOUND), roughMore: () => wave("rough", REBOUND), airStock: () => num(lab(VALVE, "hump").airborne[1] * 1000, 0, "ms"), airMore: () => num(lab(REBOUND, "hump").airborne[1] * 1000, 0, "ms"),
  eatRough: () => num(eaten(VALVE, "rough"), 0, "J"), eatRoughFlip: () => num(eaten(FLIP, "rough"), 0, "J"), eatHump: () => num(eaten(VALVE, "hump"), 0, "J"), eatHumpFlip: () => num(eaten(FLIP, "hump"), 0, "J"),
  sink: () => mm(heightOf(lab({ bump: MEAN, rebound: MEAN }, "rough")) - heightOf(lab(VALVE, "rough"))),
  /* 弯的曲线 */
 kerbSpeed: () => num(Math.max(...pistons("kerb").map(Math.abs)), 1, "m/s"), kerbLeft: () => share(leftAt(1.2)), kerbStraight: () => pc(unbent("kerb").variation[1]),
  /* 留给后面 */
  rollF: () => num(rollDamping("f") / 1000, 1), rollR: () => num(rollDamping("r") / 1000, 1),
};
