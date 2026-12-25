import { chapter, fig } from "../../chapter.ts";
import { checks } from "./checks.ts";
import { equations } from "./equations.ts";
import { numbers } from "./numbers.ts";
import { start } from "./start.ts";
import { symbols } from "./symbols.ts";

/* 零件·配重：同样的公斤数，放在哪里差很多 */
export default chapter({
  id: "ballast", section: "零件", short: "配重", title: "配重：加了一定亏，放在哪里可以挑",
  symbols, equations, numbers, checks, start,
  figures: {
    low: fig("实验：放低能找回多少", "从车后面看，100 kg 放在重心正下方或正上方的不同高度。"),
    move: fig("实验：推到前面，哪一头先滑", "整车停在前后两个秤上，红色的钢板可以前后挪。"),
    rest: fig("推到最前值多少平衡，一项一项加起来", "从小模型到完整计算，每一格是多算一组事以后，“推到最前”的作用变了多少。"),
    lumps: fig("横摆惯量从哪里来", "左：把整车换成两团质量。右：装上配重，两边都绕新的重心转。"),
    turn: fig("实验：一前一后，车头要多出多少力", "一段入弯、弯中、出弯。箭头和曲线是为了让车头转起来、停下来，另外要出的侧向力。"),
  },
  page: () => import("./page.tsx"),
});
/* 过渡过程那一章接着用的：横摆惯量怎么来、装了配重变多少、要轮胎多出多少力 */
export { ARM, evenHeight, laden, turnForce, yawOf, type Block } from "./model.ts";
export { backOf, effect, LUMP, YAW } from "./lab.ts";
