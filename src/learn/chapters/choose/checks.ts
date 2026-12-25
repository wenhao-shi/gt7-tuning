import type { Sum } from "../../chapter.ts";
import { AWAY } from "./lap.ts";
import { carry, column, FAST_MID, lost, SLOW_IN, solution, wanted, type Set } from "./model.ts";
import { mainStraight } from "./numbers.ts";
import type { Hands } from "./start.ts";

/** 小跑车一圈至少要快几毫秒 */
export const ENOUGH = 150;
const KMH = 1 / 3.6, ms = 1e3;
// 答案要先跑过赛道才知道，所以用到才算：读别的章时不必等
const where: Sum = {
  get answer() { const { v0, a, peak } = mainStraight(); return carry(KMH, v0, a, peak) * ms; }, within: 0.05, unit: "毫秒",
  get slips() {
    const { v0, a, peak } = mainStraight();
    return [
      { value: (KMH / a) * ms, say: "这是开头省下的那一小段。末端要用最快的车速把这段路补上，还要乘括号里的那一项。" },
      { value: carry(1, v0, a, peak) * ms, say: "多的是 1 km/h，要先除以 3.6 换成 m/s。" },
      { value: (KMH / a) * (v0 / peak) * ms, say: "括号里是 1 减去两个车速的比，不是那个比本身。" },
    ];
  },
  hint: "把三个数代进[carry]，车速都换成 m/s，最后乘 1000 变成毫秒。",
};
const pair: Sum = {
  get answer() { return solution().x * 10; }, within: 0.06, unit: "%",
  get slips() {
    const air = column("aero.r"), bar = column("arb.r"), k = -air[SLOW_IN]! / bar[SLOW_IN]!;
    return [
      { value: (wanted() / air[FAST_MID]!) * 10, say: "这只算了下压力自己。后防倾杆在高速弯里往反方向拉，下压力要多加一些才补得回来。" },
      { value: solution().x, say: "这是几步。一步是 10%，题目问的是百分之几。" },
      { value: (wanted() / (air[FAST_MID]! - bar[FAST_MID]! * k)) * 10, say: "后防倾杆那一列是负的，检查一下代进去的正负号。" },
    ];
  },
  hint: "先由低速弯那一行得到 y 是 x 的几倍，再代进高速弯那一行。也可以直接用[pair]。",
  then: () => ({ aero: 130, bar: 6 }),
};
/** 算过的一套，离目标差在哪 */
function stranger({ tries }: Hands): string {
  const last: Set | undefined = tries.at(-1);
  if (!last) return "先摆好滑块，让完整计算跑一圈。";
  const by = lost(last, "light", AWAY);
  if (by <= -ENOUGH) return "";
  if (last["diff.accel"]! < 20) return "看高速弯弯中：现在是哪根轴先用满？再看松开加速灵敏度以后，那一格往哪边走。";
  if (last["brake.front"]! > 70) return "看入弯那一列：三格都是前轴先用满。制动往前挪，是在给最忙的那根轴加活。";
  if (last["arb.f"]! > 3 || last["arb.r"]! < 4) return "入弯三格都要前轴，防倾杆却在往前轴上加载荷。";
  if (last["brake.front"]! < 62) return "制动往后挪过头了：直线刹车时，后轴先用满，入弯省的又赔了回去。";
  return "方向对了，还不够快。看哪个滑块还没有动，它推的是哪几格。";
}
export const checks = { where, pair, stranger };
