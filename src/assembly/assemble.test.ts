import { describe, expect, setDefaultTimeout, test } from "bun:test";
import { assess, balanceTable, causes, DEG, drive, G, NEUTRAL, PHASES, sampleAt, stanceOf, type Phase } from "../engine/index.ts";
import { CORNERS, DEFAULT_SETUP, GT3, ITEM_IDS, ITEMS, type Setup, type SetupKey, type TuningItem } from "../library/index.ts";
import { benchOf, buildCar, measure, PARTS, settingOf, solve } from "./index.ts";
import { MOTION_RATIO } from "./linkage.ts";
import { LIMIT, magnify } from "./stance.ts";

// 要扫几百套设定，电脑忙的时候默认的 5 秒不够
setDefaultTimeout(60_000);
const car = buildCar(DEFAULT_SETUP);

test("默认设定落在资料给出的 GT3 范围里", () => {
  const { roll, rideFrequency, frontRollShare } = assess(car, 1, 55);
  // optimumg-2：高下压力赛车 0.2–0.7°/g，说的是弹簧和防倾杆。轮胎压扁再添约 0.3°，所以整车一共是 0.94°/g
  const { travel: t } = stanceOf(car)(0, 0, G), suspension = (t[1] - t[0] + t[3] - t[2]) / 2 / car.body.track;
  expect(suspension / DEG).toBeGreaterThan(0.2); expect(suspension / DEG).toBeLessThan(0.7);
  expect(roll).toBeGreaterThan(suspension); expect(roll / DEG).toBeLessThan(1.1);
  // GT7 手册：赛车约 3–5 Hz，setup-genius：2.0–3.5 Hz
  for (const x of ["f", "r"] as const) {
    expect(rideFrequency[x]).toBeGreaterThan(2); expect(rideFrequency[x]).toBeLessThan(5);
    expect(car.axle[x].spring(1) / MOTION_RATIO[x] ** 2).toBeGreaterThan(80e3);
  }
  // 经验法则：前轴侧倾刚度占比比前轴重量占比（48%）高 5 个百分点左右。用户定的默认弹簧前 310、后 170 是 63%，再高 10 个，所以慢弯入弯偏推头
  expect(frontRollShare).toBeGreaterThan(0.53); expect(frontRollShare).toBeLessThan(0.65);
});
test("默认设定就是参考车：级数和百分比换算回资料里的数值", () => {
  const { diff, push, engineBrake } = car.drive, { downforceArea, measuredAt, frontShare, shareAt, dragArea } = GT3.wing.value;
  // 资料里的下压力和前后分配是在各自的车高下量的
  const a = car.aero.areas(measuredAt.f, measuredAt.r), b = car.aero.areas(shareAt.f, shareAt.r);
  expect([diff.preload, diff.power, diff.coast, engineBrake].map((x) => Number(x.toFixed(9)))).toEqual([200, 0.45, 0.65, 1000]);
  expect(car.body).toEqual({ ...GT3.body.value, brakeFront: 0.7 });
  expect([a.f + a.r, b.f / (b.f + b.r), a.drag].map((x) => Number(x.toFixed(9)))).toEqual([downforceArea, frontShare, dragArea]);
  expect([downforceArea, frontShare, dragArea]).toEqual([3.2, 0.44, 1.15]);
  // 推力最多就是最大功率除以车速；每个挡只有一个车速正好用满
  const used = Array.from({ length: 600 }, (_, i) => { const v = 20 + i / 10; return (push(v) * v) / (373e3 * 0.9); });
  expect(Math.max(...used)).toBeLessThan(1 + 1e-9); expect(Math.max(...used)).toBeGreaterThan(0.999);
});
test("每个代表弯都过得完：时间和里程一直增加，没有轮胎超出摩擦圆", () => {
  for (const c of CORNERS) {
    const { frames } = drive(car, c, 1);
    for (let i = 1; i < frames.length; i++) {
      expect(frames[i].t).toBeGreaterThan(frames[i - 1].t); expect(frames[i].s).toBeGreaterThan(frames[i - 1].s);
      expect(Math.max(...frames[i].wheels.map((w) => w.use))).toBeLessThan(1 + 2e-4);
    }
  }
});

/*
 * 平衡表的物理检查。用真实的参考车和整个滑块范围，不用假车：
 * 结论错了会直接教错玩家，而假车测不出数量级的问题。
 */
describe("平衡表", () => {
  const build = (b: Partial<Setup> = {}) => buildCar({ ...DEFAULT_SETUP, ...b });
  const list = ({ min, max, step }: { min: number; max: number; step: number }, n: number) =>
    [...new Set(Array.from({ length: n }, (_, i) => min + Math.round(((max - min) * i) / (n - 1) / step) * step))];
  const [arbF, arbR] = ITEMS.arb.controls, [springF, springR] = ITEMS.spring.controls;
  const bars = list(arbF, 6).flatMap((f) => list(arbR, 7).map((r): Partial<Setup> => ({ "arb.f": f, "arb.r": r })));
  const springs = list(springF, 5).flatMap((f) => list(springR, 4).map((r): Partial<Setup> => ({ "spring.f": f, "spring.r": r })));
  const extremes = [{ "arb.f": 1, "arb.r": 7 }, { "arb.f": 6, "arb.r": 1 }].flatMap((b) => springs.map((s) => ({ ...b, ...s })));
  const SETUPS = [...bars, ...springs, ...extremes];
  /** 每个滑块从头到尾取五处，其余保持默认。配重的位置要先放上配重才有意义 */
  const SLIDERS = ITEM_IDS.flatMap((i) => (ITEMS[i] as TuningItem).controls).flatMap((c) => list(c, 5).map((v): Partial<Setup> => ({ ...(c.key === "ballast.position" ? { "ballast.mass": 100 } : {}), [c.key]: v })));
  const cellsOf = (c: typeof car) => balanceTable(c, CORNERS).flatMap(({ cells }) => PHASES.map((p) => cells[p]));

  test("防倾杆 42 种组合都在内", () => expect(bars.length).toBe(42));

  test("每一格都和回放一致：在那个里程，把车速平方乘上倍数，先用满的正是表里说的那根轴。所有滑块都扫一遍", () => {
    for (const s of [...SETUPS, ...SLIDERS]) {
      const c = build(s);
      for (const { corner, cells } of balanceTable(c, CORNERS)) for (const p of PHASES) {
        const { balance, verdict, at } = cells[p], f = sampleAt(drive(c, corner), at);
        expect(f.s).toBeCloseTo(at, 9); expect(f.balance).toBe(balance);
        const first = f.margin.f.factor < f.margin.r.factor ? "understeer" : "oversteer";
        // 界面写到 0.1 个百分点：写出来的数在 2% 以内，就一定是中性；超出就一定不是
        const shown = Math.abs(Math.round(balance * 1000));
        expect(verdict).toBe(shown <= NEUTRAL * 1000 ? "neutral" : first);
      }
    }
  });
  test("用极限的 70%、85%、100% 回放，每一格的数字都相同", () => {
    for (const s of SETUPS) {
      const c = build(s), full = balanceTable(c, CORNERS, 1);
      for (const pace of [0.5, 0.7, 0.85]) balanceTable(c, CORNERS, pace).forEach((row, i) => {
        for (const p of PHASES) {
          expect(row.cells[p].balance).toBeCloseTo(full[i].cells[p].balance, 4);
          expect(row.cells[p].reason).toBe(full[i].cells[p].reason);
        }
      });
    }
  });
  /*
   * 弯中和出弯不许反向动。以前出弯放宽了 0.5 个百分点：那时车手尽量加油，前面加硬后油门给得更狠，几乎把变化抵消。
   * 现在油门跟着方向走，两套设定给的一样多，不用放宽。
   * 入弯放宽 0.4 个百分点，这是切段本身的误差：同一辆车切 80 段和切 2000 段，入弯最多差 0.42，弯中和出弯不到 0.02。
   * 抽查反向动的那些入弯格，切细十倍后大多变回正确方向，剩下的不到 0.08。
   * 慢弯弯中放宽 0.02 个百分点（实际最多反着动 0.009）：前轴用满时后轮的差速器正好锁住，前面加硬、侧倾变小，
   * 外侧前轮立得更正，多出来的抓地和载荷转移损失的几乎一样多。这一点点是模型里真有的，不是误差
   */
  test("前面加硬，每一格都往推头走；后面加硬，每一格都往甩尾走；每动一小格都不会突然跳", () => {
    const others: Partial<Setup>[] = [{}, { "arb.f": 1, "arb.r": 7 }, { "arb.f": 6, "arb.r": 1 }, { "spring.f": 160, "spring.r": 280 }, { "spring.f": 380, "spring.r": 160 }];
    for (const [control, sign] of [[arbF, 1], [springF, 1], [arbR, -1], [springR, -1]] as const) for (const other of others) {
      const n = (control.max - control.min) / control.step + 1;
      const rows = list(control, n).map((v) => cellsOf(build({ ...other, [control.key]: v })));
      for (let i = 1; i < rows.length; i++) rows[i].forEach((cell, k) => {
        const moved = (cell.balance - rows[i - 1][k].balance) * sign, phase = PHASES[k % 3];
        expect(moved).toBeGreaterThan(phase === "entry" ? -0.004 : phase === "mid" ? -2e-4 : 0); expect(moved).toBeLessThan(0.06);
      });
    }
  });
  /*
   * 界面说“按这辆车的数据，不管弹簧和防倾杆怎么调，出弯总是后轮先用完抓地”。这里是依据。
   * 上一个测试说明前面越硬、后面越软，出弯越往推头走，所以最靠近推头的一端就是前面全硬、后面全软
   */
  describe("出弯总是后轮先用完", () => {
    const all = list(arbF, 6).flatMap((f) => list(arbR, 7).flatMap((r) => list(springF, 3).flatMap((sf) => list(springR, 3).map((sr): Partial<Setup> => ({ "arb.f": f, "arb.r": r, "spring.f": sf, "spring.r": sr })))));
    const most: Partial<Setup> = { "arb.f": 6, "arb.r": 1, "spring.f": 380, "spring.r": 160 };
    const exits = (c: typeof car) => balanceTable(c, CORNERS).map((r) => r.cells.exit.balance);
    test("弹簧和防倾杆的所有组合，每个弯的出弯都是甩尾，最接近 0 的是前面全硬、后面全软", () => {
      const best = exits(build(most));
      for (const s of all) exits(build(s)).forEach((x, i) => { expect(x).toBeLessThan(-NEUTRAL); expect(x).toBeLessThanOrEqual(best[i] + 1e-9); });
    });
    test("同一刻完全不加速，也没有一格是推头", () => {
      for (const s of all.concat(most)) { const c = build(s), x = exits(c); CORNERS.forEach((corner, i) => expect(x[i] - causes(c, corner, "exit").pedal).toBeLessThan(0)); }
    });
    test("五个假设一起取最有利的一端，默认设定仍然全是甩尾；前面全硬、后面全软时高速弯差一点就是中性，所以界面要写“按这辆车的数据”", () => {
      const kind = (s: Partial<Setup>) => {
        const c = build(s), k = 5 / 8;
        return exits({ ...c, body: { ...c.body, yawInertia: 2100, frontWeight: 0.5 }, drive: { ...c.drive, diff: { preload: 100, power: 0.33, coast: 0.6 } },
          tyre: { ...c.tyre, slip: (u) => c.tyre.slip(u) * k, grab: (a) => c.tyre.grab(a / k) } });
      };
      for (const x of kind({})) expect(x).toBeLessThan(-NEUTRAL);
      const [slow, medium, fast] = kind(most);
      expect(slow).toBeLessThan(-NEUTRAL); expect(medium).toBeLessThan(-NEUTRAL); expect(fast).toBeLessThan(0); expect(fast).toBeGreaterThan(-0.03);
    });
  });
  test("制动越靠前，入弯越推头；越靠后，入弯越甩尾。弯中和出弯不受影响", () => {
    const at = (brakeFront: number) => balanceTable({ ...car, body: { ...car.body, brakeFront } }, CORNERS);
    const rows = [0.55, 0.6, 0.65, 0.7, 0.75, 0.8].map(at);
    for (let i = 1; i < rows.length; i++) CORNERS.forEach((_, k) => {
      expect(rows[i][k].cells.entry.balance).toBeGreaterThan(rows[i - 1][k].cells.entry.balance);
      for (const p of ["mid", "exit"] as Phase[]) expect(rows[i][k].cells[p].balance).toBeCloseTo(rows[0][k].cells[p].balance, 2);
    });
  });
  test("差速器三项都调到 0，和开放式差速器一样：左右后轮永远出一样的力；参考车的差速器让每个弯的入弯更推头、出弯更甩尾", () => {
    const open = { ...car, drive: { ...car.drive, diff: { preload: 0, power: 0, coast: 0 } } }, a = balanceTable(open, CORNERS), b = balanceTable(car, CORNERS);
    CORNERS.forEach((c, i) => {
      for (const f of drive(open, c).frames) expect(f.wheels[2].fx).toBe(f.wheels[3].fx);
      expect(b[i].cells.entry.balance).toBeGreaterThan(a[i].cells.entry.balance); expect(b[i].cells.exit.balance).toBeLessThan(a[i].cells.exit.balance);
    });
  });
  test("最大侧倾和转向在装配测试检查过的范围里", () => {
    // assembly.test.ts 检查到 LIMIT.roll 的侧倾和 10.4° 的转向。连杆只看车轮相对车身动了多少，轮胎压扁的那份侧倾不经过它们。
    // 画面画的是整车侧倾：默认设定放大后还在范围里；弹簧和防倾杆都最软时有 1.56°，放大后超出，会被 stance.ts 截住
    const of = (s: Partial<Setup>) => CORNERS.flatMap((c) => drive(build(s), c).frames), by = magnify(DEFAULT_SETUP).roll;
    const deg = SETUPS.concat({ "arb.f": 1, "arb.r": 1, "spring.f": 160, "spring.r": 160 }).flatMap((s) =>
      of(s).map(({ steer, wheels: [a, b, c, d] }) => [Math.max(b.travel - a.travel, d.travel - c.travel) / car.body.track / DEG, Math.abs(steer) / DEG]));
    expect(Math.max(...of({}).map((f) => f.roll)) * by).toBeLessThan(LIMIT.roll);
    expect(Math.max(...deg.map((x) => x[0])) * by).toBeLessThan(LIMIT.roll / DEG);
    expect(Math.max(...deg.map((x) => x[1]))).toBeLessThan(10.4);
  });
});

/** 验收：每个登记的调校项都自动接受这组检查，不用另写 */
describe.each(ITEM_IDS)("调校项 %s", (id) => {
  const item: TuningItem = ITEMS[id];
  test("默认值和预设都在滑块范围内，也都落在格子上", () => {
    for (const s of [DEFAULT_SETUP, ...item.presets.map((p) => ({ ...DEFAULT_SETUP, ...p.b }))]) for (const c of item.controls) {
      expect(s[c.key]).toBeGreaterThanOrEqual(c.min); expect(s[c.key]).toBeLessThanOrEqual(c.max);
      const steps = (s[c.key] - c.min) / c.step;
      expect(Math.abs(steps - Math.round(steps))).toBeLessThan(1e-6);
    }
  });
  test("预设只改这一项的滑块；派生数字都算得出来", () => {
    for (const p of item.presets) for (const k of Object.keys(p.b)) expect(item.controls.map((c) => c.key)).toContain(k as SetupKey);
    for (const m of [...item.measures, ...item.controls.flatMap((c) => [c.lead, c.real])]) if (m) expect(Number.isFinite(measure(solve(DEFAULT_SETUP), m))).toBe(true);
  });
  test("试验台：手动加载到两端不超出图表，对比表行名相同；画的是受力规律时，过原点、单调不减", () => {
    if (!item.part) return;
    for (const c of item.controls) for (const axle of ["f", "r"] as const) {
      const [lo, hi] = [c.min, c.max].map((v) => benchOf(item.part!, { ...DEFAULT_SETUP, [c.key]: v }, axle));
      expect(hi.facts.map((f) => f.name)).toEqual(lo.facts.map((f) => f.name));
      for (const { chart: { x: X, y: Y }, curves: [{ law }], load, manual } of [lo, hi]) {
        const from = (X.min ?? 0) / X.scale, to = X.max / X.scale;
        // 只有交给引擎的就是一条受力规律的零件，才要求过原点、单调不减。功率和推力不是
        const isLaw = typeof PARTS[item.part].model(axle, settingOf(item.part, DEFAULT_SETUP, axle) as never) === "function";
        if (isLaw) expect(law(0)).toBeCloseTo(0, 9);
        for (let i = 1; i <= 20; i++) if (isLaw) expect(law(from + ((to - from) * i) / 20)).toBeGreaterThanOrEqual(law(from + ((to - from) * (i - 1)) / 20));
        for (const l of [load.min, load.max]) {
          const x = manual(l);
          expect(Math.abs(x) * X.scale).toBeLessThanOrEqual(X.max + 1e-9); expect(Math.abs(law(x)) * Y.scale).toBeLessThanOrEqual(Y.max + 1e-9);
        }
      }
    }
  });
});
