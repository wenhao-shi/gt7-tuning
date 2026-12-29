import { codeOf } from "../../kit/code.ts" with { type: "macro" };
import { kit } from "../../kit/kit.tsx";
import { Aside, Checks, Step } from "../../kit/Prose.tsx";
import { Bench, BenchKnob, BenchReads, Curves, CutKnob, Cylinder, Drag, Edge, EdgeKnobs, EdgeReads, Even, Fair, Gears, Hole, Left, Leg, Map2, Meet, Pull, PullKnob, PullReads, Race, Rear, Six, Time, Top, TopReads, Trade, TradeKnob, TradeReads, Triangle, TwoGears, Ways, Zones } from "./figures.tsx";

const { m, d, q, quote, V, Eq, R, P, Again, Beside, Block, Explore } = kit("power");

/** 每个实验背后正在跑的代码 */
const PULL = codeOf("learn/chapters/power/engine.ts", "powerAt"), TOP = codeOf("learn/chapters/power/model.ts", "topOf"), EDGE = codeOf("learn/chapters/power/model.ts", "hookAt", "edgeAt"), BENCH = codeOf("parts/engine/law.ts", "powerCurve"), TRADE = codeOf("learn/chapters/power/model.ts", "legTime", "dash", "costOf");

export default function Power() {
  return (
    <>
      <p className="lead">介绍一台发动机总要报两个数。这辆车的是：最大扭矩 <V id="torque" />，最大功率 <V id="power" />。推着车往前走的，到底是哪一个？</p>
      <p>这一页先回答它，再问一句：既然一直踩着油门，是什么让车不能一直加速下去？拦路的有三样，低速时是后轮，高速时是空气，从头到尾都在的是车自己的质量。知道此刻被哪一样拦着，就知道减功率和加配重哪个亏得少。</p>

      <Beside id="cylinder" picture={<Cylinder />} notes={[
        <>{m`\vM`}：发动机拧曲轴的力矩，绕曲轴的轴线，顺着转的方向为正，单位 N·m，说的是一个循环里的平均。{m`\vma`} 是全部气缸加起来的。起伏的样子是示意。</>,
        <>{m`\vom`}：曲轴每秒转过多少弧度，停着是 0，单位 rad/s；一圈是 2π。{m`\vmd`}：一秒里吸进的全部空气，单位 kg/s。{m`\vP`} 的单位是 W。</>,
      ]}>
        <Block id="cycle" big title="扭矩：每一口空气换来的">
          <p>发动机烧汽油，推活塞，活塞再推着<strong>曲轴</strong>转。它拧曲轴的力矩叫<strong>扭矩</strong>，记作 {m`\vM`}。每个气缸按“吸气、压缩、燃烧、排气”循环，走完一遍，曲轴正好转两圈。</p>
          <Step kind="derive">力矩做的功是力矩乘转过的角度。一个循环转 {m`4\pi`} 弧度，把忽大忽小的力矩取平均，做的功就是 {m`4\pi\vM`}。</Step>
          <Step kind="fit">汽油要有氧气才能烧，所以一个循环能放出多少热，由这一口吸进多少空气 {m`\vma`} 决定。热里有几成变成功，是测出来的。合成一个数 {m`\vw`}，每公斤空气换来多少功：</Step>
          <Eq id="cycle" />
          <Checks>
            <li>量级：同级的一台真发动机排量 6.2 升（<a href="https://en.wikipedia.org/wiki/Mercedes-Benz_M156_engine">M159</a>），正好装满一口是 <V id="mouth" /> 空气。由最大扭矩倒推，每公斤空气换来约 <V id="perAir" /> 的功。一公斤空气能烧的汽油大约放热 3 MJ，三分之一变成功，对汽油机很正常。</li>
          </Checks>
        </Block>
        <Block id="work" title="功率：每一秒空气换来的">
          <Step kind="derive">功率是每秒做的功，等于力矩乘角速度。曲轴每秒转 {m`\vom`} 弧度，也就是每秒走 {m`\vom/4\pi`} 个循环，每个循环吸 {m`\vma`}，所以每秒吸进 {m`\vmd = \vma\vom/4\pi`}：</Step>
          <Eq id="work" />
          <p><strong>扭矩看每一口吸多少，功率看每一秒吸多少。</strong>要更大的功率，可以每口多吸一点，也可以吸得更勤。</p>
          <Checks><li>单位：{m`\mathrm{(J/kg)\cdot kg = J = N\cdot m}`}；再乘每秒多少弧度，是瓦。</li></Checks>
        </Block>
      </Beside>

      <Beside id="curve" picture={<Curves />} notes={[
        <>一直踩到底，在每个转速稳住，量曲轴上的扭矩 {m`\vM`}，单位 N·m。横轴是每分钟几转；乘 2π 再除以 60，就是 {m`\vom`}。</>,
        <>两条线共用横轴，刻度各看各的：白的扭矩看左边，灰的功率 {m`\vP`} 看右边，都从 0 开始。</>,
      ]}>
        <Block id="shape" title="扭矩为什么中间高、两头低">
          <p>由 <R eq="cycle" />，扭矩随转速怎么变，就是“一口能吸多满”随转速怎么变。</p>
          <p>转得慢，气流没有冲劲，进气门关上以前，吸进来的又被推出去一些。转得很快，气门开着的时间太短，来不及吸满，零件之间的摩擦也越来越大。这台发动机在 <V id="atTorque" />（每分钟）扭矩最高。</p>
          <p>要分清哪些靠得住：最大功率、最大扭矩、最高转速和扭矩最高的转速都有出处，中间那条曲线没有，是用抛物线连起来的。</p>
        </Block>
        <Block id="peak" title="功率的最高点，总在后面">
          <Step kind="derive">功率 {m`\vP=\vM\vom`} 不再变大时，{m`\mathrm d\vP = \vM\,\mathrm d\vom+\vom\,\mathrm d\vM = 0`}。两边除以 {m`\vM\vom`}：</Step>
          <Eq id="peak" />
          <p>转速每多 1%，扭矩正好掉 1%，两样抵消。在扭矩最高的地方，扭矩一点还没有掉，功率却照样跟着转速涨。所以<strong>功率的最高点总在扭矩最高点的后面</strong>。</p>
          <p>这台在 <V id="atPower" />，那里的扭矩已经比最大值低 <V id="torqueLess" />。换一条曲线，<V id="atPower" />这个数会变，“在后面”照样成立。</p>
        </Block>
      </Beside>

      <Beside id="gears" picture={<Gears />} notes={[
        <>{m`\vi`}：大齿轮的半径是小齿轮的几倍，也是后轮每转一圈、曲轴转几圈，没有单位。真车有几对齿轮，这里画成一对。力矩的箭头是推着转的方向。</>,
        <>{m`\vrw`}：从后轮的轴心量到地面，单位 m。{m`\vX`}：地面推后轮的力，两个后轮合计，往前为正，单位 N。{m`\vPw`} 从 0 量起，单位 W。</>,
      ]}>
        <Block id="gear" big title="同一个车速，只有功率说了算">
          <p>发动机转得太快，力矩又不够大，中间要有<strong>变速箱</strong>：几对大小不同的齿轮，选用哪一对，就叫挂哪个挡。</p>
          <Step kind="derive">两个咬在一起的齿轮，接触的地方走得一样快，互相推的力也一样大。大齿轮半径是小的 {m`\vi`} 倍，所以它转得慢 {m`\vi`} 倍，力矩大 {m`\vi`} 倍，相乘不变。</Step>
          <p><strong>齿轮能把扭矩放大，不能把功率放大。</strong></p>
        </Block>
        <Block id="ground" title="推力等于功率除以车速">
          <Step kind="approx">摩擦会吃掉一些，到地面剩 {m`\vet`} 成，这里取九成，是假设。地面推后轮的力是 {m`\vX`}，车速是 {m`\vv`}，每秒做功 {m`\vX\vv`}，它就等于到达地面的功率 {m`\vPw`}：</Step>
          <Eq id="ground" />
          <Checks>
            <li>另一条路：后轮的力矩除以半径，{m`\vX = \vet\,\vi\,\vM/\vrw`}；曲轴的转速是 {m`\vom = \vi\,\vv/\vrw`}。相乘再消掉 {m`\vi`} 和 {m`\vrw`}，就是 {m`\vX\vv = \vet\,\vM\,\vom`}。</li>
            <li>单位：{m`\mathrm{(N\cdot m/s)/(m/s) = N}`}。</li>
            <li>{m`\vv\to0`} 时推力无限大。真车到不了：最低的挡也只能放大那么多倍，何况后轮早就打滑了，后面会算。</li>
          </Checks>
          <p>式子里没有挡位。挡位的用处，是决定发动机转到多少转。</p>
        </Block>
      </Beside>
      <Explore id="pull" code={PULL} controls={<PullKnob />} reads={<PullReads />} notes={<>
        <p>车速一直是 140 km/h。转到功率最高的 <V id="atPower" />，推力是 <V id="pushP" />；留在扭矩最高的 <V id="atTorque" />，只有 <V id="pushT" />。扭矩小了 <V id="torqueLess" />，可是要转得更快就得用更低的挡，齿轮把它放大得更多，还有得赚。</p>
      </>}><Pull /></Explore>
      <Beside id="twogears" picture={<TwoGears />} notes={[<>蓝虚线：车速 140 km/h 时正好在扭矩最高点的那个挡。红线：同一个车速下，正好在功率最高点的那个挡。点线是功率一直最大时的推力。</>]}>
        <Block id="both" title="两句话都对，问的不是同一件事">
          <p>开车时总觉得扭矩最高的那一下最有劲，因为那时挡位没有换。{m`\vi`} 不变，{m`\vX = \vet\,\vi\,\vM/\vrw`}，推力跟着扭矩走。</p>
          <p><strong>一个挡里，扭矩最高时推得最狠；一个车速下，功率最高的挡推得最狠。</strong></p>
          <p>从这里起先假设变速箱好到家，任何车速都能让发动机待在功率最高的地方，推力一直沿着那条点线走。于是到达地面的功率一直是 <V id="wheel" />。</p>
        </Block>
      </Beside>

      <Beside id="drag" picture={<Drag />} notes={[
        <>{m`\vFd`}：空气作用在整辆车上，往后为正，停着是 0，单位 N。{m`\vAd`} 不是车前面的面积，是由力倒推的一块面积，单位 m²；方板和车用同一个比例画。</>,
        <>长短按倍数画，和这辆车的大小无关。{m`\vv`} 是车相对空气的速度，没有风的时候就是车速。</>,
      ]}>
        <Block id="drag" big title="空气收走的越来越多">
          <Step kind="fit">车往前开，每秒要推开的空气正比于 {m`\vrh\vv`}，每公斤空气又被带到正比于 {m`\vv`} 的速度，所以阻力正比于 {m`\vrh\vv^2`}。比例要靠风洞测，写成一个面积 {m`\vAd`}：</Step>
          <Eq id="drag" />
          <p>这辆车的 {m`\vAd`} 取 <V id="area" />，是从另一辆 GT3 的仿真推断的，可信程度不高。</p>
        </Block>
        <Block id="cube" title="拿走的功率，跟着三次方长">
          <Step kind="derive">阻力每秒从车上拿走的功是 {m`\vFd\vv = \tfrac12\vrh\vAd\vv^3`}。功率全部被它拿走时，车就不再加速，{m`\vPw = \tfrac12\vrh\vAd\vvt^3`}：</Step>
          <Eq id="top" />
          <Checks>
            <li>单位：分子 {m`\mathrm{W = kg\,m^2/s^3}`}，分母 {m`\mathrm{kg/m^3\cdot m^2 = kg/m}`}，相除是 {m`\mathrm{m^3/s^3}`}，开三次方是 m/s。</li>
            <li>想快一倍，功率要 8 倍。</li>
            <li>里面没有质量：<strong>多重的车，最高车速都一样</strong>，只是到得慢。</li>
          </Checks>
        </Block>
      </Beside>
      <Explore id="top" code={TOP} controls={<CutKnob />} reads={<TopReads />} notes={<>
        <p>满功率时，最高车速是 <V id="top" />；减到七成是 <V id="topCut" />，还剩 <V id="root" />。白线越往右越陡，天花板降下来一大截，交点只往左挪一点。</p>
        <p>你留在滑块上的功率，会带到后面后轮的那个实验。</p>
      </>}><Top /></Explore>
      <Beside id="six" picture={<Six />} notes={[<>和上面同一副坐标。圆圈是式子算的最高车速，白点是实验室里真到的。红的淡色是发动机没能给出来的那一份。</>]}>
        <Block id="six" title="六个挡，碰不满天花板">
          <p>灰线一直贴着天花板，又一直碰不满。每一个凹下去的地方，都是发动机离开了自己最好的转速。</p>
          <p>实验室满功率时只有 <V id="topLab" />。到了那个车速，最高的六挡已经转过了功率最高点，发动机给不出全部功率。</p>
          <p>减到七成时，实验室的 <V id="topLabCut" /> 和式子几乎一样，但这是碰巧：那个车速下，六挡刚好转在最高点附近。</p>
        </Block>
      </Beside>

      <Beside id="left" picture={<Left />} notes={[<>还是同一副坐标，功率从 0 量起。两根柱子立在最高车速的五成和八成：深灰是空气收走的，浅灰是剩下的。</>]}>
        <Block id="left" big title="从这里加到那里，要几秒">
          <Step kind="derive">牛顿第二定律：推力减阻力等于质量乘加速度。由 <R eq="top" />，{m`\tfrac12\vrh\vAd = \vPw/\vvt^3`}，所以阻力可以写成 {m`(\vPw/\vv)(\vv/\vvt)^3`}，提出公因子：</Step>
          <Eq id="accel" />
          <p>方括号里就是还剩几成功率可以拿来加速。车速是最高车速的一半时，空气才收走 <V id="half" />；到八成时，已经收走 <V id="eighty" />。</p>
        </Block>
      </Beside>
      <Beside id="time" picture={<Time />} notes={[
        <>高是车速每多 1 km/h 要几秒，宽是多了多少 km/h，所以面积就是秒 {m`\vt`}。从车速正好是 {m`\vv_1`} 的那一刻开始计时，到 {m`\vv_2`} 停。</>,
        <>两组用同一把尺子，从 0 秒画起。竖线是“功率七成，时间就除以七成”会到的地方。</>,
      ]}>
        <Block id="time" title="面积就是时间">
          <Again eq="accel" />
          <Step kind="derive">把 {m`\vv`} 和 {m`\vt`} 分到两边，从 {m`\vv_1`} 加到 {m`\vv_2`}：</Step>
          <Eq id="time" />
          <Checks>
            <li>车速远低于最高车速时，分母是 1，{m`\vt = \tfrac12\vm(\vv_2^2-\vv_1^2)/\vPw`}，就是动能除以功率。{m`\vv_2\to\vvt`} 时无限大：最高车速只能越来越近，到不了。</li>
            <li>这里假设换挡不花时间，发动机和齿轮自己转起来也不花力气，所以比真车快一些。实验室也是这样假设的。</li>
          </Checks>
          <table className="values">
            <thead><tr><th scope="col">加速</th><th scope="col"><R eq="time" /></th><th scope="col">实验室</th></tr></thead>
            <tbody>
              <tr><th scope="row">50 → 100 km/h</th><td><V id="t1" /></td><td><V id="l1" /></td></tr>
              <tr><th scope="row">100 → 200 km/h</th><td><V id="t2" /></td><td><V id="l2" /></td></tr>
              <tr><th scope="row">200 → 240 km/h</th><td><V id="t3" /></td><td><V id="l3" /></td></tr>
            </tbody>
          </table>
          <p>后两行差一点点，差在只有六个挡。第一行差得多，那时是后轮在拦着，后面讲。</p>
        </Block>
        <Block id="pain" title="越快，少掉的功率越疼">
          <Again eq="time" />
          <p>质量只在积分外面，<strong>多一成重量，每一段都正好多花一成时间</strong>。</p>
          <p>功率出现两次，外面一次，{m`\vvt`} 里又一次：功率小了，天花板低了，空气拿走的却一点没有少。所以减到七成，从 100 加到 200 km/h 不是慢到 <V id="naive" /> 倍，而是 <V id="slower" /> 倍；从 200 到 240，要 <V id="slowerHigh" /> 倍。</p>
        </Block>
      </Beside>

      <Beside id="rear" picture={<Rear />} notes={[
        <>{m`\vh`}：地面到重心；{m`\vL`}：前轮中心到后轮中心，都是 m。{m`\vWr`} 是停着时后轴压着的，{m`\vNr`} 是加速时的，都是一整根轴、单位 N。条的长短是推到头那一刻的。</>,
        <>{m`\vmu`}：后轮最多能出的力，除以压着它的载荷，没有单位。上面一条乘它，就是下面一条，两条用同一把尺子。空气的力先不算。</>,
      ]}>
        <Block id="shift" big title="低速时，后轮接不住">
          <p>由 <R eq="ground" />，车越慢，同样的功率推力越大。可是推力要靠后轮和地面的摩擦，摩擦有上限。先看后轴压着多少。</p>
          <Step kind="derive"><P id="brake" />算过，刹车时重量往前搬（<R eq="brake/loads" />）。那次的力矩平衡没有用到力朝哪边，加速只是把 {m`d`} 换成负的，{m`d = -\vX/(\vm\vg)`}（空气的力先不算）：</Step>
          <Eq id="rear" />
        </Block>
        <Block id="hook" title="推得越狠，后轮越抓得住">
          <Again eq="rear" />
          <Step kind="approx">推力最多是 {m`\vmu\vNr`}，把上式代进去，解出 {m`\vX`}。摩擦系数按后轮此刻压着的载荷取，这辆车是 {m`\vmu = ${q("mu")}`}：</Step>
          <Eq id="hook" />
          <p>分母小于 1，是因为推得越狠，后轴压得越重，又能推得更狠。所以赛车喜欢用后轮推。</p>
          <p>这辆车直着开，后轮最多接住 <V id="hook" />；一挡却能给到 <V id="first" />。</p>
        </Block>
      </Beside>
      <Beside id="meet" picture={<Meet />} notes={[<>{m`\vvc`}：两条线相交的车速，单位 m/s，图上写成 km/h。这里是直着开、满功率。能用上的推力总是低的那一条，也就是有颜色的一块的上沿。</>]}>
        <Block id="meet" title="过了这个车速，发动机才说了算">
          <Step kind="derive">发动机能给的 {m`\vPw/\vv`} 随车速往下降，后轮能接的几乎不变，两条线在一个车速上相等：</Step>
          <Eq id="edge" />
          <Checks>
            <li>单位：{m`\mathrm{W/N = m/s}`}。</li>
            <li>功率越大、路越滑、后轴越轻，{m`\vvc`} 越高，受后轮限制的一段越长。</li>
            <li>式子假设总有够低的挡。功率减到七成，一挡最多只能推 <V id="first70" />，直着开时后轮随时接得住，这条分界就碰不到了。</li>
            <li>这也补上了刚才表里第一行的差：从 50 km/h 起步，前面一大半都是后轮在限制。把这个上限算进去，时间变成 <V id="t1Tyre" />，和实验室一样。</li>
          </Checks>
        </Block>
      </Beside>
      <Beside id="triangle" picture={<Triangle />} notes={[<>三个力都作用在后轴的接地面上，两个后轮合计，单位 N。{m`\vn`}：横向加速度是几个 g，朝弯心为正，直着开是 0。长短按 1 g、95 km/h 画。虚弧是这一刻的 {m`\vFax`}，推力变了，它也会跟着变一点。</>]}>
        <Block id="triangle" title="还在拐弯，后轮更忙">
          <p><P id="brake" />说过，一块接地面只有那么多摩擦力，侧面用掉一些，前后就只剩直角三角形的另一条边（<R eq="brake/left" />）。横向 {m`\vn`} 个 g 时，后轴侧向要出 {m`\vn\vWr`}，剩给推车的最多是</p>
          {d`\vX = \sqrt{\vFax^2-(\vn\vWr)^2}`}
          <p>{m`\vFax`} 是后轴此刻一共能出多少力，用 <R eq="whole/axle" /> 算：里面的 {m`\vW`} 换成加速时的 {m`\vNr`}，还要扣掉过弯时左右压得不匀亏掉的一份。代码里几样一起算，来回代几次。</p>
        </Block>
      </Beside>
      <Explore id="edge" code={EDGE} controls={<EdgeKnobs />} reads={<EdgeReads />} notes={<>
        <p>满功率、直着开，分界在 <V id="edge0" />；横向还有 1 g 时，升到 <V id="edge1" />。两条线都按“总有够低的挡”画；真车的一挡在低速给不了这么多。</p>
        <p>“后轮能接”按最好的情形算：两个后轮各尽全力。差速器不一定分得这么好。</p>
        <p>横向只到 <V id="nMax" />，到这里前轴都还够用。再高一些，这一页的算法很快会说前轴先用满；完整计算里，只有低速贴着极限转才换成前轴。差的几样是下压力、差速器，还有轮胎斜着的两件事：“后轮还要推车”和“车头和车轮斜着”，这里都没算。</p>
      </>}><Edge /></Explore>
      <Beside id="map" picture={<Map2 noAir={quote("labNoAir")} />} notes={[
        <>白线是满功率的分界，每个横向加速度一个车速，画到 <V id="lineTop" />。灰线是半径 20、55、130 m 的三种弯：稳稳地转，越快横向越大，到顶就是极限。</>,
        <>点线是实验室的完整计算，满功率。圆圈都在 1 g 那一行上，单位 km/h。</>,
      ]}>
        <Block id="line" title="方向回正一点，点就往下落一点">
          <p>出弯时方向慢慢回正，横向变小，点往下落。一过线，功率马上又值钱了。</p>
          <p><strong>在分界线的左边，功率减掉一点也不亏；到了右边，每减一点都亏。</strong>弯越慢、出来时方向回得越慢，左边待得越久。</p>
          <p>实验室的“转向特性”表里，出弯那一列几乎不随功率变，减到七成也只动两三个点。那一列假设车手慢慢加油，方向回了几成就给几成油门，还没有碰到这条线。真的一脚踩死，车尾会先到极限；那时功率小的车反而好开，不过管住右脚也能做到。</p>
        </Block>
        <Block id="luck" title="一成多的差，从哪里来">
          <p>横向 1 g 时，完整计算的分界是 <V id="lab1" />，和这一页的 <V id="edge1" /> 差一成多。直着开时，两边几乎一样。</p>
          <p>主要差在下压力。它把后轮压住，后轮更早就接得住全部推力，分界低下来。单独拿掉它，完整计算会升到 <V id="labNoAir" />。</p>
          <p>这时反而比这一页高：真的过弯时，差速器不能让两个后轮都用尽，轮子也立不直，后轮能接的比这里算的少。</p>
          <p>所以这条线要这样读：<strong>横向越大，分界越高，这个方向可靠；到底是多少 km/h，换一辆车就会挪。</strong></p>
        </Block>
      </Beside>

      <Beside id="ways" picture={<Ways />} notes={[<>进气管的剖面，空气从左往右流。红的是动过的那一件。100% 都是没动过；减到七成，说的是最大功率剩七成，不是孔剩七成。</>]}>
        <Block id="ways" big title="为什么要堵住进气口">
          <p>比赛要让不同的车跑得差不多快，就得给快的车减功率。GT7 也给了两个滑块：<strong>输出调整</strong>和<strong>动力限制器</strong>。</p>
          <p>输出调整像是一直不把油门踩到底。限制器在真车上是一块中间有孔的板，盖在进气口上，空气全得从孔里过。</p>
        </Block>
      </Beside>
      <Explore id="bench" code={BENCH} controls={<BenchKnob />} reads={<BenchReads />} notes={<>
        <p>输出调整让每个转速都少三成。限制器在低转速时什么也没做，从 <V id="bite" />起才把功率压平。最高功率一样，曲线的形状不一样。</p>
      </>}><Bench /></Explore>
      <Beside id="hole" picture={<Hole />} notes={[
        <>都在孔里最窄的地方量。{m`\vu`} 往发动机去为正，单位 m/s。{m`\vdn`} 的单位 kg/m³，{m`\vpr`} 的单位 Pa，从真空量起。纵轴以外面空气的密度乘声速为 1。</>,
        <>{m`\vAh`}：正对着气流看，孔有多大，单位 m²。{m`\vmd`}：每秒穿过孔的空气，单位 kg/s。{m`\vc`} 是声速，这里用外面空气里的。</>,
        <>两个孔和直径用同一个比例画。下面两条从 0 kW 画起。</>,
      ]}>
        <Block id="sonic" title="一个孔，为什么不能流得更快">
          <Step kind="derive">跟着一小团空气穿过孔。它加速，是因为后面的气压比前面高：{m`\vdn\,\vu\,\mathrm d\vu = -\mathrm d\vpr`}。气压低了，空气也变稀，变多少由声速决定，{m`\mathrm d\vpr = \vc^2\,\mathrm d\vdn`}。合起来 {m`\mathrm d\vdn = -\vdn\,\vu\,\mathrm d\vu/\vc^2`}。每平方米每秒过的空气是 {m`\vdn\vu`}，它的变化是 {m`\vdn\,\mathrm d\vu+\vu\,\mathrm d\vdn`}：</Step>
          <Eq id="sonic" />
          <p>流得慢时，越快过得越多。到了声速，{m`\vu=\vc`}，右边是零：<strong>再快，空气稀得一样快，过去的总量不再增加</strong>。孔被自己堵住了。</p>
        </Block>
        <Block id="choke" title="空气封了顶，功率也封了顶">
          <Step kind="approx">孔里的空气又冷又稀，换算成外面的密度和声速，要乘 0.58（推导见 <a href="https://www.grc.nasa.gov/www/k-12/airplane/mflchk.html">NASA</a>，把空气当成理想气体，不计摩擦）：</Step>
          <Eq id="choke" />
          <p>右边没有转速，也没有排量。发动机再怎么使劲吸，每秒只有这么多空气，由 <R eq="work" />，功率也就封了顶。转得越快，每一口分到的越少，扭矩按转速的反比往下掉。</p>
        </Block>
        <Block id="plate" title="规则为什么喜欢这块板">
          <p>一张 <a href="https://res.cloudinary.com/adacmkv/image/upload/ADAC%20Motorsport/Automobil/Dokumente/GT%20Masters/2021/Rennen%20N%C3%BCrburgring/Balance_of_Performance_FIA_GT3_cars_on_D_Tracks_Nu%CC%88rburgring_ADAC_27102021_laa042.pdf">2021 年的 GT3 性能平衡表</a>给奔驰 AMG GT3 的，是两个直径 34.5 mm 的孔。每秒最多过 <V id="flow" /> 空气，按每公斤换来的功算，是 <V id="flowPower" />。</p>
          <p>我们的发动机是 <V id="power" />，低两成。方向是对的：真的气流一阵一阵，转得快时摩擦又多吃一份，都到不了上限。这些功率是不是就在这组孔下测的，没有资料，只能说量级对得上。</p>
          <p>这块板便宜，用尺子就能查，装上以后车队怎么调发动机都绕不过去，因为拦的是空气。同一张表里，涡轮车没有孔径，改成限制增压的压力，管的还是每秒多少空气。表里还有一栏是配重，奔驰那次加了 45 kg：减功率和加重量，真的比赛也是两样一起用。</p>
        </Block>
      </Beside>
      <Beside id="race" picture={<Race />} notes={[
        <>蓝虚线：没有限制器。红线：限制器 70%，前面一段和蓝线重合。尺寸线标的是功率一直停在上限的那一段转速。</>,
        <>蓝虚线是原始，条按原始的几成画。时间越长越慢，车速越长越快。数都来自实验室。</>,
      ]}>
        <Block id="temper" title="所以发动机做成这个脾气">
          <p>靠大气压自己吸气，一口最多吸满排量，所以扭矩的上限是排量给的，要更多功率只能转得更快。</p>
          <p>转得快要付代价：在最高的 <V id="redline" />，活塞在最高点掉头，加速度至少是重力的 <V id="piston" />，连杆要拉得住。功率既然被孔封了顶，再往上转也换不来什么，只多了摩擦和磨损。</p>
          <p>所以这种车用大排量，扭矩最高点放在中间，<strong>早一点碰到上限，再在上限附近待得久一点</strong>。</p>
        </Block>
        <Block id="results" title="最高功率一样，跑起来就差不多">
          <p>3000 转时，原始是 <V id="low0" />，输出调整剩 <V id="lowO" />，限制器还是 <V id="lowR" />。从 50 加到 100 km/h，两种办法是 <V id="o1" />和 <V id="r1" />；从 100 到 200，是 <V id="o2" />和 <V id="r2" />。最高车速 <V id="o3" />和 <V id="r3" />。</p>
          <p>低转速差那么多，过了 100 km/h 却几乎一样。因为那时挡位够用，发动机一直待在高转速，用不到低的那一段。限制器只在一挡、也就是最慢的那一段占便宜。</p>
          <p>两件事要说清楚。第一，GT7 没有公布这两个滑块各怎么改变曲线，上面是实验室按真实零件的道理假设的。第二，实验室让堵住以后的功率完全持平，而<a href="https://ep.liu.se/ecp/132/018/ecp17132181.pdf">一份发动机仿真</a>里，堵住以后功率会明显往下掉。所以限制器在高转速比这里画的差一些。</p>
        </Block>
      </Beside>

      <Beside id="fair" picture={<Fair />} notes={[<>加速度往前为正，单位 m/s²，已经减掉阻力。蓝虚线是没动过的车，灰线减功率，白线加配重。下面那张是白线减灰线，同一个车速下比。</>]}>
        <Block id="fair" big title="减功率，还是加配重">
          <p>GT7 的比赛常用性能分限制车。车超了分，可以减功率，也可以加配重。哪个亏得少？先找一把公平的尺子：让每千瓦要推的公斤数多一成，要么功率减 <V id="cutBy" />，要么加 <V id="kg" /> 配重。</p>
          <Step kind="derive">把 <R eq="drag" /> 和 <R eq="ground" /> 代进牛顿第二定律，除以质量：</Step>
          <Eq id="same" />
          <p>两种做法的 {m`\vPw/\vm`} 一样，第一项完全相同。差别只在第二项，<strong>空气的力没有跟着重量变</strong>。这正是<P id="ballast" />留下的那条规矩：先问哪些力没有跟着变。重的车每公斤分到的阻力少，所以只要是发动机说了算，加配重的车每一刻都加速得更快，越快差得越多。</p>
        </Block>
      </Beside>
      <Beside id="leg" picture={<Leg />} notes={[<>{m`\vS`}：从弯的出口量到下一个弯的入口，沿着路，单位 m。弯转 90°，半径量到车走的线。两辆车刹车时减速一样快。</>]}>
        <Block id="leg" title="弯里正好相反">
          <p>功率小了，弯里最多几个 g 一点不变；配重却让抓地跟不上，极限低一点（<R eq="ballast/heavier" />），弯里慢，出弯时起步的车速也低。</p>
          <p>于是一段路分成两半，各有各的赢家。拿一个中速弯加一条长 {m`\vS`} 的直道来算：弯转 90°，然后马上摆正，踩到底，最后刹回弯里的车速。出弯那段方向还没回正的过程没有算。</p>
        </Block>
      </Beside>
      <Explore id="trade" code={TRADE} controls={<TradeKnob />} reads={<TradeReads />} notes={<>
        <p>分界在 <V id="even55" /> 左右。比它短，减功率亏得少：弯里一点不亏，低速那段本来就是后轮在限制，减掉的功率没有用上。比它长，加配重亏得少，因为空气在车速高的地方专门欺负功率小的车。</p>
        <p>也别把差别想得太大。直道 1000 m 时，两种做法各亏 <V id="longP" />和 <V id="longB" />，之间只差百分之几秒。</p>
      </>}><Trade /></Explore>
      <Beside id="even" picture={<Even />} notes={[
        <>和上面同样的算法，只换前面的弯。低速、中速、高速弯的半径是 20、55、130 m。</>,
        <>先让功率少 5%，看多花几秒；再找多带几公斤也多花这么多秒，除以 5。</>,
      ]}>
        <Block id="even" title="拿不准，把分界往长里想">
          <p>小模型的分界，低速弯后面是 <V id="even20" />，中速弯 <V id="even55" />，高速弯 <V id="even130" />。实验室的都更远：<V id="lab20" />、<V id="lab55" />、<V id="lab130" />，高速弯远得最多。</p>
          <p>原因还是那条规矩：下压力也没有跟着重量变，重的车在快弯里亏得更多，小模型没有算这一份。</p>
        </Block>
        <Block id="price" title="少 1% 功率，值几公斤">
          <p>GT7 不会照“每千瓦多少公斤”来定价，性能分怎么算没有公布。所以换一种写法：<strong>功率少 1%，和多带几公斤，亏得一样多？</strong>中速弯后面的直道是 300 m 时，值 <V id="price300" />；600 m 时 <V id="price600" />，1000 m 时 <V id="price1000" />，1500 m 时 <V id="price1500" />。</p>
          <p>用起来是这样：在游戏里把功率减 1%，记下性能分掉了多少；改回来，看要加多少公斤才掉同样多。<strong>要加的公斤数比图上的多，就减功率；比图上的少，就加配重。</strong></p>
          <p>完整计算里，每一个数还要再少一两公斤，所以两边差不多时，选减功率。</p>
        </Block>
      </Beside>

      <Beside id="zones" picture={<Zones />} notes={[<>一根车速轴，从 0 量到最高车速。直着开、满功率、干地。</>, <>一根车速轴，从 0 量到最高车速。直着开、满功率、干地。</>, <>一根车速轴，从 0 量到最高车速。直着开、满功率、干地。</>]}>
        <Block id="use" big title="坐进 GT7 里怎么用">
          <ul>
            <li><strong>没有限制，两个滑块都放在 100%。</strong>减功率不会让弯里更快。</li>
            <li><strong>性能分超了，弯多直道短</strong>：先减功率。代价是每条直道都慢，越到后面越明显。</li>
            <li><strong>性能分超了，有很长的直道</strong>：先加配重，最高车速不会掉。代价在弯里，快弯最疼；真车刹车也更吃力，这里没有算。放在哪里，看<P id="ballast" />。</li>
            <li><strong>输出调整还是限制器</strong>：最高功率一样时几乎没有区别。只有慢弯出来、发动机转得低时，限制器好一点。游戏里哪个掉的分少，就用哪个。</li>
            <li><strong>出慢弯总是打滑</strong>：别急着减功率。先晚一点踩深，方向回正以后再给足。减功率也能治，可是后面整条直道都要付钱。</li>
            <li><strong>下雨</strong>：路滑，分界的车速升高，很长一段路上功率根本用不完。减功率和加配重的分界也跟着往长里挪，减功率更划算。</li>
          </ul>
        </Block>
        <Block id="rule" big title="带走一条规则">
          <p>一辆没见过的车，先算一个车速：</p>
          {d`\vvc \approx \frac{\text{${"到达地面的功率"}}}{\text{${"摩擦系数"}}\times\text{${"加速时驱动轮压着的重量"}}}`}
          <p>比它慢，瓶颈是轮胎：加功率没用，减功率也不亏。比它快，瓶颈是功率：看功率除以重量。再快，到了最高车速的八成以上，一半以上的功率在推空气，这时少一成功率比多一成重量疼一倍还多。</p>
          <p><strong>先问此刻车速在哪一段，再决定动哪个滑块。</strong></p>
        </Block>
        <Block id="owed" title="还欠着的">
          <p>轮子滚起来，轮胎一直在变形，会拖一点，叫<strong>滚动阻力</strong>，实验室也没有。假设它是车重的 1.5%，最高车速会再低 <V id="rollTop" />；这时重量也会影响最高车速，不过 100 kg 只有 <V id="rollKg" />。换挡的停顿、发动机和齿轮自己转起来要的力气、热天空气变稀，也都没有算。</p>
          <p>还欠着一件大事：我们一直假设发动机待在功率最高的地方，可车速从低到高要变好多倍。只有六对齿轮，怎样让它一直离最好的转速不远？<R fig="six" /> 里那些凹下去的缺口，就是接下来的问题。</p>
          <Aside title="哪些数是假设的，错了会怎样">
            <ul>
              <li>传动剩九成、阻力面积、摩擦系数都不是实测。它们错了，最高车速和分界的车速会跟着挪，三段的先后不变。</li>
              <li>扭矩曲线的形状是推断的。同一个车速看功率、最高车速跟着功率的三次方根走，这些结论和形状无关。限制器从多少转起碍事、低转速差多少，会变。</li>
              <li>减功率和加配重的分界，两条线交得很斜，阻力面积或功率差一两成，分界就能挪一百米上下。短的减功率、长的加配重，这个方向不会变。</li>
            </ul>
          </Aside>
        </Block>
      </Beside>
    </>
  );
}
