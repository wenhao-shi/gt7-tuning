import { codeOf } from "../../kit/code.ts" with { type: "macro" };
import { kit } from "../../kit/kit.tsx";
import { Checks, Sec, Step } from "../../kit/Prose.tsx";
import { Across, Arc, Axles, LeanTry, Three } from "./figures.tsx";

const { m, d, q, quote, V, Eq, R, P, Figure, Experiment } = kit("camber");

/** 每个实验背后正在跑的代码 */
const LEAN = codeOf("learn/chapters/camber/lean.ts", "lost", "leans"), AXLE = codeOf("learn/chapters/camber/lean.ts", "times", "bestSet");

export default function Camber() {
  return (
    <>
      <p className="lead">轮子立直了，胎面才平平地踩在地上。可是走近一辆赛车，四个轮子的顶部都往车身里面歪，看着像坏了。是故意装成这样的，GT7 也让你调。为什么要装歪？歪多少？</p>
      <p><P id="links" />最后留下的问题正好挡在前面：车身往弯外歪，带着轮子一起歪；车轮抬起时，摆臂又把它扳回来一点。先算出过弯时轮子到底朝哪边倒，再问倒着的轮胎抓地还一样吗。</p>

      <Sec title="此刻朝哪边倒">
        <p>真正要紧的是车轮相对路面倒了多少，叫<strong>倾斜</strong>，记作 {m`\vc`}：顶部朝弯心倒是正的，朝弯外是负的。三件事一起决定它。</p>
        <Three>{{
          set: <p><strong>装车时就歪。</strong>把上摆臂调短，车轮顶部就被拉向车身。短 <V id="perDeg" /> 大约是 1°。停着时顶部朝车身倒的角度叫<strong>外倾角</strong>，记作 {m`\vcs`}。GT7 里叫负外倾角，数越大越往里倒。</p>,
          roll: <p><strong>车身歪，车轮跟着歪。</strong>过弯时车身往弯外歪 {m`\vph`}，摆臂装在车身上，就把车轮也往外带。白线还朝里，但是离灰线近了。</p>,
          rise: <p><strong>车轮抬起，又倒回来。</strong>车轮相对车身抬起时，顶部往车身里面多倒一点。<P id="links" />算过，每抬 1 米倒 {m`1/\vxO`} 弧度。过弯时外侧轮正好是抬起的那个。</p>,
        }}</Three>
        <Step kind="derive">外侧轮的顶部朝车身倒，就是朝弯心倒，所以从 {m`+\vcs`} 开始；内侧轮朝车身倒却是朝弯外倒，从 {m`-\vcs`} 开始。车身歪了以后，两个轮子朝弯心的倾斜减少同样多，记作 {m`\vcl`}：</Step>
        <Eq id="lean" />
        <Step kind="derive">{m`\vcl`} 有多大？车身带走的是整个 {m`\vph`}。但是 {m`\vph`} 里有一份 {m`\vpt = \vD\vT/\vKt`} 是轮胎压扁造成的（<R eq="spring/tyre" />），那时悬挂没有动。剩下的 {m`\vph-\vpt`} 才让外侧车轮收进去 {m`\tfrac{\vT}2(\vph-\vpt)`}，乘 {m`1/\vxO`}，就是扳回来的角度。内侧轮往下伸同样多，顶部往车身外倒，也是朝弯心，所以扳回来的一样：</Step>
        <Eq id="lost" />
        <Checks>
          <li>两根摆臂平行又等长，{m`\vxO\to\infty`}：什么也不扳回来，{m`\vcl = \vph`}。</li>
          <li>车身不歪：{m`\vcl = 0`}，外侧朝里 {m`\vcs`}，内侧朝外 {m`\vcs`}。</li>
          <li>这辆车 {m`\vT/2\vxO = ${q("giving")}`}，车身歪掉的角度，扳回来的只有一成半。</li>
        </Checks>
        <Experiment id="lean" code={LEAN} ask="车身每歪 1°，外侧前轮少朝弯心倒多少？" options={["1°，全都带走", `${quote("per")} 左右`, "一半左右"]} right={1}
          task={<>实验室假设，轮胎朝弯心倒 <V id="best" /> 时过弯抓地最大。要让外侧前轮在 <V id="edge" /> g 时正好倒这么多，前轮的外倾该装多少？把横向加速度拖到那里，用读数算。{m`\vT/2\vxO = ${q("giving")}`}。</>}
          why={<><p>车身歪 <V id="roll" />，摆臂扳回来一点，最后带走 <V id="lost" />。所以停着时要多装这么多，到弯里才剩 <V id="best" />。</p><p>再看内侧那条线：外倾装得越多，它越往弯外倒。<strong>左右两个轮子要的正好相反，设定却只有一个。</strong></p></>}>
          <LeanTry />
        </Experiment>
        <p>原来的设定，前 <V id="setF" />、后 <V id="setR" />。开到极限时，外侧前轮还朝弯心倒 <V id="outF" />，外侧后轮 <V id="outR" />；内侧的朝弯外倒，前 <V id="inF" />，后 <V id="inR" />。</p>
      </Sec>

      <Sec title="倒着滚，刷毛会怎样">
        <p>现在问轮胎。先拿<P id="whole" />的刷毛来推，看能走多远。</p>
        <Step kind="derive">轮子倒了 {m`\vc`}，车还是直着往前走，没有侧偏角。胎面上的一圈是个倾斜的圆。接地面里，离最低点前后 {m`x`} 的地方，这个圆本来要高出 {m`x^2/2\vr`}；圆是斜的，高出多少，就同时往倒的那边偏出多少的 {m`\sin\vc`} 倍。所以从上面看，毛根走的是一段弧，两头偏向倒的那边，中间不偏。</Step>
        <Step kind="derive">毛尖在前端踩住地面，以后就走直线。毛根和毛尖错开的是两者之差。前端 {m`x = \vell/2`}，用 {m`\vu`} 来写，差正好是</Step>
        {d`\frac{\sin\vc}{2\vr}\left[\frac{\vell^2}{4}-\vell^2\left(\vu-\tfrac12\right)^2\right] = \frac{\vell^2\sin\vc}{2\vr}\,\vu(1-\vu)`}
        <Eq id="arc" />
        <Figure id="arc" note="弯曲画得比真的大得多。左：灰线是一根根歪了的刷毛。右：刷毛出的力，和地面最多给得出的力，形状一样。"><Arc /></Figure>
        <p>毛尖把毛根往倒的那边拉。所以<strong>倾斜的轮子不用侧偏角，自己就有一点侧向力，朝着它倒的方向</strong>。自行车往哪边歪就往哪边拐，也有它的一份。</p>
        <Step kind="derive">加起来是 {m`\int_0^1\vq\,\vell\,\mathrm d\vu = \vk\vell^3\sin\vc/12\vr`}。侧偏角很小时的侧向力是 {m`\tfrac12\vk\vell^2\tan\val`}（<R eq="whole/brush" />的第一条检查）。两者相比，倾斜 1° 只顶得上侧偏角 {m`\vell/6\vr`} 度。接地面按 15 cm 算，是 <V id="thrust" />，很小。</Step>
        <p>更要紧的是：<strong>最大的侧向力一点也没有多。</strong>轮子斜到整块都在滑时，每一处出的力都是 {m`\vmu\vp`}，加起来还是 {m`\vmu\vN`}，和刷毛先前怎么歪没有关系。刷毛能说明倾斜让力来得早一点，说明不了极限为什么会变高。</p>
        <p>要继续往下走，得看看刷毛模型一直没看的方向。</p>
      </Sec>

      <Sec title="多出来的抓地，从宽度上来">
        <p>前面只看接地面的前后，当作它从里边到外边压得一样重。过弯时不是这样。</p>
        <Step kind="approx">看外侧轮的胎面。地面在最下面把它往弯心推，胎侧在高一点的地方把它往弯外拉。两个力一上一下，想把胎面往外翻，靠外的一边就压得更重，里边变轻。把压力当成沿宽度直线变化：从里边 {m`x=-1`} 到外边 {m`x=1`}，每一处是平均值的 {m`1+\vom x`} 倍。</Step>
        <Step kind="approx">把胎面沿宽度切成许多窄条，每一条都按 <R eq="whole/sensitivity" /> 的规律：压得越重，摩擦系数越小。这一条的摩擦系数是 {m`\va-\vb\vN(1+\vom x)`}，再乘压力，对宽度取平均：</Step>
        {d`\tfrac12\int_{-1}^{1}\left[\va\vN(1+\vom x)-\vb\vN^2(1+\vom x)^2\right]\mathrm dx`}
        <Eq id="across" />
        <p>这和 <R eq="whole/axle" /> 是同一件事：<strong>一根轴左右压得不匀会亏，一条轮胎里外压得不匀也会亏。</strong></p>
        <p>治它的办法就是朝弯心倒。轮子往里倒，里边的胎面被按下去，外边松开，方向正好相反。</p>
        <Figure id="across" note="外侧轮。灰块越厚，那里压得越重。箭头是地面给的侧向力，朝着弯心。"><Across /></Figure>
        <Step kind="approx">侧向力把压力推偏一点，倾斜又把它扳回来，扳回多少和倾斜成正比。总有一个角度正好扳平，叫它 {m`\vcb`}。那么 {m`\vom`} 正比于 {m`1-\vc/\vcb`}，亏掉的抓地正比于它的平方。所以抓地随倾斜的变化是一个小山包：在 {m`\vcb`} 最高，往两边按平方下降。</Step>
        <Step kind="fit">山包的形状推得出来，它的两个数推不出来：山顶在几度，比立直时高几成。这取决于胎侧多软、胎面多宽、充了多少气，只能测。把高出的几成叫 {m`\vnu`}，实验室写成</Step>
        <Eq id="grip" />
        <p>写成除法，只是为了倾斜很大时抓地不会变成负数，靠近山顶时和平方一样。<strong>这辆车取 {m`\vcb = ${q("best")}`}、{m`\vnu = ${q("more")}`}，两个都是假设的</strong>，后面会看它们错了会怎样。刷毛的那一点倾斜力，实验室也算进 {m`\vnu`} 里了。</p>
        <Step kind="approx">刹车和加速时没有侧向力来推偏压力，轮子一倒，压力就偏了，纯粹是亏。所以往前、往后的抓地在立直时最大。假设山包一样宽：</Step>
        <Eq id="long" />
        <Checks>
          <li>{m`\vc = 0`}：{m`\vFc = \vFax`}，就是立直时测到的。{m`\vc = \vcb`}：多 {m`\vnu`}。{m`\vc = 2\vcb`}：又和立直时一样。</li>
          <li><V id="more" /> 说得通吗？由 <R eq="across" />，压着 {m`\vNz`} 时亏掉的是 {m`\vs\vom^2/3`}。立直时亏 <V id="more" />，要 {m`\vom`} 约 <V id="skew" />，最外边压得快有平均的两倍重。里边刚好要离地时，{m`\vom = 1`}，也只亏 <V id="third" />。亏得比这多，胎面就得有一截悬空。</li>
          <li>直线刹车时，轮子倒 <V id="best" /> 少 <V id="stockLong" />，倒 6° 少 <V id="sixLong" />。往前、往后的这一半完全没有测量过，只有上面的道理。</li>
        </Checks>
      </Sec>

      <Sec title="一个设定，照顾两个轮子">
        <p>外侧轮要外倾多，内侧轮要外倾少，最好是反过来装。怎么折中？</p>
        <Step kind="approx">靠近山顶时，<R eq="grip" /> 比最大值少 {m`\vnu(1-\vc/\vcb)^2`}。{m`\vFo`}、{m`\vFi`} 是两个轮子立直时最多能出的力，一共亏掉的就正比于</Step>
        {d`\vFo\left(\vcb-\vco\right)^2+\vFi\left(\vcb-\vci\right)^2 \qquad= \vFo\left(\vcb+\vcl-\vcs\right)^2+\vFi\left(\vcb+\vcl+\vcs\right)^2`}
        <Step kind="derive">对 {m`\vcs`} 求导，令它等于零：{m`\vFo(\vcb+\vcl-\vcs) = \vFi(\vcb+\vcl+\vcs)`}。解出来：</Step>
        <Eq id="best" />
        <p>读一读。括号里是只顾外侧轮时的答案：轮胎想要的，加上侧倾带走的。后面的分数是折扣：内侧轮还压得越重，越要打折。<strong>{m`\vnu`} 不在里面</strong>：它决定装错了亏多少，不决定该装多少。</p>
        <Checks>
          <li>内侧轮离地，{m`\vFi = 0`}：不打折，只顾外侧轮。</li>
          <li>左右压得一样重，比如直着开：{m`\vcx = 0`}，立直最好。</li>
        </Checks>
        <Experiment id="axle" code={AXLE} ask={<>外侧前轮调到了正好 <V id="best" />，外倾是 <V id="outer" />。整根前轴的抓地也最大了吗？</>} options={["是，它压得重，它说了算", "没有，还要再多倒", "没有，应当少倒一点"]} right={2}
          task={<>用图下的三个读数，算出让整根前轴抓地最大的外倾。</>}
          why={<><p>应当退到 <V id="bestF" />。外侧轮在山顶上，退一点几乎不亏；内侧轮在陡坡上，退一点就赚。外侧轮能出的力是内侧的八倍，所以只退这么一点。</p><p>山顶很平：从最好的地方偏 1°，前轴只少 <V id="within1" />。所以没有必要一格一格地找。</p><p>现在多了两个滑块，可以把假设改掉。改“最好的倾斜”，整个山头跟着搬；改“多出几成”，山变高变矮，山顶几乎不动。</p></>}>
          <Axles />
        </Experiment>
        <p>后轴用同一个式子得 <V id="bestR" />，比前轴少一度。侧倾带走的几乎一样，差在折扣：前轴分走的载荷转移多，内侧前轮快要离地；内侧后轮还压着不少，有它的一票。<strong>哪根轴的内侧轮更轻，哪根轴就该多装。</strong></p>
      </Sec>

      <Sec title="放回整车">
        <p>每个轮子最多能出的力，都乘上 <R eq="grip" /> 的倍数，放进小模型。平衡从 <V id="was" /> 变成 <V id="B" />；完整计算只多打开这一件事，动的也是 <V id="by" /> 点。</p>
        <p>原因是前后得到的好处不一样。前轴的抓地变 <V id="gainF" />，后轴反而变 <V id="gainR" />：外侧后轮离最好的角度远一点，内侧后轮又朝反方向倒着，压得还不轻。前轴占了便宜，车就少推一点头。</p>
        <p>这些数都站在两个假设上。没有 GT3 轮胎的公开数据；量过的三种大学生方程式轮胎，一种倒了更抓，一种更差，一种不变。所以把假设取到合理范围的两头，用完整计算在中速弯里重新找一遍，看哪些话还站得住：</p>
        <table className="values"><thead><tr><th scope="col">最好的倾斜，多出几成</th><th scope="col">最好的外倾，前 / 后</th><th scope="col">都装 0°，少</th><th scope="col">原始设定，少</th></tr></thead><tbody>
          <tr><th scope="row"><data>3°，3%</data>（实验室）</th><td><V id="pMid" /></td><td><V id="zMid" /></td><td><V id="sMid" /></td></tr>
          <tr><th scope="row"><data>1.5°，3%</data></th><td><V id="pLow" /></td><td><V id="zLow" /></td><td><V id="sLow" /></td></tr>
          <tr><th scope="row"><data>5°，3%</data></th><td><V id="pHigh" /></td><td><V id="zHigh" /></td><td><V id="sHigh" /></td></tr>
          <tr><th scope="row"><data>3°，几乎不多</data></th><td><V id="pFlat" /></td><td><V id="zFlat" /></td><td><V id="sFlat" /></td></tr>
          <tr><th scope="row"><data>3°，10%</data></th><td><V id="pSteep" /></td><td><V id="zSteep" /></td><td><V id="sSteep" /></td></tr>
          <tr><th scope="row"><data>1.5°，10%</data></th><td><V id="pWorst" /></td><td><V id="zWorst" /></td><td><V id="sWorst" /></td></tr>
        </tbody></table>
        <p>后两列是最多能到的横向加速度，比那一行最好的设定少几成。</p>
        <ul>
          <li><strong>站得住的：</strong>前轮总要比后轮多装；三度上下的外倾，不管假设怎么取，都离最好的不远；完全不装，可能亏得很多。</li>
          <li><strong>站不住的：</strong>到底几度最好。它几乎完全跟着假设走。平衡也会跟着变几个点，所以外倾那一格的百分数只能看方向。</li>
        </ul>
        <p>式子和完整计算找到的差不到半度，除了多出 10% 的那几行：山越高，离山顶远的地方越不像平方，内侧轮的一票就越轻。</p>
        <p>另一个线索来自真车：倍耐力给 GT3 的手册，允许的外倾最多是前 3.5°、后 3.0°。上限是为了不让胎肩过热，不等于最快，但也是前面比后面多。</p>
      </Sec>

      <Sec title="为什么上摆臂短，又不能太短">
        <p>装歪是有代价的：内侧轮朝错的方向倒，直线上四个轮子都斜着。让摆臂在过弯时自己扳回来，两样毛病都没有，两个轮子还同时得好处。由 <R eq="lost" />，这要 {m`1/\vxO`} 大，也就是上摆臂比下摆臂更短、更斜。那为什么不做到车身歪多少就扳回多少？</p>
        <table className="values"><thead><tr><th scope="col">瞬心离接地点多远</th><th scope="col">无穷远</th><th scope="col"><V id="xO" />，这辆车</th><th scope="col"><V id="xHalf" /></th><th scope="col"><V id="xNone" /></th></tr></thead><tbody>
          <tr><th scope="row">开到极限，侧倾带走</th><td><V id="l0" /></td><td><V id="lNow" /></td><td><V id="lHalf" /></td><td><V id="lNone" /></td></tr>
          <tr><th scope="row">只顾外侧前轮，要装</th><td><V id="s0" /></td><td><V id="sNow" /></td><td><V id="sHalf" /></td><td><V id="sNone" /></td></tr>
          <tr><th scope="row">车轮跳 30 mm，倾斜变</th><td><V id="j0" /></td><td><V id="jNow" /></td><td><V id="jHalf" /></td><td><V id="jNone" /></td></tr>
          <tr><th scope="row">侧倾中心（下摆臂保持水平）</th><td><V id="h0" /></td><td><V id="hNow" /></td><td><V id="hHalf" /></td><td><V id="hNone" /></td></tr>
        </tbody></table>
        <ul>
          <li><strong>摆臂分不清侧倾和跳动。</strong>它只知道车轮抬了多少。过坎、刹车点头、被空气压低，车轮都会抬，而这些时候车身没有歪，本来不该倒。最右边一列，压一次路肩，车轮就来回倒三度半。</li>
          <li><strong>侧倾中心跟着跑高。</strong>{m`\vxO`} 变短，<R eq="links/height" /> 就变大，<P id="links" />里抬得太高的代价全都来了：防倾杆没用，车身被顶起来。</li>
        </ul>
        <p>所以设计时只扳回一小部分，剩下的靠装歪来补。车身歪得少，要补的也就少，这是赛车弹簧硬的又一个好处。</p>
      </Sec>

      <Sec title="坐进 GT7 里怎么用">
        <p>先看这辆车在中速弯里，只动一头会怎样。正的推头，负的甩尾：</p>
        <table className="values"><thead><tr><th scope="col">外倾，前 / 后</th><th scope="col">入弯</th><th scope="col">弯中</th><th scope="col">出弯</th><th scope="col">最多几个 g</th></tr></thead><tbody>
          <tr><th scope="row"><V id="setF" /> / <V id="setR" />，原始</th><td><V id="a1" /></td><td><V id="a2" /></td><td><V id="a3" /></td><td><V id="aL" /></td></tr>
          <tr><th scope="row"><data>前 0°</data></th><td><V id="b1" /></td><td><V id="b2" /></td><td><V id="b3" /></td><td><V id="bL" /></td></tr>
          <tr><th scope="row"><data>前 5°</data></th><td><V id="c1" /></td><td><V id="c2" /></td><td><V id="c3" /></td><td><V id="cL" /></td></tr>
          <tr><th scope="row"><data>后 0°</data></th><td><V id="d1" /></td><td><V id="d2" /></td><td><V id="d3" /></td><td><V id="dL" /></td></tr>
          <tr><th scope="row"><data>后 5°</data></th><td><V id="e1" /></td><td><V id="e2" /></td><td><V id="e3" /></td><td><V id="eL" /></td></tr>
        </tbody></table>
        <ul>
          <li><strong>最后再调它。</strong>先定弹簧和防倾杆，因为车身歪多少，决定了要补多少。放软以后，外倾要跟着加一点。</li>
          <li><strong>不知道从哪里开始，就前 3°、后 2° 左右。</strong>上面的假设不管哪一行对，它都离最好的不远。别留在零，也别推到头。</li>
          <li><strong>每次动半度，只动一头，看弯里能不能更快。</strong>不再变快就停，再加就下坡了。更小的一格，在平的山顶上感觉不出来。</li>
          <li><strong>一刹车转弯就推头，前轮减一点。</strong>轮子倒得多，刹车的抓地就少，刹车和拐弯又抢同一块接地面。表里前轮加到 5°，弯中几乎没坏，入弯先坏了。</li>
          <li><strong>出弯甩尾，看看后轮是不是装多了。</strong>后轮要推车，倒得太多两头都亏。5° 时三个阶段全往甩尾走。</li>
          <li><strong>别拿它调平衡。</strong>前轮从零往上加，先是少推头，过了最好的角度又开始推头；后轮也一样会掉头。要改平衡，用防倾杆，它不会半路换方向。</li>
        </ul>
        <p>换一辆没见过的车，问三句：车身歪得多不多？多，就多装。过弯时哪根轴的内侧轮快离地？那根轴多装。它的时间是丢在弯里，还是丢在刹车和加速？丢在直的地方，就少装。</p>
        <p>GT7 没有公布它的轮胎倒几度最好，它给不同轮胎的数也可能不同，我们没有在游戏里核对。能带走的是方向和找法，不是这里的度数。</p>
      </Sec>

      <Sec title="还欠什么">
        <ul>
          <li>小模型现在是 <V id="B" />，和只打开这几件事的完整计算几乎重合，可是全部打开的是 <V id="links/s55" />。差别不再是哪个轮子压多重、倒多少，而是我们一直只让轮胎拐弯。后轮还要推车，同一块接地面怎么分？</li>
          <li>倒着跑直道，里边的胎面更热、磨得更快，热了以后抓地又会变。真车的工程师靠量胎面里、中、外的温度来定外倾。这里和实验室都没有算温度和磨损。</li>
        </ul>
        <p>留给以后查问题用的一句话：<strong>弯里整根轴都不够抓，先看外侧轮是不是立得太直；刹车或者加速不够抓，看它是不是倒得太多。</strong></p>
      </Sec>
    </>
  );
}
