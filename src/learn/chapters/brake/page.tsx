import { codeOf } from "../../kit/code.ts" with { type: "macro" };
import { kit } from "../../kit/kit.tsx";
import { Checks, Step } from "../../kit/Prose.tsx";
import { Bench, BenchKnob, BenchReads, Corner, CornerKnobs, Cross, CrossKnob, CrossReads, Dial, Disc, Engine, Gap, Heat, Lab, Law, Lines, Lock, Pedal, Rain, RainKnob, RainReads, Road, Side, Spin, Turning, Yaw } from "./figures.tsx";

const { m, d, q, V, Eq, R, P, Again, Beside, Block, Explore } = kit("brake");

/** 每个实验背后正在跑的代码 */
const BAR = codeOf("parts/brake/part.ts"), LOADS = codeOf("learn/chapters/brake/need.ts", "needs"), HARD = codeOf("learn/chapters/brake/straight.ts"), TURN = codeOf("learn/chapters/brake/corner.ts", "turnUse", "turnBalance");

export default function Brake() {
  return (
    <>
      <p className="lead">一脚踩到底，四个制动器随便就能把四个轮子全部抱死。力气明明有得是，前后怎么分，还要紧吗？</p>
      <p>要紧，而且两头不对称：前轮先抱死，车笔直往前滑；后轮先抱死，车会自己掉过头去。这一页先算哪一头先锁，再算为什么后果差这么多，最后把方向盘加进来。</p>

      <Beside id="pedal" picture={<Pedal />} notes={[<>{m`\vxf`}、{m`\vxr`} 沿着杆量，从踏板推的那一点到两头的主缸，单位 m。{m`\vSf`}、{m`\vSr`} 是杆往下推主缸的力，单位 N，不踩就是零。红的是能挪的那一点。</>]}>
        <Block id="bar" big title="从脚到地面，先过一根杆">
          <p>踏板后面是一根横杆，叫<strong>平衡杆</strong>。两头各顶着一个<strong>主缸</strong>，也就是一个装油的活塞筒，一个管前轮，一个管后轮。踏板推在杆的中间某处。</p>
          <Step kind="derive">杆几乎没有重量，受的力矩要平衡。绕推的那一点，两头的反力力矩相等，{m`\vSf\,\vxf = \vSr\,\vxr`}：</Step>
          <Eq id="bar" />
          <p>推得离哪头近，哪头分到的就多。<strong>调制动平衡，挪的就是这一点。</strong></p>
        </Block>
      </Beside>
      <Explore id="bench" code={BAR} controls={<BenchKnob />} reads={<BenchReads />} notes={<p>两套台架踩得一样重。这里前后的主缸、活塞和盘都一样大，所以杆上怎么分，地面就怎么分。</p>}><Bench /></Explore>

      <Beside id="disc" picture={<Disc />} notes={[
        <>{m`\vM`} 是一个制动器的，绕车轮的轴线，拦着轮子转的方向是正，单位 {m`\mathrm{N\cdot m}`}。{m`\vrd`} 从轴线量到刹车片正中，单位 m。{m`\vpb`} 是油压，单位 Pa；松开踏板，两样都是零。</>,
        <>画的是一个轮子。{m`\vX`} 朝后是正，单位 N。{m`\vrw`} 从轴心量到地面，单位 m。不刹车时 {m`\vX`} 是零。</>,
        <>一样的车速，一样的路。{m`\vN`} 是这个轮子压着的重量，朝下，单位 N；横着的箭头是地面往后拉它的力。琥珀色打叉的轮子不转了，这个记号整页都一样。</>,
      ]}>
        <Block id="torque" title="油压夹住盘，拖住轮子">
          <p>主缸把力变成油压 {m`\vpb`}。油压推动<strong>卡钳</strong>里的活塞；卡钳骑在跟着轮子转的<strong>制动盘</strong>上，从两面用刹车片夹住它。</p>
          <Step kind="fit">每一面的压力是 {m`\vpb\vAc`}，摩擦力是它的 {m`\vmup`} 倍（测出来的），作用在离轴线 {m`\vrd`} 的地方。两面一起：</Step>
          <Eq id="torque" />
        </Block>
        <Block id="ground" title="力矩换来地面的力">
          <Step kind="approx">这个力矩想让轮子停转，地面往后拉轮胎的力想让它继续转。轮子很轻，让它自己慢下来只要一点点力矩，不计，两边就相等。对每个轮子：</Step>
          <Eq id="ground" />
          <p>这里的 {m`\vX`} 先只算一个轮子；四个轮子的加起来，就是整车的制动力。</p>
          <p>从脚到地面，每一步都是乘一个常数。所以踩得再重，前后两根轴的力也只是一起变大，<strong>比例不变</strong>。</p>
        </Block>
        <Block id="limit" title="链子在地面断掉">
          <p>轮胎最多给 {m`\vmu\vN`}。力矩再大，地面也不会多给，轮子就停转，车拖着它滑。这叫<strong>抱死</strong>，也叫锁死。</p>
          <p>所以限制刹车的不是制动器，是地面。问题变成：<strong>按固定比例加力，哪根轴先碰到自己的上限？</strong></p>
        </Block>
      </Beside>

      <Beside id="side" picture={<Side />} notes={[
        <>{m`\vXf`}、{m`\vXr`} 各是一整根轴的，左右两个轮子加起来，朝后是正，单位 N。{m`\vbe`} 没有单位，是一个份额：零是全归后轴，一是全归前轴。{m`\vd`} 没踩时是零。</>,
        <>{m`\vNf`}、{m`\vNr`} 各是一整根轴压着的，单位 N。蓝虚线是停着时，白的是减速 1 g 时。{m`\vh`} 从地面量到重心，{m`\vlf`}、{m`\vlr`} 从重心量到两根轴，单位 m。</>,
        <>{m`\vbes`} 是前轴压着的重量占全车的几成，没有单位。按减速 1 g 画。</>,
      ]}>
        <Block id="share" title="前轴出几成">
          <p>前后的比例由杆、主缸、活塞、盘一起决定。这辆车的这些尺寸我们都不知道，也不需要知道，把它们合成一个数就行。</p>
          <Step kind="define">前轴出几成，叫<strong>制动平衡</strong>，记作 {m`\vbe`}。{m`\vd`} 是减速度有几个 g：</Step>
          <Eq id="share" />
          <p>图上是这辆车的默认，前轴出 70%。这个默认是假设的。</p>
        </Block>
        <Block id="loads" big title="一刹车，重量就往前搬">
          <p>和过弯时载荷往外侧搬是同一件事，只是换了方向。先假设：直着刹车，车身点头到一个角度就不再动，空气先不算。</p>
          <Step kind="derive">绕重心算力矩。制动力 {m`\vm\vg\,\vd`} 在地面上，比重心低 {m`\vh`}，要把车头往下按。车身没有越转越快，所以前后轮的支撑力顶住它：{m`\vNf\,\vlf - \vNr\,\vlr = \vm\vg\,\vd\,\vh`}。再加上 {m`\vNf+\vNr = \vm\vg`}：</Step>
          <Eq id="loads" />
          <p>停着的时候前轴压着 <V id="half" />。每减速 1 g，就有 <V id="move" /> 从后轴搬到前轴，是全车重量的 {m`\vh/\vL`}，这里是 <V id="tilt" /> 个百分点。</p>
        </Block>
        <Block id="ideal" title="两根轴一样吃力">
          <Step kind="derive">先把摩擦系数当成常数。一根轴有多吃力，就看每压 1 N 要出多少制动力。两根轴一样吃力，就是制动力的比例等于载荷的比例，{m`\vXf/\vX = \vNf/(\vm\vg)`}：</Step>
          <Eq id="ideal" />
          <Checks>
            <li>单位：{m`\vh/\vL`} 和 {m`\vd`} 都没有单位，{m`\vbes`} 也没有。</li>
            <li>{m`\vd\to0`}：重量没有搬，按停着时的重量分。</li>
            <li>重心贴着地，{m`\vh\to0`}：怎么刹都不搬，一个固定的比例就能一直正好。</li>
          </Checks>
        </Block>
      </Beside>

      <Beside id="lines" picture={<Lines />} notes={[<>斜的白线是理想的比例 {m`\vbes`}，蓝虚线是装在车上的 70%，两条灰线是 60% 和 80%。{m`\vdx`} 从零量到交点，单位是几个 g。</>]}>
        <Block id="fixed" title="会变的，遇上不变的">
          <p>矛盾就在这里。<strong>理想的比例随减速度往上走，装在车上的比例却是一个死数。</strong>两者只能在一个减速度上对得上，叫它 {m`\vdx`}：</p>
          {d`\vdx = \frac{0.70-\vlr/\vL}{\vh/\vL} = ${q("c70")}`}
          <p>在它左边，重量搬得还不够多，70% 对前轴太重；在它右边，后轴已经太轻，剩下的 30% 它也扛不住。</p>
          <p>改比例就是上下挪这条横线，交点跟着左右跑：60% 在 <V id="c60" />，80% 在 <V id="c80" />。</p>
        </Block>
      </Beside>
      <Explore id="cross" code={LOADS} controls={<CrossKnob />} reads={<CrossReads />} notes={<p>踩得越重，两根轴都越吃力，后轴却涨得更快：它的重量正在被搬走。这里的摩擦系数还是常数，干地 {m`${q("mu")}`}，这样算到 <V id="cEnd" />，后轮就用满了。给压得重的前轴打个折，答案会变，接着就讲。</p>}><Cross /></Explore>

      <Beside id="road" picture={<Road />} notes={[
        <>每条弯折的白线围住一种路能刹到的地方：上边是前轮锁死，下边是后轮锁死。{m`\vmu`} 没有单位。滑的路画的是雨天，粘的是干地。琥珀色的圈是 70% 先碰到的那条边。</>,
        <>和上一屏是同一张图，只凑近看干地的尖。实心的点是刹得最狠的地方，空心的圈是 70% 和理想的线相交的地方。</>,
      ]}>
        <Block id="best" big title="哪一头先锁，路面说了算">
          <Step kind="derive">最好的情况是两根轴同时用满。这时四个轮子一共出 {m`\vmu\,\vm\vg`}，正好等于 {m`\vm\vg\,\vd`}，所以 {m`\vd = \vmu`}：<strong>减速度的上限就是摩擦系数。</strong>代进 <R eq="ideal" />，刹得最狠的比例是</Step>
          <Eq id="best" />
          <p>反过来读更有用。一个固定的比例，对应一种正合适的路面，它的摩擦系数就是 {m`\vdx`}。<strong>路比它滑，还没到交点就已经有轮子撑不住了，先锁的是前轮；路比它粘，会越过交点，先锁的是后轮。</strong></p>
        </Block>
        <Block id="discount" title="前轴压得重，要打折">
          <Step kind="fit">这辆车的干地 {m`\vmu\approx${q("mu")}`}，由 <R eq="best" /> 该给前轴 <V id="dryRough" />。可是<P id="whole" />的 <R eq="whole/sensitivity" /> 说，压得越重，每一牛换来的抓地越少。刹车时前轴压得重，折扣更多，所以真正最好的比例靠后一点，是 <V id="dryBest" />。</Step>
          <p>默认的 70% 几乎正好，先锁的是哪一头？按原来的交点 <V id="c70" />，似乎该是后轮。可是打了折，交点移到了 <V id="bent" />，70% 最多只刹到 <V id="smallD" />：<strong>还没到交点，路面就先不够用了，所以先锁的还是前轮</strong>。只是险胜，后轴那时也已经用了 <V id="stockRear" />。</p>
        </Block>
      </Beside>
      <Explore id="rain" code={HARD} controls={<RainKnob />} reads={<RainReads />} notes={<>
        <p>假设雨天的抓地是干地的六成，{m`\vmu\approx${q("wetMu")}`}。<R eq="best" /> 给出 <V id="wetRough" />，打折以后是 <V id="wetBest" />。路滑，刹不狠；重量搬得少，后轮还压得挺重，该多干一点。留在 70%，后轴只用了 <V id="wetRear" />；挪过去，最大减速度多 <V id="wetGain" />。</p>
        <p>雨停了忘记调回来，后轮会先锁，最多减速从最好的 <V id="dryD" /> 掉到 <V id="dryWithWet" />。你留下的比例，会带到后面入弯的实验。</p>
      </>}><Rain /></Explore>

      <Beside id="lab" picture={<Lab />} notes={[<>上面两条是同一辆车、同一个 70%。下面三个点是三种情况各自刹得最狠的比例；50 km/h 和 250 km/h 的是完整计算，都在干地，雨天的是这一页的小模型。</>]}>
        <Block id="lab" title="要紧的是干湿，不是车速">
          <p>和实验室比一比。70% 直着刹车、车速很低时，小模型说最多 <V id="smallD" />，完整计算是 <V id="labD" />。差的几乎都来自前轮不是立直的：为了过弯，它往里倒了几度，直着刹车时少一点抓地。</p>
          <p>车速呢？空气把车往下压，能刹得更狠，搬到前轴的也更多；可是轮子压着的总量也按同样的比例变大。两者相除，搬走的那一<strong>份</strong>还是 {m`\vmu\,\vh/\vL`}，几乎不变。</p>
          <p>剩下一点差别，来自空气阻力帮忙减速，还有车头沉下去以后，前面被空气压得更多（<P id="height" />）。完整计算里最好的比例，50 km/h 时是 <V id="labSlow" />，250 km/h 时是 <V id="labFast" />。</p>
        </Block>
      </Beside>

      <Beside id="lock" picture={<Lock />} notes={[
        <>{m`\vFl`} 从接地的地方画起，永远和这个轮子的运动相反，单位 N。琥珀色的轮子锁死了，后面是它拖出来的印子。</>,
        <>{m`\vpsi`} 从走的方向量到车头朝着的方向，往左歪是正，单位 rad，正着走是零；图里画大了。{m`\vFs`} 垂直于轮子，朝左是正；{m`\vFx`} 沿着轮子；单位都是 N。两个红箭头只比谁大。{m`\vsb`} 是胎面送出 1 m 时，轮子沿自己的方向多走的那一截，画大了。</>,
        <>横着是刹车用掉最大摩擦力的几成。竖着是车头每歪 1 弧度，侧面多出多少力，占不刹车时的几成。红的是默认 70% 时的后轴。</>,
      ]}>
        <Block id="slide" big title="锁了以后，为什么差这么多">
          <p>只算刹车距离，前轮先锁和后轮先锁都是浪费，没有高下。差别在方向。</p>
          <Step kind="approx">轮子停转以后，整块接地面都在滑。滑动摩擦只认运动方向：它永远和这块橡胶的运动相反，<strong>不管轮子朝着哪边</strong>。真的轮胎滑起来，摩擦系数还会再低一些，这里当作不变：</Step>
          <Eq id="slide" />
        </Block>
        <Block id="loose" title="歪一点，谁会推回来">
          <Step kind="derive">车头歪了一个很小的角 {m`\vpsi`}，车还沿原来的方向走。锁死的轮子，力垂直于车身的那一份是 {m`\vmu\vN\sin\vpsi\approx\vmu\vN\,\vpsi`}。</Step>
          <Step kind="derive">还在滚的轮子被刹车拖慢了一点：胎面每送出 1 m，它往前走 {m`1+\vsb`} 米，毛根就往前错开 {m`\vsb`} 米。同时它往旁边走了 {m`(1+\vsb)\tan\vpsi\approx(1+\vsb)\,\vpsi`} 米。</Step>
          <Step kind="derive">合力正对着毛根错开的方向（<R eq="tyre/any" />），所以两份力之比，就是两段路之比：{m`\vFs/\vFx=(1+\vsb)\,\vpsi/\vsb`}。这和<P id="tyre" />一样，假设胎面朝前、朝侧面一样硬，一样粘。</Step>
          <Eq id="loose" />
          <Step kind="derive">{m`\vsb`} 有多大，看刹得多狠：{m`\vFx=\vmu\vN\,[\,1-(1-\vsb/\tan\vas)^3\,]`}。几乎不刹车时，{m`\vFx/\vsb`} 就是 {m`3\vmu\vN/\tan\vas`}，是锁死时的 <V id="times" /> 倍。</Step>
          <p><strong>锁死的轮子没有丢掉力，它丢掉的是“歪一点就推回来”的本事。</strong></p>
        </Block>
        <Block id="rest" title="锁死以前，本事就开始丢">
          <p>刹车用掉六成，歪一点推回来的力还有不刹车时的 <V id="keep60" />。用掉 <V id="rear70" />，还有 <V id="keep70" />。<strong>前面丢得慢，快到头时丢得飞快。</strong></p>
          <p>默认的 70% 刹到头时，后轴正好就用掉了 <V id="rear70" />。它没有锁，推回来的本事还有一半多。</p>
          <p>就算刚好用满，只要还在滚，也还有 <V id="keepFull" />。轮子停住以后，只剩 <V id="keepLocked" />。</p>
          <p>这说的是歪一点时力长得多快。侧面最多能出多少是另一件事（<R eq="tyre/side" />）：用掉 <V id="rear70" />，最多只剩 <V id="left70" />。</p>
        </Block>
      </Beside>

      <Beside id="yaw" picture={<Yaw />} notes={[
        <>{m`\vC`} 是还在滚的一整根轴的：车头每歪 1 弧度，它多出多少侧向力，单位 N/rad。{m`\vIz`} 绕重心处竖直的轴，说的是让车转起来有多难；红的弧是车头开始往哪边转。角度画大了。</>,
        <>每一条是 {m`\vC`} 除以 {m`\vFl`}，说的是正要锁死的那一刻。浅灰的在后轴，深灰的在前轴。</>,
      ]}>
        <Block id="yaw" title="车尾的侧向力，像箭尾的羽毛">
          <Step kind="derive">绕重心算力矩，只看刚开始歪的那一刻。前轴的侧向力在重心前面，把车头越推越歪；后轴的在重心后面，把车头扳回来。把还在滚的那根轴，每弧度的侧向力记作 {m`\vC`}：</Step>
          <Eq id="yaw" />
          <ul>
            <li><strong>后轴锁死</strong>：角加速度和角度同号。歪得越多，转得越快，角度按指数增长。羽毛没有了，箭要掉头。</li>
            <li><strong>前轴锁死</strong>：反号，像一根弹簧，车头自己摆正。可是前轮的力不再跟着方向盘走，车笔直往前。</li>
          </ul>
          <Checks><li>单位：{m`\vC\,\vlf`} 是 {m`\mathrm{N\cdot m}`}，除以 {m`\vIz`} 的 {m`\mathrm{kg\cdot m^2}`}，得到 {m`1/\mathrm s^2`}。</li></Checks>
        </Block>
        <Block id="feather" title="羽毛会变短，没锁就还在">
          <p>前轴出 60%，后轮先锁，还在滚的前轴，{m`\vC`} 是 {m`\vFl`} 的 <V id="f60" />；出 80%，前轮先锁，后轴是 <V id="f80" />。</p>
          <p>默认的 70% 也是前轮先锁。后轴已经用了 <V id="rear70" />，羽毛短了，{m`\vC`} 还有 <V id="f70" />，扳得回来。</p>
          <p>再往后挪到 69.4%，后轴用了 <V id="tightRear" />，{m`\vC`} 还有 <V id="tight" />，括号仍是正的，还扳得回来。<strong>刚开始歪的时候，往哪边转，只看锁的是哪一头。</strong></p>
          <p>歪得大了，就要另算。同样是 69.4%，从 120 km/h 刹起，一上来就歪了 3°，车会越转越歪，过了 <V id="tipped" />，后轮也锁了。</p>
        </Block>
      </Beside>

      <Beside id="spin" picture={<Spin />} notes={[<>两辆车都从 120 km/h 直着刹过了头，车头都先歪 1°，方向盘不动。画面跟着车走，歪的角度和往旁边漂的距离按真的比例。胎纹在走的轮子还在滚，走多快只是示意。左边那辆歪到 <V id="both" />，前轮也停住了：横着滑得太多，刹车要的力给不出来。</>]}>
        <Block id="spin" title="一辆掉头，一辆直着滑">
          <p>后轮锁死的那一辆，<V id="t10" />以后歪了 10°，<V id="t45" />以后 45°，<V id="t90" />就横过来了。前轮锁死的那一辆，自己摆正，笔直往前。</p>
          <p>松开刹车，两辆车的轮子都会重新滚起来，差别是晚松一会儿的代价：从 10° 到 45° 只隔了 <V id="late" />；同样的时间里，另一辆只是笔直地多滑了一段。</p>
          <p>往回打方向，道理上救得回，可是得一直打得比车转得快。根治的办法是松开刹车，让后轮重新滚起来。</p>
          <p className="caveat">快多少取决于横摆惯量（取 <V id="inertia" />，推断的）和侧偏角的 8°（假设的）。换一个合理的数，时间会变一点，各朝哪边走不会变。实验室只算到有轮子正要锁死为止，锁死以后的这一段是这一页自己算的。</p>
        </Block>
      </Beside>

      <Beside id="law" picture={<Law />} notes={[<>白线是理想的比例，蓝虚线是 70%，灰线是 60%。横着的比例掉到白线下面，就是后轴更吃力。琥珀色的一段在管的范围里，所以不合格。</>]}>
        <Block id="law" title="设计师宁可让前轮先锁">
          <p>联合国给乘用车定的规则（<a href="https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:42023X0401">第 13-H 号法规</a>附件 5，欧盟也用它）写明：没有 ABS（防抱死系统）的车，不管空车还是满载，减速在 0.15 到 0.8 g 之间，后轴都不许比前轴更吃力。</p>
          <p>用上面的话说，就是交点不能落在 0.8 g 以内。这辆车给 60% 的话，交点在 <V id="c60" />，过不了关；默认的 70% 在 <V id="c70" />，过得了。</p>
        </Block>
      </Beside>

      <Beside id="turn" picture={<Turning />} notes={[
        <>画的是默认 70%、中速弯入弯时的两个后轮。{m`\vFax`} 是圆的半径，{m`\vFx`} 朝后，{m`\vFs`} 朝弯心，都是一个轮子的，单位 N。压着的重量取自完整计算；假设左右平分制动力，不算差速器。</>,
        <>同一个时刻，每根轴三样，都是左右两个轮子加起来，除以全车重量，没有单位。蓝虚线是不刹车时压着的，空气不算。{m`\vn`} 是横向几个 g，朝弯心是正。</>,
      ]}>
        <Block id="left" big title="把方向盘加进来">
          <p>直着刹到抱死，在赛道上其实不多见。更常见的是<strong>带着刹车入弯</strong>：一边减速，一边打方向。这时用不着锁死，车就已经偏向一头了。</p>
          <Step kind="approx">还是<P id="tyre" />那个圆：一块接地面只有那么多摩擦力，不管朝哪个方向用。朝后用掉 {m`\vFx`}，剩给侧面的最多是直角三角形的另一条边：</Step>
          <Eq id="left" />
          <p>同一根轴左右两轮刹得一样重，可是弯里内侧轮压得轻，圆小，所以<strong>内侧轮先吃紧</strong>。</p>
        </Block>
        <Block id="turning" title="后轴少了重量，活却没少">
          <Step kind="derive">每根轴要出多少侧向力？是横向加速度 {m`\vn`} 乘上它停着时分到的重量（<R eq="whole/demand" />）。那里没有用到轮子压得多重，所以刹车不改变它。这里假设车头转动的快慢不变，三样都除以 {m`\vm\vg`}：</Step>
          <Eq id="turning" />
          <p>后轴侧向的活一点没少，重量却被搬走了，还得抽出力气来刹车。前轴正好相反。<strong>光是带刹车入弯这个动作，就在把车往转向过度推。</strong></p>
          <p>能拉回来的，是把制动力挪给前轴：{m`\vbe`} 越大，前轴剩给侧面的越少，后轴剩得越多，平衡往转向不足走。弯中不刹车，出弯在加油，{m`\vbe`} 不出现，这两段一动不动。</p>
        </Block>
      </Beside>
      <Explore id="corner" code={TURN} controls={<CornerKnobs />} reads={null} notes={<>
        <p>默认的 70%，三个弯的车尾都守得住，推头的是车头。前轴每少一格，三个弯都往甩尾走一点，所以想让车头更肯进弯，就往后挪。</p>
        <p>最多挪到 <V id="safe" />。再往后，高速弯的车尾先守不住，而低速弯这时还有 <V id="safeSlow" />，照样推头。<strong>一个比例管三个弯，要顾着高速弯的车尾，低速弯就只好推头。</strong></p>
        <p>直着踩死是另一笔账：退过 <V id="dryBest" />，先锁的就换成后轮。</p>
      </>}><Corner /></Explore>

      <Beside id="gap" picture={<Gap />} notes={[
        <>默认 70%，入弯那一刻，完整计算。左边一栏是平衡，正是车头先滑；右边一栏是减速度。浅色的是离甩尾最近、刹得也最狠的那个弯。</>,
        <>每一条是低速弯的平衡减去高速弯的，单位是百分点。蓝虚线是完整计算的差距。</>,
      ]}>
        <Block id="gap" title="高速弯为什么低一截">
          <p>往后挪，为什么先守不住的是高速弯？它的起点就低。默认的 70%，低速弯 <V id="slow70" />，中速弯 <V id="mid70" />，高速弯 <V id="fast70" />。减速度依次是 <V id="dSlow" />、<V id="dMid" />、<V id="dFast" />。</p>
          <p><strong>先看空气。</strong>弯越快，<P id="air" />的下压力越大，车刹得越狠；高速弯的减速度比低速弯大一半，后轴被搬走的重量也多一半。空气阻力又替轮胎刹了一部分，省下的力大半是前轴的，重量却照样往前搬。</p>
        </Block>
        <Block id="causes" title="一份是空气，更大的一份是让车头转起来">
          <p>低速弯和高速弯差了 <V id="apart" /> 个点。拿掉空气，剩 <V id="noAir" /> 个点。</p>
          <p><strong>再看转动。</strong>入弯时车头要越转越快，前轴得多出一点侧向力，后轴少出一点。弯越小，转得越急，低速弯因此偏向推头，高速弯这一份小得多。去掉横摆惯量，剩 <V id="noSpin" /> 个点。两样一起拿掉，只剩 <V id="neither" /> 个点。</p>
          <p>小模型两样都没有算，所以它把三个弯画成几乎一样；方向是对的，大小在中速弯多估了六成左右。</p>
          <p>另一个没算的大头是<P id="diff" />的差速器：松开油门时它把两个后轮锁在一起，每个弯都往推头推，低速弯推得最多，上面剩下的几个点主要是它。它锁得多紧是假设的数，换一个，三条线会一起挪；高速弯离中性最近，最容易翻到另一边。谁高谁低、往哪边走更可靠。</p>
        </Block>
      </Beside>

      <Beside id="heat" picture={<Heat />} notes={[
        <>两条的长短按每秒多少能量画。竖线每隔一个“发动机全力”画一道。</>,
        <>左边从侧面看一片盘，右边切开看盘边。红圈是这一屏讲的零件，长短按三维零件的尺寸，厚薄画大了。</>,
        <>浅灰的管子去前轮，深灰的去后轮。红边的是更热的那两片盘。</>,
      ]}>
        <Block id="heat" big title="热往哪里去">
          <p>刹车把动能变成热。这辆车从 200 km/h 全力刹车，那一刻每秒要吃掉 <V id="power" />，是发动机最大功率的 <V id="powerTimes" /> 倍。发动机要好几秒才加上去的速度，盘要在两三秒里全部接下来。</p>
          <Step kind="approx">从 200 刹到 80 km/h，动能少了 <V id="energy" />。前轴拿七成，左右平分，全部进了盘，一点也没来得及散。一片前盘的铸铁环重约 <V id="disc" />，每千克升 1 度要 500 J，于是一脚就热了大约 <V id="warm" /> 度。</Step>
          <p>到下一个弯之前散不掉，就一脚一脚往上叠。太热了，刹车片的摩擦系数会掉。</p>
        </Block>
        <Block id="shape" title="大，只有一圈，还是空心的">
          <ul>
            <li><strong>为什么大。</strong>由 <R eq="torque" />，{m`\vrd`} 越大，同样的力矩夹得越轻。盘的边缘也有更多的铁分担热量。能多大，由轮圈里面的地方决定。</li>
            <li><strong>为什么只有外面一圈。</strong>热是刹车片扫过的地方产生的。靠近轴的铁离那里远，力臂又短，只会增加重量，所以换成一个轻的碗形支架，也免得把热传给轮毂轴承。</li>
            <li><strong>为什么是空心的。</strong>两片环中间夹着散热筋，转起来像风扇，把空气从里往外甩。存热靠重量，散热靠表面，夹层让同样重的铁多出两个面。</li>
          </ul>
        </Block>
        <Block id="two" title="前面更大，油路分两条">
          <ul>
            <li><strong>为什么前面更大。</strong>前轴拿走大半的制动力，也就拿走大半的热。真车的前盘和前卡钳通常更大；我们的三维零件偷了懒，前后画成一样。</li>
            <li><strong>为什么是两条油路加一根杆。</strong>一条管子漏了，另一根轴还能刹。而且比例能在车上随时改，不用换零件。同类的真车还能换主缸：直径小，同样的力压出更高的油压，那一头就多刹。</li>
          </ul>
          <p>盘的尺寸是照三维零件量的，铸铁的数是手册上的常用值，制动器的其他尺寸都没有资料。它们只决定踩多重、热多快，<strong>不影响前面的任何一个结论</strong>：那些只用到 {m`\vbe`}。</p>
        </Block>
      </Beside>

      <Beside id="dial" picture={<Dial />} notes={[
        <>横着是前轴出几成，左头 50%，右头 85%，和游戏外的实验室滑块一样。三个记号都是这一页算出来的或者用过的。</>,
        <>两辆车都往左开，直着踩死。先冒烟的就是先锁的那一头。</>,
      ]}>
        <Block id="use" big title="坐进 GT7 里怎么用">
          <ul>
            <li><strong>带着刹车入弯，车尾发飘</strong>：往前挪。代价是低速弯更推头，前轮更容易先锁。</li>
            <li><strong>带着刹车入弯，车头不肯进去</strong>：往后挪。代价是车尾：这辆车退过 <V id="dryBest" />，直着踩死先锁的就是后轮；退过 <V id="safe" />，高速弯入弯也守不住。</li>
            <li><strong>下雨</strong>：往后挪几个点。干了记得挪回来。</li>
            <li><strong>弯中或出弯不对</strong>：别动它，它不起作用。</li>
          </ul>
          <p>每次只挪一两个点。拿不准就偏前：错在前面是推头，错在后面是掉头。</p>
        </Block>
        <Block id="check" title="先确认方向">
          <p>GT7 的手册写的和这里相反：它说加强前轮制动更容易转向过度，加强后轮更容易转向不足。按上面的物理，不会这样；游戏里到底怎样，还没有人替我们试过。</p>
          <p>自己试很简单：关掉 ABS，找一条长直道，把平衡拉到一头，直着踩死，看先冒烟的是前轮还是后轮，再拉到另一头试一次。</p>
          <p><strong>开着 ABS 呢？</strong>ABS 在轮子快锁死时自动松一点，所以直线上的抱死和掉头大多看不到，平衡的作用会小很多。我们的计算里没有 ABS，小多少说不出来。</p>
        </Block>
      </Beside>

      <Beside id="engine" picture={<Engine />} notes={[<>{m`\vE`} 作用在后轮接地的地方，朝后是正，单位 N，松开油门才有。{m`\vbeh`} 只算制动器，也是一个份额；{m`\vbe`} 算轮胎出的全部。每一条是四个轮子的合计。</>]}>
        <Block id="engine" title="实验室的 70%，不是制动器的 70%">
          <p>松开油门，发动机也在拖着后轮，叫<strong>发动机制动</strong>。实验室的 {m`\vbe`} 说的是轮胎出的力，后轴那一份里包含它，折算到地面约 {m`\vE = ${q("drag")}`}（假设的）。</p>
          <Step kind="derive">制动器自己只出 {m`\vX-\vE`}，前轴拿其中的 {m`\vbeh`} 成，所以：</Step>
          <Eq id="hardware" />
          <p>干地全力刹车时，轮胎处的 70% 要靠制动器给出 <V id="hard" />。制动器固定在这里，雨天刹到头，轮胎处就只剩 <V id="hardWet" />；轻轻点一下，只有 <V id="hardSoft" />。</p>
          <p>踩得越轻，后轮占得越多。所以在湿滑的路上早早降挡，后轮可能比算出来的更早锁。实验室把 {m`\vbe`} 当成常数，没有算这一层；GT7 的滑块指的是哪一个，也没有公布。</p>
        </Block>
      </Beside>

      <Block id="rule" big title="带走一条规则">
        <p>一辆没见过的车，只要三个数就能说出它的脾气：前轴的重量占几成，重心多高，轴距多长。</p>
        {d`\vbe = \text{${"前轴重量占比"}} + \frac{\vh}{\vL}\times\text{${"最大减速度"}}`}
        <p>最大减速度用几个 g 算，干地和雨天不一样。短而高的车，{m`\vh/\vL`} 大，重量搬得多，比例要更偏前，而且干湿之间差得更远。长而低的车，几乎一个数用到底。弯里车尾不稳，就往前多给一两个点，这一两个点买的是安全，不是刹车距离。</p>
        <p><strong>不过先别急着加。</strong>这条规则没有给压得重的前轴打折，所以算出来偏前：和真正刹得最狠的比例相比，干地多了 <V id="overDry" /> 个点，雨天多了 <V id="overWet" /> 个点。那一两个点的安全已经含在里面了，离入弯最多能退到的 <V id="safe" /> 也还远。先用规则给的数；想刹得最短、入弯少推一点头，再往后退两三个点，那里两根轴同时用满，再多一点，后轮也锁。</p>
        <p>还欠着的：ABS、踩下刹车那一瞬间车身点头的过程、刹车片随温度变化的摩擦，这里都没有算。而重量往前搬这件事，加油的时候会倒过来，往后搬，那时吃亏的就换成前轴了。</p>
      </Block>
    </>
  );
}
