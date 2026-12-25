import { chapter, fig } from "../../chapter.ts";
import { checks } from "./checks.ts";
import { equations } from "./equations.ts";
import { numbers } from "./numbers.ts";
import { start } from "./start.ts";
import { symbols } from "./symbols.ts";

/* 原理·回到整体：八件事记进同一本账，哪些互相牵着，方向和大小各能信多少，还欠什么 */
export default chapter({
  id: "again", section: "原理", short: "回到整体", title: "回到整体：八件事，一本账",
  symbols, equations, numbers, checks, start,
  figures: {
    gap: fig("从简单模型到完整模型，一件一件打开", "每一格是多算一件事以后，平衡变了几个百分点。"),
    order: fig("实验：让差速器换一个方向", "先打开哪几件事由你挑，差速器总是最后一个。看它那一格往哪边走。"),
    pairs: fig("先后随便排，每一步会落在哪里", "每一条从最小画到最大，竖线是按原来的次序打开时的数。"),
    retry: fig("实验：用你的模型调平这辆车", "横轴是小模型说会变多少，纵轴是完整计算真的变了多少。"),
    stranger: fig("实验：一辆没见过的车", "同样的改动，放到参考车和一辆轿跑上，平衡各变多少。"),
  },
  page: () => import("./page.tsx"),
});
