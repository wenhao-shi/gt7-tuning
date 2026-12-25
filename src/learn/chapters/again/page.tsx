import { codeOf } from "../../kit/code.ts" with { type: "macro" };
import { kit } from "../../kit/kit.tsx";
import { Checks, Code, Sec, Step } from "../../kit/Prose.tsx";
import { CAUSE } from "../../model/gap.ts";
import { hands } from "../../state.ts";
import { nameOf } from "../arb/index.ts";
import { Cars, Doubts, Eight, Gap, Groups, LabLink, Order, Pairs, Retry, Stranger, Swing, Taller } from "./figures.tsx";

const { m, d, q, V, Eq, R, P, Figure, Experiment } = kit("again"), arb = hands("arb");

/** 每个实验背后正在跑的代码，最后一份是整个小模拟器 */
const MODEL = codeOf("learn/model/car.ts", "plain", "used", "limits", "balance"), ORDER = codeOf("learn/chapters/again/model.ts", "stepAfter", "span"), TYRE = codeOf("learn/model/tyre.ts"), CAR = codeOf("learn/model/car.ts"), ROLL = codeOf("learn/chapters/arb/roll.ts");
const ALL = { file: "learn/model/，learn/chapters/arb/roll.ts", code: [TYRE.code, CAR.code, ROLL.code].join("\n\n\n") };

/** 读者留下的档位。读者自己的数也放在 data 里，和手写的数分开 */
const Mine = () => <data value="bars">{nameOf(arb.use((h) => h.bars))}</data>;

export default function Again() {
  return (
    <>
      <p className="lead">同一辆车，同样的两根防倾杆，同一个半径 <V id="whole/radius" /> 的弯。问题还是最早那一个：开快了，哪一头先滑？</p>
      <p>最早的小模型说前轴先用满，{m`\vB = ${q("arb/B")}`}。实验室的完整计算说后轴先用满，{m`\vB = ${q("realB")}`}。差 <V id="gap" /> 个点，连方向都是反的。后来的几章把漏算的事一件一件补上，小模型现在自己走到了 <V id="smallB" />。</p>
      <p>每一步你都推过。可是八步各有各的道理，记不住，换一辆车也不知道从哪里想起。这一页不再讲新的零件，只做一件事：<strong>把八步写进同一本账</strong>。然后看这本账哪里可以放心用，哪里不行。</p>

      <Sec title="平衡是两个极限的比">
        <Step kind="derive">由<R eq="whole/balance" />，{m`1+\vB = \vnr/\vnf`}。取对数，{m`\ln(1+\vB) = \ln\vnr-\ln\vnf`}。两边各变一点点，右边就是两个极限各变几成，相减：</Step>
        {d`\frac{\vdB}{1+\vB} = \frac{\delta\vnr}{\vnr}-\frac{\delta\vnf}{\vnf}`}
        <p>{m`\vB`} 只有百分之几，左边的分母当作 {m`1`}。所以不管多算的是什么，只问一句：<strong>哪根轴的极限变得多</strong>。两根轴一起涨一成，平衡不动。</p>
        <Step kind="derive">一根轴的极限又由什么定？它要出的力 {m`\vF`} 等于它能出的力 {m`\vCx`}，就到头了。多算一件事，在原来的极限上，要出的多了 {m`d`} 成，能出的多了 {m`c`} 成，手里就余下 {m`c-d`}。车可以再快一点，把它花掉。</Step>
        <Step kind="derive">再快 {m`\vdn`} 成，要出的力也多 {m`\vdn`} 成，因为 {m`\vF = \vn\vW`}。能出的力同时在掉：由<R eq="whole/axle" />，左右压得不均要亏 {m`2\vb\vD^2`}，{m`\vD`} 正比于 {m`\vn`}，所以多亏 {m`4\vb\vD^2\,\vdn`}。写成 {m`\vCx`} 的几成，是 {m`e\,\vdn`}，其中 {m`e = 4\vb\vD^2/\vCx`}。余下的正好花完：</Step>
        {d`c-d = \vdn + e\,\vdn \qquad\Rightarrow\qquad \vdn = \frac{c-d}{1+e}`}
        <p>两根轴各写一遍，相减：</p>
        <Eq id="tilt" />
        <Checks>
          <li>都是几成除以几成，没有单位。</li>
          <li>两根轴的 {m`c`}、{m`d`}、{m`e`} 都一样：平衡不动。要动平衡，必须对两根轴不公平。</li>
          <li>{m`c = d`}：要出的和能出的一起多，极限不变。前后重量不等，车头却不一定先滑，就是这个道理。</li>
          <li>最早的小模型里，{m`\vef`} 是 <V id="fadeF" />，{m`\ver`} 是 <V id="fadeR" />。以后换进来的事，凡是随 {m`\vn`} 变的都要算进 {m`e`}：弯过得慢一点，要推的就少一点；过得快一点，空气就压得重一点。{m`1+e`} 总是正的，它只改大小，不改方向。</li>
        </Checks>
        <p>小模型的五项也就各有了位置。<strong>要出多少</strong>，进 {m`d`}。<strong>压着多少、一共搬多少、前轴分几成</strong>，决定每个轮子压多重，进 {m`c`}。<strong>一个轮子能出多少</strong>，也进 {m`c`}。八件事再不一样，也只能从这里进来。</p>
      </Sec>

      <Sec title="八件事，一张表">
        <p>先不看数。表里写着每件事碰了哪一项，两根轴的极限各往哪边走。用<R eq="tilt" />把平衡的正负一个个说出来：后轴减前轴，正的推头，负的甩尾。</p>
        <Eight />
        <p>升和降为什么是这样，每一章都推过。放在一起，只剩四种办法：</p>
        <ul>
          <li><strong>换一种分法。</strong>摆臂和轮胎都让前轴少分一点载荷，{m`\vlam`} 从 <V id="arb/lam" /> 走到 <V id="realShare" />（<R eq="links/share" />、<R eq="spring/tyre" />）。守恒的是载荷：前轴少搬多少，后轴就多搬多少，所以一头升、一头降。亏掉的抓地按平方涨，并不守恒：从搬得多的前轴挪走，前轴省下的比后轴多亏的多。重心歪出去是两根轴一起多搬，几乎抵消。</li>
          <li><strong>改一个轮子能出多少。</strong>外倾帮前轴多，帮后轴的外侧轮少，还拖累压得实的内侧后轮（<R eq="camber/grip" />）。推车只扣后轮的（<R eq="tyre/rear" />），前轴一点没动，所以它最偏心，也最大。</li>
          <li><strong>改要出多少。</strong>差速器让外侧后轮多推，车头被往弯里带，前轴少出、后轴多出（<R eq="diff/yaw" />）。束角也从这里进来（<R eq="toe/arm" />），只是力臂只挪几毫米。</li>
          <li><strong>两头都压重。</strong>下压力让两根轴都涨，前轴 <V id="airF" />，后轴 <V id="airR" />。动得最多的一件事，留给平衡的只是两个大数的差（<R eq="air/even" />）。</li>
        </ul>
        <p>接着把八步连起来走一遍：</p>
        <Figure id="gap" note="从小模型到完整计算。每一格是多算一件事以后平衡变了几个百分点。下面的表是小模型自己算的，和完整计算对照。"><Gap /></Figure>
        <p>起点对得上：八件全关掉，完整计算给出 <V id="off" />，最早的小模型是 <V id="Bfine" />。终点也对得上。两份代码各写各的，中间每一步都差不到零点几个点，所以差别确实都在这八件事里，没有别的。</p>
        <p><R eq="tilt" />只管小的变化。拿它估算每一步，正负全对，大多数差不到两成。推车和下压力差得多，因为 {m`e`} 自己也在变：</p>
        <table className="values"><thead><tr><th scope="col">{m`e`} 怎么取</th><th scope="col">推车</th><th scope="col">下压力</th></tr></thead><tbody>
          <tr><th scope="row">还用换进来以前的</th><td><V id="pushKept" /></td><td><V id="airKept" /></td></tr>
          <tr><th scope="row">换进来以后，在起点算</th><td><V id="pushSays" /></td><td><V id="airSays" /></td></tr>
          <tr><th scope="row">沿着走过的路取平均</th><td><V id="pushAlong" /></td><td><V id="airAlong" /></td></tr>
          <tr><th scope="row">小模型实际</th><td><V id="pushIs" /></td><td><V id="airIs" /></td></tr>
        </tbody></table>
        <p>先看推车。要推的力随 {m`\vn`} 变，{m`\ver`} 就从 <V id="eOld" /> 变成 <V id="eFrom" />，估算近了一大步。剩下的差在半路上：后轴的极限往下走，正好穿过前轴快用满的那一段。那里前轮的侧偏角涨得飞快（<R eq="whole/brush" />），拖住车的力跟着涨，后轮要推的也跟着涨（<R eq="tyre/push" />）。所以 {m`\ver`} 两头是 <V id="eFrom" /> 和 <V id="eTo" />，沿路平均却有 <V id="eMean" />。</p>
        <p>下压力反过来，是前轴的极限往上走，穿过后轴快用满的那一段。后轮越斜，差速器让内侧多推的那份越小（<R eq="diff/apart" />），前轴要出的力就涨得慢，{m`\vef`} 在起点是负的，过了这一段又几乎是零。沿路的平均要先知道终点，只能用来找原因。所以用<R eq="tilt" />定方向，大小交给模型。</p>
      </Sec>

      <Sec title="先算谁，不一样">
        <p>上面每个数都带着一个条件：前面几件事已经打开。<R eq="tilt" />里的 {m`c`}、{m`d`}、{m`e`}，要用此刻的载荷、此刻的推力去算。前一件事改了它们，后一件事的价钱就变了。</p>
        <p>差速器最明显。只打开它一件，是 <V id="diffAlone" />；在<R fig="gap" />里排在第六，是 <V id="diffBy" />。同一个零件，连方向都换了。</p>
        <Experiment id="order" code={ORDER} ask={<>要让差速器这一步变成负的，至少得先打开几件别的事？</>} options={["一件", "两件", "三件以上"]} right={1} gate="猜一个，七个开关和读数就出来。"
          task={<>用最少的件数，让差速器往转向过度走。先看<R eq="diff/apart" />：两项打架，要让哪一项变大？它由哪几个量相乘？想好再点。</>}
          why={<><p>第一项是两轮的路不一样长，让内侧多推。第二项是压得不一样重，让外侧多推，里面是推力乘上左右的差。没有推力，第二项几乎没有；只有推力，还差一口气。前轴快用满时，两项是：</p>
            <table className="values"><thead><tr><th scope="col">先打开</th><th scope="col">路不一样长</th><th scope="col">压得不一样重</th></tr></thead><tbody>
              <tr><th scope="row">只有推车</th><td><V id="path1" /></td><td><V id="weight1" /></td></tr>
              <tr><th scope="row">再加上轮胎</th><td><V id="path2" /></td><td><V id="weight2" /></td></tr>
            </tbody></table>
            <p>轮胎一压扁，载荷转移往后轴挪，内侧后轮更轻，左右差得更多。第二项变大，第一项反而变小，这才翻过来。把轮胎换成摆臂也一样，推车加上其中任何一件就够。</p></>}>
          <Order />
        </Experiment>
        <p>那么别的事呢？八件事有四万多种排法，但一步动多少，只看它前面打开了哪些，不看那些事自己的先后。所以每件事只要算一百二十八种情况，就全在里面了。</p>
        <Figure id="pairs" note="灰条是所有先后里最小到最大，竖线是原来的次序。表里是牵得最紧的五对。"><Pairs /></Figure>
        <p>六件事不管怎么排，方向都不变。会变号的只有差速器和“{CAUSE.lean}”。二十八对里，真正要记的是这几种：</p>
        <ul>
          <li><strong>推车和差速器</strong>，比别的都紧得多。没有人推时，它也不闲着：初始扭矩照样拦着车头转弯，单独打开是 <V id="diffAlone" />。有人推，两个后轮就要分这份推力，压得实的外侧分得多，反过来帮车头转，而且推力越大帮得越多。所以只要推车先打开，差速器这一步就只剩 <V id="diffPush" />。</li>
          <li><strong>分载荷的事和差速器。</strong>就是你刚才找到的：谁让内侧后轮变轻，谁就让差速器更偏向甩尾。</li>
          <li><strong>摆臂和轮胎</strong>，方向相反，互相抵掉一点。轮胎一压扁，摆臂传走的那份要打折（<R eq="links/part" />里的 {m`K'/K`}），弹簧和杆又接回去一些。所以轮胎单独打开是 <V id="squashAlone" />，排在摆臂后面只剩 <V id="squashAfter" />。</li>
          <li><strong>车身歪和轮子立不直。</strong>车身一歪，四个轮子一起往弯外倒（<R eq="camber/lost" />）。后轮外倾装得少，内侧后轮又压得实，后轴亏得多。所以“{CAUSE.lean}”单独是 <V id="leanAlone" />，外倾先打开以后是 <V id="leanCamber" />。</li>
        </ul>
        <p>剩下的那些对，平均都不到零点七个点，多半自己还会变号，不值得记。两头永远不随先后变，中间每一格会变。所以<R fig="gap" />用来认清有哪些原因、各往哪边推；<strong>不要当成每个零件固定的功劳</strong>。</p>
      </Sec>

      <Sec title="数不对，方向对不对">
        <p>现在可以回答一个更实际的问题了。最早的小模型错了 <V id="gap" /> 个点，它还有用吗？</p>
        <p>调车的时候，要问的往往不是“现在是多少”，那个跑一圈就知道。要问的是<strong>“我动这一下，往哪边走，走多远”</strong>。动防倾杆前后各算一次，相减。如果漏掉的八件事只是把结果整个推开一段，一减就消掉了。</p>
        <p>这一段真的不变吗？它不变，就等于说八件事和防倾杆互相不牵。防倾杆改的是 {m`\vlam`}，上一节刚看过，分载荷的事牵着好几件。把杆当成第九件事，试试看：</p>
        <Experiment id="retry" code={MODEL} ask="动一下防倾杆，完整计算的变化是最早那个小模型说的几成？" options={["几乎一样", "八成左右", "不到一半"]} right={1}
          task={<>用小模型帮忙，把这辆车调平：让完整计算的平衡落在 ±0.25% 以内。每按一次按钮，图上多一个点，告诉你小模型说的变化打了几折。现在差 <V id="need" /> 个点。</>}
          why={<><p>实心的灰点是全部 <V id="combos" /> 种档位。往哪边，一次也没有说反；大小平均是 <V id="slope" /> 倍。所以要真的变 <V id="need" /> 点，就去找小模型说 <V id="needS" /> 点左右的档位。</p>
            <p>被推开的那一段，最少 <V id="apartLo" /> 点，最多 <V id="apartHi" /> 点。大部分是不变的，消掉了。没有消掉的，就是杆和八件事互相牵的：</p>
            <Swing />
            <p>轮胎和弹簧、杆串联，杆再硬也要经过它，前轴分走的就动得少。前杆越硬，内侧前轮越轻，它朝错的方向倒也就越不碍事，外倾帮前轴更多，抵掉一些。差速器正相反：后杆越软，内侧后轮越实，往甩尾的那一项变小，又补回来。这一条你在<R fig="order" />里已经见过。</p>
            <p>空心的点是换进八件事以后的小模型，几乎都落在斜线上：两根杆从头调到尾，它说 <V id="swingG" /> 点，完整计算 <V id="swingR" /> 点。</p>
            <p>全部档位里极限最高的是 <V id="best" />，<V id="bestLimit" /> g，它的平衡是 <V id="bestB" />。<P id="whole" />说两头一起用满时整车最快，在完整计算里也成立。</p></>}>
          <Retry />
        </Experiment>
        <p>想看这两根杆动起来，<LabLink>带上你留下的这一对去实验室</LabLink>。</p>
      </Sec>

      <Sec title="换一辆没见过的车">
        <p>方向都一样，大小呢？有的车动一格就变脸，有的车从头调到尾也没什么感觉。这也能从<P id="whole" />推出来。</p>
        <Step kind="approx">为了看清楚谁在起作用，设前后一样重，各压 {m`\vm\vg/2`}，{m`\vlam`} 离一半不远，两根轴的极限都离 {m`\vn`} 不远。由<R eq="whole/limit" />，两根轴的极限之差来自载荷转移那一项，把里面的 {m`\vWf`} 和 {m`\vWr`} 都换成 {m`\vm\vg/2`}：</Step>
        {d`\begin{aligned}\vB \approx \frac{\vnr-\vnf}{\vn} &\approx \frac{2\vb\vDo^2\,\vn}{\vm\vg/2}\left[\vlam^2-(1-\vlam)^2\right]\\ &= \frac{4\vb\vDo^2\,\vn}{\vm\vg}\,(2\vlam-1)\end{aligned}`}
        <p>对 {m`\vlam`} 求导，再代入 {m`\vDo = \vm\vg\,\vh/\vT`}：</p>
        <Eq id="worth" />
        <Checks>
          <li>单位：{m`\vb\,\vm\vg`} 是 {m`\mathrm N^{-1}\cdot\mathrm N`}，其余都没有单位。</li>
          <li>{m`\vb = 0`} 或者 {m`\vh = 0`}：等于零，杆怎么调都没用。</li>
          <li>参考车代进去是 <V id="worth" />，最早的小模型实际算出来 <V id="worthModel" />。粗，但够用。</li>
        </Checks>
        <p>读一读右边：<strong>越重、重心越高、越窄的车，防倾杆越管用</strong>，而且高和窄是平方。</p>
        <Experiment id="stranger" code={MODEL} given={<Cars />} ask={<>一辆重一点、高一点、窄一点的轿跑，和参考车一样，前杆调到最软，后杆调到最硬。和参考车比，平衡会……</>} options={["往同一边走，走得更远", "往同一边走，走得更近", "往另一边走"]} right={0} gate="猜一个，要算的题就出来。"
          task={<>设 {m`\vlam`} 变得一样多，用<R eq="worth" />算出轿跑的平衡变化是参考车的几倍（保留一位小数）。</>}
          why={<><p><R eq="worth" />说 <V id="worthTimes" /> 倍，最早的小模型算出来 <V id="swingTimesS" /> 倍，完整计算是 <V id="swingTimes" /> 倍。方向对，“更大”也对，大小又多估了。把八件事分三组，在两辆车上各打开一遍：</p>
            <Groups />
            <p>分载荷和外倾的四件，在两辆车上都抵掉一半多，按比例差不多。倍数变小，主要是因为推车和差速器：参考车上它们顺着防倾杆又添了一截，轿跑上添得少。为什么少，这里没有往下拆。一辆没见过的车，只靠四个数就能说到这个程度。</p><p>下面这张图是新的：把轿跑的重心继续抬高。按公式，前杆应该越来越管用。一开始确实如此，到某个高度以后却突然不灵了。看看内侧前轮压着多少。</p><Taller /></>}>
          <Stranger />
        </Experiment>
      </Sec>

      <Sec title="什么时候它不灵">
        <p><strong>内侧轮离地以后。</strong>重心抬到 <V id="tall" />，轿跑的内侧前轮已经离地或者马上要离地，前杆从头调到尾只能让平衡动 <V id="frontTall" /> 点，而原来是 <V id="frontCoupe" /> 点。道理在<P id="whole" />就有：一根轴最多只能把内侧轮的载荷全搬走，{m`\vD`} 到了 {m`\vW/2`} 就到头了。前杆再硬，前轴也分不到更多，多出来的只能去后轴。</p>
        <p><strong>出弯给油的时候。</strong>这辆车在同一个弯的出口，平衡是 <V id="exit" />，两根杆全部用上，也只能在 <V id="exitLow" /> 到 <V id="exitHigh" /> 之间挪。后轮忙着往前推，按<R eq="tyre/rear" />，侧面已经不剩多少，差的不是那点载荷转移。</p>
        <p><strong>想用它换来更多抓地的时候。</strong>防倾杆不产生抓地，它只挪载荷转移。两头各搬一半时，一共亏得最少，但还是要亏；这辆车的前轴搬 <V id="realShare" />，离一半已经不远，再挪也省不下多少。它真正能做的，是让两头正好一起用满。</p>
        <p><strong>轮胎对倾斜特别挑剔的时候。</strong>杆省下的，外倾可能全数拿回去。这一条取决于一个没有实测的数，下面就算。</p>
      </Sec>

      <Sec title="还清了什么，还欠什么">
        <p>一路走下来，你有了一个能算的东西：四个数描述一辆车，两个数描述轮胎，再加上从钢管算起的防倾杆，你留下的档位是 <Mine />。换一辆车只要换数。后来的每一章，都只是换掉五项里的一两项。最早的那一份全在这里，注释里的编号可以点：</p>
        <Code {...ALL} title="整个小模拟器" />
        <p><strong>还清的</strong>，是八件事，<R fig="gap" />下面的表就是收据：每一章替小模型还了哪一笔，还差多少。加起来，中速弯里只剩零点一个点。</p>
        <p><strong>第一笔欠账是假设。</strong>小模型和完整计算对得上，只说明推导没有错。它们用的是同一条轮胎、同一套空气，这些数很多没有实测。换到合理范围的一头，再算一遍：</p>
        <Doubts />
        <p>平衡的那个数守不住。轮胎斜得少一点就用满，后轮要推的就少，这辆车会从甩尾变成推头。两根杆的方向稳得多，只有一行例外：轮胎最好的倾斜很小、倒对了又多抓很多，两根杆就几乎不管用了，有些档位连方向都反。所以<strong>方向能带走，数字不能；带到游戏里，方向也要自己动一格试一次</strong>。</p>
        <p>其余的，是这个模型没有问过的问题：</p>
        <table className="debts"><thead><tr><th scope="col">还欠着</th><th scope="col">会改变什么</th></tr></thead><tbody>
          <tr><td>只算了弯中：匀速，车已经稳下来</td><td>入弯和出弯各有自己的答案，见<P id="brake" />和<P id="tyre" />。车头转起来的过程，见<P id="transient" /></td></tr>
          <tr><td>只看了一个半径</td><td>慢弯是 <V id="slowB" />，快弯是 <V id="fastB" />。差速器在慢弯里一直往推头走，下压力在快弯里大得多</td></tr>
          <tr><td>推车多算了大约一个点，见<P id="tyre" />的近似</td><td>真正的平衡没有这么偏甩尾。小模型和实验室错得一样，所以互相对照看不出来</td></tr>
          <tr><td>差速器从锁住到打滑的那一下，和用满以后的事</td><td>哪一头先滑不变，滑得多突然不知道</td></tr>
          <tr><td>一边过弯一边压颠簸</td><td>轮子压得忽轻忽重，极限会低一些。哪一头先滑也可能换</td></tr>
          <tr><td>轮胎的温度和磨损</td><td>几圈以后，前后不再是同一条轮胎，平衡会慢慢挪。往哪边挪，没有算过</td></tr>
          <tr><td>没有在 GT7 里核对过</td><td>游戏用的轮胎和空气是另一套，也没有公布</td></tr>
        </tbody></table>
      </Sec>

      <Sec title="带走一条规则">
        <p>碰到一件没学过的事，新零件也好，新设定也好，按顺序问三句：</p>
        <ol>
          <li><strong>它碰了哪一项？</strong>要出的力，压着的力，还是能出的力。三样都没碰，就不会动平衡。</li>
          <li><strong>哪根轴碰得多？</strong>后轴得的多，往推头走；前轴得的多，往甩尾走；一样多，只改快慢。</li>
          <li><strong>它要靠谁才起作用？</strong>像差速器，有没有推力，往哪边推就可能不一样。那个“谁”变了，它的方向就要重新问。</li>
        </ol>
        <p>这个模型回答了最早的问题：开快了，哪一头先滑。但它不知道你的时间是不是丢在这个弯里，也不会告诉你，能动同一头的那么多设定，该先动哪一个。知道每个旋钮为什么起作用以后，剩下的是怎么挑，<P id="choose" />就从这里问起。</p>
      </Sec>
    </>
  );
}
