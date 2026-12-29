import { codeOf } from "../../kit/code.ts" with { type: "macro" };
import { kit } from "../../kit/kit.tsx";
import { Aside, Checks, Step } from "../../kit/Prose.tsx";
import { Both, Even, Flow, GapKnob, GapReads, Limit, Load, Measure, Pieces, Press, Price, Slot, SpeedKnob, SpeedReads, Split, SplitKnobs, SplitReads, Throat, Use } from "./figures.tsx";

const { m, d, q, V, Eq, R, P, Again, Beside, Block, Explore } = kit("air");

/** 每个实验背后正在跑的代码 */
const SLOT = codeOf("learn/chapters/air/floor.ts", "narrowing", "bestGap"), AREAS = codeOf("learn/chapters/air/floor.ts", "nearness", "downAreas"), MODEL = codeOf("learn/chapters/air/model.ts", "without", "full", "standing");

export default function Air() {
  return (
    <>
      <p className="lead"><P id="arb" />的零件不产生抓地，只决定两头各亏多少。想要更多的抓地，就得把轮子压得更重。可是压得更重的东西，自己也要跟着拐弯。</p>
      <p>能不能只加压力，不加质量？<P id="whole" />说过，碰得到车的只有地面和空气。地面是被压的一方，剩下的只有空气。这一页先看清楚这样做值不值，再从牛顿定律弄明白空气凭什么压得住车，最后算它要收多少钱。</p>

      <Beside id="load" picture={<Load />} notes={[
        <>{m`\vW`} 和 {m`\vZ`} 都是一整根轴的，左右两个轮子加起来，往下是正，单位 N。{m`\vZ`} 停着时是零，图里是时速两百公里。{m`\vz`} 是两者相除，没有单位。</>,
        <>灰的一样高：没有加东西时，要出的侧向力和能出的侧向力各算作一份。加的都是整车重量的 <V id="part" />。能出的按左右压得一样算。</>,
        <>两根轴都多压自己重量的 {m`\vz`} 那么多，过中速弯。蓝虚线是什么都不加。</>,
      ]}>
        <Block id="push" big title="压着的力，分两种">
          <p>一根轴自己压着重量 {m`\vW`}。空气再把它往下压 {m`\vZ`}，这叫<strong>下压力</strong>。轮子压着地面的是 {m`\vW+\vZ`}，抓地就照这个数算。</p>
          <p>两种力，轮子分不出来。分得出来的是拐弯：重量后面跟着质量，空气没有。</p>
          <p>{m`\vz = \vZ/\vW`} 是空气多压的占自己重量的几成。前后轴的重量不一样，所以比谁得的帮助大，要比 {m`\vz`}，不能直接比牛。</p>
        </Block>
        <Block id="worth" title="加重量没有用，加压力才有用">
          <Step kind="derive">要跟着拐弯的质量没有变，要出的侧向力还是 {m`\vn\vW`}（<R eq="whole/demand" />）。把 <R eq="whole/axle" /> 里的 {m`\vW`} 换成 {m`\vW+\vZ`}，让两边相等，再除以 {m`\vW`}：</Step>
          <Eq id="press" />
          <p>左右搬多少载荷没有变，因为 <R eq="whole/transfer" /> 里只有质量，没有 {m`\vZ`}。</p>
          <p>多出来的如果是真的重量，左边也要乘 {m`1+\vz`}，消掉以后只剩橡胶多扣的那一份。</p>
        </Block>
        <Block id="more" title="压得越多，越快；只是越来越不划算">
          <Again eq="press" />
          <p>右边第一项随 {m`\vz`} 按比例长大，第二项是橡胶扣掉的，长得更快，但是小得多。所以 {m`\vz`} 越大，{m`\vn`} 越大，只是越往后越不划算。</p>
          <Checks>
            <li>单位：{m`\vb\vW`} 是 {m`\mathrm N^{-1}\cdot\mathrm N`}，没有单位；{m`\vz`} 也没有。</li>
            <li>{m`\vZ = 0`}：回到 <R eq="whole/limit" />。</li>
            <li>小模型里装上 <V id="part" /> 的铁块，极限从 <V id="mass" /> g 掉到 <V id="more" /> g。<strong>所以赛车一边拼命减重，一边拼命让空气往下压。</strong></li>
          </Checks>
        </Block>
      </Beside>

      <Beside id="flow" picture={<Flow />} notes={[
        <>压强 {m`\vP`} 是每平方米压多少牛，单位 Pa，总是垂直压向表面。{m`\vPz`} 是远处的大气压。{m`\vv`} 是空气相对车的速度，单位 m/s。</>,
        <>{m`\vw`} 是坐在车上看，这一处空气的速度，单位 m/s。{m`\vS`} 是和流动方向垂直的截面积，单位 m²。箭头是前后的空气推这一小段的力。</>,
        <>{m`\vrc`} 从圆心量到流线，往外是正，单位 m。它是流线弯的半径，不是赛道上弯的半径。</>,
        <>两处量的是同一股空气。{m`\vw`} 的箭头按快慢画。</>,
      ]}>
        <Block id="pressure" big title="空气只能用压强推">
          <p>坐在车上看，车不动，空气以车速 {m`\vv`} 迎面过来。先写下假设：气流稳定，每一处的快慢不随时间变；空气不可压缩；先不算摩擦。第二条在这里很准：<V id="mach250" /> 时，空气的密度只会变 <V id="mach" /> 左右。</p>
          <p>空气对车身没有别的办法，只能用压强推，而且永远垂直推向表面。一块板两面压强一样，就抵消；<strong>上面高、下面低，板才被往下压。</strong></p>
          <p>所以问题变成：哪里的压强低，哪里的高？跟着一小团空气走，对它用牛顿第二定律。</p>
        </Block>
        <Block id="along" title="沿着流线：快的地方压强低">
          <Step kind="derive">这一小段截面积 {m`\vS`}、长 {m`\mathrm dx`}，质量是 {m`\vra\vS\,\mathrm dx`}。后面推它的力是 {m`\vP\vS`}，前面顶它的是 {m`(\vP+\mathrm d\vP)\vS`}，合力 {m`-\vS\,\mathrm d\vP`}。它走过 {m`\mathrm dx`} 要 {m`\mathrm dx/\vw`} 秒，速度变了 {m`\mathrm d\vw`}，所以加速度是 {m`\vw\,\mathrm d\vw/\mathrm dx`}：</Step>
          {d`-\vS\,\mathrm d\vP = \vra\vS\,\mathrm dx\cdot\vw\,\frac{\mathrm d\vw}{\mathrm dx} \qquad\Rightarrow\;\; \mathrm d\vP = -\vra\,\vw\,\mathrm d\vw`}
          <Eq id="along" />
          <p>这就是伯努利方程。它没有说“快”造成了“压强低”，也没有说反过来，它说的是同一件事：空气要变快，前面的压强就必须比后面低。</p>
        </Block>
        <Block id="across" title="横着流线：弯的外侧压强高">
          <Step kind="derive">空气要拐弯，和车拐弯一样，要有指向圆心的力。还是这一小团，沿半径方向厚 {m`\mathrm d\vrc`}，加速度 {m`\vw^2/\vrc`}，只能由外侧和内侧的压强差来给：</Step>
          <Eq id="across" />
        </Block>
        <Block id="same" title="同一股空气，窄的地方快">
          <Step kind="derive">再加一条：空气不会凭空多出来。一股空气每秒流过每个截面的量都是 {m`\vra\vS\vw`}，密度不变，所以</Step>
          <Eq id="same" />
          <p>三条够用了。下面看车上的三个地方各用哪一条。</p>
        </Block>
      </Beside>

      <Beside id="parts" picture={<Pieces />} notes={[
        <>箭头是时速两百公里时，空气折算到前后两根轴上的力：{m`\vZf`} 和 {m`\vZr`}。</>,
        <>拿掉了两端的立板。流线按二维、无摩擦算，同一条线上相邻两点隔的时间一样。</>,
        <>蓝虚线是原始的角度，红的是抬高以后。抬高多少是示意，GT7 没有说每一格对应多少度。</>,
        <>从侧面看车头。四条线把流进车底的空气分成一样多的几份，挤得密的地方就快。</>,
        <>和实验室里是同一片尾翼。</>,
      ]}>
        <Block id="where" big title="前唇、底板和尾翼">
          <p>红色的是能调的两件：车头下面伸出来的一片板叫<strong>前唇</strong>，车尾上面的叫<strong>尾翼</strong>。中间还有一件看不见的，是车底那块平的<strong>底板</strong>，它占的面积最大。</p>
          <p>调前后下压力，真车动的就是前唇和尾翼。</p>
        </Block>
        <Block id="wing" title="尾翼：让空气往上拐">
          <p>翼片下面鼓、后缘翘。空气贴着它走，只好跟着往上拐，圆心在上面。由 <R eq="across" />，离圆心越远压强越高：远处的压强都是大气压 {m`\vPz`}。从下面远处往上走到翼片的下表面，压强一路降低；从上面远处往下走到上表面，一路升高。<strong>下面低、上面高，翼片就被往下压。</strong></p>
          <p>再由 <R eq="along" />，下面的空气比远处快，上面的慢。图上最靠近翼片的两条线，下面的最快时快 <V id="under" />，上面的最慢时慢 <V id="over" />。</p>
        </Block>
        <Block id="tilt" title="抬高后缘，压得更狠">
          <p>后缘再抬高一点，空气被推得更往上，拐得更急，压强差更大。反过来看也一样：翼片把空气往上推，空气就把翼片往下推。</p>
          <p>看线上的点：同时出发的空气，从下面走的先到后缘，上面的一直没有追上。所以“上下两股要同时到，下面路长所以快”这个常见的说法是错的。</p>
        </Block>
        <Block id="floor" title="车底：不靠拐弯，靠挤">
          <p>流进车底的那股空气，在前唇下面被压成一条窄缝。由 <R eq="same" />，窄的地方快；由 <R eq="along" />，快的地方压强低。</p>
          <p>前唇往前伸，这块低压上面就多出一截板；它的上表面顶着迎面撞来的空气，压强又偏高，两面都往下。</p>
        </Block>
        <Block id="shape" title="尾翼为什么长这样">
          <p>形状里的几处讲究，现在都有了理由。</p>
          <ul>
            <li><strong>倒着装、下面鼓</strong>：要空气往上拐。</li>
            <li><strong>两端有立板</strong>：上面压强高、下面低，空气会从两端绕过去把差抹平，立板挡住它。</li>
            <li><strong>支架像鹅颈，从上面吊着</strong>：下表面出的力最多，那里不能有东西挡着。</li>
          </ul>
        </Block>
      </Beside>

      <Beside id="slot" picture={<Slot />} notes={[
        <>{m`\vH`} 从地面量到底板，{m`\vHe`} 从地面量到车尾翘起处的底板，{m`\vLu`} 是窄的那一段的长度，单位都是 m。上下画高了。</>,
        <>{m`\vCf`} 是每平方米底板拖住空气的力，除以 {m`\tfrac12\vra\vw^2`}，没有单位。箭头是空气受到的力，和流动方向相反。</>,
        <>{m`\vHb`} 是合起来最小的那个高度，也从地面量起。横轴用毫米。</>,
      ]}>
        <Block id="ideal" big title="离地越近越好吗">
          <p>把车底看成一条横着的缝，算一算它能有多快。</p>
          <Step kind="approx">车尾的底板往上翘，空气出来的地方高 {m`\vHe`}，外面已经是大气压。先不算摩擦。<R eq="along" /> 说，出口的压强和远处一样，速度就也和远处一样，是 {m`\vv`}。由 <R eq="same" />，窄处是 {m`\vw = \vv\,\vHe/\vH`}。缝窄一半，快一倍。</Step>
          <p><strong>车尾翘得多高，决定了车底能抽过多少空气</strong>，这是后面那段往上翘的底板（扩散器）的用处。</p>
        </Block>
        <Block id="friction" title="少算的是摩擦">
          <Step kind="approx">照这样，{m`\vH`} 趋近零时会吸得无限紧。少算的是摩擦。空气擦着底板流过，每平方米被拖住 {m`\vCf\cdot\tfrac12\vra\vw^2`}。每米宽的底板，窄的一段长 {m`\vLu`}，这个力要由截面积 {m`\vH`} 上的压强差来克服，所以 <R eq="along" /> 的那个和，走完这一段会少掉 {m`\tfrac12\vra\vw^2\,\vCf\vLu/\vH`}。缝越窄，少得越多。出口的速度是 {m`\vw\vH/\vHe`}，把进来和出去连起来：</Step>
          {d`\tfrac12\vra\vv^2 = \tfrac12\vra\left(\vw\frac{\vH}{\vHe}\right)^2 + \tfrac12\vra\vw^2\,\frac{\vCf\vLu}{\vH}`}
          <Eq id="throat" />
        </Block>
        <Block id="best" title="有一个最好的高度">
          <Again eq="throat" />
          <Step kind="derive">分母的两项一个随 {m`\vH`} 变大，一个变小，加起来有一个最小值。求导，令 {m`2\vH/\vHe^2 = \vCf\vLu/\vH^2`}：</Step>
          <Eq id="best" />
          <Checks>
            <li>单位：{m`(\mathrm{m\cdot m^2})^{1/3} = \mathrm m`}。没有摩擦（{m`\vCf = 0`}），最好的高度是零，回到理想空气。</li>
            <li>取 {m`\vCf = 0.004`}、{m`\vLu = 2\,\mathrm m`}、{m`\vHe = 0.12\,\mathrm m`}，得 <V id="gap" />。三个数都是假设的，可是它们只进立方根：都往小取或者都往大取，结果也只在 <V id="gapLow" /> 到 <V id="gapHigh" /> 之间。</li>
          </Checks>
        </Block>
      </Beside>
      <Explore id="throat" code={SLOT} controls={<GapKnob />} reads={<GapReads />} notes={<>
        <p>两边松下来的原因不同。高了，缝宽，空气不用挤就过去了；低了，<R eq="throat" /> 里摩擦的一项涨上来，空气根本跑不快。</p>
        <p>这是一条缝的模型，只说明为什么有一个最好的高度。原始取车停着时前轴处底板的高度。整辆车是多少，后面再看测出来的。</p>
      </>}><Throat /></Explore>

      <Beside id="measure" picture={<Measure />} notes={[
        <>{m`\vA`} 是称出来的力除以 {m`\tfrac12\vra\vv^2`}，单位 m²，前后轴分开，各是一整根轴的。方块就画成这么大，和车同一个比例，不是车上的哪一块板。</>,
        <>{m`\vHf`} 和 {m`\vHr`} 在前后轴的正上方量，从地面到底板，单位 m；式子里用毫米。按车跑着时的高度算，图里画的是停着时。{m`\vet`} 从零到一，没有单位。</>,
        <>白点是最好的高度，空心圈是车停着时的高度。白线只动前面，灰线只动后面，另一头都放在最好处。最淡的虚线是前面那一条缝。</>,
      ]}>
        <Block id="down" big title="一共压多少">
          <Step kind="fit">上面每一个压强差都是 {m`\tfrac12\vra\vv^2`} 乘一个只看形状的数。压强差乘面积是力，所以把形状和面积的影响合成一个数 {m`\vA`}，叫<strong>下压力面积</strong>，按前后轴分开：</Step>
          <Eq id="down" />
          <p>和车速的平方成正比，是推出来的；{m`\vA`} 有多大推不出来，要靠风洞或者仿真。这辆车跑起来大约是 <V id="A" />。</p>
          <p>这个数的可信度低：它来自另一辆中置发动机赛车的仿真，原文只算了半辆车，又没有写清结果是半辆还是整辆，这里是按最高车速反推出“应当乘二”的。如果它其实小两成，这一页的方向都不变，空气带来的变化大约也小两成。</p>
        </Block>
        <Block id="height" title="车高改总量，也改前后怎么分">
          <Step kind="fit">{m`\vA`} 又随底板的高度变。实验室用一个最简单的“中间高、两边低”的式子，在每根轴处各看一次离最好的高度有多远；前轴分到的一份 {m`\vet = \vAf/(\vAf+\vAr)`}，按直线变：</Step>
          <Eq id="height" />
          <p>第一行：前面偏开 <V id="halfF" /> 才会少一半。第二行：车头低、车尾高，下压力往前移。</p>
          <p>最好的高度、前面的宽窄和前后分配取自手册和仿真，后面的宽窄是假设。</p>
        </Block>
        <Block id="tested" title="真车也有最好的高度，只是平缓得多">
          <p>几辆同类赛车的模拟器手册给出的最佳高度，平均是前 <V id="bestF" />、后 <V id="bestR" />。和算出来的同一个量级，说明道理没有找错。</p>
          <p>但也只到量级为止：真的空气还会从两侧漏进来，会在翘得太急的地方脱开，一条缝的模型都没有算。实际的下降也平缓得多，因为测的是整辆车，尾翼和车身不怎么管底板多高。<strong>从这里起，理论只告诉我们形状，数要靠测。</strong></p>
          <p>车停着时用掉最好情况的 <V id="stand" />，跑快了会自己沉下去，到更好的高度。该把车调多高，<P id="height" />再讲。</p>
        </Block>
      </Beside>
      <Explore id="press" code={AREAS} controls={<SpeedKnob />} reads={<SpeedReads />} notes={<>
        <p>车速加倍，大约四倍；车身被压低，略多一点。时速两百公里时前轴多压 <V id="Zf" />，后轴 <V id="Zr" />，合起来是车重的 <V id="part" />，抓地却只多 <V id="grip" />：压得越重，每一牛换来的越少。这时 {m`\vzr`} 是 {m`\vzf`} 的 <V id="ratio" /> 倍。</p>
        <p>要压得和车一样重，得开到 <V id="ceiling" />，它最高只有 <V id="top" />。就算开得到，把路翻过来车也贴不住：向上的力刚好抵掉重量，轮子上不剩压力，也就没有抓地去推车顶住风，车一慢就掉。</p>
      </>}><Press /></Explore>

      <Beside id="limit" picture={<Limit />} notes={[
        <>{m`\vR`} 从弯心量到车，单位 m。{m`\vv`} 的箭头按快慢画。长条满格是整车的重量，白的是空气多压的。</>,
        <>灰线没有空气，白实线加上下压力，都是小模型。白点线和三个白点是完整计算，把别的几件事也算进来了；空心圈是关掉下压力。</>,
      ]}>
        <Block id="radius" big title="弯越大，帮得越多">
          <Step kind="derive">过弯时车速不是随便定的：半径 {m`\vR`}、横向 {m`\vn`} 个 g，就有 {m`\vv^2 = \vn\vg\vR`}。代进 <R eq="down" />，除以 {m`\vW`}：</Step>
          <Eq id="radius" />
          <p>同样是一个 g，弯越大，车速越高，空气越用力。再代回 <R eq="press" />，右边也有了 {m`\vn`}：跑得快，压得重，又能跑得更快。</p>
          <Checks>
            <li>单位：{m`\mathrm{(kg/m^3)\cdot m^2\cdot(m/s^2)\cdot m/N}`}，没有单位。</li>
            <li>半径趋近零：没有空气什么事，低速弯就是这样。</li>
          </Checks>
        </Block>
        <Block id="limit" title="慢弯里几乎白装，快弯里多出两成">
          <table className="values"><thead><tr><th scope="col">最多几个 g</th><th scope="col">慢弯 20 m</th><th scope="col">中速弯 55 m</th><th scope="col">快弯 130 m</th></tr></thead><tbody>
            <tr><th scope="row">有下压力</th><td><V id="limSlow" /></td><td><V id="limMid" /></td><td><V id="limFast" /></td></tr>
            <tr><th scope="row">关掉下压力</th><td><V id="bareSlow" /></td><td><V id="bareMid" /></td><td><V id="bareFast" /></td></tr>
          </tbody></table>
          <p>表里是完整计算的极限。<strong>同样的空气套件，慢弯里几乎白装，快弯里多出两成。</strong>第二行从慢弯到快弯也高了一点，那不是空气，是<P id="diff" />的差速器在慢弯里拖住了车头。</p>
          <p>如果摩擦系数不随载荷下降，也不算载荷转移，那么 {m`\vn = \vmu(1+\vz)`}。{m`\vz`} 又和 {m`\vn`} 成正比，半径到 <V id="endless" /> 时，抓地和要出的力一起涨，再快也不会滑。橡胶扣掉的那一项让真车到不了，极限总还是有的。</p>
        </Block>
      </Beside>

      <Beside id="even" picture={<Even />} notes={[<>两条都是整车的，满格是一整辆车的重量、一整辆车的下压力。{m`\vzf`} 和 {m`\vzr`} 各除以自己那根轴的重量，没有单位。</>]}>
        <Block id="even" big title="快弯里哪一头先滑">
          <Step kind="approx">空气给两根轴各加了一份，谁得到的帮助大，谁就撑得更久。由 <R eq="press" />，一根轴的极限主要跟着 {m`\va(1+\vz)`} 走，两根轴的 {m`\va`} 一样。所以要比的不是 {m`\vZf`} 和 {m`\vZr`}，而是 {m`\vzf`} 和 {m`\vzr`}。空气不改变平衡的条件，近似是：</Step>
          <Eq id="even" />
          <p><strong>拿下压力的前后比，去和重量的前后比对照。前轴分到的下压力比它分到的重量少，车越快越推头；多出不少，就越快越甩尾。</strong>不需要知道下压力一共多大，所以换一辆车也能用。</p>
          <p>空气把下压力的 <V id="frontPart" /> 给了前轴，可前轴压着车重的 <V id="frontWeight" />，应当往推头走。要让两根轴多压得一样多，前面得加到 <V id="even" />。</p>
          <Aside title="旁证：这句话准不准">
            <p>中速弯里，小模型加上空气，平衡变 <V id="smallBy" /> 点；完整计算只打开这一件事，是 <V id="realBy" /> 点。两边只有车高不同：完整计算这时把弹簧当成硬的，车身不会被压低，小模型按压低以后的高度算。按<P id="again" />那张图的次序，在别的几件事之后才打开，它是 <V id="ladderBy" /> 点。</p>
            <p>在完整计算里先把阻力关掉，前下压力加到 <V id="even" />：空气让快弯的平衡动的，从 <V id="stockFast" /> 点减到 <V id="evenFast" /> 点。剩下的来自没有算的两样：车更快，左右搬得更多，前轴分走的那份大，亏得也多；过弯时前轮斜着，把车往后拖，车头抬起一点，车尾坐下一点，下压力又往后挪。</p>
          </Aside>
        </Block>
      </Beside>

      <Beside id="price" picture={<Price />} notes={[<>{m`\vS`} 迎着风量，单位 m²。{m`u_y`} 是这股空气多出来的往上的速度，原来是零。{m`\vZ`} 往下是正，{m`\vFd`} 往后是正，单位 N。{m`\vAd`} 是 {m`\vFd`} 除以 {m`\tfrac12\vra\vv^2`}，单位 m²。</>]}>
        <Block id="price" big title="空气要收两次钱：第一次在直道上">
          <Step kind="approx">尾翼每秒把一股空气往上推，截面积 {m`\vS`}，每秒流过的质量是 {m`\vra\vS\vv`}。它得到向上的速度 {m`u_y`}，车就得到向下的力 {m`\vZ = \vra\vS\vv\,u_y`}。这股空气原来没有向上的动能，现在每秒多出 {m`\tfrac12\vra\vS\vv\,u_y^2`}，只能由车来付：阻力乘车速就是每秒做的功。两边消去 {m`u_y`}：</Step>
          <Eq id="price" />
          <p>下压力加倍，这部分阻力变四倍；一次推动的空气越多，越便宜，所以尾翼要做得宽。每多一平方米下压力面积，多付 {m`\mathrm d\vAd/\mathrm d\vA = \vA/2\vS`}。</p>
          <p>实验室的后面用 {m`${q("dragR")}`}，由一辆房车赛车的仿真推断，反推出来 {m`\vS`} 约 <V id="spread" />，和一辆车的正面差不多大，说得通。前唇的代价没有数据，假设只有零点一。车身本来的阻力面积是 <V id="Ad" />，也是推断。</p>
        </Block>
      </Beside>

      <Beside id="both" picture={<Both />} notes={[
        <>圆是后轴的抓地：往前和侧向合起来不能超出它。往前推的一份画大了，才看得见扣掉多少。</>,
        <>完整计算，每次多打开一样。横的位置是平衡，正是车头先滑，负是车尾先滑；箭头是这一样把它推了多远，单位是百分点。</>,
      ]}>
        <Block id="pays" big title="第二次在弯里，全由后轴付">
          <p>这一次容易忘。快弯开到极限时，空气往后拖 <V id="dragN" />，要保持车速，后轮就得一直往前推。</p>
          <p>由<P id="tyre" />的 <R eq="tyre/push" /> 和 <R eq="tyre/rear" />，往前推掉的一份要从侧面扣。<strong>这笔钱全由后轴出</strong>，所以阻力总是把车往甩尾推。</p>
        </Block>
        <Block id="both" title="下压力往推头推，阻力往甩尾推">
          <p>弯越快，两样都越凶，可是一直差不多抵消：中速弯是 <V id="downMid" /> 和 <V id="dragMid" /> 点，快弯是 <V id="stockFast" /> 和 <V id="dragFast" /> 点。</p>
          <p>这辆车从慢弯到快弯，平衡从 <V id="BSlow" /> 走到 <V id="BFast" />：<strong>越快越往甩尾走</strong>。可是按这辆车的数，到了快弯，先用满的还是前轴，车没有真的变成甩尾。</p>
          <p>没有空气时它也这样走，从 <V id="noneSlow" /> 到 <V id="noneFast" />。主要是<P id="diff" />的差速器：慢弯里拖住车头，快弯里反过来帮着车头往里转。空气都在，只拆掉差速器，三个弯的平衡就只差 <V id="openApart" />。</p>
        </Block>
      </Beside>
      <Explore id="split" code={MODEL} controls={<SplitKnobs />} reads={<SplitReads />} notes={<>
        <p>前面加一成，快弯就快了，先滑的还是前轴，直道也没丢多少。加到 <V id="even" />，两根轴多压得一样多，平衡走到 <V id="evenB" />，后轴已经先到头：下压力那一份几乎不推了，可是阻力还在。<strong>后轴要多得一些帮助，才付得起推车的那一份。</strong></p>
        <p>只加后面，车更稳，快弯却更慢，直道也太慢。两头一起加，快弯快了，平衡不动，直道不够。</p>
      </>}><Split /></Explore>

      <Beside id="use" picture={<Use />} notes={[<>每一列的蓝虚线是原始，红的是变了多少。平衡从零量起，正是车头先滑，负是车尾先滑；零在灰虚线上。车速的单位是 km/h。</>]}>
        <Block id="use" big title="动哪一头">
          <p>先看毛病出在哪里。<strong>慢弯也有，就别动空力</strong>，去找防倾杆、弹簧和差速器。慢弯正常，越快越偏，才轮到它：</p>
          <ul>
            <li><strong>想让快弯更快，帮先滑的那一头</strong>。按这辆车的数，那是前轴：前下压力加到 <V id="even" />，快弯从 <V id="limFast" /> g 涨到 <V id="evenLim" /> g。前面的阻力代价小，直道只慢一点。</li>
            <li><strong>帮到两头一起滑，就到头了</strong>。再加到 140%，极限没有再涨，只多了甩尾。踩着油门出弯，先滑的本来就是后轴，前面加得越多越容易甩。</li>
            <li><strong>快弯里车尾甩</strong>：加后下压力，车就稳。代价是直道慢一截；这辆车先滑的不是后轴，车尾被压低，前轴分到的还少了，快弯的极限也低一点。先滑的真是后轴，才会又稳又快。</li>
            <li><strong>快弯里车头推</strong>：加前下压力，或者减后下压力。这辆车后面减到 80%，快弯的极限几乎不变，平衡差不多到零，直道还快一截。</li>
            <li><strong>整条赛道都是快弯</strong>：前后一起加，极限涨得最多，直道也丢得最多。慢弯里几乎没有好处，所以长直道加慢弯的赛道正相反。</li>
          </ul>
        </Block>
      </Beside>

      <Block id="rule" big title="带走一条规则">
        <p><strong>毛病只在快弯里有，先找空气；慢弯里也有，找别处。</strong>下压力按车速的平方涨，动它，慢弯几乎不变；弹簧和防倾杆怎么分载荷，却和车速没有关系。动了空气还不够，再看<P id="diff" />的差速器，它也跟着弯的急缓变。</p>
        <p><strong>要稳，加后面；要快，帮先滑的那一头，两头差不多一起滑就停。</strong>这是两个问题，答案常常不在同一头。</p>
        <p>换一辆没见过的车，问两句：前轴分到的下压力，比它分到的重量多还是少？推车的是哪根轴？第一句说下压力往哪边推，第二句说阻力往哪边推。前驱车的阻力由前轮来付，第二句就要反过来。这一句是照道理推的，实验室里只有后驱车，没有算过。</p>
        <p>什么时候它不灵：慢弯里没有风；底板已经低到最好的高度以下，或者碰了地，再压只会更糟；轮子已经压得很重时，多压的每一牛都换得更少。</p>
        <p>这里的百分数以这辆参考车的原始设定为一百，60 到 140 的范围是实验室定的。GT7 给每辆车的是它自己的一组数，没有说单位，也没有公布一格是多少牛，前后两个数能不能直接相除也没有在游戏里核对过。方向可以带走，数字不要带走。</p>
      </Block>
      <Block id="owed" title="还欠着的">
        <p>这一章替小模型补上了“下压力”这一格，用的还是<P id="whole" />那五项，只换了每根轴压着多少。没有算的有这些：</p>
        <ul>
          <li>底板该离地多高、前后各多高。<R eq="best" /> 说了为什么有一个最好的高度，怎么调见<P id="height" />；</li>
          <li>刹车点头时，车头更低，下压力会一下子往前跑。完整计算里有这件事，这一页说的都是稳稳地过弯，带着刹车入弯见<P id="brake" />；</li>
          <li>跟在别的车后面，风已经乱了，下压力会少。侧着滑的时候也会变。实验室都没有算。</li>
        </ul>
      </Block>
    </>
  );
}
