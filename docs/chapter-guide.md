# 怎么写一章

给写“原理”和“零件”正文的人。先把 `arb`（防倾杆）从头读一遍，页面和代码都读：它是样子，这里只说为什么那样做。运行 `bun run dev`，打开 `/learn.html#arb`。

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
5. **动手**。一个小实验：点一下设定或者拖滑块，看车和零件怎么变。不出题，没有猜、任务、检查、得分，也没有藏起来的解释
6. **放回整车**。这个零件让同一个问题的答案变了多少，往哪边变
7. **带走一条规则**。最后一节固定叫这个名字：一两句话，读者开一辆没见过的车时想得起来，用得上。
   - 规则只能从这一章已经证明的东西里来，旁边用一句话写明为什么
   - 接着写**还欠着的**：哪些没有算，差多少，该由谁来讲。后面的章补上以后，回来改成指向那一章
   - 哪些数是假设的，错了规则还成不成立，也在这里说

汽车方面的词第一次出现时用一句话解释，加粗。只有数学复习和旁证可以折叠（`Aside`）。

正文也不考读者。不写“你算出”“猜一猜”“填对”“试试能不能”，直接说会看到什么、为什么。

## 一屏一件事

- 宽屏上左边是一张停着的图，右边是字；窄屏上先图后字。图占大的那一半，周围留空
- 一屏只讲一件事，1600×1000 放得下，最好 1280×800 也放得下。长的推导分成几屏，共用一张图；下一屏开头把要接着用的式子再写一遍
- 图跟着读到的地方变，永远画着这一屏的字正在说的东西。往回滚就变回去。旧的标注先没有，新的才出来
- 一屏要有自己的一件事才值得占一屏。说得薄的并到旁边那一屏，不为了凑数拉长。整章三十屏已经是长的
- 只有字的屏尽量少。先想旁边已有的图能不能再走一步；最后的规则可以只有字
- 每一屏有自己的链接，`id` 起了就不要改

## 定义图

正文里用到的每个有实物的量、每个滑块拖的量，都要画出来，让读者知道去哪里量：

- 从哪里到哪里，或者绕哪根轴；哪边是正；零在哪里；当时车是什么状态；单位是什么。图上画不出的那几样写进图下的那句话
- 刚度、比例这类量画成一次操作：加什么、量什么、谁除以谁
- 说清楚是一个车轮的、一端的，还是一整根轴的。图、`symbols.ts` 的说明和代码三处要一致，差两倍的错最常出在这里
- **箭头管方向，字管大小。** 箭头朝下又写 −Δ，负号就算了两遍；写“少压 Δ”。只有图里标明了正方向时，字才可以带正负号
- 前面的章画过的字母不用重画完整的定义，`drawn` 里写那张图，读者点一下就到；但是旁边这张图里用到它的地方仍然要标出来
- 标注只用白和灰

## 小实验

每个实验都是同一个样子：几个点一下就到的设定、滑块、一句跟着变的话、图、读数、几句说明。

- 一进来就全能动。第一个设定是原始，也就是车的默认；原始用蓝虚线，改后用红实线，一直叠在一起。设定等于原始时只看得见蓝的：红线和蓝线画得完全一样，`Explore` 就把红的收起来（`kit/overlap.ts`），不然混成紫色。所以两条要用同一种画法：同样多的点，同样的起点，一条路径对一条路径
- 不看数字也要看得出变了什么。变化太小就换画法，比如标出差的那一段；放大了就写明放大几倍
- 那句话最多两短句，先说零件怎么了，**最后落在车会怎样**。变得很少时就说几乎没变
- 设定挑能说明问题的几个：两头、两个一起动、修好一个却坏了另一个。名字短，手机上放得下
- **有几个条件要同时满足的**：每个条件写成一个数和它的线：现在是多少，上限或者下限是多少。设定里要有“修好一个，坏了一个”和全都在线内的。用 `kit/Holds.tsx` 的 `Holds`，放在滑块下面。不写“成立”“做到了”，读者不是在做题；图里已经看得出的，就不要再列一遍
- **有最佳点的**：那句话要说现在在最佳点的哪一边，再往那边走会丢什么
- 读者留在滑块上的数会带到后面的章。前一个实验的结果应当是后一个的起点

## 会放的画面

有些事只有动起来才看得懂，比如减振器压下去再弹回来。

- 滚动只决定看哪一段，不推着时间走，也不和播放抢
- 只有读到那一屏才播，离开就停。播放和暂停看得见，时间可以拖
- 系统设成“减少动态效果”时不自动播，停在最能说明问题的那一刻

用 `kit/Play.tsx`，上面几条它都管了，`Beside` 和 `Explore` 里写法一样：

```tsx
<Play name="松手以后" length={0.6} rest={0.19} slow={6}>
  <Art label="…"><InTime><A as="circle" cx={(t) => X(t)} cy={(t) => Y(z(t))} /></InTime></Art>
</Play>
```

- `length` 是动作真正有几秒，`slow` 是放慢几倍，`rest` 是不放时停在第几秒。一直重复的动作写 `hold={0}`，这时首尾要接得上
- `InTime` 里面，`(t) => 值` 的 t 是秒，不再是第几屏。还要看第几屏的，在外面拿 `useContext(At)`，函数里读 `at.t`
- 几屏共用一张图时，`length`、`slow`、`rest` 可以写成 `(第几屏) => 值`；`steps={[1, 2]}` 表示只有这两屏会放
- 原来的和改后的都由同一个 t 算出来。每一刻的样子只由 t 决定，不要自己攒：时间可以往回拖
- 会动的画面都用 `Play`，不另写播放条。样子可以看 `damper` 的 `release` 和 `spring` 的 `hertz`（线条图、三维、坐标图同一个钟）
- 三维画面用 `useClock()` 拿到钟，当参数传进画布；`useFrame` 里读 `clock.t`，用 `clock.on(invalidate)` 叫醒它。跟着变的字用 `Says`

## 宽的图

表格、很多开关并排、要一眼比一整排的，可以占满宽度；讲它的字仍然用左图右文。别的都用左图右文。


## 加一章

1. 建文件夹，放进下面这些文件。最省事的办法是照抄文末的小样章再改
2. 在 `src/learn/chapters.ts` 里加一行，**位置就是阅读的先后**。编号、页码、目录、上一页和下一页都按它来，后面的章自动往后排
3. 重启 `bun run dev`。章的先后是打包时读进去的，只加这一行不会自动刷新；以后改正文、图和样式，保存就能看到
4. `bun test src/learn/chapters/<名字>`，它会告诉你漏了什么

| 文件 | 写什么 |
|---|---|
| `index.ts` | 把下面这些合成一章；图的名字和一句话说明也在这里。别的章能用的函数从这里导出 |
| `symbols.ts` | 字母：怎么画、是什么、单位、这辆车是多少 |
| `drawn.ts` | 每个字母的定义画在哪张图里 |
| `equations.ts` | 编号的式子，按正文里出现的先后 |
| `numbers.ts` | 正文里每一个算出来的数 |
| `start.ts` | 读者手上的数，一开始是多少：车的默认，或者正文算出来的值 |
| `trials.ts` | 每个实验的设定和那句话。名字和图的名字一样 |
| `model.ts` | 这一章的计算。要换进小模型的那一项（`Term`）也在这里 |
| `figures.tsx` | 图。多了就按零件分成几个文件 |
| `page.tsx` | 正文，默认导出一个组件 |
| `style.css`（可以没有） | 只有这一章用的样式，整个写在 `[data-chapter="名字"] { … }` 里面，由 `figures.tsx` 引入 |
| `<名字>.test.tsx` | 测试 |

`.ts` 里只有计算和文字，不引入 React、three 这些库。别的章只能用你的 `index.ts` 和 `view.tsx`，而且只能用排在自己前面的章。这两条由 `src/modules.test.ts` 检查。

## 有什么可以用

`const { m, d, q, V, Eq, R, P, Again, Block, Beside, Explore, Mark, of } = kit("arb")` 拿到写正文的全套东西。自己章里的名字直接写，别的章写全名（`whole/axle`），写错了类型检查会报错。

| 写法 | 得到什么 |
|---|---|
| `` {m`\vlam = 0.5`} `` | 行内公式。`\v` 加名字就是 `symbols.ts` 里的字母，指一下能看到说明 |
| `` {d`…`} `` | 单独一行的中间步骤，不编号。太宽时从 `\qquad` 处换行 |
| `<Eq id="share" />` | 编号的式子，自动写上来历和编号 |
| `<R eq="whole/axle" />`、`<R fig="arb/bench" />` | “式 1.8”“图 2.3”。指、聚焦、点都能看到内容，再跳过去 |
| `<P id="arb" />` | “第二页”，能点 |
| `<V id="lam" />`，公式里用 `${q("lam")}` | `numbers.ts` 里的数 |
| `<Step kind="approx">` | 推导的一步，左边写着来历 |
| `<Checks>`、`<Aside title>` | 检查一下、可以跳过的旁证 |
| `<Block id title>` | 一屏。开始新的一节加 `big` |
| `<Beside id picture notes>` | 几屏共用一张图，里面放 `Block`。`notes` 每屏一句：量的是什么、哪边是正、零在哪里、单位 |
| `<Again eq="strain" />` | 接着上一屏往下推时，把要用的式子再写一遍 |
| `<Explore id controls reads notes code>` | 小实验，自己占一屏。滑块和读数各做成一个组件传进去，图里不再放 |
| `Code`，`codeOf(文件, 函数名…)` | 正在跑的代码，直接从源文件取。注释里写 `[whole/axle]` 会变成能点的编号 |

画图：

- `kit/draw.tsx`：定义图用的东西。`Art` 是画布；`Mark` 是一个量，尺寸线或箭头加上它的字母；`Span` 尺寸线、`Vec` 箭头、`Turn` 转角；`A` 是任意一个 SVG 元素；`look` 斜着看立体的东西
  - 属性可以写成 `(t) => 值`。t 是读到第几屏：-1 还没到，0 是第一屏，中间是过渡。值直接写进 DOM，不要在滚动时 `setState`
- `kit/scrub.ts`：`path(t, [a, b, c])` 依次经过几个值，给形状用；`during(t, 1)` 只在那一屏看得见，`since(t, 2)` 从那一屏起，`until(t, 1)` 到那一屏为止，给标注用。用这三个，换屏时两屏的字就不会同时出现
- `kit/plot.tsx`：`Plot` 是一张坐标图，`Arrow` 是箭头
- `kit/Rows.tsx`：横着比大小的几条，瀑布图也用它。窄屏时名字和数自己让到条的上面
- `kit/controls.tsx`：`Range` 滑块。`from` 标出原来的位置，`of={of("th")}` 写它拖的是哪个字母，拖的时候图里的这个量会亮。`Reads` 和 `Read` 读数，`useWidth` 量宽度
- `kit/Live.tsx`：三维画面。`live(() => import("./Bench.tsx"))`，同时要给它一张线条图 `still`
  - 放在 `Beside` 里时写 `picture={(at) => …}`，在 `useFrame` 里读 `at.t`，用 `at.on(invalidate)` 叫醒它
- 指着图里的字母，正文、式子和滑块名字里的同一个字母会亮，反过来也一样。用 `Mark` 和 `\v` 写的都自带；自己画的图里，把这个量包在 `<g className="def" data-s={of("ph")}>` 里，字母用 `Letter`
  - `Mark` 和 `Letter` 照 `symbols.ts` 里的 TeX 画字母：希腊字母、ℓ、撇、上横线、上面的点、几个字的下标都行。自己的章里不要再写画字母的小工具；遇到还不会的写法，测试会报“图里还不会写”，去 `kit/glyph.ts` 加上
  - 字母写在浅色的块里时给 `Mark` 加 `inside`，字变成深色
- `Art` 里坐标轴的字（`.axis`）和三维画面上的字（`.tag3d`）有统一的大小，手机上也够大，自己的样式里不要再改

实验的设定和那句话：

```ts
export const trials = {
  speed: {
    presets: [{ name: "原始", set: { speed: 100 } }, { name: "加倍", set: { speed: 200 } }],
    tell: ({ speed }) => (speed > 100 ? "更快，空气压得更重。" : "……"),
  } satisfies Trial<Hands>,
};
```

`presets` 改的就是滑块的数，每一个都写全这个实验的滑块，第一个和 `start` 一样。`tell` 只看读者手上的数，从模型算出这句话。

读者手上的数：`const { use, put } = hands("arb")`。别的章的数可以读，不要改。

## 数

**正文里不手写算出来的数。** 写进 `numbers.ts`，正文用 `<V id>` 取，它是现算的。

写出来的样子再抄一份到测试的 `said` 里。车、零件或算法一变，测试就失败，提醒你去重读用到它的那一段：数变了，围着它写的话可能也不对了。正文里给定的数（“从 1000 N 加到 2000 N”）写进 `given`。

几屏共用一张图时，测试会看到 `notes` 的每一条，不只是第一条。“0 是全归后轴”这种说明刻度的数不是算出来的，把那半句话写进 `given`；算出来的一律用 `V`。会动的画面放慢几倍由 `Play` 自己写，不用进 `given`。

编号和页码也不手写。写成“图 2.3”“下一页”的，前面插进一章就错了。

## 让小模型长大

小模型只有五项（`model/car.ts` 的 `Terms`）：每根轴压着多少、要出多少侧向力、一共搬多少载荷、前轴分走几成、一个轮子最多能出多少侧向力。零件章把其中一项讲细了，就在自己的 `model.ts` 里换掉那一项：

- `covers`：替小模型补上了哪几件事，从 `model/gap.ts` 的九件里选。一件事只由一章来讲
- `needs`：要先有哪几件事才说得通。比如差速器要先有“后轮还要推车”
- `within`：换上以后，和只打开这几件事的完整计算最多差多少平衡。测试照它检查
- `replace(before, at, on)`：拿到前面各章已经换好的五项，返回自己换掉的那几项。只读 `before`，不改它。`on` 是整个小模型打开了哪几件事，不写就是都开着：一章管两件事的，或者算的时候用到别的事的，要照它少算一份（`has(on, "lean")`）
- 换的次序由 `model/grow.ts` 定：先换压着多少的（`weight`、`moved`、`share`），再换力的（`demand`、`grip`），同一类里按阅读的先后。所以换力的那几章，在 `before` 里看到的是最后的载荷，哪怕讲载荷的章排在后面
- `turn`：从“轮胎推车”那一章起，车头和车轮斜着，要出的力、拿得出的力和载荷互相决定，不能再一项一项换。那一章分两步：先是 `pushTerm`（后轮还要推车，车头和车轮还顺着路线），再是 `slantTerm`（车头和车轮斜着）。都用 `model/turn.ts` 的 `turned` 一起解，并在 `Terms.turn` 里记下斜着以前的小模型和已经加了哪几样。后面的差速器、束角只往里加自己那一样（左右后轮差多少推力、束角），再解一次；空力、外倾角照旧换掉自己那一项，差别只是载荷多了一个参数：过弯往后搬了多少。`turning` 还能加一点沿路线的加速（`ahead`）、先放下斜着的两件大事里的一件（`spare`），或者只问车此刻的样子，不问哪根轴的极限（`"now"`，超过极限以后的数不要用）

然后在 `index.ts` 里写上 `model: term`；分几步讲的，写成一串 `model: [第一步, 第二步]`。只要其中几件事的小模型，用 `partly(BOOK.terms, at, on)`，和它对照的完整计算是 `engine(at, on)`。“回到整体”那一页的第一张图和它下面的表会自己多出这一章：小模型算出多少，完整计算是多少，还剩多少没讲。不用去改那一页；如果新的一章讲了九件以外的事，再去看那一页的“还欠什么”要不要改。

新的一章如果讲一个滑块，还要看“先动哪一个”那一页：它把每个滑块当成一列，按“随不随车速变”和“出在哪个阶段”归类，最后有一张从毛病找滑块的表。

**不许为了让结果接近完整计算去改数。** 差多少就写多少，再说清楚差在哪里。能说清楚的差距，比凑出来的一致更有用。

## 怎么测

`checkChapter("名字", { said, given, done })` 已经包括：数和文字一致、没有手写的数字和编号、式子和图的次序、只引用讲过的、每个字母都有说明也都画了、滑块写了拖的是谁、设定点下去就停在那里、第一个设定就是一进来的样子。`done` 写读者把滑块留在别处时手上的数。

另外三样要自己写：

- **那句话**：把滑块能到的每一处都走一遍，和模型核对它说的每一件事，包括“更多”“几乎没变”和最后对车的结论
- **定义图**：`drawAt(<图 />, t)` 停在某一屏，看该有的量在不在、字有没有出画布；`mixed(<图 />, 屏数)` 看换屏时两屏的字会不会同时出现，应当得到空的
- **正文里的说法**，见下面

再给自己的说法各写一条测试。正文里每一句能算的话都要有东西核对它：

- 推导：把积分一小段一小段加起来（`integral`），和写出来的结果比
- 零件：和 `parts`、`engine` 里真正在用的规律比
- “方向从来不反”“总是最大的一项”这类话：把全部档位、全部次序都算一遍
- 极端情况：等于零、相等、无限大时应当得到什么

故意把数改错一次，看测试会不会失败。不会失败的测试没有用。

### 图里的字

改成新样子的章（`checkChapter` 里写了 `drawn`），`checkChapter` 会查每张钉住的图的每一屏、每个实验的每个设定：字有没有相碰、有没有出画面。1280×800 和 390 两种大小都查，不开浏览器，字宽是估的，和真的差一两个像素。做法在 `src/learn/labels.tsx`。

- 报错会说是哪种屏幕、哪张图、哪一屏或哪个设定、哪几个字、出去多少。先挪字，或者把话写短；手机上可以不要的话放进 `say`
- 故意叠着的，在那个 `text` 或 `g` 上写 `data-overlap="为什么可以"`。理由要写清楚；用不上了，测试会叫你删掉
- 几张图并排、用 `useWidth` 或 `Art` 自己量大小的，外面包一层 `<Cell wide={0.48}>`，说明宽屏上占多宽；手机上也并排再写 `phone`，样式里写死高度的再写 `tall`。页面上它什么也不做，只告诉测试有多大地方
- 查不到的，还是要用眼睛看：字压在线或色块上、三维画面上的标签、普通 HTML 里的字、滑块停在设定以外的地方、`Play` 放到一半（只查停着的那一刻）

## 画面

- 蓝色虚线是原始，红色实线是改后。**红色只有两种意思：改后，或者正在讲的那个零件。** 单独的力、不分前后的比例，用白色或灰色（`line`、`line soft`、`arrow`、`arrow soft`、`circle.here`）
- 琥珀色只用来警示
- 红不代表“不好”，好坏用文字说
- 蓝线和红线只重合一段时，也要看得出有两条：红在下、蓝虚线在上
- 图里有蓝线、红块，就在图下写一行说明（`<p className="key">`）
  - 写法是 `<i className="a" />名字<i className="b" />名字<span>补充的话</span>`。色块和名字不会断开，所以名字要短（手机上一行放得下），长的话放进 `<span>`
- 滑块拖到两头、几个滑块各拖到相反的一头，都要看一遍：点和条不能跑出坐标轴，字不能压到字
- 图注不说“左边”“右边”：手机上几块图是上下叠着的。说那一块的标题，或者直接说画的是什么
- 表格左上角写上这一列是什么，不留空
- 三维里只有正在讲的零件是红的，其余中性
- 力的箭头要完整，不能被画面边缘切掉
- 不加底色块、边框、阴影、发光。分隔用空白，必要时一条细线

每一屏、每一个设定都在 1600×1000 和 390 看一遍，再抽几屏看 1280×800。先问自己：不读数字，看得出变了什么吗？390 时特别看：字有没有压到条、轴线、边上或者别的字；上下叠着的图中间有没有空开；整页能不能左右滑（不能）。

## 踩过的坑

- **把正文外框的 id 起成页名**。点“原理”时浏览器自己滚到外框，顶上一条就看不见了。页名只当网址用，不当 id
- **滑出屏幕就拆掉三维画面**。快速滚回来时总要黑一下；标签页在后台时一帧都不画，就一直是黑的。现在离得还远就装好，翻页才拆，下面永远垫着一张线条图
- **只看正压在线上的是哪一段**。按一下 Page Down 就跳过好几段，图停在旧的一步，和旁边的字对不上。图的样子只能由现在滚到哪里决定，`Beside` 已经这样做
- **标注用 `ramp` 自己淡进淡出**。两屏的字在半路上叠在一起，两张图都读不懂。形状可以一直变，字用 `during`、`since`、`until`
- **“原始”正好是最软的一档**。那一档就分不出是原始还是到头了。原始用车的默认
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

再在浏览器里从头读一遍：用 J、K 能一屏一屏走完；系统设成“减少动态效果”也能读；从别处点一个引用能跳到，后退能回到原来的位置。

## 小样章

讲空气怎么把车压在地上。内容只有骨架，写法是全的，照抄就能运行。`air` 这个名字已经有正式的一章在用，要试就换一个：把下面的 `air` 都改成新名字，放进 `src/learn/chapters/<新名字>/`，在 `chapters.ts` 里加上

```ts
export { default as air } from "./chapters/air/index.ts";
```

```ts index.ts
import { chapter, fig } from "../../chapter.ts";
import { drawn } from "./drawn.ts";
import { equations } from "./equations.ts";
import { term } from "./model.ts";
import { numbers } from "./numbers.ts";
import { start } from "./start.ts";
import { symbols } from "./symbols.ts";
import { trials } from "./trials.ts";

/* 零件·下压力：空气把车往下压 */
export default chapter({
  id: "air", section: "零件", short: "下压力", title: "下压力：不加重量，多压一点",
  symbols, equations, numbers, trials, drawn, start, model: term,
  figures: {
    press: fig("空气往下压", "从车侧面看：前轴的下压力作用在哪里、往哪边。"),
    speed: fig("实验：车速加倍，压得多重", "前轴的下压力随车速怎么变。"),
  },
  page: () => import("./page.tsx"),
});
```

```ts symbols.ts
import { sym } from "../../chapter.ts";

export const symbols = {
  Lf: sym("L_f", "前轴的下压力", "N"), v: sym("v", "车速", "m/s"),
  ra: sym("\\rho_a", "空气的密度", "kg/m³"), Af: sym("A_f", "前面的下压力面积", "m²"),
};
```

```ts drawn.ts
import { bare, type Drawn } from "../../chapter.ts";

export const drawn: Record<string, Drawn> = {
  Lf: "press", v: "press", ra: bare("空气有多密，图里没有东西可以指"), Af: bare("风洞里量出来的一个比例，不是车上的哪一块面积"),
};
```

```ts equations.ts
import { eq } from "../../chapter.ts";

export const equations = {
  press: eq("fit", "空气把前轴往下压多少", String.raw`\vLf = \tfrac12\,\vra\,\vAf\,\vv^2`),
};
```

```ts numbers.ts
import { num } from "../../kit/format.ts";
import { press } from "./model.ts";

export const numbers = { fast: () => num(press(200), 0, "N") };
```

```ts start.ts
export interface Hands {
  /** 车速 km/h（speed） */
  speed: number;
}
export const start: Hands = { speed: 100 };
```

```ts trials.ts
import type { Trial } from "../../chapter.ts";
import { press } from "./model.ts";
import { start, type Hands } from "./start.ts";

export const trials = {
  speed: {
    presets: [{ name: "原始", set: { speed: 100 } }, { name: "加倍", set: { speed: 200 } }, { name: "停下", set: { speed: 0 } }],
    tell: ({ speed }) => {
      const times = press(speed) / press(start.speed);
      if (speed === start.speed) return "空气从车身上流过，把前轴往下压。前轮因此抓得更牢。";
      return speed > start.speed ? `更快，前轴压得是原来的 ${times.toFixed(1)} 倍。前轮抓得更牢，车头更肯转。` : `更慢，前轴压得只有原来的 ${times.toFixed(1)} 倍。前轮少了这份抓地。`;
    },
  } satisfies Trial<Hands>,
};
```

```ts model.ts
import { downforce, G, type Axle } from "../../../engine/index.ts";
import type { Term } from "../../chapter.ts";
import { at, carOf } from "../../model/gap.ts";

const car = carOf(at());
/** 前轴的下压力 N，车速 km/h */
export const press = (kmh: number) => downforce(car, kmh / 3.6).f;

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
import { Range, Read, Reads } from "../../kit/controls.tsx";
import { Art, line, Vec } from "../../kit/draw.tsx";
import { kit } from "../../kit/kit.tsx";
import { Plot } from "../../kit/plot.tsx";
import { path } from "../../kit/scrub.ts";
import { hands } from "../../state.ts";
import { press } from "./model.ts";
import { start } from "./start.ts";

const { m, Mark, of } = kit("air"), { use, put } = hands("air");

/** press：下压力作用在前轴上，朝下 */
export function Press() {
  const long = (t: number) => path(t, [90], 0);
  return (
    <Art h={420} label="从车侧面看，车往左开，空气把前轴往下压">
      <path className="body solid" d={`${line([110, 300], [130, 240], [250, 225], [320, 170], [470, 170], [540, 225], [620, 235], [620, 300])}Z`} />
      {[200, 540].map((x) => <circle key={x} className="face" cx={x} cy={300} r={42} />)}<path className="thin" d={line([60, 342], [680, 342])} />
      <Mark s="Lf" at={[214, 140]}><Vec from={(t) => [200, 218 - long(t)]} to={[200, 218]} /></Mark>
      <Mark s="v" at={[40, 60]} say="车往这边开"><Vec from={[140, 80]} to={[40, 80]} /></Mark>
    </Art>
  );
}
export const SpeedKnob = () => <Range name={<>车速 {m`\vv`}</>} of={of("v")} value={use((s) => s.speed)} from={start.speed} min={0} max={300} step={5} show={(x) => `${x} km/h`} onChange={(speed) => put({ speed })} />;
export const SpeedReads = () => <Reads><Read name={<>前轴的下压力 {m`\vLf`}</>} was={`原始 ${press(start.speed).toFixed(0)}`}>{press(use((s) => s.speed)).toFixed(0)} N</Read></Reads>;
/** speed：前轴的下压力随车速变 */
export function Speed() {
  const speed = use((s) => s.speed), now = press(speed);
  return (
    <>
      <Plot label={`车速 ${speed} 公里每小时，前轴的下压力 ${now.toFixed(0)} 牛`} x={{ min: 0, max: 300, ticks: [0, 100, 200, 300], name: "车速（km/h）" }} y={{ min: 0, max: 7000, ticks: [0, 2000, 4000, 6000], name: "前轴的下压力（N）" }}>
        {({ X, Y, curve }) => <><path className="line soft" d={curve(press)} /><path className="line b" d={`M${X(speed)} ${Y(0)}V${Y(now)}`} /><path className="line a" d={`M${X(start.speed)} ${Y(0)}V${Y(press(start.speed))}`} /></>}
      </Plot>
      <p className="key"><i className="a" />原始车速<i className="b" />现在</p>
    </>
  );
}
```

```tsx page.tsx
import { codeOf } from "../../kit/code.ts" with { type: "macro" };
import { kit } from "../../kit/kit.tsx";
import { Checks, Step } from "../../kit/Prose.tsx";
import { Press, Speed, SpeedKnob, SpeedReads } from "./figures.tsx";

const { m, V, Eq, R, P, Beside, Block, Explore } = kit("air"), MODEL = codeOf("learn/chapters/air/model.ts");

export default function Air() {
  return (
    <>
      <p className="lead"><P id="whole" />说，轮子压得越重，能出的侧向力越大。不加重量，能不能压得更重？</p>
      <Beside id="press" picture={<Press />} notes={[<>{m`\vLf`} 只算前轴，朝下是正，停着是 0，单位 N。{m`\vv`} 是车相对空气的速度。</>]}>
        <Block id="press" big title="空气能压多重">
          <Step kind="fit">空气流过车身，把前轴往下压。压多重和车速的平方成正比，比例要在风洞里测：</Step>
          <Eq id="press" />
          <Checks><li>停着不动，{m`\vLf = 0`}。</li></Checks>
        </Block>
      </Beside>
      <Explore id="speed" code={MODEL} controls={<SpeedKnob />} reads={<SpeedReads />} notes={<p>由<R eq="press" />，车速加倍，平方就是 4 倍。实验室给出的还要多一点：车身被压低以后离地更近，压得更狠。200 km/h 时前轴多压 <V id="fast" />。</p>}><Speed /></Explore>
      <Block id="rule" big title="带走一条规则"><p>下压力跟着车速的平方走：<strong>快弯里它说了算，慢弯里几乎没有它。</strong></p></Block>
    </>
  );
}
```

```tsx air.test.tsx
import { describe, expect, test } from "bun:test";
import { checkChapter, mixed } from "../../testing.tsx";
import { Press } from "./figures.tsx";
import { press } from "./model.ts";
import { trials } from "./trials.ts";

checkChapter("air", { said: { fast: "2734 N" }, given: ["200 km/h", "4 倍", "是 0"], done: { air: { speed: 200 } } });

describe("下压力：说法", () => {
  test("车速加倍，比四倍多一点", () => { const times = press(200) / press(100); expect(times).toBeGreaterThan(4); expect(times).toBeLessThan(4.5); });
  test("那句话：每一个车速上，更快就是压得更重", () => {
    for (let speed = 0; speed <= 300; speed += 5) {
      const say = trials.speed.tell({ speed }), more = press(speed) - press(100);
      expect([speed, say.startsWith("更快"), say.startsWith("更慢")]).toEqual([speed, more > 0, more < 0]);
    }
  });
  test("换屏时两屏的字不会同时出现", () => { expect(mixed(<Press />, 1)).toEqual([]); });
});
```
