import { chapter, fig } from "../../chapter.ts";
import { checks } from "./checks.ts";
import { equations } from "./equations.ts";
import { numbers } from "./numbers.ts";
import { start } from "./start.ts";
import { symbols } from "./symbols.ts";

/*
 * 零件·车身高度：一个滑块同时动了重心、摆臂和车底的空气。每一件都在前面算过，这里分开称一称，再合起来。
 * 小模型不需要新的一项：前面各章的式子都会自己去读车高，所以没有 model。
 */
export default chapter({
  id: "height", section: "零件", short: "车身高度", title: "车身高度：一个滑块，动了三样东西",
  symbols, equations, numbers, checks, start,
  figures: {
    part: fig("车高滑块动的是哪里", "弹簧下面有一个座圈，拧在减振器筒上。座圈往下，车身就往下。"),
    level: fig("实验：跑起来以后，底板在哪里", "从侧面看底板的前后两头。车越快，空气把它压得越低。"),
    flat: fig("总量几乎是平的，分配是一条斜线", "快弯的极限随前车高怎么变。只让下压力的总量跟着变，和只让前后分配跟着变，各画一条。"),
    pair: fig("实验：降多少，前后各降多少", "横轴是前车高，纵轴是后车高，下面是三个弯的极限比原始变了多少。"),
  },
  page: () => import("./page.tsx"),
});
/** 给最后的总结用：哪几件事跟着车高变，各值多少 */
export { change, full, moved, part, STOCK, type Ride } from "./model.ts";
export { settle } from "./settle.ts";
