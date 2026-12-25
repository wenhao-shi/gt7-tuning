import { chapter, fig } from "../../chapter.ts";
import { checks } from "./checks.ts";
import { equations } from "./equations.ts";
import { numbers } from "./numbers.ts";
import { start } from "./start.ts";
import { symbols } from "./symbols.ts";

/* 原理·收尾：从赛道、车和车手，找到该先动哪个滑块 */
export default chapter({
  id: "choose", section: "原理", short: "先动哪一个", title: "先动哪一个：从赛道、车和车手找到滑块",
  symbols, equations, numbers, checks, start,
  figures: {
    where: fig("实验：一圈的时间藏在哪里", "赛道的俯视图。带子越宽，那里省下的时间越多。"),
    price: fig("治同一个毛病，三种价钱", "横轴是高速弯的平衡，纵轴是这个弯最多几个 g。三条线从同一点出发。"),
    plane: fig("每个滑块把车往哪个方向推", "横着是低速弯入弯变几点，竖着是高速弯弯中变几点。"),
    pair: fig("实验：治好高速弯，不碰低速弯", "两个箭头首尾相接，要正好走到圈里。"),
    trust: fig("加法能信到哪里", "每个点是随手动的三个滑块。横轴是照列加出来的，纵轴是完整计算。"),
    stranger: fig("实验：换一辆车，换一条赛道", "一辆车尾有大翼的小跑车，和一条只有四个弯的赛道。"),
  },
  page: () => import("./page.tsx"),
});
