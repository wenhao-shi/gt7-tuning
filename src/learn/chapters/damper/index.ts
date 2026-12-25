import { chapter, fig } from "../../chapter.ts";
import { checks } from "./checks.ts";
import { equations } from "./equations.ts";
import { numbers } from "./numbers.ts";
import { start } from "./start.ts";
import { symbols } from "./symbols.ts";

/* 零件·减振器：把弹簧还回来的能量收走，还要让车轮贴住路面 */
export default chapter({
  id: "damper", section: "零件", short: "阻尼", title: "减振器：弹簧还回来的，得有人收走",
  symbols, equations, numbers, checks, start,
  figures: {
    loops: fig("来回一趟，收走多少", "三种力随位置画出来。来回两条线围出的面积，就是收走的能量。"),
    inside: fig("减振器里面", "活塞在油里来回，油从哪一圈孔过去，力有多大。"),
    holes: fig("油过孔的三种办法", "细长的管、短的孔、压着阀片的孔，各自为什么要压差。"),
    curve: fig("力跟着速度怎么涨", "只有孔、加上阀片、实验室用的两段直线，三条线放在一起。"),
    settle: fig("实验：松手以后多久停下来", "把车身压下去再松手，一个质量在不同阻尼下怎么停。"),
    modes: fig("一个角的两种晃法", "不装减振器时，车身慢晃和车轮快跳，各自谁动得多。"),
    lock: fig("实验：阻尼一直加上去", "左边是特征值的位置，右边是两种晃法各自的阻尼比。"),
    band: fig("路面起伏得多快，接地力变多少", "横轴是每秒起伏几次，三条线是三种阻尼。"),
    ucurve: fig("四种路面，阻尼从小到大", "实线是实验室的整车，虚线是只有一个角的小模型。"),
    split: fig("实验：总量不变，分给谁", "压缩和回弹各调多少，右前轮的接地力怎么变。"),
  },
  page: () => import("./page.tsx"),
});
export { eigen, hz, over, swings, times, zeta, type Root } from "./eigen.ts";
export { CORNER, cornerOf, critical, crossHz, lockHz, meanOf, rollDamping, VALVE, wheelDamping, type Corner, type Valve } from "./model.ts";
