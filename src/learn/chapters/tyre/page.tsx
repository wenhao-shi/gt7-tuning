import { codeOf } from "../../kit/code.ts" with { type: "macro" };
import { kit } from "../../kit/kit.tsx";
import { Aside, Checks, Step } from "../../kit/Prose.tsx";
import { CAUSE } from "../../model/gap.ts";
import { Bristles, Circle, CircleKnobs, CircleReads, Coast, Exit, Jobs, Knobs, Leave, Nose, Other, Pitch, Product, Rear, Round, Scrub, Slant, SlantKnobs, SlantReads, Soft, Steady, SteadyKnob, SteadyReads, Sum, Throttle, ThrottleKnobs, ThrottleReads, Tip, Trade, Tug } from "./figures.tsx";

const { m, d, q, V, Eq, R, P, Again, Beside, Block, Explore } = kit("tyre");

/** 每个实验背后正在跑的代码 */
const PULL = codeOf("learn/chapters/tyre/bristle.ts", "pull", "both"), DRIVE = codeOf("learn/chapters/tyre/drive.ts", "asked", "wheels"), STAIRS = codeOf("learn/chapters/tyre/tilt.ts", "tug", "lift", "stairs"), NEED = codeOf("learn/chapters/tyre/tilt.ts", "moment", "need", "spare");

export default function Tyre() {
  return (
    <>
      <p className="lead"><P id="whole" />一直说过弯时“快慢不变”。可是真的在弯里把油门松开，一下刹车都不踩，车也会自己慢下来，快到极限时，相当于 <V id="coast" /> 的减速。</p>
      <p>所以快慢不变是有人在出力：后轮得一直往前推。同一块接地面，既要把车往弯心拉，又要把车往前推。<strong>推掉一份以后，拐弯还剩多少？</strong>前轮不用推车，这笔账只记在后轮头上，它会不会改变哪一头先滑？</p>
      <p>还有一件事跟着来：轮子要<strong>斜着</strong>才有侧向力，整辆车也就斜着过弯。斜着，又会帮哪一头？</p>

      <Beside id="jobs" picture={<Jobs />} notes={[<>箭头是地面推轮胎的力，只画方向，长短不按比例。红的是往前推的那一份，只有后轮有，左右一样多。</>]}>
        <Block id="jobs" big title="先说清楚省掉了什么">
          <p>分两步算。第一步只看<strong>{CAUSE.push}</strong>，第二步再看<strong>{CAUSE.slant}</strong>。</p>
          <ul>
            <li>轮子斜着，第一步只算它拖慢车的那一份，力还当作正对着弯心。</li>
            <li>发动机只推后轮，左右推得一样多。后轴中间的一组齿轮会把扭矩平分给两边；把两边锁在一起的装置叫<strong>差速器锁止</strong>，留给<P id="diff" />。</li>
            <li>刷毛往前歪和往旁边歪一样硬，路面朝哪个方向的摩擦系数都一样。</li>
            <li>轮子笔直地踩在地上，<P id="camber" />的倾斜先放下。空气只往后拖，先不算它往下压。</li>
            <li>其余照旧：载荷怎么在四个轮子之间分，用<P id="whole" />的 <R eq="whole/transfer" /> 和<P id="arb" />算出来的 {m`\vlam = ${q("arb/lam")}`}。</li>
          </ul>
        </Block>
      </Beside>

      <Beside id="bristles" picture={<Bristles />} notes={[
        <>两块接地面都是从上往下看，车往上开。毛尖踩住地面，毛根跟着轮子走，越靠后歪得越多。</>,
        <>{m`\vsx`} 沿着轮子朝着的方向量，毛根落在毛尖后面是正；{m`\vsy`} 垂直于它，毛根偏向弯外是正。都是每送出 1 m 胎面错开几米，没有单位，直着滚、不推车时是 0。图里画大了。</>,
        <>{m`\vFx`}、{m`\vFy`} 是地面推这一个轮子的力，单位 N。{m`\vt`} 是在滑的一截占全长几成，从 0 到 1。</>,
      ]}>
        <Block id="two" big title="刷毛可以往任何方向歪">
          <p><P id="whole" />把胎面想成一排刷毛，毛尖踩住地面，毛根跟着轮子走。那里的轮子只是滚，毛根只往旁边错开。</p>
          <p>现在发动机推着它转，轮子转得比车走得快一点，毛根还会往后多走一点。毛尖留在毛根的前面，刷毛就<strong>斜着</strong>了：一份往弯心拉，一份往前拉。</p>
        </Block>
        <Block id="slip" title="两个方向，各错开多少">
          <Step kind="define">轮子每送出 1 m 胎面，毛根相对地面往后多走 {m`\vsx`} 米，往旁边错开 {m`\vsy`} 米。</Step>
          <Step kind="derive">送出 1 m 胎面的时间里，轮子沿着自己朝着的方向只前进了 {m`1-\vsx`} 米。它真正走的方向和这个方向差 {m`\val`}，所以同时往旁边走了 {m`(1-\vsx)\tan\val`} 米：</Step>
          <Eq id="slip" />
          <p>不推车时 {m`\vsx = 0`}，{m`\vsig = \tan\val`}，就是<P id="whole" />的情形。</p>
        </Block>
        <Block id="same" title="每根毛都朝同一个方向出力">
          <Step kind="derive">从前端走到 {m`\vu`}，毛根一共错开 {m`\vell\vu\,\vsig`}，方向始终不变。刷毛哪边都一样硬，每米胎面出的力是 {m`\vk\vell\vu\,\vsig`}，把轮子往前、往弯心拉。这和 <R eq="whole/bristle" /> 是同一个式子，只是 {m`\tan\val`} 换成了 {m`\vsig`}。</Step>
          <Step kind="derive">踩不住的刷毛会滑。滑动摩擦的方向和毛根相对地面走的方向相反，仍旧是同一条线。于是每一根刷毛，不管粘住还是在滑，出的力都朝同一个方向，可以直接相加。<P id="whole" />从 <R eq="whole/sliding" /> 到 <R eq="whole/brush" /> 的每一步都不用改：</Step>
          <Eq id="any" />
        </Block>
      </Beside>

      <Beside id="round" picture={<Round />} notes={[
        <>这是<strong>一个轮子</strong>的圆，从上面看，零在正中。{m`\vFx`} 朝前是正，{m`\vFy`} 朝弯心是正，单位 N。半径是这个轮子最多能出的力。一根轴有两个轮子、两个圆，后面再画。</>,
        <>同一个圆，放大左上那一块。蓝虚线是不推时侧面的最大值，粗红线是推了以后亏掉的。</>,
      ]}>
        <Block id="round" big title="箭尖不能出圈">
          <Again eq="any" />
          <Step kind="derive">滑动的那一截最多占满整块接地面，{m`\vt = 1`}，所以合力最大是 {m`\vmu\vN`}，<strong>不管朝哪个方向都一样大</strong>：</Step>
          <Eq id="circle" />
          <p>以朝前和朝侧面的力为两根轴，它是一个圆，半径 {m`\vmu\vN`}，叫<strong>摩擦圆</strong>。它不是另外的规定，是刷毛加出来的。</p>
        </Block>
        <Block id="left" title="推力加倍，侧面亏四倍">
          <Step kind="derive">朝前已经用掉 {m`\vFx`}，侧面最多就只剩圆上对应的那一点。推得不多时可以把根号展开：</Step>
          <Eq id="side" />
          <p>圆的最左边几乎是竖直的：刚开始推，侧面几乎不少；越往上，圆弯得越厉害，亏得越来越快。</p>
          <Checks>
            <li>不推车，{m`\vFx = 0`}，侧面还是 {m`\vmu\vN`}；全拿去推，侧面一点不剩。</li>
            <li>单位：{m`\vFx^2/(\vmu\vN)`} 是 {m`\mathrm{N^2/N = N}`}。</li>
            <li>推得不多时，亏掉的和推力的平方成正比；越靠近圆边，涨得比平方还快。轮子压得越轻，分母越小，同样的推力亏得越多。</li>
          </Checks>
        </Block>
      </Beside>
      <Explore id="circle" code={PULL} controls={<CircleKnobs />} reads={<CircleReads />} notes={<>
        <p>这是压着 <V id="inner" /> 的内侧后轮，最多能出 <V id="innerMost" />。拿出一半去推，侧面还剩 {m`\sqrt{1-0.25}`}，也就是 <V id="half" />；推到 <V id="tenth" />，抓地的 <V id="tenthShare" />，侧面才少一成。</p>
        <p>力没到圆边时，圆只说“最多”，现在多少要靠刷毛来算。</p>
        <Aside title="旁证：圆里面，实验室用的是一条捷径">
          <p>实验室没有解刷毛。它先按圆扣掉朝前用的，剩下的再乘上<P id="whole" />那条侧偏角曲线。碰到圆边时两种算法一样；在圆里面，这辆车的后轮用得到的范围内，侧向力最多差最大值的 <V id="apart" />。推力占到八成时会差到 <V id="apart80" />，那时该信刷毛。</p>
          <p>刷毛前后和左右一样硬也是假设。真的轮胎连着会变形的胎体，两个方向不完全一样，圆会稍微变成椭圆。轮子倒着的时候也一样：往侧面和往前的最大值各变各的，所以这一页和<P id="camber" />叠在一起时，小模型按椭圆扣，不按圆。</p>
        </Aside>
      </>}><Circle /></Explore>

      <Beside id="scrub" picture={<Scrub />} notes={[
        <>一个前轮，角度画大了，真正只有几度。{m`\vF`} 垂直于轮子朝着的方向；{m`\vFd`} 是它沿着来路、朝后的那一份，单位 N。</>,
        <>{m`\vFa`} 是整辆车的，朝后是正，单位 N，停着是 0。{m`\vv`} 是车速，单位 m/s。{m`\vAd`} 在风洞里量：吹风，测往后的力，再除以 {m`\tfrac12\vra\vv^2`}，单位 m²。</>,
        <>{m`\vFf`}、{m`\vFr`}、{m`\vP`} 都是左右两个轮子加起来的，单位 N。{m`\valf`}、{m`\valr`} 从真正走的方向量到轮子朝着的方向，画大了。红的是每个力朝后的那一份。</>,
      ]}>
        <Block id="scrub" big title="第一步，后轮还要推车：斜着滚，就会被往后拖">
          <p>后轮到底要推多少？先找出是什么在拖车。</p>
          <Step kind="derive">看一个不推车的前轮。毛根只往旁边错开，所以力 {m`\vF`} 垂直于轮子朝着的方向。可是轮子真正走的方向差着 {m`\val`}，力就有一份正对着来路：</Step>
          <Eq id="scrub" />
          <p>不斜就没有侧向力，斜了就有拖拽，两样分不开。这就是松开油门车会慢下来的主要原因。</p>
        </Block>
        <Block id="air" title="空气也往后拖">
          <Step kind="fit">空气的拖拽和车速的平方成正比，比例要在风洞里测。这辆车的 {m`\vAd`} 是 <V id="area" />，从一份 GT3 仿真推算，怎么来的留给<P id="air" />，这里只当一个数用：</Step>
          <Eq id="air" />
        </Block>
        <Block id="push" title="三份加起来，就是后轮要推的">
          <Step kind="derive">快慢不变，动能就不变，所有的力每秒做的功加起来是零。后轮做正功 {m`\vP\vv\cos\valr`}，侧向力做负功 {m`\vFf\vv\sin\valf`} 和 {m`\vFr\vv\sin\valr`}，空气做负功 {m`\vFa\vv`}：</Step>
          {d`\vP\cos\valr = \vFf\sin\valf + \vFr\sin\valr + \vFa`}
          <Step kind="approx">侧偏角不到 8°，{m`\cos\valr`} 比 {m`1`} 小不到百分之一，不再写它：</Step>
          <Eq id="push" />
          <Checks>
            <li>直着开，两个侧偏角都是零，只剩空气阻力。</li>
            <li>前轮自己不推，它的拖拽也要后轮来还。</li>
            <li>这些功去了哪里？{m`\vF\vv\sin\val`} 是侧向力乘上胎面横着搓地的速度，全变成了热。所以跑几圈弯，轮胎就热了。</li>
          </Checks>
        </Block>
      </Beside>
      <Explore id="steady" code={DRIVE} controls={<SteadyKnob />} reads={<SteadyReads />} notes={<>
        <p>横向从 1.0 g 加到 1.3 g，要推的从 <V id="p10" /> 涨到 <V id="p13" />，约是 <V id="times" /> 倍。</p>
        <p>灰虚线是<R fig="circle" /> 里侧面少一成的推力，两个后轮都推那么多。它看着很高，其实 <V id="nTenth" /> g 就碰到了，正好在极限跟前。</p>
      </>}><Steady /></Explore>
      <Beside id="product" picture={<Product />} notes={[<>前轴两个轮子一起算。宽是侧向力 {m`\vFf`}，高是侧偏角的正弦，都从左下角的零量起；面积就是 {m`\vFf\sin\valf`}，单位 N。蓝虚线是 1.0 g，红线是 1.3 g。</>]}>
        <Block id="steep" title="越接近极限，推力涨得越陡">
          <p>侧向力只多三成，拖拽却是原来的两倍半。因为<R fig="whole/slip" /> 里的曲线快到顶时很平：要多挤一点力，侧偏角就得大很多。拖拽是两者的乘积，两边一起长，面积就长得更快。</p>
          <p>后轮自己的拖拽也是这样。偏偏在极限跟前，侧面一点都不能少，要推的却涨得最陡。</p>
        </Block>
      </Beside>

      <Beside id="rear" picture={<Rear />} notes={[
        <><strong>一根轴的两个圆</strong>，大小按这辆车画，都是后轴用满的那一刻。{m`\vFi`}、{m`\vFo`} 是一个轮子的，{m`\vP`} 是两个轮子一共的，所以每个圆里只有 {m`\vP/2`}。粗红线是侧面亏掉的。</>,
        <>{m`\vnf`}、{m`\vnr`} 是一整根轴正好用满时的横向加速度，单位是几个 g。</>,
        <>上面是两个后轮一共推的，下面是它们侧面一共亏掉的，单位都是 N。上下两组的比例尺不一样。</>,
      ]}>
        <Block id="rear" big title="后轴还剩多少">
          <Step kind="approx">后轮斜到 <V id="best" />，后轴就到头了：再斜，多换来的侧向力不到百分之一，拖拽却照样涨。这时抓地几乎全用上，就当作全用上。左右各推 {m`\vP/2`}，每个后轮能出的侧向力由 <R eq="side" /> 给出。{m`\vFi`} 和 {m`\vFo`} 是内侧和外侧后轮不推车时各自最多能出的，由 <R eq="whole/grip" /> 算。后轴的极限从 <R eq="whole/limit" /> 换成：</Step>
          <Eq id="rear" />
          <Checks>
            <li>{m`\vP = 0`}：两个根号就是两个轮子各自的极限，回到原来的后轴。</li>
            <li>{m`\vP/2`} 等于 {m`\vFi`}：内侧后轮侧面一点不剩，只会空转。推力比这还大时，式子就不能用了。</li>
          </Checks>
        </Block>
        <Block id="neutral" title="推头几乎没有了">
          <p>前轴不变，还是 {m`\vnf = ${q("nf")}`}。后轴从 {m`\vnr = ${q("nr0")}`} 掉到 {m`${q("nr1")}`}，两根轴差不多同时用满。</p>
          <p>{m`\vB`} 从 <V id="arb/B" /> 变成 <V id="B1" />：<strong>一个明显推头的模型，只因为后轮要推车，就几乎变成了中性。</strong>实验室里只打开“{CAUSE.push}”这一件，得到的也是 <V id="real1" />。</p>
          <p>不过这只是一半。轮子斜着，还有第二步没有算。</p>
        </Block>
        <Block id="why" title="为什么后轴亏得这么重">
          <p>那一刻两个后轮一共推 <V id="P" />，三个原因凑在一起：</p>
          <ul>
            <li><strong>它替别人还账。</strong>推力里有 <V id="frontPart" /> 是前轮的拖拽，再加上空气的。</li>
            <li><strong>左右推得一样，压得却不一样。</strong>每边都推 <V id="each" />，外侧后轮只亏 <V id="lostOut" />；内侧后轮压得轻，亏 <V id="lostIn" />。</li>
            <li><strong>最贵的时候要得最多。</strong>拖拽在极限前猛增，每个轮子的代价又至少按推力的平方涨。</li>
          </ul>
          <p>一共亏 <V id="lost" />，比后轴左右压得不均亏掉的 <V id="uneven" /> 还多。防倾杆动的只是后面那一份。</p>
        </Block>
      </Beside>

      <Beside id="nose" picture={<Nose />} notes={[
        <>{m`\vbe`} 从重心走的方向量到车头，往弯里是正，车头正对着走的方向时是 0，单位度。{m`\valr`} 从后轴走的方向量到车身。{m`\vR`} 是重心离弯心多远，{m`\vlr`} 是重心到后轴，单位 m。弯画急了，角度画大了。</>,
        <>{m`\vde`} 从车身量到前轮，往弯里是正，方向盘回正时是 0，单位度。{m`\valf`} 从前轴走的方向量到前轮。</>,
      ]}>
        <Block id="nose" big title="第二步，车头和车轮都斜着">
          <p>第一步算完，两头几乎一样。可是实验室里，这辆车在三个弯的弯中都推头。差的是同一件事的另一半：轮子斜着，<strong>力也跟着歪</strong>。先看车斜成什么样。</p>
          <p>前轮有方向盘。后轮固定在车身上，它要斜 {m`\valr`} 才出得了力，只能<strong>整辆车斜过去</strong>：车头朝弯里，比重心走的方向多指 {m`\vbe`}。</p>
          <Step kind="approx">绕着弯走时，后轴在重心后面 {m`\vlr`}，它走的方向比重心往弯外偏 {m`\vlr/\vR`}。角度都只有几度，直接相减：</Step>
          <Eq id="nose" />
          <p>中速弯开到极限，后轮斜 <V id="alr" />，减去 <V id="back" />，车头斜 <V id="be" />。</p>
        </Block>
        <Block id="steer" title="前轮还要再斜一点">
          <Step kind="approx">前轮也要斜 {m`\valf`}。前轴在重心前面 {m`\vlf`}，它走的方向比重心往弯里偏 {m`\vlf/\vR`}，前轮要指到 {m`\vlf/\vR+\valf`}。车身已经替它转了 {m`\vbe`}，剩下的靠方向盘：</Step>
          <Eq id="steer" />
          <p>中速弯开到极限，是 <V id="round" /> 加 <V id="alf" /> 减 <V id="alr" />，前轮比车身再斜 <V id="de" />。</p>
          <Checks>
            <li>慢慢开，两个侧偏角都是零，{m`\vde = \vL/\vR`}：只是绕过这个弯要打的方向。</li>
            <li><strong>弯越急，前轮斜得越多</strong>：极限时，慢弯的 {m`\vde`} 是 <V id="de20" />，快弯只有 <V id="de130" />。</li>
            <li><strong>弯越缓，车头斜得越多</strong>：{m`\vlr/\vR`} 小了，慢弯的 {m`\vbe`} 是 <V id="be20" />，快弯是 <V id="be130" />。</li>
          </Checks>
        </Block>
      </Beside>

      <Beside id="tug" picture={<Tug />} notes={[
        <>跟着车身看，车头朝上。{m`\vFfo`}、{m`\vFfi`} 是外侧和内侧前轮的侧向力，单位 N；红的是它们往后拽的那一份。{m`\vFe`} 是前轴要补的，这时才画出来。动作只是示意，真的车前轴一直补着，车头不会这样甩。</>,
        <>{m`\vFe`} 是前轴多出、后轴少出的侧向力，两头一样大，单位 N。{m`\vT/2`} 从车身中线量到外侧轮，{m`\vL`} 从前轴量到后轴，单位 m。</>,
      ]}>
        <Block id="swing" big title="斜着的前轮，把车头往弯外拽">
          <p>侧向力垂直于轮子。前轮比车身多转了 {m`\vde`}，它的力就不再正对着车的侧面，有一份<strong>往后拽</strong>。</p>
          <p>两个前轮都往后拽，可是外侧的压得重，力大得多。像划船时只在右边把桨插进水里往后拖，船头就往右转。车左转，外侧是右边，所以车头被拽向<strong>弯外</strong>。</p>
          <p>车还要照着弯走，前轴就得多出一份力，把车头拉回来。<strong>前轮的活变多了。</strong></p>
        </Block>
        <Block id="lever" title="前轴要多出多少">
          <Step kind="derive">外侧前轮往后拽 {m`\vFfo\sin\vde`}，内侧拽 {m`\vFfi\sin\vde`}，离车身中线都是半个轮距，两边转车头的方向相反。前轴多出 {m`\vFe`}、后轴少出 {m`\vFe`}，隔着轴距，正好把它转回来：</Step>
          <Eq id="tug" />
          <Checks>
            <li>心里算一遍：外侧比内侧多 <V id="more" />。<V id="de" /> 的正弦约是十分之一，多拽 <V id="tug" />。轴距大约是半个轮距的三倍，所以前轴要多出它的三分之一左右，算出来是 <V id="Fe" />。</li>
            <li>这是前轴本来要出的 <V id="FeShare" />。看着不多，前轴的极限却差不多也少这么多。</li>
            <li>后轴少出一样多，它反而轻松了。</li>
            <li>左右压得一样重，或者前轮不打方向，就没有这一份。</li>
          </Checks>
        </Block>
      </Beside>

      <Beside id="tip" picture={<Tip />} notes={[<>跟着车身看，车头朝上。{m`\vn\vg`} 是过弯的加速度，指着弯心；{m`\vab`} 是它朝着车头的那一份，往前是正，单位 m/s²，车头不斜时是 0。角度画大了。</>]}>
        <Block id="tip" big title="斜着的车头，让弯心偏到前面一点">
          <p>过弯的加速度永远指着弯心。车头往弯里斜了 {m`\vbe`}，从车里看，弯心就不在正侧面，而是<strong>偏前一点</strong>。</p>
          <p>所以坐在车里，人往弯外甩，也往椅背上靠一点。车也一样：载荷搬向外侧，也搬向<strong>后轮</strong>。</p>
          <Step kind="derive">把加速度按车身的方向分成两份，朝着车头的一份是：</Step>
          <Eq id="ahead" />
          <p>没有多踩油门，车速也没变，车却像在轻轻加速。中速弯开到极限，相当于 <V id="ahead" />。</p>
        </Block>
      </Beside>
      <Beside id="pitch" picture={<Pitch />} notes={[<>{m`\vDx`} 是一整根轴的，单位 N，往前加速时是正。{m`\vax`} 朝前是正，单位 m/s²。{m`\vh`} 从地面量到重心，{m`\vL`} 从前轮中心量到后轮中心，单位 m。</>]}>
        <Block id="pitch" title="像在加速，前轴就变轻">
          <Step kind="derive">把 <R eq="whole/transfer" /> 转 90°：推着车往前的力在地面，重心在 {m`\vh`} 那么高，车头想抬起来，只能由前轴少压、后轴多压来顶住，这次相隔的是轴距 {m`\vL`}：</Step>
          <Eq id="shift" />
          <p>踩油门加速用它，过弯时朝着车头的那一份也用它，把 {m`\vab`} 放进 {m`\vax`} 就行。</p>
          <Checks>
            <li>心里算一遍：往前每 1 g 搬 <V id="perG" />，<V id="ahead" /> 就是 <V id="lift" />。前轴轻了 <V id="liftShare" />，后轴重了同样多牛。</li>
            <li>再快一点，后轮斜得更多，车头也斜得更多。到后轴自己用满时，{m`\vbe`} 已经是 <V id="beLate" />，搬走 <V id="liftLate" />。</li>
            <li>车头不斜，就没有这一份。</li>
          </Checks>
          <p>前轮压得轻，抓得就少；后轮压得重，抓得就多。</p>
        </Block>
      </Beside>

      <Explore id="slant" code={STAIRS} controls={<SlantKnobs />} reads={<SlantReads />} notes={<>
        <p>前轮斜着，车头总是被往外拽，前轮先不够用。车头斜着，要看朝哪边：<strong>朝弯里，前轴变轻；朝弯外，前轴变重。</strong></p>
        <p>急弯里前轮打得多，主要靠拽车头；缓弯里车头往里斜得多，主要靠载荷往后搬。弯又急、轮胎又硬，前轴用满时车头还朝着弯外，载荷往前搬了一点，车头斜着的这一份就更小。</p>
      </>}><Slant /></Explore>
      <Beside id="sum" picture={<Sum />} notes={[<>每一行从小灰线开始，那是推车之前的平衡。白箭头是第一步，红箭头是第二步，红线停在最后的平衡，单位 %，写在箭头旁边的是走了几个百分点。</>]}>
        <Block id="corners" big title="两步加起来，车头先滑">
          <p>第一步把平衡拉向转向过度，第二步推向转向不足。图上这三个弯，都是<strong>第二步更大</strong>。</p>
          <p>中速弯里，前轴的极限从 {m`${q("nf")}`} 掉到 {m`${q("nf2")}`}，后轴从 {m`${q("nr1")}`} 升到 {m`${q("nr2")}`}。平衡从 <V id="B1" /> 变成 <V id="B2" />。</p>
          <p>实验室把别的几件事也算上，三个弯的弯中是 <V id="mid20" />、<V id="stockMid" /> 和 <V id="mid130" />，都是车头先滑。快弯离中性最近：下压力让车快了很多，后轮要推得更多，第一步追上来，甚至更大。那里换一套假设就可能变。</p>
          <p>用一句话说给别人听：<strong>车要斜着才过得了弯；斜着的前轮把车头往外拽，斜着的车头让前轮变轻，所以推头。</strong></p>
        </Block>
      </Beside>

      <Beside id="soft" picture={<Soft />} notes={[...[0, 1].map(() => <>{m`\vas`} 是接地面刚好全部在滑时的侧偏角，单位度。纵轴是每一步前后的平衡之差，单位是百分点，0 是没有影响。</>)]}>
        <Block id="rubber" title="轮胎越硬，要推的越少">
          <p>由 <R eq="whole/sliding" />，{m`\tan\vas = 6\vmu\vN/(\vk\vell^2)`}：胎面越难拉歪，{m`\vk`} 越大，用满抓地时斜得越少，拖拽就越小。赛车光头胎的胎面薄，也不刻花纹：高高的花纹块就是又长又软的刷毛。假如这辆车的轮胎斜 5° 就用满，后轮只要推 <V id="P5" />，第一步从 <V id="by9" /> 点减到 <V id="by5" /> 点。</p>
        </Block>
        <Block id="honest" title="大小说不准，方向站得住">
          <p>车斜得少，第二步也跟着变小：轮胎斜 9° 才用满，它值 <V id="slant9" /> 点；斜 5° 就用满，值 <V id="slant5" /> 点。</p>
          <p>8° 是假设的，GT3 轮胎没有公开的实测，合理的范围大约是 5° 到 9°。重心高度和抓地随载荷怎么变，也是假设。<strong>这两步在真的 GT3 上各有多大，没有确认过。</strong></p>
          <p>方向不一样。它来自几何：后轮要推车，斜着的力会歪，车头往弯里斜，载荷会往后搬。这个范围里，第一步总往转向过度，第二步总往转向不足，方向都不变。</p>
        </Block>
      </Beside>

      <Explore id="throttle" code={NEED} controls={<ThrottleKnobs />} reads={<ThrottleReads />} notes={<>
        <p>出弯还要加速。加速 {m`\vax`} 要再推 {m`\vm\vax`}，全部加进 {m`\vP`}；按 <R eq="shift" />，前轴也更轻。两头的极限都往下掉。</p>
        <p>“能出的”，是一根轴的侧面最多能出多少，按斜到最合适的角度算。两步都算进来，不加速时这辆车最多到 {m`${q("nf2")}\,\mathrm g`}，前轴先用满。原始停在它的 95%，匀速。</p>
        <p>前轴的线几乎是直的。后轴起初高得多，可是推得越狠掉得越陡，大约加速到 <V id="cross" /> 时两条线相交。所以油门轻，先是车头往外推；<strong>油门重，就换成车尾先走</strong>。</p>
      </>}><Throttle /></Explore>
      <Beside id="trade" picture={<Trade />} notes={[<>从蓝圈往下走，是少拐一点；再往右走到线上，是多出来的加速。三次往下走得一样多，都是极限的 5%。</>]}>
        <Block id="trade" title="先回方向，再加油">
          <p>已经在极限上，横向让出 5%，也就是 <V id="naive" />，换来 <V id="gain" /> 的加速，三倍还多。再让 5%，又换来 <V id="gain2" />。</p>
          <p>第三次只换来 <V id="gain3" />。前面是前轴定的；从这里起轮到后轴，道理还是<R fig="round" />：推得越狠，圆弯得越厉害，侧面再让，也换不来多少推力了。</p>
          <p>坐进车里就是：方向还打满时踩下去，前轮没有东西可给，车头往外推；踩得再重，车尾甩出去。油门跟着方向一起慢慢来。</p>
        </Block>
      </Beside>

      <Beside id="exit" picture={<Exit />} notes={[<>每件事在的时候，把平衡推向哪边、推几个百分点。红的四条是这一页讲的，灰的是别的事。几件事互相影响，加起来不等于那一格的数。</>]}>
        <Block id="exit" title="出弯那一格，为什么是车尾先滑">
          <p>实验室的中速弯出弯只加速 <V id="exitAx" />，平衡已经是 <V id="mid" />，明显的转向过度。想知道每件事各出了多少力，就在那一格单独关掉它，看平衡差多少。</p>
          <p>后轮要推的三份，轮胎拖拽、加速、空气，都往甩尾走。车头和车轮斜着还在帮忙，往回拉了 <V id="slantOut" /> 点，可是拉不住。</p>
          <p>因为还有两件不是这一页的事。方向回正时，正在转的车头要停下来，得靠后轮多出侧向力，这一件就有 <V id="yaw" /> 点；差速器把推力搬到外侧，又是一份。它们各有自己的一章。</p>
        </Block>
      </Beside>
      <Beside id="leave" picture={<Leave />} notes={[<>同一套完整计算，中速弯，两个后轮加起来，单位 N。匀速是开到极限那一刻，前轴先用满；出弯是后轴用满那一刻。四条用同一把尺子。</>]}>
        <Block id="leave" title="最先该少的，是加速那一份">
          <p>加速度不变，车速再高一点，后轴就用满了。那一刻后轮要推的，是匀速开到极限时的 <V id="exitTimes" /> 倍，侧面因此少掉的是 <V id="exitLoss" /> 倍。</p>
          <p>只比推力涨得快一点，远不到平方那么多：多出来的推力有 <V id="exitOuter" /> 落在压得重的外侧后轮上，内侧后轮也比匀速时压得重。</p>
          <p>加速占了要推的 <V id="exitShare" />；拿掉它，侧面少掉的能省回 <V id="exitSaved" />。它又是唯一自己能管的，<strong>最先该少的就是它</strong>。</p>
        </Block>
      </Beside>

      <Beside id="coast" picture={<Coast />} notes={[<>{m`\vnf`}、{m`\vnr`} 是一整根轴正好用满时的横向加速度，单位是几个 g。画的是这一页的小模型，中速弯，车在极限上。</>]}>
        <Block id="coast" big title="坐进 GT7：先看右脚">
          <p>GT7 里没有滑块叫“推车占多少”，也没有叫“车头斜多少”。这一页管的是右脚，和看清哪些滑块帮得上忙。</p>
          <p><strong>弯中车头往外推，收一点油门。</strong>后轮少推，载荷也往前搬，前轴抓得更牢。油门全松时，平衡从 <V id="B2" /> 走到 <V id="coastB" />。</p>
          <p><strong>出弯车尾要甩，把油门收到刚好维持车速。</strong>后轮少推一份，侧面就多出一截：实验室的中速弯里，后轴从用满退到 <V id="easedTo" />。</p>
          <p>这时不用整脚松开。车一减速，后轴也变轻，省下的又还了回去：中速弯只再退到 <V id="easedOff" />，慢弯里反而更差。这还没算发动机往回拖后轮。</p>
        </Block>
      </Beside>
      <Beside id="knobs" picture={<Knobs />} notes={[...[0, 1].map(() => <>中速弯的平衡。零线以上推头，以下甩尾，单位 %。百分数都属于这辆虚构的参考车，方向可以带走。</>)]}>
        <Block id="springs" title="弹簧和防倾杆：要拿入弯和弯中来换">
          <p>它们从入弯到出弯一直在改左右压得均不均。两样都往转向不足的方向调到头，出弯从 <V id="mid" /> 好到 <V id="bestOut" />。可是入弯和弯中本来就推头，入弯从 <V id="stockIn" /> 多到 <V id="bestIn" />，弯中从 <V id="stockMid" /> 多到 <V id="bestMid" />。</p>
          <p>整条线一起往上搬，<strong>治好出弯，就弄钝入弯和弯中</strong>。反过来也一样：想让弯中少推头，出弯就更容易甩尾。</p>
        </Block>
        <Block id="late" title="出弯甩尾，先动差速器">
          <p><strong>加速灵敏度</strong>只改左右两个后轮怎么分推力，在后轮用力推的时候才起作用。中速弯里减到最小，出弯好得一样多，到 <V id="lockOut" />，这个弯的入弯和弯中几乎不动；慢弯的弯中会跟着动，见<P id="diff" />。</p>
          <p>也可以<strong>把后轮压重</strong>，后下压力加到最大，出弯到 <V id="wingOut" />。代价是入弯和弯中更推头，而弯中先不够用的正是前轮，所以过弯反而慢一点，直道也慢。这两样各有自己的一章。</p>
        </Block>
      </Beside>
      <Beside id="other" picture={<Other />} notes={[<>都是匀速过中速弯，小模型的平衡，单位 %。红的那一条只换了驱动轮，别的都没变。</>]}>
        <Block id="other" title="没见过的车，先看哪根轴在推">
          <p>同一辆车假如改成前轮推，还是这几个式子，{m`\vB`} 会变成 <V id="fwd" />，推头严重得多：前轮斜着要拽车头，现在又要推车。四个轮子分着推，每个只推一半，前后压得差不多重时，两根轴加起来最多亏原来的一半，推得越狠省得越多。</p>
          <p><strong>别指望换更软的轮胎。</strong>抓地变大，拖拽也一起变大，两头一起变快，平衡只动 <V id="softB" /> 点。</p>
        </Block>
      </Beside>

      <Block id="rule" big title="带走一条规则">
        <p>弯里哪一头先滑，先问两句：<strong>后轮在推多少？车头和前轮斜了多少？</strong></p>
        <p>后轮推得多，侧面至少按推力的平方亏（<R eq="side" />），车尾先滑。车斜得多，外侧前轮把车头往外拽（<R eq="tug" />），前轴又变轻（<R eq="shift" />），车头先滑。匀速过慢弯和中速弯，第二样更大；快弯里两样差不多，第一样还可能更大。油门越重，第一样涨得越快。</p>
        <p>两样各有多大，靠假设的轮胎数据；往哪边走，在合理的范围里换掉这些数也不变。</p>
        <p><strong>还欠着的</strong>有这几样：</p>
        <ul>
          <li>左右各推一半不是唯一的办法。内侧后轮亏得最多，让外侧多推一点会怎样？这是<P id="diff" />差速器的问题，它也要用到刷毛的 {m`\vsx`}：推得越多，轮子转得越快。</li>
          <li>空气往后拖，也往下压。车越快，拖拽越大，轮子也压得越重，要放在一起算，见<P id="air" />。</li>
          <li>这里全是稳定的状态。一脚油门刚踩下去那一瞬间、轮胎热了以后、滚动本身的阻力，这个模型都没有算，实验室也没有。</li>
        </ul>
      </Block>
    </>
  );
}
