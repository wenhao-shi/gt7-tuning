import { G, type CarModel } from "./model.ts";
import { rates } from "./rates.ts";
import { runoff, type CornerShape, type Runoff } from "./sim.ts";
import { lateralCapacity, limit } from "./steady.ts";

export interface CornerTraits extends CornerShape {
  /** 路肩与颠簸 0–1 */
  bump: number;
  /** 紧接着反向变向的程度 0–1 */
  flow: number;
}

export type Factor = "grip" | "balance" | "traction" | "kerb" | "response";
export type Parts = Record<Factor, number>;

/** 0 = 慢弯，1 = 高速弯 */
export const fastness = (radius: number) => Math.min(Math.max((radius - 30) / 80, 0), 1);

/*
 * 五个分项都换算成同一个单位：相当于多少 % 的过弯抓地。这样才能互相抵消。
 * 下面的系数都是估计值（assumed），没有和真实圈速对照过；得分只用来比较两套设定。
 */
const EST = {
  /** 入弯、弯中、出弯各占多少 */
  phase: { entry: 0.25, mid: 0.45, exit: 0.3 },
  /** 推头够用的范围：前轴比后轴多用掉的抓地比例。高速弯要多留一点后轮余量 */
  enough: { slow: [0, 0.015], fast: [0.01, 0.03] },
  /** 后轮余量每缺 1%，车手要少用多少 % 抓地：慢弯滑了还救得回来，高速弯得全留出来 */
  loose: { slow: 0.5, fast: 1 },
  /** 推头超出够用范围，每多 1% 损失多少 %：要等车头转过来才能给油。慢下来的部分已经算在极限里 */
  push: 0.5,
  /** 最颠的路面起伏多高 m；轮胎压力忽大忽小，其中多少变成抓地损失 */
  bumpHeight: 0.01, bumpLoss: 0.25,
  /** 连续变向时，车身晚 1 s 站稳相当于损失多少 %：一次变向约 1 s */
  settle: 100,
};

const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** 用对数算百分比，对调两套设定时才会严格相反 */
const percent = (x: number) => 100 * Math.log(x);

function build(car: CarModel) {
  // 车速先传 0（不计下压力）：这套赛道评分马上会被移除
  const entry = limit(car, "entry", 0), mid = limit(car, "mid", 0), exit = limit(car, "exit", 0), k = rates(car), p = EST.phase;
  /** 压过起伏时，车轮载荷的波动占静止载荷的比例，前后平均 */
  const shake = (a: "f" | "r") => (k.singleWheel[a] * EST.bumpHeight) / ((k.mass[a] * G) / 2);
  return {
    grip: percent(p.entry * entry.g + p.mid * mid.g + p.exit * exit.g),
    balance: mid.balance,
    /** 出弯极限时，后轴左右两轮合计还能抓住多少 */
    rear: percent(lateralCapacity(car, exit.state.load.r, 0)),
    shake: (shake("f") + shake("r")) / 2,
    /** 车身从直立倒向一侧要多久 s：侧倾周期的四分之一 */
    settle: 1 / (4 * k.rollFrequency),
  };
}
const cache = new WeakMap<CarModel, ReturnType<typeof build>>();
/** 和弯道无关的部分，同一辆车只算一次 */
function traits(car: CarModel) {
  let t = cache.get(car);
  if (!t) cache.set(car, (t = build(car)));
  return t;
}

/** 一套设定在一个弯的五个分项。只和这辆车有关，所以两套相减时谁先谁后只差正负号 */
function score(car: CarModel, c: CornerTraits): Parts {
  const t = traits(car), fast = fastness(c.radius), { slow: s, fast: f } = EST.enough;
  const short = Math.max(0, mix(s[0], f[0], fast) - t.balance), over = Math.max(0, t.balance - mix(s[1], f[1], fast));
  return {
    // 四个轮子合起来能给多少抓地
    grip: t.grip,
    // 推头在够用的范围里不扣分；后轮余量不够要收着开，推头过头要等车头
    balance: -100 * (short * mix(EST.loose.slow, EST.loose.fast, fast) + over * EST.push),
    // 后轴还能抓住多少，决定能多早给油。高速弯马力不足以让后轮打滑
    traction: (1 - fast) * EST.phase.exit * t.rear,
    // 车轮越硬，压过起伏时压力忽大忽小，轮胎贴不住地
    kerb: -100 * c.bump * EST.bumpLoss * t.shake,
    // 晚站稳多久就损失多久。总共就这么点时间，越快能省的越少；路面颠时轮胎贴不住，省下的也用不上
    response: -EST.settle * c.flow * (1 - c.bump) * t.settle,
  };
}

export interface CornerFit<C = CornerTraits> {
  corner: C;
  /** 正值：B 更适合；负值：A 更适合。约等于多少 % 的过弯抓地 */
  delta: number;
  parts: Parts;
  /** B 重放 A 的操作时，在哪里冲出路面。没有冲出为 null */
  runoff: Runoff | null;
}

/**
 * 正值：B 更适合这个弯；负值：A 更适合。
 *
 * 得分是五个分项之和；但同样的操作会让 B 冲出路面时，最多算 0：路都留不住，谈不上更适合。
 * 不按偏离多少米扣分，因为真实车手会修正，画面里的偏离在出弯后会一直累积。
 *
 * 对调 A 和 B：分项严格相反。总分在两个方向都没冲出去时也严格相反，否则不一定：
 * 重放的是另一辆车的操作，两边都可能冲出去，也可能只有一边。那时两边都不能说“更适合”，
 * 硬凑成相反数反而会让其中一边说错。
 */
export function cornerFit<C extends CornerTraits>(a: CarModel, b: CarModel, corner: C): CornerFit<C> {
  const sa = score(a, corner), sb = score(b, corner);
  const parts = {} as Parts;
  let sum = 0;
  for (const k of Object.keys(sa) as Factor[]) sum += parts[k] = sb[k] - sa[k];
  const off = runoff(a, b, corner);
  return { corner, parts, delta: off ? Math.min(sum, 0) : sum, runoff: off };
}

/** 整条赛道取各弯平均 */
export function trackFit<C extends CornerTraits>(a: CarModel, b: CarModel, track: C[]) {
  const corners = track.map((x) => cornerFit(a, b, x));
  const delta = corners.reduce((n, x) => n + x.delta, 0) / corners.length;
  const parts = {} as Parts;
  for (const k of Object.keys(corners[0].parts) as Factor[])
    parts[k] = corners.reduce((n, x) => n + x.parts[k], 0) / corners.length;
  return { corners, delta, parts };
}
