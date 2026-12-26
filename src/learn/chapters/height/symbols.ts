import { sym } from "../../chapter.ts";
import air from "../air/index.ts";
import links from "../links/index.ts";

/** 前面几章的字母接着用。Z、z、P、S 在下压力那一章换了意思，这里跟它走 */
export const symbols = {
  ...links.symbols, ...air.symbols,
  xc: sym("x_c", "座圈沿着减振器往下拧多少", "m"),
  xi: sym("\\xi", "载荷转移让这根轴少掉的抓地，占它极限的几成", "没有单位"),
  Hfo: sym("H_{f,0}", "停着时，底板在前轴处离地多高，也就是滑块上的数", "m"),
  Hro: sym("H_{r,0}", "停着时，底板在后轴处离地多高，也就是滑块上的数", "m"),
  kwf: sym("k_{w,f}", "前弹簧折算到车轮处的刚度", "N/m"),
};
