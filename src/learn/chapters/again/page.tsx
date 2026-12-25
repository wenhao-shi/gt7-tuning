import { codeOf } from "../../kit/code.ts" with { type: "macro" };
import { kit } from "../../kit/kit.tsx";
import { Checks, Code, Sec, Step } from "../../kit/Prose.tsx";
import { CAUSE } from "../../model/gap.ts";
import { hands } from "../../state.ts";
import { nameOf } from "../arb/index.ts";
import { Cars, Gap, LabLink, Owner, Retry, Stranger } from "./figures.tsx";

const { m, d, q, V, Eq, R, P, Figure, Experiment } = kit("again"), arb = hands("arb");

/** 每个实验背后正在跑的代码，最后一份是整个小模拟器 */
const MODEL = codeOf("learn/model/car.ts", "plain", "used", "limits", "balance"), TYRE = codeOf("learn/model/tyre.ts"), CAR = codeOf("learn/model/car.ts"), ROLL = codeOf("learn/chapters/arb/roll.ts");
const ALL = { file: "learn/model/，learn/chapters/arb/roll.ts", code: [TYRE.code, CAR.code, ROLL.code].join("\n\n\n") };

/** 读者留下的档位。读者自己的数也放在 data 里，和手写的数分开 */
const Mine = () => <data value="bars">{nameOf(arb.use((h) => h.bars))}</data>;

export default function Again() {
  return (
    <>
      <p className="lead">同一辆车，同样的两根防倾杆，前 D3、后 D4，同一个半径 <V id="whole/radius" /> 的弯。问题还是那一个：开快了，哪一头先滑？</p>
      <p>小模型说前轴先用满，{m`\vB = ${q("arb/B")}`}，转向不足。实验室的完整计算说后轴先用满，{m`\vB = ${q("realB")}`}，转向过度。<strong>差了 <V id="gap" /> 个百分点，连方向都是反的。</strong></p>
      <p>可以回去改一改摩擦系数，让两个数对上。但那样只是把错藏起来，换一辆车又不对了。这一页不动小模型，只去找差在哪里。</p>

      <Sec title="差在哪里，一件一件打开">
        <p>完整计算比小模型多算了八件事。先把八件全部关掉，它给出 <V id="off" />，小模型是 <V id="Bfine" />。算平衡的两份代码各写各的，结果只差在末位，说明前面的推导没有算错，<strong>全部的差别都在这八件事里</strong>。</p>
        <p>再一件一件打开，看平衡每次往哪边走：</p>
        <Figure id="gap" note="从小模型到完整计算。每一格是多算一件事以后平衡变了几个百分点。"><Gap /></Figure>

        <p><strong>一、载荷不全归弹簧和杆来分。</strong><P id="arb" />假设侧向力在地面高度传给车身，抵抗侧倾的只有弹簧和防倾杆。真车上还有三件事：</p>
        <ul>
          <li><b>{CAUSE.links}</b>（<V id="linksBy" />）。摆臂是斜的，会把侧向力的一部分直接顶到车身上，这一份不经过弹簧，也就不看谁硬谁软。它相当于作用在离地一点的高度上，前面 <V id="rcF" />，后面 <V id="rcR" />。后面更高，后轴因此多分一些。</li>
          <li><b>{CAUSE.squash}</b>（<V id="squashBy" />）。轮胎在上下方向也是弹簧，和悬挂串联。串联以后软的那一段说了算（和<R fig="arb/bench" /> 里的管子一个道理），前面本来更硬，被拉低得更多，前后就更接近。</li>
          <li><b>{CAUSE.lean}</b>（<V id="leanBy" />）。车身一歪，重心也往外移了一点，每 1 g 多搬 <V id="extra" />，差不多可以不管。</li>
        </ul>
        <p>三件加起来 <V id="splitBy" /> 个点。前轴真正分走的是 <V id="realShare" />，不是 <V id="arb/lam" />。实验室里防倾杆下面写着“前轴分担的侧倾”，那个百分数是<em>刚度</em>的比例，也就是这里的 {m`\vlam`}，和载荷真正的分法不是一回事。</p>

        <p><strong>二、{CAUSE.camber}</strong>（<V id="camberBy" />）。小模型里每个轮子都笔直地踩在地上。真车的车身往外歪，轮子跟着往外倒；所以装车时故意让轮子往里倒一点（外倾角，前 <V id="camF" />，后 <V id="camR" />），过弯时好扳回来。轮胎往弯内倒 <V id="bestLean" /> 左右时侧向力最大，前轮预留得多，离最好的角度更近，前轴因此占了一点便宜。</p>

        <p><strong>三、后轮不只出侧向力。</strong>这是最大的一项。匀速过弯也要给油：轮胎斜着滚，侧向力有一小部分朝后；空气也在往后拖。这辆车开到极限时，两个后轮一共要往前推 <V id="pushN" />。</p>
        <Step kind="approx">一块接地面只有那么多摩擦力，不管朝哪个方向用。朝前用掉一部分，朝侧面剩下的就少了。实验室用的是：</Step>
        <Eq id="circle" />
        <p>前轮不推车，不受影响，只有后轴变差，平衡走 <V id="pushBy" /> 点。接着是<b>{CAUSE.diff}</b>（<V id="diffBy" />），它把两个后轮的半轴拉在一起，不让它们转得差太多。内侧后轮压得轻，先推不动了，多出来的推力就转到外侧后轮：前轴快用满时，外侧推 <V id="fxOut" />，内侧只推 <V id="fxIn" />。外侧推得多，车头就被往弯里带，前轴省了力，后轴更吃紧。</p>

        <p><strong>四、{CAUSE.air}</strong>（<V id="airBy" />）。空气把车往下压，轮子压得更重，却没有多出要拐弯的质量，所以两根轴的极限都变高。后面压得更多（前 <V id="airF" />，后 <V id="airR" />），后轴得到的好处更大。最后的<b>{CAUSE.toe}</b>是左右车轮没有装得完全平行，只有 <V id="toeBy" />。</p>

        <p>每一项的大小和打开的先后有关，因为它们互相影响。比如“{CAUSE.push}”如果第一个打开，是 <V id="pushOther" />，不是 <V id="pushBy" />。不管怎么排，它都是最大的一项；{CAUSE.diff}则连正负都会变：后轮不推车的时候，它只会拖住外侧轮，不让车拐弯。起点和终点不随顺序变。所以这张图用来认清有哪些原因，不要当成每个零件固定的“功劳”。</p>
      </Sec>

      <Sec title="数不对，方向对不对">
        <p>小模型说不准这辆车现在偏向哪一头。那它还有用吗？调车的时候，真正要问的往往不是“现在是多少”，而是<strong>“我动这一下，会往哪边走，走多远”</strong>。现在是多少，跑一圈就知道了。</p>
        <p>那八件事大多不怎么随防倾杆变，它们把结果整个推开一段，前后一减，大部分就消掉了。剩下多少，要试过才知道。</p>
        <Experiment id="retry" code={MODEL} ask="动一下防倾杆，完整计算的变化是小模型说的几成？" options={["几乎一样", "八成左右", "不到一半"]} right={1}
          task={<>用小模型帮忙，把这辆车调平：让完整计算的平衡落在 ±0.25% 以内。每按一次按钮，图上多一个点，告诉你小模型说的变化打了几折。现在差 <V id="need" /> 个点。</>}
          why={<><p>灰点是全部 <V id="combos" /> 种档位。小模型说往哪边，完整计算就往哪边，没有一次相反；大小平均是 <V id="slope" /> 倍，也就是小模型大约多估两成。所以要真的变 <V id="need" /> 点，就去找小模型说 <V id="needS" /> 点左右的档位。</p><p>为什么是这个倍数？动防倾杆时，前轴真正分走的载荷只动了 {m`\vlam`} 的 <V id="dShare" /> 倍：轮胎压扁和摆臂传走的那几份不听杆的。差速器又补回来一些：后杆越硬，内侧后轮越轻，推力转得越多，后轴越吃紧。</p><p>全部档位里极限最高的是 <V id="best" />，<V id="bestLimit" /> g，它的平衡是 <V id="bestB" />。<P id="whole" />说两头一起用满时整车最快，在完整计算里也成立。</p></>}>
          <Retry />
        </Experiment>
      </Sec>

      <Sec title="坐进 GT7 里怎么用">
        <ul>
          <li><strong>车头往外推</strong>（转向不足）：让前轴少分一点。前防倾杆调软，或者后防倾杆调硬。</li>
          <li><strong>车尾往外甩</strong>（转向过度）：反过来，前杆调硬，或者后杆调软。</li>
          <li><strong>两根一起调硬</strong>，平衡几乎不动：都调到最软是 <V id="softB" />，都调到最硬是 <V id="hardB" />。变的是车身歪多少，每 1 g 从 <V id="softRoll" /> 减到 <V id="hardRoll" />。想让车身稳一点又不改平衡，就这么调。</li>
          <li><strong>先动哪一根？</strong>先把硬的那根调软。只有一侧车轮压上路肩时，可以看成一半是两轮一起抬、一半是一高一低，后一半会让杆出力。杆越硬，这一下传到另一侧的越多，车越容易弹起来。</li>
        </ul>
        <p>记不住也没关系，从头推一遍只要三句：哪头硬，哪头多分载荷；多分载荷，就多亏抓地；亏得多的那头先滑。</p>
        <p>这里的百分数只属于这辆虚构的参考车。GT7 只给档位，没有公布每一档多硬，所以别把“一格是几个点”记到别的车上，方向可以放心用。现在去实验室看它动起来：<LabLink>带上我这一对防倾杆</LabLink>。</p>
      </Sec>

      <Sec title="换一辆没见过的车">
        <p>方向都一样，大小呢？有的车动一格就变脸，有的车从头调到尾也没什么感觉。这也能从<P id="whole" />推出来。</p>
        <Step kind="approx">为了看清楚谁在起作用，设前后一样重，各压 {m`\vm\vg/2`}，{m`\vlam`} 离一半不远，两根轴的极限都离 {m`\vn`} 不远。由 <R eq="whole/limit" />，两根轴的极限之差来自载荷转移那一项，把里面的 {m`\vWf`} 和 {m`\vWr`} 都换成 {m`\vm\vg/2`}：</Step>
        {d`\begin{aligned}\vB \approx \frac{\vnr-\vnf}{\vn} &\approx \frac{2\vb\vDo^2\,\vn}{\vm\vg/2}\left[\vlam^2-(1-\vlam)^2\right]\\ &= \frac{4\vb\vDo^2\,\vn}{\vm\vg}\,(2\vlam-1)\end{aligned}`}
        <p>对 {m`\vlam`} 求导，再代入 {m`\vDo = \vm\vg\,\vh/\vT`}：</p>
        <Eq id="worth" />
        <Checks>
          <li>单位：{m`\vb\,\vm\vg`} 是 {m`\mathrm N^{-1}\cdot\mathrm N`}，其余都没有单位。</li>
          <li>{m`\vb = 0`} 或者 {m`\vh = 0`}：等于零，杆怎么调都没用。</li>
          <li>参考车代进去是 <V id="worth" />，小模型实际算出来 <V id="worthModel" />。粗，但够用。</li>
        </Checks>
        <p>读一读右边：<strong>越重、重心越高、越窄的车，防倾杆越管用</strong>，而且高和窄是平方。</p>
        <Experiment id="stranger" code={MODEL} given={<Cars />} ask={<>一辆重一点、高一点、窄一点的轿跑，和参考车一样，前杆调到最软，后杆调到最硬。和参考车比，平衡会……</>} options={["往同一边走，走得更远", "往同一边走，走得更近", "往另一边走"]} right={0}
          task={<>设 {m`\vlam`} 变得一样多，用 <R eq="worth" /> 算出轿跑的平衡变化是参考车的几倍（保留一位小数）。</>}
          why={<><p><R eq="worth" /> 说 <V id="worthTimes" /> 倍，小模型算出来 <V id="swingTimesS" /> 倍，完整计算是 <V id="swingTimes" /> 倍。方向对，“更大”也对，大小又多估了两成左右。一辆没见过的车，只靠四个数就能说到这个程度。</p><p>下面这张图是新的：把轿跑的重心继续抬高。按公式，前杆应该越来越管用。一开始确实如此，到某个高度以后却突然不灵了。看看内侧前轮压着多少。</p></>}>
          <Stranger />
        </Experiment>
      </Sec>

      <Sec title="什么时候它不灵">
        <p><strong>内侧轮离地以后。</strong>重心抬到 <V id="tall" />，轿跑的内侧前轮已经离地或者马上要离地，前杆从头调到尾只能让平衡动 <V id="frontTall" /> 点，而原来是 <V id="frontCoupe" /> 点。道理在<P id="whole" />就有：一根轴最多只能把内侧轮的载荷全搬走，{m`\vD`} 到了 {m`\vW/2`} 就到头了。前杆再硬，前轴也分不到更多，多出来的只能去后轴。</p>
        <p><strong>出弯给油的时候。</strong>这辆车在同一个弯的出口，平衡是 <V id="exit" />，两根杆全部用上，也只能在 <V id="exitLow" /> 到 <V id="exitHigh" /> 之间挪。后轮忙着往前推，按 <R eq="circle" />，侧面已经不剩多少，差的不是那点载荷转移。这时该去调差速器，或者晚一点、轻一点给油。</p>
        <p><strong>想用它换来更多抓地的时候。</strong>防倾杆不产生抓地。它只能决定亏在前面还是亏在后面，让两头亏得正好一起用满。</p>
      </Sec>

      <Sec title="你手里的小模拟器">
        <p>一路走下来，你有了一个能算的东西：四个数描述一辆车，两个数描述轮胎，再加上从钢管算起的防倾杆。换一辆车只要换数。你留下的档位是 <Mine />。它的全部代码在这里，注释里的编号可以点：</p>
        <Code {...ALL} title="整个小模拟器" />
        <p>它欠的账也很清楚，每一笔都有主人：</p>
        <table className="debts"><thead><tr><th scope="col">小模型没有算的</th><th scope="col">平衡差几点</th><th scope="col">该由哪个零件来讲</th></tr></thead><tbody>
          <tr><td>{CAUSE.links}，{CAUSE.squash}，{CAUSE.lean}</td><td><V id="splitBy" /></td><td><Owner causes={["links", "squash", "lean"]}>摆臂和弹簧</Owner></td></tr>
          <tr><td>{CAUSE.camber}</td><td><V id="camberBy" /></td><td><Owner causes={["camber"]}>外倾角</Owner></td></tr>
          <tr><td>{CAUSE.push}</td><td><V id="pushBy" /></td><td><Owner causes={["push"]}>轮胎：同时推车和拐弯</Owner></td></tr>
          <tr><td>{CAUSE.diff}</td><td><V id="diffBy" /></td><td><Owner causes={["diff"]}>差速器</Owner></td></tr>
          <tr><td>{CAUSE.air}</td><td><V id="airBy" /></td><td><Owner causes={["air"]}>前唇和尾翼</Owner></td></tr>
          <tr><td>{CAUSE.toe}</td><td><V id="toeBy" /></td><td><Owner causes={["toe"]}>束角</Owner></td></tr>
        </tbody></table>
        <p>这些零件会用同样的方式讲：先问它解决什么问题，再从材料和几何算出它的数，最后放回整车，看同一个问题的答案又变了多少。</p>
      </Sec>
    </>
  );
}
