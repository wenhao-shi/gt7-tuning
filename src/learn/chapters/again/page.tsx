import { codeOf } from "../../kit/code.ts" with { type: "macro" };
import { kit } from "../../kit/kit.tsx";
import { Checks, Code, Step } from "../../kit/Prose.tsx";
import { CAUSE } from "../../model/gap.ts";
import { hands } from "../../state.ts";
import { nameOf } from "../arb/index.ts";
import { Account, Carry, Cars, Doubts, Fails, Gap, Groups, LabLink, Ladder, Offset, Order, OrderReads, Owner, Pairs, Path, Retry, RetryKnobs, RetryReads, Stranger, StrangerKnobs, StrangerReads, Swing, Switches, Taller, TallerKnob, TallerReads, Two } from "./figures.tsx";

const { m, d, q, V, Eq, R, P, Again, Beside, Block, Explore } = kit("again"), arb = hands("arb");

/** 每个实验背后正在跑的代码，最后一份是整个小模拟器 */
const MODEL = codeOf("learn/model/car.ts", "plain", "used", "limits", "balance"), ORDER = codeOf("learn/chapters/again/model.ts", "stepAfter", "behind"), OTHER = codeOf("learn/chapters/again/model.ts", "swung", "worthTimes"), HIGH = codeOf("learn/chapters/again/model.ts", "frontWheels", "reach"), TYRE = codeOf("learn/model/tyre.ts"), CAR = codeOf("learn/model/car.ts"), ROLL = codeOf("learn/chapters/arb/roll.ts");
const ALL = { file: "learn/model/，learn/chapters/arb/roll.ts", code: [TYRE.code, CAR.code, ROLL.code].join("\n\n\n") };

/** 读者留下的档位。读者自己的数也放在 data 里，和手写的数分开 */
const Mine = () => <data value="bars">{nameOf(arb.use((h) => h.bars))}</data>;

export default function BackToWhole() {
  return (
    <>
      <Carry />
      <p className="lead">同一辆车，同样的两根防倾杆，同一个半径 <V id="whole/radius" /> 的弯。问题还是最早那一个：开快了，哪一头先滑？</p>
      <p>最早的小模型说前轴先用满，{m`\vB = ${q("arb/B")}`}。实验室的完整计算也说前轴先用满，{m`\vB = ${q("realB")}`}。方向一样，只差 <V id="gap" /> 个点。后来的几章把漏算的事一件一件补上，小模型现在自己走到了 <V id="smallB" />。</p>
      <p>可是中间漏了整整九件事。<strong>漏了这么多，方向为什么还对？</strong>是这九件都不要紧，还是它们互相抵掉了？</p>
      <p>这一页不讲新的零件，只做一件事：<strong>把九件事写进同一本账</strong>。然后看这本账哪里可以放心用，哪里不行。</p>

      <Beside id="account" picture={<Account />} notes={[
        <>{m`\vnf`}、{m`\vnr`} 从零量起，是前轴、后轴正好用满时横向有几个 g。{m`\vB`} 是后轴比前轴多出来的那一截，占前轴的几成；正的，前轴先用满。</>,
        <>画的是前轴，停在原来的极限上。蓝虚线是原来的 {m`\vF = \vCx`}；{m`\vdf`}、{m`\vcf`} 从蓝虚线往上量，是多了几成。例子里的几成是编的，变化画大了。</>,
        <>横竖同一把尺子。横着是车比原来的极限再快几成，竖着是力变了几成。{m`\vdn`} 往右为正。</>,
        <>零在中间的竖线，往右是极限升高。浅灰是前轴，深灰是后轴，红的是最后剩下的。例子里的几成是编的。</>,
      ]}>
        <Block id="ratio" big title="平衡是两个极限的比">
          <Step kind="derive">由<R eq="whole/balance" />，{m`1+\vB = \vnr/\vnf`}。取对数，{m`\ln(1+\vB) = \ln\vnr-\ln\vnf`}。两边各变一点点，右边就是两个极限各变几成，相减：</Step>
          {d`\frac{\vdB}{1+\vB} = \frac{\delta\vnr}{\vnr}-\frac{\delta\vnf}{\vnf}`}
          <p>{m`\vB`} 只有百分之几，左边的分母当作 {m`1`}。所以不管多算的是什么，只问一句：<strong>哪根轴的极限变得多</strong>。两根轴一起涨一成，平衡不动。</p>
        </Block>
        <Block id="left" title="要出的多了，能出的也多了，剩下多少">
          <Step kind="derive">一根轴的极限由什么定？它要出的力 {m`\vF`} 等于它能出的力 {m`\vCx`}，就到头了。多算一件事，停在原来的极限上看：前轴要出的多了 {m`\vdf`}，能出的多了 {m`\vcf`}，手里就余下 {m`\vcf-\vdf`}。</Step>
          <p>有余下的，车就还能再快一点。余下的是负数，就得慢一点。</p>
        </Block>
        <Block id="spend" title="剩下的，开快一点就花完">
          <Step kind="derive">再快 {m`\vdn`}，要出的也多 {m`\vdn`}，因为 {m`\vF = \vn\vW`}。能出的同时在掉：由<R eq="whole/axle" />，左右压得不均要亏 {m`2\vb\vD^2`}，{m`\vD`} 正比于 {m`\vn`}，所以多亏 {m`4\vb\vD^2\,\vdn`}。写成 {m`\vCx`} 的几成，是 {m`\vef\,\vdn`}，其中 {m`\vef = 4\vb\vD^2/\vCx`}。两份合起来，正好花完：</Step>
          {d`\vcf-\vdf = \vdn + \vef\,\vdn \qquad\Rightarrow\qquad \vdn = \frac{\vcf-\vdf}{1+\vef}`}
          <p>最早的小模型里，{m`\vef`} 是 <V id="fadeF" />，{m`\ver`} 是 <V id="fadeR" />。以后换进来的事，凡是随 {m`\vn`} 变的都要算进去：弯过得慢一点，要推的就少一点；快一点，空气就压得重一点。</p>
        </Block>
        <Block id="tilt" title="两根轴各算一遍，相减">
          <Eq id="tilt" />
          <Checks>
            <li>都是几成除以几成，没有单位。</li>
            <li>两根轴的三个数都一样：平衡不动。要动平衡，必须对两根轴不公平。</li>
            <li>{m`\vcf = \vdf`}：要出的和能出的一起多，极限不变。前后重量不等，车头却不一定先滑，就是这个道理。</li>
            <li>{m`1+\vef`} 和 {m`1+\ver`} 总是正的，只改大小，不改方向。</li>
          </Checks>
          <p>小模型的五项各有位置。<strong>要出多少</strong>，进 {m`\vdf`}、{m`\vdr`}。<strong>压着多少、一共搬多少、前轴分几成</strong>，还有<strong>一个轮子能出多少</strong>，都进 {m`\vcf`}、{m`\vcr`}。九件事再不一样，也只能从这里进来。</p>
        </Block>
      </Beside>

      <Beside id="gap" picture={<Ladder />} notes={[
        <>浅点是前轴，深点是后轴，横着量各在几个 g 用满。最右一列是平衡动几个百分点，正的往推头。每一行都在上一行的基础上多算一件事。</>,
        <>红箭头是这一步里两根轴的极限各变百分之几。后轴减前轴，差不多就是右边那一列。</>,
        <>红箭头是这一步里两根轴的极限各变百分之几。后轮推车这一行，前轴一点没动。</>,
        <>红箭头是这一步里两根轴的极限各变百分之几。变化比点还小的，只写数。</>,
        <>红箭头是这一步里两根轴的极限各变百分之几。两根轴都往右走了一大截。</>,
      ]}>
        <Block id="gap" big title="九件事，走一条梯子">
          <p>从最上面的小模型走到最下面的完整计算，两头都是前轴的点在左边，前轴先用满。<strong>中间却换过一次</strong>：多算一件“{CAUSE.push}”，后轴的点跑到了左边；再多算一件“{CAUSE.slant}”，又跑了回去。</p>
          <p>起点对得上：九件全关掉，完整计算给出 <V id="off" />，最早的小模型是 <V id="Bfine" />。</p>
          <p>九件事看着各不相同，动两根轴的办法只有四种。下面一种一种看。</p>
        </Block>
        <Block id="share" title="第一种：换一种分法">
          <p>摆臂和轮胎都让前轴少分一点载荷（<R eq="links/share" />、<R eq="spring/tyre" />），一路算完，{m`\vlam`} 从 <V id="arb/lam" /> 走到 <V id="realShare" />。守恒的是载荷：前轴少搬多少，后轴就多搬多少。所以<strong>一头升，一头降，往甩尾走</strong>。</p>
          <p>亏掉的抓地按平方涨，并不守恒：从搬得多的前轴挪走，前轴省下的比后轴多亏的多。</p>
          <p>重心歪出去不同，是两根轴一起多搬，两头都降，平衡几乎不动。</p>
          <p>讲它们的是<Owner causes={["links", "squash", "lean"]}>悬挂</Owner>。</p>
        </Block>
        <Block id="grip" title="第二种：改一个轮子能出多少">
          <p>外倾帮前轴多，帮后轴的外侧轮少，还拖累压得实的内侧后轮（<R eq="camber/grip" />）。</p>
          <p>推车只扣后轮的（<R eq="tyre/rear" />），前轴一点没动，所以它<strong>最偏心</strong>：后轴一下子落到前轴左边，{m`\vB`} 变成 <V id="pushB" />，车尾先滑。</p>
          <p>只算到这里，先滑的那一头就说反了。</p>
          <p>讲它们的是<Owner causes={["camber", "push"]}>轮胎</Owner>。</p>
        </Block>
        <Block id="need" title="第三种：改要出多少">
          <p>前轮斜着，外侧的那一个把车头往弯外拽，前轴得多出，后轴少出（<R eq="tyre/tug" />）。车头斜着，又把载荷从前轴搬到后轴（<R eq="tyre/shift" />）。两样都为难前轴、帮了后轴，所以这一步<strong>最大</strong>，{m`\vB`} 回到 <V id="slantB" />。</p>
          <p>差速器和束角也从这里进来（<R eq="diff/yaw" />、<R eq="toe/arm" />），排在这里都动不到一个点。差速器让两根轴各降一点，正好抵掉。</p>
          <p>讲它们的是<Owner causes={["slant", "diff", "toe"]}>轮胎、传动和束角</Owner>。</p>
        </Block>
        <Block id="press" title="第四种：两头都压重">
          <p>下压力让两根轴都涨，前轴 <V id="airF" />，后轴 <V id="airR" />。两根轴一共动得最多的就是它，留给平衡的却只是两个大数的差（<R eq="air/even" />）。</p>
          <p>这辆车后轴涨得多，所以往推头走。</p>
          <p>讲它的是<Owner causes={["air"]}>空气</Owner>。</p>
        </Block>
      </Beside>

      <Beside id="two" picture={<Two />} notes={[<>每个弯都按梯子的次序算，横着量平衡动几个百分点，零在中间的竖线。红的是上面两笔加起来。另外七件事没有画。</>]}>
        <Block id="two" big title="两笔大账，方向相反">
          <p>方向没有错，主要是因为这两件：“{CAUSE.push}”，还有“{CAUSE.slant}”。它们是<strong>同一个角度的两面</strong>。轮胎要斜着才有侧向力：斜着就有拖拽，后轮得推车，后轴先不够用；斜着又拽车头、搬载荷，前轴先不够用。</p>
          <p>一正一反，先抵掉一截，剩下的才算数。<strong>弯不一样，抵掉的也不一样多。</strong>慢弯里前轮打得多，斜着的那笔大得多。弯越快，后轮要推的越多，推车的那笔就追上来。</p>
          <p>快弯里两笔差不多大，谁更大，还要看先算哪一笔。所以快弯离中性最近，换一套假设就可能变。</p>
          <p>记住这一条：<strong>大账要成对记。</strong>两笔都漏掉，方向还对；只补上推车，反而错了。</p>
        </Block>
      </Beside>

      <Block id="told" title="每一章还了哪一笔">
        <p>两份代码各写各的：一边是小模型一章一章换零件，一边是完整计算一件一件打开。终点对得上，中间每一步都差不到零点几个点。所以差别确实都在这九件事里，没有别的。</p>
        <Gap />
        <p>一路走下来，手里有了一个能算的东西：四个数描述一辆车，两个数描述轮胎，再加上从钢管算起的防倾杆，现在的档位是 <Mine />。换一辆车只要换数，后来的每一章都只是换掉五项里的一两项。最早的那一份全在这里：</p>
        <Code {...ALL} title="整个小模拟器" />
      </Block>

      <Beside id="path" picture={<Path />} notes={[
        <>{m`\ver`} 是后轴的：横向每快一成，它自己多亏几成。横轴是后轴的极限，从蓝圈走到红点。下面四条是平衡动几点。</>,
        <>横着量每一步让平衡动几个百分点。虚线框是用这个式子估的，{m`e`} 取换进来以后、起点上的；实的是小模型真的变了多少。</>,
      ]}>
        <Block id="drive" big title="方向全对，有一步要看沿路">
          <Again eq="tilt" />
          <p>这个式子只管小的变化。拿它估每一步，正负全对，大小也多半很准。只有推车那一步差得多，因为 {m`e`} 自己也在变。</p>
          <p>要推的力随 {m`\vn`} 变，推车一换进来，{m`\ver`} 就从 <V id="eOld" /> 变成 <V id="eFrom" />。估出来的从 <V id="pushKept" /> 变成 <V id="pushSays" />，近了一大步，实际是 <V id="pushIs" />。</p>
          <p>剩下的差在半路上。后轴的极限往下走，正好穿过前轴快用满的那一段：前轮的侧偏角涨得飞快（<R eq="whole/brush" />），拖住车的力跟着涨，后轮要推的也跟着涨（<R eq="tyre/push" />）。所以两头都是 <V id="eFrom" />，沿路平均却有 <V id="eMean" />，用它估是 <V id="pushAlong" />。</p>
        </Block>
        <Block id="wind" title="别的几步，起点上的就够了">
          <p>别的七步，估的和实际都差不到零点二个点，连最大的那一步也是。</p>
          <p>但要用<strong>换进来以后</strong>的 {m`e`}。下压力让车越快越压得重，后轴自己亏得就慢，{m`\ver`} 从 <V id="windOld" /> 降到 <V id="windFrom" />。用原来的估是 <V id="airKept" />，用新的是 <V id="airSays" />，实际是 <V id="airIs" />。</p>
          <p>推车那一步的沿路平均，要先知道终点才算得出，只能用来找原因。所以<strong>用这个式子定方向，大小交给模型</strong>。</p>
        </Block>
      </Beside>

      <Explore id="order" code={ORDER} controls={<Switches />} reads={<OrderReads />} notes={<>
        <p>同一个零件，单独装上是 <V id="diffAlone" />，在<R fig="gap" />里排第七却只有 <V id="diffBy" />。两份推力在打架（<R eq="diff/apart" />）：路不一样长，让内侧多推；压得不一样重，让外侧多推，它是推力乘上左右的差。</p>
        <p>只有推车时，两份是 <V id="path1" /> 和 <V id="weight1" />。前五件都打开，载荷多搬到后轴，内侧后轮更轻，变成 <V id="path2" /> 和 <V id="weight2" />，翻了过来，往甩尾走。</p>
        <p>再让车头斜着，前轴用满得早，那时内侧后轮还没有那么轻，车头又把载荷往后压。变成 <V id="path3" /> 和 <V id="weight3" />，又翻回去一点。</p></>}>
        <Order />
      </Explore>

      <Beside id="pairs" picture={<Pairs />} notes={[
        <>横着量这一步让平衡动几个百分点，粗竖线是零。带子从最小画到最大，短白线是按原来的次序打开时的数。红的两条跨过了零。</>,
        <>两件事都打开时动的，减去各自单独打开时动的，剩下的就是互相牵的，单位是百分点。带子从最小画到最大，白点是平均。</>,
        <>量法和前一屏一样。白点是另外七件开或者关的各种情况的平均。</>,
      ]}>
        <Block id="spans" big title="先算谁，不一样">
          <p>每个数都带着一个条件：前面几件事已经打开。前一件事改了此刻的载荷和推力，后一件事的价钱就变了。</p>
          <p>九件事有三十六万多种排法，但一步动多少，只看它前面打开了哪些，不看那些事自己的先后。所以每件事只有二百五十六种情况，全在带子里了。</p>
          <p><strong>七件事不管怎么排，方向都不变。</strong>会变号的只有差速器和“{CAUSE.lean}”。“{CAUSE.slant}”排在哪里，都是最大的一步。</p>
        </Block>
        <Block id="pulls" title="差速器最看别人的脸色">
          <p><strong>推车和差速器</strong>，比别的都牵得紧。没有人推时，初始扭矩拦着车头转弯，差速器单独打开是 <V id="diffAlone" />。有人推，压得实的外侧后轮就要多分一些，把内侧多推的抵掉一截。所以推车先打开，这一步就只剩 <V id="diffPush" />。</p>
          <p><strong>斜着和差速器</strong>正相反。车头斜着，内侧后轮压得实一些，外侧就分不到那么多。推车和斜着都先打开，这一步又回到 <V id="diffSlant" />。</p>
        </Block>
        <Block id="others" title="另外两对，也都有那两笔">
          <p><strong>推车和斜着</strong>，自己也互相牵着。车头斜着，后轴压得重，推车就亏得少：推车单独打开是 <V id="pushAlone" />，排在斜着后面是 <V id="pushSlant" />。</p>
          <p><strong>斜着和下压力。</strong>有了下压力，车过弯更快：前轴快用满时，外侧前轮拽得更狠；后轴快用满时，往后搬的载荷更多。斜着单独打开是 <V id="slantAlone" />，排在下压力后面是 <V id="slantAir" />。</p>
          <p>剩下的三十二对，平均都不到一个点，多半还会变号，不值得记。两头永远不随先后变，中间每一格会变。<R fig="gap" />用来认清有哪些原因、各往哪边推，<strong>不要当成每个零件固定的功劳</strong>。</p>
        </Block>
      </Beside>

      <Beside id="offset" picture={<Offset />} notes={[<>竖着量平衡，单位是百分点，零以上前轴先用满。每一条竖线是一种档位，两头是同一种档位的两个答案。</>]}>
        <Block id="offset" big title="数不对，方向还能用吗">
          <p>最早的小模型少说了 <V id="gap" /> 个点。可是调车的时候，要问的往往不是“现在是多少”，那个跑一圈就知道。要问的是<strong>“我动这一下，往哪边走，走多远”</strong>。</p>
          <p>动之前、动之后各算一次，相减。如果漏掉的九件事只是把结果整个推开一段，一减就消掉了。</p>
          <p>推开的那一段，<V id="combos" /> 种档位里最少 <V id="apartLo" /> 点，最多 <V id="apartHi" /> 点。大部分不变，消得掉；没有消掉的，是杆和九件事互相牵的那一点。</p>
        </Block>
      </Beside>

      <Explore id="retry" code={MODEL} controls={<RetryKnobs />} reads={<RetryReads />} notes={<>
        <p>往哪边，一次也没有说反。真的变化平均是小模型说的 <V id="slope" /> 倍，所以想变 <V id="need" /> 点，就去找小模型说 <V id="needS" /> 点左右的档位。</p>
        <p>前轴先用满，帮了前轴，整车才更快。极限最高的是 <V id="best" />，<V id="bestLimit" /> g。那时平衡还有 <V id="bestB" />：两根杆全部用上，也还是车头先滑。想看这两根杆动起来，<LabLink>带上现在这一对去实验室</LabLink>。</p></>}>
        <Retry />
      </Explore>

      <Beside id="swing" picture={<Swing />} notes={[
        <>每一条横着量，两根杆从一头调到另一头，平衡一共动几个百分点。中间几条是多算一件事以后，这个数变了多少。</>,
        <>每个点是一种档位，和原始比变了几个百分点。落在斜线上，就是说多少变多少。</>,
      ]}>
        <Block id="swing" title="多动的那一点，从哪里来">
          <p>轮胎和弹簧、杆串联，杆再硬也要经过它，前轴分走的就动得少。</p>
          <p>前杆越硬，内侧前轮越轻，它朝错的方向倒也就越不碍事，外倾帮前轴更多，又抵掉一些。</p>
          <p>后两件正相反，补回来的更多。前杆硬了，外侧前轮分得更多，把车头拽得更狠。后杆软了，内侧后轮更实，差速器就让它多推，道理和<R fig="order" />里的一样。</p>
        </Block>
        <Block id="grown" title="九件事都换进来，就说准了">
          <p>空心的点是换进九件事以后的小模型，几乎都落在斜线上。</p>
          <p>两根杆从头调到尾，最早的小模型说 <V id="swingS" /> 点，换进九件事以后说 <V id="swingG" /> 点，完整计算是 <V id="swingR" /> 点。</p>
        </Block>
      </Beside>

      <Beside id="cars" picture={<Cars />} notes={[
        <>{m`\vh`} 从地面量到重心，{m`\vT`} 是左右车轮的距离，都从车后面看；下面是从左边看，箭头是地面托住每根轴的力，{m`\vWf`} 占全车的几成写在下面。车停着。</>,
        <>{m`\vDo`} 是横向 1 g 时两根轴一共搬多少载荷，画成占全车重量的几成；{m`\vlam`} 是前轴分到的那份，所以前轴方块的边长是 {m`\vlam\vDo`}。</>,
      ]}>
        <Block id="cars" big title="换一辆没见过的车">
          <p>方向都一样，大小呢？有的车动一格就变脸，有的车从头调到尾也没什么感觉。</p>
          <p>右边是一辆轿跑：重一点、高一点、窄一点，车头也更重。小模型认识一辆车，靠的就是这四个数。</p>
        </Block>
        <Block id="worth" title="高和窄，按平方算">
          <Step kind="approx">为了看清楚谁在起作用，设前后一样重，各压 {m`\vm\vg/2`}，{m`\vlam`} 离一半不远，两根轴的极限都离 {m`\vn`} 不远。由<R eq="whole/limit" />，两根轴的极限之差来自载荷转移那一项：</Step>
          {d`\begin{aligned}\vB \approx \frac{\vnr-\vnf}{\vn} &\approx \frac{2\vb\vDo^2\,\vn}{\vm\vg/2}\left[\vlam^2-(1-\vlam)^2\right]\\ &= \frac{4\vb\vDo^2\,\vn}{\vm\vg}\,(2\vlam-1)\end{aligned}`}
          <p>对 {m`\vlam`} 求导，再代入 {m`\vDo = \vm\vg\,\vh/\vT`}：</p>
          <Eq id="worth" />
          <Checks>
            <li>单位：{m`\vb\,\vm\vg`} 是 {m`\mathrm N^{-1}\cdot\mathrm N`}，其余都没有单位。{m`\vb = 0`} 或者 {m`\vh = 0`}，杆怎么调都没用。</li>
            <li>参考车代进去是 <V id="worth" />，最早的小模型实际算出来 <V id="worthModel" />。粗，但够用。</li>
          </Checks>
          <p>所以<strong>重心越高、越窄的车，防倾杆越管用</strong>。式子里车重也算一份，下一屏的完整计算不同意。</p>
        </Block>
      </Beside>

      <Explore id="stranger" code={OTHER} controls={<StrangerKnobs />} reads={<StrangerReads />} notes={<>
        <p>只加高时，小模型只说 <V id="higherS" /> 倍，完整计算是 <V id="higher" /> 倍：小模型里内侧前轮已经离了地，完整计算里还压着。</p>
        <p>只加重时，小模型说 <V id="heavierS" /> 倍，完整计算只有 <V id="heavier" /> 倍：<strong>车重这一条，不能照式子用。</strong></p></>}>
        <Stranger />
      </Explore>

      <Beside id="groups" picture={<Groups />} notes={[<>从零往左量，前杆调到最软、后杆调到最硬，平衡往甩尾动几个百分点。每一条从上一条停下的地方接着走。蓝的是参考车，红的是轿跑。</>]}>
        <Block id="groups" title="倍数为什么变小">
          <p>那辆轿跑，<R eq="worth" />说 <V id="worthTimes" /> 倍，最早的小模型说 <V id="swingTimesS" /> 倍，完整计算是 <V id="swingTimes" /> 倍。方向对，“更大”也对，大小多估了。</p>
          <p>分载荷和外倾的四件，在两辆车上都抵掉一半多，按比例差不多。</p>
          <p>另外五件顺着防倾杆又添了一截，两辆车上差不多一样多，没有跟着放大。为什么没有，这里没有往下拆。</p>
          <p>一辆没见过的车，轮子都还压着地，四个数就能说准往哪边、更大还是更小；大几成，说不准。</p>
        </Block>
      </Beside>

      <Explore id="taller" code={HIGH} controls={<TallerKnob />} reads={<TallerReads />} notes={<>
        <p>按<R eq="worth" />，重心越高前杆越管用。一开始确实如此：前杆从头调到尾，前轴的极限降 <V id="frontCoupe" />；重心到 <V id="topH" />，降 <V id="frontBest" />。再高一点，到 <V id="tall" />，就只降 <V id="frontTall" />。</p>
        <p>道理在<P id="whole" />就有：一根轴最多只能把内侧轮的载荷全搬走，{m`\vD`} 到了 {m`\vW/2`} 就到头。前杆再硬，前轴也分不到更多，多出来的只能去后轴。</p></>}>
        <Taller />
      </Explore>

      <Beside id="fails" picture={<Fails />} notes={[
        <>横着量平衡，粗竖线是零。带子的两头是两根杆各调到一头，短白线是原始档位。后轮旁边的箭头是往前推的力，长短只是示意。</>,
        <>横轴 {m`\vlam`} 是前轴搬走的那份占几成。竖着是两根轴一共亏掉的抓地，比各搬一半时多几成，只算载荷转移那一项。</>,
      ]}>
        <Block id="fails" big title="出弯给油，杆够不着">
          <p>这辆车在同一个弯的出口，平衡是 <V id="exit" />，车尾先滑。两根杆全部用上，也只能在 <V id="exitLow" /> 到 <V id="exitHigh" /> 之间挪，离零还远。</p>
          <p>后轮忙着往前推，按<R eq="tyre/rear" />，侧面已经不剩多少。差的不是那点载荷转移。</p>
          <p>弯中也挪不到零，而且要帮的正好是另一头：<strong>弯中帮前轴，出弯帮后轴，同一对杆只能顾一头</strong>。</p>
        </Block>
        <Block id="lost" title="它不产生抓地">
          <p>防倾杆只挪载荷转移。两头各搬一半时，一共亏得最少，但还是要亏。</p>
          <p>这辆车的前轴搬 <V id="realShare" />，离一半已经不远，只比最少多亏 <V id="waste" />，再挪也省不下多少。它真正能做的，是<strong>让先用满的那一头轻松一点</strong>，另一头多担一点。</p>
        </Block>
      </Beside>

      <Beside id="doubts" picture={<Doubts />} notes={[<>每一行只换一样，用完整计算重算中速弯。点是现在的平衡，单位 %；带子是两根杆从一头调到另一头，最右一列是一共动几点。</>]}>
        <Block id="doubts" big title="假设换一换，还剩什么">
          <p>小模型和完整计算对得上，只说明推导没有错。它们用的是同一条轮胎、同一套空气，这些数很多没有实测。每次把一样换到合理范围的一头，再算一遍。</p>
          <p>轮胎斜多少才用满，换到 5° 是 <V id="soft5" />，换到 9° 是 <V id="soft9" />。两笔大账都来自这个角度，一起变大，一起变小，抵完剩下的就差不多。</p>
          <p>只有一行例外：轮胎最好的倾斜很小，倒对了又多抓很多。平衡变成 <V id="picky" />；杆省下的，外倾几乎全数拿回去，有些档位连方向都反。</p>
          <p><strong>两笔大账在真的 GT3 上各有多大，没有实测过。</strong>方向来自推导，大小靠假设。</p>
          <p>所以<strong>方向能带走，数字不能；带到游戏里，方向也要自己动一格试一次</strong>。</p>
        </Block>
      </Beside>

      <Block id="debts" title="这个模型没有问过的">
        <table className="debts"><thead><tr><th scope="col">还欠着</th><th scope="col">会改变什么</th></tr></thead><tbody>
          <tr><td>只算了弯中：匀速，车已经稳下来</td><td>入弯和出弯各有自己的答案，见<P id="brake" />和<P id="tyre" />。车头转起来的过程，见<P id="transient" /></td></tr>
          <tr><td>只看了一个半径</td><td>慢弯是 <V id="slowB" />，快弯是 <V id="fastB" />，都是前轴先用满。为什么越快越接近中性，见<R fig="two" /></td></tr>
          <tr><td>差速器从锁住到打滑的那一下，和用满以后的事</td><td>哪一头先滑不变，滑得多突然不知道</td></tr>
          <tr><td>一边过弯一边压颠簸</td><td>轮子压得忽轻忽重，极限会低一些。哪一头先滑也可能换</td></tr>
          <tr><td>轮胎的温度和磨损</td><td>几圈以后，前后不再是同一条轮胎，平衡会慢慢挪。往哪边挪，没有算过</td></tr>
          <tr><td>没有在 GT7 里核对过</td><td>游戏用的轮胎和空气是另一套，也没有公布</td></tr>
        </tbody></table>
      </Block>

      <Block id="rule" big title="带走一条规则">
        <p>碰到一件没学过的事，新零件也好，新设定也好，按顺序问四句：</p>
        <ol>
          <li><strong>它碰了哪一项？</strong>要出的力，压着的力，还是能出的力。三样都没碰，就不会动平衡。</li>
          <li><strong>哪根轴碰得多？</strong>后轴得的多，往推头走；前轴得的多，往甩尾走；一样多，只改快慢。</li>
          <li><strong>它要靠谁才起作用？</strong>像差速器，有没有推力，往哪边推就可能不一样。那个“谁”变了，它的方向就要重新问。</li>
          <li><strong>有没有一笔正好相反的？</strong>像推车和斜着，来自同一个角度。只记一笔，先滑的那一头就可能说反。</li>
        </ol>
        <p>这个模型回答了最早的问题：开快了，哪一头先滑。但它不知道你的时间是不是丢在这个弯里，也不会告诉你，能动同一头的那么多设定，该先动哪一个。知道每个旋钮为什么起作用以后，剩下的是怎么挑，<P id="choose" />就从这里问起。</p>
      </Block>
    </>
  );
}
