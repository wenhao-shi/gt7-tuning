import { codeOf } from "../../kit/code.ts" with { type: "macro" };
import { kit } from "../../kit/kit.tsx";
import { Aside, Checks, Step } from "../../kit/Prose.tsx";
import { CAUSE } from "../../model/gap.ts";
import { Bristles, Circle, CircleKnobs, CircleReads, Coast, Exit, Jobs, Knobs, Leave, Other, Pitch, Product, Rear, Round, Scrub, Soft, Steady, SteadyKnob, SteadyReads, Throttle, ThrottleKnobs, ThrottleReads, Trade } from "./figures.tsx";

const { m, d, q, V, Eq, R, P, Again, Beside, Block, Explore } = kit("tyre");

/** 每个实验背后正在跑的代码 */
const PULL = codeOf("learn/chapters/tyre/bristle.ts", "pull", "both"), DRIVE = codeOf("learn/chapters/tyre/drive.ts", "asked", "wheels"), REACH = codeOf("learn/chapters/tyre/reach.ts", "Asked", "reach");

export default function Tyre() {
  return (
    <>
      <p className="lead"><P id="whole" />一直说过弯时“快慢不变”。可是真的在弯里把油门松开，一下刹车都不踩，车也会自己慢下来，快到极限时，相当于 <V id="coast" /> 的减速。</p>
      <p>所以快慢不变是有人在出力：后轮得一直往前推。同一块接地面，既要把车往弯心拉，又要把车往前推。<strong>推掉一份以后，拐弯还剩多少？</strong>前轮不用推车，这笔账只记在后轮头上，它会不会改变哪一头先滑？</p>

      <Beside id="jobs" picture={<Jobs />} notes={[<>箭头是地面推轮胎的力，只画方向，长短不按比例。红的是往前推的那一份，只有后轮有，左右一样多。</>]}>
        <Block id="jobs" big title="先说清楚省掉了什么">
          <ul>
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
        <Block id="scrub" big title="斜着滚，就会被往后拖">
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
          <Step kind="derive">后轴正好用满时，后轮斜到 {m`\vas`}。左右各推 {m`\vP/2`}，每个后轮能出的侧向力由 <R eq="side" /> 给出。{m`\vFi`} 和 {m`\vFo`} 是内侧和外侧后轮不推车时各自最多能出的，由 <R eq="whole/grip" /> 算。后轴的极限从 <R eq="whole/limit" /> 换成：</Step>
          <Eq id="rear" />
          <Checks>
            <li>{m`\vP = 0`}：两个根号就是两个轮子各自的极限，回到原来的后轴。</li>
            <li>{m`\vP/2`} 等于 {m`\vFi`}：内侧后轮侧面一点不剩，只会空转。推力比这还大时，式子就不能用了。</li>
          </Checks>
        </Block>
        <Block id="neutral" title="推头几乎没有了">
          <p>前轴不变，还是 {m`\vnf = ${q("nf")}`}。后轴从 {m`\vnr = ${q("nr0")}`} 掉到 {m`${q("nr1")}`}，两根轴差不多同时用满。</p>
          <p>{m`\vB`} 从 <V id="arb/B" /> 变成 <V id="B1" />：<strong>一个明显推头的模型，只因为后轮要推车，就几乎变成了中性。</strong>实验室里只打开“{CAUSE.push}”这一件，得到的也是 <V id="real1" />。</p>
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

      <Beside id="soft" picture={<Soft />} notes={[
        <>{m`\vas`} 是接地面刚好全部在滑时的侧偏角，单位度。纵轴是推车前后的平衡之差，单位是百分点。</>,
        <>{m`\vB`} 是后轴的极限比前轴的高几成，写成 %。0 是两头一起用满，正的是车头先滑。</>,
      ]}>
        <Block id="rubber" title="轮胎越硬，要推的越少">
          <p>由 <R eq="whole/sliding" />，{m`\tan\vas = 6\vmu\vN/(\vk\vell^2)`}：胎面越难拉歪，{m`\vk`} 越大，用满抓地时斜得越少，拖拽就越小。赛车光头胎的胎面薄，也不刻花纹：高高的花纹块就是又长又软的刷毛。假如这辆车的轮胎斜 5° 就用满，后轮只要推 <V id="P5" />。</p>
          <p>8° 是假设的，GT3 轮胎没有公开的实测，合理的范围大约是 5° 到 9°。这个范围里，推车让平衡变 <V id="by5" /> 到 <V id="by9" /> 点。<strong>大小说不准，方向不变。</strong></p>
        </Block>
        <Block id="honest" title="角度全带进去，少一个点">
          <Step kind="approx">还有两处省略。车头朝弯里歪着走，前轮又打着方向，严格说每个力都要再按几度的角分一次；后轮也不必真的斜到 8°，最后一度几乎换不来侧向力，拖拽却照样增加。</Step>
          <p>全部老实带进去，后轴斜到 <V id="honestA" /> 左右就到了极限，{m`\vnr`} 是 <V id="honestR" />，{m`\vB`} 是 <V id="honestB" />。实验室做了和我们一样的省略，所以两边对得上，<strong>但对得上不等于都对：推车这一项，大约多算了 1 个点。</strong></p>
          <p>这一项值多少，还要看先后。这里它第一个打开，是 <V id="by" /> 点；按<P id="again" />的次序，前面几件事已经打开，它是 <V id="step" />。八件事不管怎么排，它总是最大的，也总是往转向过度走。</p>
        </Block>
      </Beside>

      <Beside id="pitch" picture={<Pitch />} notes={[<>{m`\vDx`} 是一整根轴的，和匀速时比，单位 N，加速时是正。{m`\vax`} 朝前是正，单位 m/s²。{m`\vh`} 从地面量到重心，{m`\vL`} 从前轮中心量到后轮中心，单位 m。</>]}>
        <Block id="pitch" big title="出弯：再加一脚油门">
          <p>匀速已经这样，出弯还要加速。加速 {m`\vax`} 要再推 {m`\vm\vax`}，全部加进 {m`\vP`}。不过它也帮后轮一点忙。</p>
          <Step kind="derive">把 <R eq="whole/transfer" /> 转 90°：推车的力在地面，重心在 {m`\vh`} 那么高，车头想抬起来，只能由前轴少压、后轴多压来顶住，这次相隔的是轴距 {m`\vL`}：</Step>
          <Eq id="shift" />
          <p>前轴变轻；后轴变重，却要推车。两头的极限都往下掉。</p>
        </Block>
      </Beside>
      <Explore id="throttle" code={REACH} controls={<ThrottleKnobs />} reads={<ThrottleReads />} notes={<>
        <p>“能出的”，是一根轴的侧面最多能出多少。后轴按斜到最合适的角度算：再斜，拖拽占掉的就比多换来的还多。前面的 {m`\vnr`} 按斜到 {m`\vas`} 算，所以低一点点。</p>
        <p>在这一页的算法里，不加速时这辆车最多到 {m`${q("nf")}\,\mathrm g`}，前轴先用满。原始停在它的 95%，匀速。</p>
        <p>两条线一开始几乎贴着走：前轴变轻亏掉的，和后轴推车亏掉的差不多。过了大约 0.2 g，后轴掉得快得多，这时踩重了就是车尾先走。</p>
      </>}><Throttle /></Explore>
      <Beside id="trade" picture={<Trade />} notes={[<>从蓝圈往下走，是少拐一点；再往右走到线上，是多出来的加速。两次往下走得一样多，都是极限的 5%。</>]}>
        <Block id="trade" title="先回方向，再加油">
          <p>已经在极限上，横向让出 5%，也就是 <V id="naive" />，换来 <V id="gain" /> 的加速，两倍还多。道理还是<R fig="round" />：在圆的最左边，往回缩一点点，就能往上走很远。</p>
          <p>再让 5%，只多换来 <V id="gain2" />。<strong>最先让出的那一点最值钱。</strong></p>
          <p>坐进车里就是：方向还打满时踩下去，后轮没有东西可给。油门跟着方向一起慢慢来。</p>
        </Block>
      </Beside>

      <Beside id="exit" picture={<Exit />} notes={[<>每件事在的时候，把平衡推向哪边、推几个百分点。红的三条都要后轮多推，是这一页讲的；灰的是别的事。几件事互相影响，加起来不等于那一格的数。</>]}>
        <Block id="exit" title="出弯那一格为什么偏得这么多">
          <p>实验室的中速弯出弯，平衡是 <V id="mid" />，明显的转向过度。想知道每件事各出了多少力，就在那一格单独关掉它，看平衡差多少。</p>
          <p>不全是推车的错。方向回正时，正在转的车头要停下来，得靠后轮多出侧向力，这一件就有 <V id="yaw" /> 点；差速器把推力搬到外侧，又是一份。它们各有自己的一章。</p>
        </Block>
      </Beside>
      <Beside id="leave" picture={<Leave />} notes={[<>同一套完整计算，都是后轴正好用满的那一刻，两个后轮加起来，单位 N。四条用同一把尺子。</>]}>
        <Block id="leave" title="最先该少的，是加速那一份">
          <p>加速度不变，车速再高一点，后轴就用满了。那一刻后轮要推的，是匀速走到后轴极限时的 <V id="exitTimes" /> 倍，侧面因此少掉的是 <V id="exitLoss" /> 倍。</p>
          <p>涨得比推力快，却不到平方那么多：多出来的推力有 <V id="exitOuter" /> 落在压得重的外侧后轮上，内侧后轮也比匀速时压得重。</p>
          <p>加速占了要推的 <V id="exitShare" />；拿掉它，侧面少掉的能省回 <V id="exitSaved" />。它又是唯一自己能管的，<strong>最先该少的就是它</strong>。</p>
        </Block>
      </Beside>

      <Beside id="coast" picture={<Coast />} notes={[<>{m`\vnf`}、{m`\vnr`} 是一整根轴正好用满时的横向加速度，单位是几个 g。</>]}>
        <Block id="coast" big title="坐进 GT7：车尾要甩，先看右脚">
          <p>GT7 里没有一个滑块叫“推车占多少”。这一页管的是右脚，和看清哪些滑块帮得上忙。</p>
          <p><strong>弯里车尾要甩，先看是不是在给油。</strong>油门收到刚好维持车速，后轮少推一点，侧面就多出一截，代价只是晚一点加速。</p>
          <p>但是不要整脚松开：车一减速，载荷搬去前轴，后轮省下的几乎全被变轻抵消，前轮却抓得更牢，平衡反而走到 <V id="coastB" />。这还没算发动机往回拖后轮。</p>
        </Block>
      </Beside>
      <Beside id="knobs" picture={<Knobs />} notes={[...[0, 1].map(() => <>中速弯的平衡。零线以上推头，以下甩尾，单位 %。百分数都属于这辆虚构的参考车，方向可以带走。</>)]}>
        <Block id="springs" title="弹簧和防倾杆：要拿入弯来换">
          <p>它们从入弯到出弯一直在改左右压得均不均。两样都往转向不足的方向调到头，出弯从 <V id="mid" /> 好到 <V id="bestOut" />，入弯推头也从 <V id="stockIn" /> 多到 <V id="bestIn" />。</p>
          <p>整条线一起往上搬，<strong>治好出弯，就弄钝入弯</strong>。</p>
        </Block>
        <Block id="late" title="先动差速器，再想下压力">
          <p><strong>加速灵敏度</strong>只改左右两个后轮怎么分推力，在后轮用力推的时候才起作用。中速弯里减到最小，出弯好得一样多，到 <V id="lockOut" />，这个弯的入弯和弯中不动；慢弯的弯中会跟着动，见<P id="diff" />。它靠的是让车头钝一点，后轮并没有多抓住多少，所以车更听话，不会更快。</p>
          <p>也可以<strong>把后轮压重</strong>，后下压力加到最大，出弯到 <V id="wingOut" />。弯越快越管用，代价是入弯推头，直道变慢。这两样各有自己的一章。</p>
        </Block>
      </Beside>
      <Beside id="other" picture={<Other />} notes={[<>都是匀速过中速弯，小模型的平衡，单位 %。红的那一条只换了驱动轮，别的都没变。</>]}>
        <Block id="other" title="没见过的车，先看哪根轴在推">
          <p>同一辆车假如改成前轮推，还是这几个式子，{m`\vB`} 会变成 <V id="fwd" />，匀速就严重推头。四个轮子分着推，每个只推一半，前后压得差不多重时，两根轴加起来最多亏原来的一半，推得越狠省得越多。</p>
          <p><strong>别指望换更软的轮胎。</strong>抓地变大，拖拽也一起变大，两头一起变快，平衡只动 <V id="softB" /> 点。</p>
        </Block>
      </Beside>

      <Block id="rule" big title="带走一条规则">
        <p>查一辆车为什么慢，先问一句：<strong>这时候后轮在推多少？</strong>同一块接地面，朝前推得轻，侧面几乎不亏；往后至少按推力的平方亏（<R eq="side" />），推得越狠，再多推一点就亏得越多。</p>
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
