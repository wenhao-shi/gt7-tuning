import { sym } from "../../chapter.ts";
import { num } from "../../kit/format.ts";
import links from "../links/index.ts";
import { DEG, SET, STOCK } from "./model.ts";

/** 前面几章的字母接着用 */
export const symbols = {
  ...links.symbols,
  /* 倾斜 */
  c: sym("\\chi", "倾斜：车轮顶部朝弯心倒多少，相对路面。朝弯外倒是负的", "度或弧度"), cs: sym("\\chi_0", "外倾：停着时，车轮顶部朝车身倒多少", "度或弧度", `前 ${SET.f}°，后 ${SET.r}°（假设）`),
  co: sym("\\chi_{\\text{外}}", "外侧轮的倾斜", "度或弧度"), ci: sym("\\chi_{\\text{内}}", "内侧轮的倾斜", "度或弧度"),
  cl: sym("\\chi_\\varphi", "车身歪了以后，车轮少朝弯心倒多少", "度或弧度"), cb: sym("\\chi_b", "过弯抓地最大时的倾斜", "度或弧度", `${num(STOCK.best / DEG)}°（假设）`), cx: sym("\\chi_0^{*}", "让整根轴抓地最大的外倾", "度或弧度"),
  pt: sym("\\varphi_t", "车身歪的角度里，轮胎压扁的那一份", "度或弧度"),
  /* 轮胎 */
  r: sym("r", "轮胎的半径", "m", "0.33"), om: sym("\\omega", "压力偏得多厉害：最外边比平均重几成，最里边就轻几成", "没有单位"), nu: sym("\\nu", "倒到最好的角度，侧向力比立直时多几成", "没有单位", `${num(STOCK.more * 100)}%（假设）`),
  Fc: sym("F_\\chi", "车轮倒着时，最多能出多少侧向力", "N"), Fx: sym("F_x", "一个轮子朝前推或往后刹的力", "N"),
  Fo: sym("F_o", "外侧轮立直时最多能出多少侧向力", "N"), Fi: sym("F_i", "内侧轮立直时最多能出多少侧向力", "N"),
};
