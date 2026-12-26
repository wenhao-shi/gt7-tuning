import { chapter, fig } from "../../chapter.ts";
import { drawn } from "./drawn.ts";
import { equations } from "./equations.ts";
import { numbers } from "./numbers.ts";
import { start } from "./start.ts";
import { symbols } from "./symbols.ts";
import { trials } from "./trials.ts";

/* 原理·回到整体：八件事记进同一本账，哪些互相牵着，方向和大小各能信多少，还欠什么 */
export default chapter({
  id: "again", section: "原理", short: "回到整体", title: "回到整体：八件事，一本账",
  symbols, equations, numbers, checks: {}, trials, drawn, start,
  figures: {
    account: fig("一根轴的极限，变几成", "平衡是后轴和前轴的极限之比。多算一件事，要出的多了几成，能出的多了几成，余下的开快一点花掉。"),
    gap: fig("从简单模型到完整模型，一件一件打开", "两列点是前轴和后轴各在几个 g 用满。每一行多算一件事，最右边是平衡变了几个百分点。"),
    path: fig("估一步的大小，要看沿路的 e", "上面是 e 沿着极限走过的那一段怎么变，下面是四种估法和实际。"),
    order: fig("实验：让差速器换一个方向", "差速器前面先打开哪几件，看两个后轮各推多少，两根轴的极限各往哪边走。"),
    pairs: fig("先后随便排，每一步会落在哪里", "每一条从最小画到最大，竖线是按原来的次序打开时的数。后两屏是互相牵得最紧的五对。"),
    offset: fig("四十二种档位，两种算法各说多少", "两排点一上一下，中间的竖线是小模型错的那一段。"),
    retry: fig("实验：小模型说的变化，信几成", "横轴是小模型说会变多少，纵轴是完整计算真的变了多少，下面是两根轴的极限。"),
    swing: fig("两根杆从一头到另一头，差在哪几件事上", "先把差的那一点拆开，再看八件事都换进来的小模型。"),
    cars: fig("两辆车，四个数", "同一把尺子画的参考车和轿跑：质量、重心高、轮距、前轴占的重量。再看同一个改动，方块的面积差多少。"),
    stranger: fig("实验：一辆没见过的车", "同样动两根杆，参考车和你调出来的车，两根轴的极限和平衡各变多少。"),
    groups: fig("两辆车的差，在哪一组上", "八件事分三组打开，蓝的是参考车，红的是轿跑。"),
    taller: fig("实验：重心再高，前杆就不灵了", "从车后面看轿跑的前轴，前杆最软和最硬。下面是前杆从头调到尾，能让平衡动几点。"),
    fails: fig("防倾杆够不着的两种时候", "弯中和出弯，两根杆全部用上各能挪多远；再看前轴搬几成，一共多亏多少。"),
    doubts: fig("假设换一换，还剩什么", "点是现在的平衡，带子是两根杆能挪到的范围。每一行只换一样没有实测的数。"),
  },
  page: () => import("./page.tsx"),
});
