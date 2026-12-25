# 架构

五个模块，依赖只能从下往上。`src/modules.test.ts` 会检查，违反就测试失败。

```
ui         界面：布局、滑块、图表、播放、镜头
  ↓
assembly   整车：悬挂几何、把零件装上车、车身和车轮
  ↓
parts      零件库        library   资料库：参考车、赛道、调校项说明、出处
  ↓（只引用类型）            ↓（只引用类型）
engine     引擎：给一辆车和一个弯，算出它怎么动
```

| 模块 | 职责 | 不允许知道 |
|---|---|---|
| `engine` | 车辆动力学计算 | 零件名、调校项、界面、任何第三方库 |
| `parts` | 单个零件的受力规律、三维外形、试验台 | 装在哪辆车的什么位置 |
| `library` | 数据、文字、出处 | 任何计算过程 |
| `assembly` | 唯一知道哪个零件接在哪里的地方 | 界面状态 |
| `ui` | 显示和交互 | 物理公式 |

资料库的代码放在 `src/library`，`docs/` 只放给人看的文档。

## 入口

跨模块只能从入口文件导入：

- `index.ts`：计算和数据，可以脱离浏览器运行
- `shape.ts`（仅 `parts`）：三维形状，依赖 three，不含 React
- `view.ts`（`parts`、`assembly`）：React 组件

## 接口

**引擎的输入 `CarModel`**（`src/engine/model.ts`）：车身数值、空气动力（`aero`：下压力 Cl·A、阻力 Cd·A、下压力前轴占比）、驱动（`drive`：发动机功率、传动效率），加上每根轴的受力规律。
受力规律 `Law` 是一个函数：变形（m）→ 力（N），必须过原点、单调不减、没有副作用。单位一律 SI。
`CarModel` 建好后不可修改，换设定就重新建一辆。弯道数据也不可修改，过弯结果按车和弯缓存。

**引擎的输出**（`src/engine/index.ts`）：

| 函数 | 用途 |
|---|---|
| `drive(car, corner, pace)` | 沿固定路线过一个弯。每帧有四个车轮的载荷、摩擦圆、纵向力、侧向力和用量，前后轴各还能加多少，以及平衡 |
| `compare(a, b, corner, pace)` | 两车走同一条路线，各自用自己极限的同一个比例 |
| `sample(run, t)`、`sampleAt(run, s)` | 按时间或按里程查状态 |
| `balanceTable(car, corners, pace)` | 平衡表：每个弯 × 入弯、弯中、出弯。从 `drive` 的同一份结果读出 |
| `assess(car, g, radius)` | 以固定横向加速度稳定过弯时的侧倾和载荷，以及这个弯的极限。车速由横向加速度和半径决定 |
| `partMotion(car, frame, axle)` | 此刻每类零件的变形，试验台“跟随过弯”用 |

极限车速怎么算见 `profile.ts` 开头，平衡的定义见 `wheels.ts` 的 `balanceOf`，读哪一点见 `path.ts` 的 `READ_BEND`。左右驱动力怎么分只在 `diff.ts`。

**零件 `Part`**（`src/parts/types.ts`）：`law` 交给引擎，`bench` 描述试验台的滑块、图表和表格。
**零件画面 `PartView`**（`src/parts/view.ts`）：台架组件、镜头和摆放位置。
**调校项 `TuningItem`**（`src/library/items/types.ts`）：名称、滑块、预设、讲解文字。

零件和调校项是两回事：零件是实物，调校项是 GT7 里能调的东西。

## 新增一个零件和调校项

1. `parts/<名字>/`：`law.ts` 公式，`part.ts` 实现 `Part`，`shape.ts` 形状，`view.tsx` 实现 `PartView`；在 `parts/index.ts` 和 `view.ts` 登记
2. `library/car.ts`：加零件尺寸，每个数值都要标出处或 `assumed`
3. `library/setup.ts` 加默认值，`library/items/` 加说明并登记
4. `assembly/assemble.ts`：接到 `CarModel`；在 `suspension.tsx` 等处装到车上
5. 需要新的变形量时，在引擎的 `PartMotion` 里加一路

界面不用改滑块、图表、表格和文字；只有零件在整车画面里的上色要在 `ui/PartScene.tsx` 指定。
验收：`assembly/assemble.test.ts` 会自动检查每个登记的调校项，`assembly/assembly.test.ts` 检查零件不干涉、不悬空。

## 已知会变的接口

- **减振器**：受力随速度变化，`Law` 的 x 会是 m/s。现在的侧倾是准稳态的，没有任何阻尼
- **轮胎**：受力取决于载荷、侧偏角和滑移率，现在的 `TyreModel` 只有摩擦圆大小和侧偏角，没有滑移率
- **下压力**：已按车速计算，`AeroModel` 的系数固定。有了车高以后，下压力大小和前轴占比要随前后车高变
- **车高、外倾角、束角**：没有对应的单一零件，改的是悬挂几何。做第一项时把 `TuningItem.part` 改为可选
- **求解器**：目前只取 `Law` 在原点的斜率（线性）。换成四轮模型后直接使用整条曲线，`Law` 的约定不变

## 技术选择

**界面：React + Bun，不用 Next.js。** 所有计算和画面都在浏览器里，没有服务器要做的事。
以后需要账号、云端保存调校或让搜索引擎收录时再考虑；届时只影响 `ui`。

**引擎：TypeScript，不用 Python。** 拖动滑块要立刻看到结果，放到 Python 后端会多出网络往返和一套部署。
实测（本机，Bun，中位数）：改一次设定，九格平衡表加一个弯的回放约 3.6 ms，大部分花在逐帧求“还能加多少”。

变慢时按这个顺序处理：

1. 把 `engine`、`parts`、`assembly` 的计算部分一起放进 Web Worker。只传设定和结果，不传 `CarModel`，因为它含函数
2. 仍然不够，再把引擎的热点改写成 WebAssembly

Python 适合做离线工具，例如拟合轮胎数据、和现成的车辆动力学库互相核对。产出数据文件给资料库用，不进入运行时。
