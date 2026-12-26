# 怎么写一章

给写“原理”和“零件”正文的人。先把 `whole`、`arb`、`air`、`again` 四页从头读一遍（`bun run dev`，打开 `/learn.html`），再照着这里做。

一章的全部东西都在自己的文件夹 `src/learn/chapters/<名字>/` 里。除了在 `chapters.ts` 里加一行，不改别人的文件，所以很多章可以同时写。

## 一章的顺序

读者学过大学理科，不懂汽车。每一章都按这个顺序走，不跳步：

1. **一个问题**。读者自己会问的那种，比如“开快了，哪一头先滑”。零件章从整车欠着的那个数或那件事开始
2. **假设**。先写清楚把什么简化掉了，这一份以后在哪里补
3. **推导**。从牛顿定律、材料、几何开始，每一步都写出来，不折叠。每一步标明来历：
   - 推导 `derive`：由前面的式子算出来
   - 近似 `approx`：为了算得动，有意简化
   - 实验拟合 `fit`：测出来的，推不出来
   - 定义 `define`：只是起个名字
4. **检查一下**。单位对不对，推到极端对不对，和已经知道的对不对
5. **动手**。先猜，再调，再过一个要算一算或者想一想的检查，然后才解释为什么
6. **放回整车**。这个零件让同一个问题的答案变了多少，往哪边变
7. **带走一条规则**。最后一节固定叫这个名字：一两句话，读者开一辆没见过的车时想得起来，用得上。
   - 规则只能从这一章已经证明的东西里来，旁边用一句话写明为什么
   - 接着写**还欠着的**：哪些没有算，差多少，该由谁来讲。后面的章补上以后，回来改成指向那一章
   - 哪些数是假设的，错了规则还成不成立，也在这里说

汽车方面的词第一次出现时用一句话解释，加粗。只有数学复习和旁证可以折叠（`Aside`）。

## 加一章

1. 建文件夹，放进下面这些文件。最省事的办法是照抄文末的小样章再改
2. 在 `src/learn/chapters.ts` 里加一行，**位置就是阅读的先后**。编号、页码、目录、上一页和下一页都按它来，后面的章自动往后排
3. 重启 `bun run dev`。章的先后是打包时读进去的，只加这一行不会自动刷新；以后改正文、图和样式，保存就能看到
4. `bun test src/learn/chapters/<名字>`，它会告诉你漏了什么

| 文件 | 写什么 |
|---|---|
| `index.ts` | 把下面这些合成一章；图的名字和一句话说明也在这里。别的章能用的函数从这里导出 |
| `symbols.ts` | 字母：怎么画、是什么、单位、这辆车是多少 |
| `equations.ts` | 编号的式子，按正文里出现的先后 |
| `numbers.ts` | 正文里每一个算出来的数 |
| `checks.ts` | 每个实验最后的检查。名字和图的名字一样 |
| `start.ts` | 读者手上的数，一开始是多少 |
| `model.ts` | 这一章的计算。要换进小模型的那一项（`Term`）也在这里 |
| `figures.tsx` | 图 |
| `page.tsx` | 正文，默认导出一个组件 |
| `style.css`（可以没有） | 只有这一章用的样式，整个写在 `[data-chapter="名字"] { … }` 里面，由 `figures.tsx` 引入 |
| `<名字>.test.tsx` | 测试 |

`.ts` 里只有计算和文字，不引入 React、three 这些库。别的章只能用你的 `index.ts` 和 `view.tsx`，而且只能用排在自己前面的章。这两条由 `src/modules.test.ts` 检查。

## 有什么可以用

`const { m, d, q, V, Eq, R, P, Figure, Experiment } = kit("arb")` 拿到写正文的全套东西。自己章里的名字直接写，别的章写全名（`whole/axle`），写错了类型检查会报错。

| 写法 | 得到什么 |
|---|---|
| `` {m`\vlam = 0.5`} `` | 行内公式。`\v` 加名字就是 `symbols.ts` 里的字母，指一下能看到说明 |
| `` {d`…`} `` | 单独一行的中间步骤，不编号。太宽时从 `\qquad` 处换行 |
| `<Eq id="share" />` | 编号的式子，自动写上来历和编号 |
| `<R eq="whole/axle" />`、`<R fig="arb/bench" />` | “式 1.8”“图 2.3”。指、聚焦、点都能看到内容，再跳过去 |
| `<P id="arb" />` | “第二页”，能点 |
| `<V id="lam" />`，公式里用 `${q("lam")}` | `numbers.ts` 里的数 |
| `<Step kind="approx">` | 推导的一步，左边写着来历 |
| `<Checks>`、`<Aside title>`、`<Sec title>` | 检查一下、可以跳过的旁证、一节 |
| `<Figure id note>` | 只看不动的图 |
| `<Experiment id ask options right task why code>` | 实验：猜、动手、检查、解释。`given` 放猜之前就要看的东西 |
| `<Explore id controls code>` | 不出题的小实验，见下面 |
| `Code`，`codeOf(文件, 函数名…)` | 正在跑的代码，直接从源文件取。注释里写 `[whole/axle]` 会变成能点的编号 |

画图：

- `kit/plot.tsx`：`Plot` 是一张坐标图，`Arrow` 是箭头
- `kit/Rows.tsx`：横着比大小的几条，瀑布图也用它。窄屏时名字和数自己让到条的上面
- `kit/controls.tsx`：`Range` 滑块（给了 `from` 就标出原来的位置）、`Reads` 和 `Read` 读数、`useWidth` 量宽度
- `kit/Story.tsx`：图钉在上面，字从下面走过，读到哪段图就做到哪步
- `kit/Live.tsx`：三维画面。`live(() => import("./Bench.tsx"))`，同时要给它一张线条图 `still`

不出题的小实验（`防倾杆` 一章先用上了，别的章还是 `Experiment`，两种可以并存）：

- 自己占一屏。宽屏上左边是模型和图，右边是设定、滑块、一句话、读数和说明；窄屏上从上到下。一进来就全能动，没有猜、检查和藏起来的解释
- 在自己章里写 `trials.ts`，放进 `index.ts` 的 `trials`；同一张图不要再写进 `checks`

  ```ts
  export const trials = {
    speed: {
      presets: [{ name: "原始", set: { speed: 100 } }, { name: "加倍", set: { speed: 200 } }],
      tell: ({ speed }) => (speed > 100 ? "更快，空气压得更重。" : "……"),
    } satisfies Trial<Hands>,
  };
  ```

- `presets` 改的就是滑块的数。第一个是原始设定，和 `start` 一样；每一个都写全这个实验的滑块
- `tell` 只看读者手上的数，从模型算出这句话。测试要把滑块能到的每一处都走一遍，核对它说的每一件事
- 页面里写 `<Explore id="speed" controls={<SpeedKnob />} reads={<SpeedReads />} notes={<p>…</p>} code={MODEL}><Speed /></Explore>`：滑块和读数各做成一个组件，图里不再放
- 滑块写上 `of={of("v")}`，拖的时候图里的这个量会亮
- 没有 `checks` 的章，目录里不画圆点

一屏一件事、左图右文（`防倾杆` 一章先用上了，别的章的版面不变）：

- 在自己章里写 `drawn.ts`，放进 `index.ts` 的 `drawn`：每个用到的字母画在哪张图里。写了它，这一章才换成这种版面，测试也会查有没有漏画的

  ```ts
  export const drawn: Record<string, Drawn> = { ph: "roll", n: "whole/ends", w: bare("只是积分用的变量") };
  ```

- 页面由 `<Block id title>` 组成，一屏只讲一件事；开始新的一节用 `big`。几屏共用一张图时外面包一层 `<Beside id picture notes>`：图停着，读到第几屏，图就做到第几步。`notes` 每屏一句，写清量的是什么、哪边是正、零在哪里、单位
- 接着上一屏往下推，开头用 `<Again eq="strain" />` 把要用的式子再写一遍
- 图用 `kit/draw.tsx` 画：`Art` 是画布，`Mark` 是一个量（尺寸线加字母），`Span` 尺寸线、`Vec` 箭头、`Turn` 转角，`A` 是任意一个 SVG 元素，`look` 斜着看立体的东西
  - 属性可以写成 `(t) => 值`。t 是读到第几屏：-1 还没到，0 是第一屏，中间是过渡。值直接写进 DOM，不要在滚动时 `setState`
  - `during(t, 1)` 只在那一屏看得见，`path(t, [a, b, c])` 依次经过几个值，都在 `kit/scrub.ts`
- 定义图要能照着去量：从哪里到哪里、绕哪根轴、哪边是正。刚度和比例画成“加什么、量什么”。标注只用白和灰
- 三维画面从 `picture={(at) => …}` 拿到 `at`，在 `useFrame` 里读 `at.t`，用 `at.on(invalidate)` 叫醒它

读者手上的数：`const { use, put } = hands("arb")`。前一个实验的结果应当是后一个的起点。别的章的数可以读，不要改。

## 数

**正文里不手写算出来的数。** 写进 `numbers.ts`，正文用 `<V id>` 取，它是现算的。

写出来的样子再抄一份到测试的 `said` 里。车、零件或算法一变，测试就失败，提醒你去重读用到它的那一段：数变了，围着它写的话可能也不对了。题目里给定的数（“从 1000 N 加到 2000 N”）写进 `given`。

编号和页码也不手写。写成“图 2.3”“下一页”的，前面插进一章就错了。

## 让小模型长大

小模型只有五项（`model/car.ts` 的 `Terms`）：每根轴压着多少、要出多少侧向力、一共搬多少载荷、前轴分走几成、一个轮子最多能出多少侧向力。零件章把其中一项讲细了，就在自己的 `model.ts` 里换掉那一项：

- `covers`：替小模型补上了哪几件事，从 `model/gap.ts` 的八件里选。一件事只由一章来讲
- `needs`：要先有哪几件事才说得通。比如差速器要先有“后轮还要推车”
- `within`：换上以后，和只打开这几件事的完整计算最多差多少平衡。测试照它检查
- `replace(before, at)`：拿到前面各章已经换好的五项，返回自己换掉的那几项。只读 `before`，不改它
- 换的次序由 `model/grow.ts` 定：先换压着多少的（`weight`、`moved`、`share`），再换力的（`demand`、`grip`），同一类里按阅读的先后。所以换力的那几章，在 `before` 里看到的是最后的载荷，哪怕讲载荷的章排在后面

然后在 `index.ts` 里写上 `model: term`。“回到整体”那一页的第一张图和它下面的表会自己多出这一章：小模型算出多少，完整计算是多少，还剩多少没讲。不用去改那一页；如果新的一章讲了八件以外的事，再去看那一页的“还欠什么”要不要改。

新的一章如果讲一个滑块，还要看“先动哪一个”那一页：它把每个滑块当成一列，按“随不随车速变”和“出在哪个阶段”归类，最后有一张从毛病找滑块的表。

**不许为了让结果接近完整计算去改数。** 差多少就写多少，再说清楚差在哪里。能说清楚的差距，比凑出来的一致更有用。

## 怎么测

`checkChapter("名字", { said, given, done })` 已经包括：数和文字一致、没有手写的数字和编号、式子和图的次序、只引用讲过的、每个字母都有说明、实验没猜时收着、每个检查的答案能过、常见的错各有提示。`done` 写照正文做完以后读者手上的数。

再给自己的说法各写一条测试。正文里每一句能算的话都要有东西核对它：

- 推导：把积分一小段一小段加起来（`integral`），和写出来的结果比
- 零件：和 `parts`、`engine` 里真正在用的规律比
- “方向从来不反”“总是最大的一项”这类话：把全部档位、全部次序都算一遍
- 极端情况：等于零、相等、无限大时应当得到什么

故意把数改错一次，看测试会不会失败。不会失败的测试没有用。

## 画面

- 蓝色虚线是原始，红色实线是改后。**红色只有两种意思：改后，或者正在讲的那个零件。** 单独的力、不分前后的比例，用白色或灰色（`line`、`line soft`、`arrow`、`arrow soft`、`circle.here`）
- 琥珀色只用来警示
- 红不代表“不好”，好坏用文字说
- 图里有蓝线、红块，就在图下写一行说明（`<p className="key">`）
  - 写法是 `<i className="a" />名字<i className="b" />名字<span>补充的话</span>`。色块和名字不会断开，所以名字要短（手机上一行放得下），长的话放进 `<span>`
- 滑块拖到两头、几个滑块各拖到相反的一头，都要看一遍：点和条不能跑出坐标轴，字不能压到字
- 图注不说“左边”“右边”：手机上几块图是上下叠着的。说那一块的标题，或者直接说画的是什么
- 表格左上角写上这一列是什么，不留空
- 三维里只有正在讲的零件是红的，其余中性
- 力的箭头要完整，不能被画面边缘切掉
- 不加底色块、阴影、发光。分隔用一条细线和空白

三种宽度都要看：1600×1000、2288×1163、390。390 时特别看：字有没有压到条、轴线、边上或者别的字；上下叠着的图中间有没有空开；整页能不能左右滑（不能）。

## 踩过的坑

- **把正文外框的 id 起成页名**。点“原理”时浏览器自己滚到外框，顶上一条就看不见了。页名只当网址用，不当 id
- **滑出屏幕就拆掉三维画面**。快速滚回来时总要黑一下；标签页在后台时一帧都不画，就一直是黑的。现在离得还远就装好，翻页才拆，下面永远垫着一张线条图
- **只看正压在线上的是哪一段**。按一下 Page Down 就跳过好几段，图停在旧的一步，和旁边的字对不上。要看哪些段已经越过了线，`Story` 已经这样做
- **没猜的实验整个调暗**。看起来像坏了，字也读不清。现在图照常清楚，只收起滑块和读数，并且写明怎么打开
- **给强调的词加下划线，忘了代码注释也用同一个标签**。样式只写给要用它的地方
- **代码一行放不下时直接切断**。切在加号前面，剩下的看起来是一个完整但是错的式子。现在折行，折下来的多缩进两格
- **手写“图 1.5”**。不能点，插进一章还会错
- **窄屏时把宽屏的图缩小或者挤一挤**。名字和数要换地方放，用 `Rows`，或者用 `useWidth` 分开处理
- **标签直接写在色块里**。拖到最小一档，块比字还窄。先算放不放得下，放不下就写到旁边
- **凭印象写说法**。“差速器总是让车尾更活”听起来对，换个打开的顺序就变号。先算，再写
- **用小图看效果，或者截整页的长图**。截长图会改变窗口大小，三维画面会变形或变黑。要按真实窗口大小一屏一屏看，还要真的滚、真的拖
- **每一帧都 `setState`，或者把很大的对象当组件的参数**。拖滑块会卡。动画写在 `useFrame` 里，停下来就不再画

## 交之前

```
bun run typecheck
bun test
bun run build
```

再在浏览器里从头读一遍：用键盘能走完；系统设成“减少动态效果”也能读；从别处点一个引用能跳到，后退能回到原来的位置。

## 小样章

讲空气怎么把车压在地上。内容只有骨架，写法是全的，照抄就能运行。正式的空力一章后来用了 `air` 这个名字，要试就换一个：把下面的 `air` 都改成新名字，放进 `src/learn/chapters/<新名字>/`，在 `chapters.ts` 里加上

```ts
export { default as air } from "./chapters/air/index.ts";
```

```ts index.ts
import { chapter, fig } from "../../chapter.ts";
import { checks } from "./checks.ts";
import { equations } from "./equations.ts";
import { term } from "./model.ts";
import { numbers } from "./numbers.ts";
import { start } from "./start.ts";
import { symbols } from "./symbols.ts";

/* 零件·下压力：空气把车往下压 */
export default chapter({
  id: "air", section: "零件", short: "下压力", title: "下压力：不加重量，多压一点",
  symbols, equations, numbers, checks, start, model: term,
  figures: { speed: fig("实验：车速加倍，压得多重", "前轴的下压力随车速怎么变。") },
  page: () => import("./page.tsx"),
});
```

```ts symbols.ts
import { sym } from "../../chapter.ts";
import whole from "../whole/index.ts";

/** 前面用过的字母接着用，新的加在后面 */
export const symbols = {
  ...whole.symbols,
  Lf: sym("L_f", "前轴的下压力", "N"), ra: sym("\\rho_a", "空气的密度", "kg/m³"), Af: sym("A_f", "前面的下压力面积", "m²"),
};
```

```ts equations.ts
import { eq } from "../../chapter.ts";

export const equations = {
  press: eq("fit", "空气把前轴往下压多少", String.raw`\vLf = \tfrac12\,\vra\,\vAf\,\vv^2`),
};
```

```ts numbers.ts
import { downforce } from "../../../engine/index.ts";
import { num } from "../../kit/format.ts";
import { at, carOf } from "../../model/gap.ts";

export const numbers = {
  fast: () => num(downforce(carOf(at()), 200 / 3.6).f, 0, "N"),
};
```

```ts start.ts
export interface Hands {
  /** 车速 km/h（speed） */
  speed: number;
}
export const start: Hands = { speed: 100 };
```

```ts checks.ts
import type { Sum } from "../../chapter.ts";

const speed: Sum = {
  answer: 4, within: 0.02, unit: "倍",
  slips: [{ value: 2, say: "[press]里车速是平方。" }],
  hint: "把两个车速分别代进[press]，再相除。",
};
export const checks = { speed };
```

```ts model.ts
import { downforce, G, type Axle } from "../../../engine/index.ts";
import type { Term } from "../../chapter.ts";
import { carOf } from "../../model/gap.ts";

/** 轮子压得更重了，要出的侧向力没有变，所以只换 weight 这一项 */
export const term: Term = {
  covers: ["air"], within: 0.003,
  replace: (before, at) => {
    const car = carOf(at), press = (axle: Axle, n: number) => downforce(car, Math.sqrt(n * G * at.radius))[axle];
    return { weight: (axle, n) => before.weight(axle, n) + press(axle, n) };
  },
};
```

```tsx figures.tsx
import { downforce } from "../../../engine/index.ts";
import { Range, Read, Reads } from "../../kit/controls.tsx";
import { Plot } from "../../kit/plot.tsx";
import { at, carOf } from "../../model/gap.ts";
import { hands } from "../../state.ts";

const { use, put } = hands("air"), car = carOf(at()), press = (kmh: number) => downforce(car, kmh / 3.6).f;

/** speed：前轴的下压力随车速变 */
export function Speed() {
  const speed = use((s) => s.speed), now = press(speed);
  return (
    <>
      <Plot label={`车速 ${speed} 公里每小时，前轴的下压力 ${now.toFixed(0)} 牛`} x={{ min: 0, max: 300, ticks: [0, 100, 200, 300], name: "车速（km/h）" }} y={{ min: 0, max: 7000, ticks: [0, 2000, 4000, 6000], name: "前轴的下压力（N）" }}>
        {({ X, Y, curve }) => <><path className="line" d={curve(press)} /><circle className="here" cx={X(speed)} cy={Y(now)} r={5} /></>}
      </Plot>
      <Range name="车速" value={speed} min={0} max={300} step={5} show={(x) => `${x} km/h`} onChange={(speed) => put({ speed })} />
      <Reads><Read name="前轴的下压力">{now.toFixed(0)} N</Read></Reads>
    </>
  );
}
```

```tsx page.tsx
import { codeOf } from "../../kit/code.ts" with { type: "macro" };
import { kit } from "../../kit/kit.tsx";
import { Checks, Sec, Step } from "../../kit/Prose.tsx";
import { Speed } from "./figures.tsx";

const { m, V, Eq, R, P, Experiment } = kit("air"), MODEL = codeOf("learn/chapters/air/model.ts");

export default function Air() {
  return (
    <>
      <p className="lead"><P id="whole" />说，轮子压得越重，能出的侧向力越大。不加重量，能不能压得更重？</p>
      <Sec title="空气能压多重">
        <Step kind="fit">空气流过车身，把前轴往下压。压多重和车速的平方成正比，比例要在风洞里测：</Step>
        <Eq id="press" />
        <Checks><li>停着不动，{m`\vLf = 0`}。</li></Checks>
        <p>轮子最多能出多少侧向力，还是由<R eq="whole/grip" /> 算，只是 {m`\vN`} 变大了。</p>
        <Experiment id="speed" code={MODEL} ask="车速从 100 加到 200 km/h，下压力变成几倍？" options={["2 倍", "3 倍", "4 倍"]} right={2}
          task={<>用<R eq="press" /> 算出倍数，再到图上看对不对。</>}
          why={<p>车速加倍，平方就是 4 倍。实验室给出的还要多一点：车身被压低以后离地更近，压得更狠。200 km/h 时前轴多压 <V id="fast" />。</p>}>
          <Speed />
        </Experiment>
      </Sec>
    </>
  );
}
```

```tsx air.test.tsx
import { describe, expect, test } from "bun:test";
import { downforce } from "../../../engine/index.ts";
import { at, carOf } from "../../model/gap.ts";
import { checkChapter } from "../../testing.tsx";

checkChapter("air", { said: { fast: "2734 N" }, given: ["100", "200 km/h", "4 倍"], done: { air: { speed: 200 } } });

describe("下压力：说法", () => {
  test("车速加倍，比四倍多一点", () => {
    const car = carOf(at()), times = downforce(car, 200 / 3.6).f / downforce(car, 100 / 3.6).f;
    expect(times).toBeGreaterThan(4); expect(times).toBeLessThan(4.5);
  });
});
```
