import type { Trial } from "../../chapter.ts";
import { brief } from "../../kit/format.ts";
import { AT, BEST, change, CORNERS, FAST, FOUND, full, GOAL, handed, KEPT, NOSE, pressed, running, shareMoved, STEP, STOCK, TAIL, type Ride } from "./model.ts";
import type { Hands } from "./start.ts";

/** 离最好的高度这么近，就是正好，mm */
export const NEAR = 1.5;
/** 一共少压不到这么多，就是几乎没少 */
export const LITTLE = 0.01;
/** 车跑起来以后，底板前面沉了多少、离最好的还差多少（正数是还在上面）mm，一共少压几成 */
export function floorAt(park: number, speed: number) { const now = running({ f: park, r: STOCK.r }, speed).H.f, { all, most } = pressed(park, speed); return { now, sunk: park - now, above: now - BEST.f, less: most ? 1 - all / most : 0 }; }
const put = (park: number, speed = AT): Partial<Hands> => ({ park, speed, ride: { f: handed(park), r: STOCK.r } });
const level: Trial<Hands> = {
  presets: [{ name: "原始", set: put(STOCK.f) }, { name: "停着就放到最好", set: put(BEST.f) }, { name: "跑起来正好", set: put(FOUND) }, { name: "正好的再开快", set: put(FOUND, 250) }, { name: "停下", set: put(STOCK.f, 0) }],
  tell: ({ park, speed }) => {
    if (!speed) return "车停着，没有风，底板就在滑块放的高度。空气还没有帮轮子抓地。";
    const { sunk, above, less } = floorAt(park, speed), down = sunk < 0.5 ? "车还慢，几乎没有沉" : `跑起来沉了 ${sunk.toFixed(0)} mm`;
    if (Math.abs(above) <= NEAR) return `${down}，正好落在最好的高度。空气把车压得最紧，抓地最多。`;
    const by = `${Math.abs(above).toFixed(0)} mm`, lost = less < LITTLE ? "一共几乎没有少压，抓地差不多" : `一共少压 ${brief(less)}，抓地少一点`;
    return above > 0 ? `${down}，还在最好的高度上面 ${by}。${lost}。` : `${down}，已经低过最好的高度 ${by}。${less < LITTLE ? "一共几乎没有少压" : `一共少压 ${brief(less)}`}，可是刹车时更容易蹭地。`;
  },
};

const NAME = { 20: "慢弯", 55: "中速弯", 130: "快弯" } as Record<number, string>;
/** 平衡动了不到这么多，就当没有动 */
export const STILL = 0.003;
/** 前后分配挪了不到这么多，就当没有挪 */
export const HELD = 0.005;
/** 三个弯各变快了没有：1 快了，−1 慢了，0 几乎没变 */
export const faster = (h: Ride) => CORNERS.map((R) => { const x = change(h, R).limit; return x >= GOAL ? 1 : x <= -GOAL ? -1 : 0; });
export const stands = (h: Ride) => CORNERS.map((R) => ({ name: NAME[R]!, by: change(h, R).limit, ok: change(h, R).limit >= GOAL }));
const pair: Trial<Hands> = {
  presets: [{ name: "原始", set: { ride: STOCK } }, { name: "只降前面", set: { ride: NOSE } }, { name: "只降后面", set: { ride: TAIL } }, { name: "一起降", set: { ride: { f: STOCK.f - STEP, r: STOCK.r - STEP } } }, { name: "后面多降两倍", set: { ride: KEPT } }],
  tell: ({ ride }) => {
    if (ride.f === STOCK.f && ride.r === STOCK.r) return "慢弯里车头先滑，快弯里车尾先滑。所以快弯要多照顾后轮，慢弯要多照顾前轮。";
    const moved = shareMoved(ride.f - STOCK.f, ride.r - STOCK.r), way = faster(ride), by = change(ride, FAST).balance, now = full(ride, FAST).balance;
    const did = Math.abs(moved) < HELD ? "下压力的前后分配几乎没变" : `下压力往${moved > 0 ? "前" : "后"}搬了 ${(Math.abs(moved) * 100).toFixed(0)} 个百分点`;
    const list = ([[1, "更快"], [-1, "更慢"], [0, "几乎没变"]] as const).map(([w, say]) => { const names = CORNERS.filter((_, i) => way[i] === w).map((R) => NAME[R]); return names.length === 3 ? `三个弯都${say}` : names.length ? `${names.join("和")}${say}` : ""; }).filter(Boolean).join("，");
    const feel = Math.abs(by) < STILL ? "平衡几乎不动" : by < 0 ? "车尾更容易甩" : now > STILL ? "换成车头先滑" : "车尾更稳";
    return `${did}：${list}。快弯的弯中，${feel}。`;
  },
};
export const trials = { level, pair };
