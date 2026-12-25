import { codeOf } from "../../kit/code.ts" with { type: "macro" };
import { kit } from "../../kit/kit.tsx";
import { Checks, Sec, Step } from "../../kit/Prose.tsx";
import { Both, Flow, Limit, Pieces, Press, Split, Throat } from "./figures.tsx";

const { m, d, q, quote, V, Eq, R, P, Figure, Experiment } = kit("air");

/** 每个实验背后正在跑的代码 */
const AREAS = codeOf("learn/chapters/air/floor.ts", "nearness", "downAreas"), MODEL = codeOf("learn/chapters/air/model.ts", "term", "without", "left");

export default function Air() {
  return (
    <>
      <p className="lead"><P id="arb" />的零件不产生抓地，只决定两头各亏多少。想要更多的抓地，就得把轮子压得更重。可是压得更重的东西，自己也要跟着拐弯。</p>
      <p>能不能只加压力，不加质量？<P id="whole" />说过，碰得到车的只有地面和空气。地面是被压的一方，剩下的只有空气。这一页先看清楚这样做值不值，再从牛顿定律弄明白空气凭什么压得住车，最后算它要收多少钱。</p>

      <Sec title="加重量没有用，加压力才有用">
        <Step kind="derive">一根轴自己重 {m`\vW`}，外面再有一个力 {m`\vZ`} 把它往下压。轮子压着 {m`\vW+\vZ`}，抓地照这个数算；要跟着拐弯的质量没有变，要出的侧向力还是 {m`\vn\vW`}（<R eq="whole/demand" />）。把 <R eq="whole/axle" /> 里的 {m`\vW`} 换成 {m`\vW+\vZ`}，让两边相等，再除以 {m`\vW`}：</Step>
        <Eq id="press" />
        <p>{m`\vz`} 是外面多压的占自己重量的几成。左右搬多少载荷没有变，因为 <R eq="whole/transfer" /> 里只有质量，没有 {m`\vZ`}。</p>
        <p>右边第一项随 {m`\vz`} 按比例长大，第二项是橡胶扣掉的，长得更快，但是小得多。所以 {m`\vz`} 越大，{m`\vn`} 越大，只是越往后越不划算。</p>
        <Checks>
          <li>单位：{m`\vb\vW`} 是 {m`\mathrm N^{-1}\cdot\mathrm N`}，没有单位；{m`\vz`} 也没有。</li>
          <li>{m`\vZ = 0`}：回到 <R eq="whole/limit" />。</li>
          <li>如果多出来的是真的重量，左边也要乘 {m`1+\vz`}，消掉以后只剩橡胶多扣的那一份。小模型里装上 <V id="part" /> 的铁块，极限从 <V id="mass" /> g 掉到 <V id="more" /> g。<strong>所以赛车一边拼命减重，一边拼命让空气往下压。</strong></li>
        </Checks>
      </Sec>

      <Sec title="空气怎么推东西">
        <p>坐在车上看，车不动，空气以车速 {m`\vv`} 迎面过来。先写下假设：气流稳定，每一处的快慢不随时间变；空气不可压缩；先不算摩擦。第二条在这里很准：<V id="mach250" /> 时，空气的密度只会变 <V id="mach" /> 左右。</p>
        <p>空气对车身没有别的办法，只能用压强推。所以问题变成：哪里的压强低，哪里的高？跟着一小团空气走，对它用牛顿第二定律。</p>
        <Figure id="flow" note="白色箭头是压强推这一小团空气的方向，长的一边推得重。"><Flow /></Figure>
        <Step kind="derive"><b>沿着流线。</b>这一小段截面积 {m`\vS`}、长 {m`\mathrm dx`}，质量是 {m`\vra\vS\,\mathrm dx`}。后面推它的力是 {m`\vP\vS`}，前面顶它的是 {m`(\vP+\mathrm d\vP)\vS`}，合力 {m`-\vS\,\mathrm d\vP`}。它走过 {m`\mathrm dx`} 要 {m`\mathrm dx/\vw`} 秒，速度变了 {m`\mathrm d\vw`}，所以加速度是 {m`\vw\,\mathrm d\vw/\mathrm dx`}：</Step>
        {d`-\vS\,\mathrm d\vP = \vra\vS\,\mathrm dx\cdot\vw\,\frac{\mathrm d\vw}{\mathrm dx} \qquad\Rightarrow\;\; \mathrm d\vP = -\vra\,\vw\,\mathrm d\vw`}
        <Eq id="along" />
        <p>这就是伯努利方程。它没有说“快”造成了“压强低”，也没有说反过来，它说的是同一件事：空气要变快，前面的压强就必须比后面低。</p>
        <Step kind="derive"><b>横着流线。</b>空气要拐弯，和车拐弯一样，要有指向圆心的力。还是这一小团，沿半径方向厚 {m`\mathrm d\vrc`}，加速度 {m`\vw^2/\vrc`}，只能由外侧和内侧的压强差来给：</Step>
        <Eq id="across" />
        <Step kind="derive">再加一条：空气不会凭空多出来。一股空气每秒流过每个截面的量都是 {m`\vra\vS\vw`}，密度不变，所以</Step>
        <Eq id="same" />
        <p>够用了。下面看车上的三个地方各用哪一条。</p>
      </Sec>

      <Sec title="前唇、底板和尾翼">
        <Pieces>{{
          where: <p>红色的是能调的两件：车头下面伸出来的一片板叫<strong>前唇</strong>，车尾上面的叫<strong>尾翼</strong>。中间还有一件看不见的，是车底那块平的<strong>底板</strong>，它占的面积最大。调前后下压力，真车动的就是前唇和尾翼。</p>,
          wing: <p>翼片下面鼓、后缘翘。空气贴着它走，只好跟着往上拐，圆心在上面。由 <R eq="across" />，离圆心越远压强越高：远处的压强都是大气压 {m`\vPz`}。从下面远处往上走到翼片的下表面，压强一路降低；从上面远处往下走到上表面，一路升高。<strong>下面低、上面高，翼片就被往下压。</strong>再由 <R eq="along" />，下面的空气比远处快，上面的慢。图上最靠近翼片的两条线，下面的最快时快 <V id="under" />，上面的最慢时慢 <V id="over" />。</p>,
          tilt: <p>后缘再抬高一点，空气被推得更往上，拐得更急，压强差更大。反过来看也一样：翼片把空气往上推，空气就把翼片往下推。看线上的点：同时出发的空气，从下面走的先到后缘，上面的一直没有追上。所以“上下两股要同时到，下面路长所以快”这个常见的说法是错的。</p>,
          floor: <p>车底不靠拐弯，靠挤。流进车底的那股空气，在前唇下面被压成一条窄缝。由 <R eq="same" />，窄的地方快；由 <R eq="along" />，快的地方压强低。前唇往前伸，这块低压上面就多出一截板；它的上表面顶着迎面撞来的空气，压强又偏高，两面都往下。</p>,
        }}</Pieces>
        <p>形状里的几处讲究，现在都有了理由。尾翼为什么倒着装、下面鼓：要空气往上拐。为什么两端有立板：上面压强高、下面低，空气会从两端绕过去把差抹平，立板挡住它。支架为什么像鹅颈一样从上面吊着：下表面出的力最多，那里不能有东西挡着。</p>
      </Sec>

      <Sec title="离地越近越好吗">
        <p>把车底看成一条横着的缝，算一算它能有多快。</p>
        <Step kind="approx">车尾的底板往上翘，空气出来的地方高 {m`\vHe`}，外面已经是大气压。先不算摩擦。<R eq="along" /> 说，出口的压强和远处一样，速度就也和远处一样，是 {m`\vv`}。由 <R eq="same" />，窄处是 {m`\vw = \vv\,\vHe/\vH`}。缝窄一半，快一倍。<strong>车尾翘得多高，决定了车底能抽过多少空气</strong>，这是后面那段往上翘的底板（扩散器）的用处。</Step>
        <Step kind="approx">照这样，{m`\vH`} 趋近零时会吸得无限紧。少算的是摩擦。空气擦着底板流过，每平方米被拖住 {m`\vCf\cdot\tfrac12\vra\vw^2`}。每米宽的底板，窄的一段长 {m`\vLu`}，这个力要由截面积 {m`\vH`} 上的压强差来克服，所以 <R eq="along" /> 的那个和，走完这一段会少掉 {m`\tfrac12\vra\vw^2\,\vCf\vLu/\vH`}。缝越窄，少得越多。出口的速度是 {m`\vw\vH/\vHe`}，把进来和出去连起来：</Step>
        {d`\tfrac12\vra\vv^2 = \tfrac12\vra\left(\vw\frac{\vH}{\vHe}\right)^2 + \tfrac12\vra\vw^2\,\frac{\vCf\vLu}{\vH}`}
        <Eq id="throat" />
        <Step kind="derive">分母的两项一个随 {m`\vH`} 变大，一个变小，加起来有一个最小值。求导，令 {m`2\vH/\vHe^2 = \vCf\vLu/\vH^2`}：</Step>
        <Eq id="best" />
        <Figure id="throat" note="上面是车底的缝，下面是缝的高度和吸力。白点是算出来最紧的高度。灰线是整辆车测出来的，只改前面的高度。"><Throat /></Figure>
        <Checks>
          <li>单位：{m`(\mathrm{m\cdot m^2})^{1/3} = \mathrm m`}。</li>
          <li>没有摩擦（{m`\vCf = 0`}）：最好的高度是零，回到理想空气。</li>
          <li>取 {m`\vCf = 0.004`}、{m`\vLu = 2\,\mathrm m`}、{m`\vHe = 0.12\,\mathrm m`}，得 <V id="gap" />。三个数都是假设的，可是它们只进立方根：都往小取或者都往大取，结果也只在 <V id="gapLow" /> 到 <V id="gapHigh" /> 之间。</li>
        </Checks>
        <p>几辆同类赛车的模拟器手册给出的最佳高度，平均是前 <V id="bestF" />、后 <V id="bestR" />。同一个量级，说明道理没有找错。但也只到量级为止：真的空气还会从两侧漏进来，会在翘得太急的地方脱开，一条缝的模型都没有算。实际的下降也平缓得多，因为图上那条灰线是整辆车的，尾翼和车身不怎么管底板多高。<strong>从这里起，理论只告诉我们形状，数要靠测。</strong></p>
      </Sec>

      <Sec title="一共压多少">
        <Step kind="fit">上面每一个压强差都是 {m`\tfrac12\vra\vv^2`} 乘一个只看形状的数。压强差乘面积是力，所以把形状和面积的影响合成一个数 {m`\vA`}，叫<strong>下压力面积</strong>，按前后轴分开：</Step>
        <Eq id="down" />
        <p>和车速的平方成正比，是推出来的；{m`\vA`} 有多大推不出来，要靠风洞或者仿真。这辆车跑起来大约是 <V id="A" />。这个数的可信度低：它来自另一辆中置发动机赛车的仿真，原文只算了半辆车，又没有写清结果是半辆还是整辆，这里是按最高车速反推出“应当乘二”的。如果它其实小两成，这一页的方向都不变，空气带来的变化大约也小两成。</p>
        <Step kind="fit">{m`\vA`} 又随底板的高度变。实验室用一个最简单的“中间高、两边低”的式子，在每根轴处各看一次离最好的高度有多远；前轴分到的一份 {m`\vet = \vAf/(\vAf+\vAr)`}，按直线变：</Step>
        <Eq id="height" />
        <p>第一行：前面偏开 <V id="halfF" /> 才会少一半。第二行：车头低、车尾高，下压力往前移。最好的高度、前面的宽窄和前后分配取自手册和仿真，后面的宽窄是假设。车停着时用掉最好情况的 <V id="stand" />，跑快了会自己沉下去，到更好的高度。该把车调多高，<P id="height" />再讲。</p>
        <Checks>
          <li>停着不动，{m`\vZ = 0`}。车速加倍，大约四倍；再加上车身被压低，略多一点。</li>
          <li>时速两百公里时前轴多压 <V id="Zf" />，后轴 <V id="Zr" />，合起来是车重的 <V id="part" />。</li>
          <li>要让空气压得和车一样重，得开到 <V id="ceiling" />，它最高只有 <V id="top" />。就算开得到，把路翻过来车也贴不住：向上的力刚好抵掉重量，轮子上不剩压力，也就没有抓地去推车顶住风，车一慢就掉。</li>
        </Checks>
        <Experiment id="press" code={AREAS} ask={<>时速两百公里，轮子一共多压 <V id="part" />。抓地多几成？</>} options={["更多", `一样，${quote("part")}`, `少一点，${quote("grip")}`]} right={2}
          task={<>两根轴谁得到的帮助更大，要看各自多压了自己重量的几成。算出时速两百公里时，后轴的 {m`\vz`} 是前轴的几倍（保留两位小数）。</>}
          why={<><p>压得越重，每一牛换来的抓地越少，所以抓地只多 <V id="grip" />。</p><p>后轴的 {m`\vz`} 是前轴的 <V id="ratio" /> 倍。空气把下压力的 <V id="frontPart" /> 给了前轴，可前轴压着车重的 <V id="frontWeight" />，所以按自己的重量算，前轴分得少。要让两根轴多压得一样多，前面得加到 <V id="even" />。这个数先记住，后面的实验从它开始。</p></>}>
          <Press />
        </Experiment>
      </Sec>

      <Sec title="弯越大，帮得越多">
        <Step kind="derive">过弯时车速不是随便定的：半径 {m`\vR`}、横向 {m`\vn`} 个 g，就有 {m`\vv^2 = \vn\vg\vR`}。代进 <R eq="down" />，除以 {m`\vW`}：</Step>
        <Eq id="radius" />
        <p>同样是一个 g，弯越大，车速越高，空气越用力。再代回 <R eq="press" />，右边也有了 {m`\vn`}：跑得快，压得重，又能跑得更快。</p>
        <Checks>
          <li>单位：{m`\mathrm{(kg/m^3)\cdot m^2\cdot(m/s^2)\cdot m/N}`}，没有单位。</li>
          <li>半径趋近零：没有空气什么事，低速弯就是这样。</li>
          <li>如果摩擦系数不随载荷下降，也不算载荷转移，那么 {m`\vn = \vmu(1+\vz)`}。{m`\vz`} 又和 {m`\vn`} 成正比，半径到 <V id="endless" /> 时，抓地和要出的力一起涨，再快也不会滑。橡胶扣掉的那一项让真车到不了，极限总还是有的。</li>
        </Checks>
        <Figure id="limit" note="灰线没有空气，白实线加上下压力，都是小模型。白点线是完整计算，把别的几件事也算进来了。"><Limit /></Figure>
        <table className="values"><thead><tr><th scope="col">空气</th><th scope="col">慢弯 20 m</th><th scope="col">中速弯 55 m</th><th scope="col">快弯 130 m</th></tr></thead><tbody>
          <tr><th scope="row">有下压力</th><td><V id="limSlow" /> g</td><td><V id="limMid" /> g</td><td><V id="limFast" /> g</td></tr>
          <tr><th scope="row">关掉下压力</th><td><V id="bareSlow" /> g</td><td><V id="bareMid" /> g</td><td><V id="bareFast" /> g</td></tr>
        </tbody></table>
        <p>表里是完整计算的极限。<strong>同样的空气套件，慢弯里几乎白装，快弯里多出两成多。</strong></p>
      </Sec>

      <Sec title="快弯里哪一头先滑">
        <p>平衡看的是两根轴谁先用满。空气给两根轴各加了一份，谁得到的帮助大，谁就撑得更久。</p>
        <Step kind="approx">由 <R eq="press" />，一根轴的极限主要跟着 {m`\va(1+\vz)`} 走，两根轴的 {m`\va`} 一样。所以要比的不是 {m`\vZf`} 和 {m`\vZr`} 哪个大，而是 {m`\vzf`} 和 {m`\vzr`} 哪个大。空气不改变平衡的条件，近似是：</Step>
        <Eq id="even" />
        <p>记成一句话：<strong>拿下压力的前后比，去和重量的前后比对照。前轴分到的下压力比它分到的重量少，车越快越推头；多，就越快越甩尾。</strong>这句话不需要知道下压力一共多大，所以换一辆车也能用。</p>
        <p>这辆车前轴得到的偏少，应当往推头走。中速弯里，小模型加上空气，平衡变 <V id="smallBy" /> 点；完整计算只打开这一件事，是 <V id="realBy" /> 点。两边只有车高不同：完整计算这时把弹簧当成硬的，车身不会被压低，小模型按压低以后的高度算。弯越快压得越低，这点差别才看得出来。按<P id="again" />那张图的次序，在别的几件事之后才打开，它是 <V id="ladderBy" /> 点。</p>
        <p>再试试这句话准不准。在完整计算里先把空气阻力关掉，把前下压力加到 <V id="even" />：空气让快弯的平衡动的，从 <V id="stockFast" /> 点减到 <V id="evenFast" /> 点。几乎抵消了，剩下的一点来自推导里没有算的载荷转移：车更快，左右搬得更多，前轴分走的那份大，亏得也多。</p>
      </Sec>

      <Sec title="空气要收两次钱">
        <Step kind="approx">第一次收在直道上。尾翼每秒把一股空气往上推，截面积 {m`\vS`}，每秒流过的质量是 {m`\vra\vS\vv`}。它得到向上的速度 {m`u_y`}，车就得到向下的力 {m`\vZ = \vra\vS\vv\,u_y`}。这股空气原来没有向上的动能，现在每秒多出 {m`\tfrac12\vra\vS\vv\,u_y^2`}，只能由车来付：阻力乘车速就是每秒做的功。两边消去 {m`u_y`}：</Step>
        <Eq id="price" />
        <p>下压力加倍，这部分阻力变四倍；一次推动的空气越多，越便宜，所以尾翼要做得宽。每多一平方米下压力面积，多付 {m`\mathrm d\vAd/\mathrm d\vA = \vA/2\vS`}。实验室的后面用 {m`${q("dragR")}`}，由一辆房车赛车的仿真推断，反推出来 {m`\vS`} 约 <V id="spread" />，和一辆车的正面差不多大，说得通。前唇的代价没有数据，假设只有零点一。车身本来的阻力面积是 <V id="Ad" />，也是推断。</p>
        <p>第二次收在弯里，容易忘。快弯开到极限时，空气往后拖 <V id="dragN" />，要保持车速，后轮就得一直往前推。由<P id="tyre" />的 <R eq="tyre/push" /> 和 <R eq="tyre/rear" />，往前推掉的一份要从侧面扣。<strong>这笔钱全由后轴出</strong>，所以阻力总是把车往甩尾推。</p>
        <Figure id="both" note="完整计算，每次多打开一样。下压力往推头推，阻力往甩尾推。"><Both /></Figure>
        <p>中速弯里两样差不多正好抵消：<V id="downMid" /> 和 <V id="dragMid" />。快弯里阻力更凶，是 <V id="dragFast" />。所以这辆车从慢弯到快弯，平衡从 <V id="BSlow" /> 走到 <V id="BFast" />，越快越甩尾。（没有空气时它也有一点往这边走，那是<P id="diff" />的差速器在慢弯里拖住了车头。）</p>
        <Experiment id="split" code={MODEL} ask={<>你算出来，前下压力加到 <V id="even" />，两根轴多压得一样多。真的这样调，快弯和原始设定比会怎样？</>} options={["更稳，不偏了", "更偏转向不足", "更偏转向过度"]} right={2}
          task={<>前后下压力各调多少，才能同时做到三件事：快弯和中速弯的平衡相差不超过 1 个点；快弯的极限不比原始低；最高车速不低于 268 km/h。先想清楚哪一头该加，哪一头该减。</>}
          why={<><p>前面加到 <V id="even" />，快弯的平衡从 <V id="BFast" /> 走到 <V id="evenB" />。下压力那一份确实不推了，可是阻力还在，没有东西去顶它。<strong>后轴要多得一些帮助，才付得起推车的那一份。</strong></p><p>只减前面，平衡能稳住，快弯的极限会掉；只加后面，极限涨了，直道又太慢。前面减一点、后面加一点才三样都够，比如前 80%、后 120%。</p></>}>
          <Split />
        </Experiment>
      </Sec>

      <Sec title="坐进 GT7 里怎么用">
        <p>先看毛病出在哪里。<strong>慢弯也有，就别动空力</strong>，去找防倾杆、弹簧和差速器。慢弯正常，越快越偏，才轮到它：</p>
        <ul>
          <li><strong>快弯里车尾甩</strong>：加后下压力。先滑的是后轴，帮了它，平衡和极限一起变好，代价是直道慢一截。不想丢直道，就减前下压力，代价是快弯的极限低一点。</li>
          <li><strong>快弯里车头推</strong>：反过来，加前下压力，或者减后下压力。前面的阻力代价小，先加前面。</li>
          <li><strong>加在没有先滑的那一头，快不了</strong>。这辆车快弯里先滑的是后轴，前面加到 140%，极限没有涨，只多了甩尾。</li>
          <li><strong>整条赛道都是快弯</strong>：前后一起加，极限涨得最多，直道也丢得最多。慢弯里几乎没有好处，所以长直道加慢弯的赛道正相反。</li>
        </ul>
        <table className="values"><thead><tr><th scope="col">下压力</th><th scope="col">快弯的平衡</th><th scope="col">快弯最多</th><th scope="col">最高车速</th></tr></thead><tbody>
          <tr><th scope="row">原始</th><td><V id="BFast" /></td><td><V id="limFast" /> g</td><td><V id="top" /></td></tr>
          <tr><th scope="row">后面加到 140%</th><td><V id="rearB" /></td><td><V id="rearLim" /> g</td><td><V id="rearTop" /></td></tr>
          <tr><th scope="row">前面减到 60%</th><td><V id="lessB" /></td><td><V id="lessLim" /> g</td><td><V id="lessTop" /></td></tr>
          <tr><th scope="row">前面加到 140%</th><td><V id="noseB" /></td><td><V id="noseLim" /> g</td><td><V id="noseTop" /></td></tr>
          <tr><th scope="row">前后都到 140%</th><td><V id="bothB" /></td><td><V id="bothLim" /> g</td><td><V id="bothTop" /></td></tr>
        </tbody></table>
        <p>什么时候它不灵：慢弯里没有风；底板已经低到最好的高度以下，或者碰了地，再压只会更糟；轮子已经压得很重时，多压的每一牛都换得更少。</p>
        <p>这里的百分数以这辆参考车的原始设定为一百，60 到 140 的范围是实验室定的。GT7 给每辆车的是它自己的一组数，没有说单位，也没有公布一格是多少牛，前后两个数能不能直接相除也没有在游戏里核对过。方向可以带走，数字不要带走。</p>
        <p>换一辆没见过的车，问两句：前轴分到的下压力，比它分到的重量多还是少？推车的是哪根轴？第一句说下压力往哪边推，第二句说阻力往哪边推。前驱车的阻力由前轮来付，第二句就要反过来。这一句是照道理推的，实验室里只有后驱车，没有算过。</p>
      </Sec>

      <Sec title="带走一条规则">
        <p><strong>毛病只在快弯里有，先找空气；慢弯里也有，找别处。</strong>下压力按车速的平方涨，动它，慢弯几乎不变；弹簧和防倾杆怎么分载荷，却和车速没有关系。动了空气还不够，再看<P id="diff" />的差速器，它也跟着弯的急缓变。</p>
        <p><strong>还欠着的。</strong>这一章替小模型补上了“下压力”这一格，用的还是<P id="whole" />那五项，只换了每根轴压着多少。没有算的有这些：</p>
        <ul>
          <li>底板该离地多高、前后各多高。<R eq="best" /> 说了为什么有一个最好的高度，怎么调见<P id="height" />；</li>
          <li>刹车点头时，车头更低，下压力会一下子往前跑。完整计算里有这件事，这一页说的都是稳稳地过弯，带着刹车入弯见<P id="brake" />；</li>
          <li>跟在别的车后面，风已经乱了，下压力会少。侧着滑的时候也会变。实验室都没有算。</li>
        </ul>
      </Sec>
    </>
  );
}
