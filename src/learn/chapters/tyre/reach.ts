import { TYRE } from "../../model/reference.ts";
import { slipUse } from "../../model/tyre.ts";
import { sideLeft } from "./model.ts";

/** 车稳稳地走在线上、后轮在推，这一刻要多少、有多少。力的单位都是 N */
export interface Asked {
  /** 前轴、后轴的侧面各要出多少 */ side: { f: number; r: number };
  /** 前轴侧面最多能出多少 */ front: number;
  /** 后轴的圆，每个最多出多少。左右各推一半，写两个轮子的；推力怎么分都行，两个加起来写成一个 */ circles: readonly number[];
  /** 后轮斜 al（rad）时，一共要推多少。不算拖拽的，就是一个不变的数 */ push: (al: number) => number;
}
/** 要出的是能出的几成。三样都不超过 1，车才走得成这样 */
export interface Reach { front: number; /** 后轴的侧面，按最合适的侧偏角算 */ rear: number; /** 只看推力，最弱的那个圆。超过 1，轮子就空转 */ spin: number }

const over = (need: number, have: number) => (need <= 0 ? 0 : have > 0 ? need / have : Infinity);
export function reach({ side, front, circles, push }: Asked): Reach {
  const weak = Math.min(...circles), each = (al: number) => push(al) / circles.length, spin = over(each(0), weak);
  /** 斜 al 时，后轴的侧面能出多少：先扣掉推力 [tyre/side]，再看斜得够不够。推力比最弱的圆还大，就走不成 */
  const gives = (al: number) => (each(al) > weak ? -1 : circles.reduce((sum, most) => sum + sideLeft(most, each(al)), 0) * slipUse(TYRE, al));
  // 斜得少，力还没长足；斜得多，拖拽又占掉太多。最多的地方在中间，两头往里收
  let lo = 0, hi = TYRE.full;
  for (let i = 0; i < 40; i++) { const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3; if (gives(a) < gives(b)) lo = a; else hi = b; }
  return { front: over(side.f, front), rear: over(side.r, Math.max(gives(hi), gives(TYRE.full))), spin };
}
