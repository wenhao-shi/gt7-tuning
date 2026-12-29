import { codeOf } from "../../kit/code.ts" with { type: "macro" };
import { kit } from "../../kit/kit.tsx";
import { Aside, Checks, Step } from "../../kit/Prose.tsx";
import { CORNERS } from "../../../library/index.ts";
import { Bracket, Cloud, Delay, Edge, EdgeKnobs, EdgeReads, Fade, Gain, Joint, Knobs, Late, Lean, Longer, Modes, Nudge, Pace, Poke, PokeKnobs, PokeReads, Relay, Rod, Soft, Swap, Three, Toe, Tug, Turnin, TurninKnob, TurninReads, Wheel } from "./figures.tsx";

const { m, d, q, V, Eq, R, P, Beside, Block, Explore } = kit("transient");

/** 每个实验背后正在跑的代码 */
const TURN = codeOf("learn/chapters/transient/model.ts", "lag", "step"), EDGE = codeOf("learn/chapters/transient/model.ts", "need", "grips", "critical"), POKE = codeOf("learn/chapters/transient/model.ts", "joint", "matrix", "after");
/** 中速弯里，从直行到方向打到底要几秒 */
const EASE = CORNERS[1]!.ease / (100 / 3.6);

export default function Transient() {
  return (
    <>
      <p className="lead">前面几页里，车都已经稳稳地在弯里了。可是方向刚打下去的那一刻，它还在走直线。从直线到弯里，中间发生了什么，要多久？</p>
      <p>还有一个更要紧的问题。<P id="whole" />算出了车最多能到几个 g，意思是它<strong>能停在那里</strong>。路上有一颗石子，把车头碰歪了一点点，它会自己回去，还是越歪越多？铅笔也能笔尖朝下立着，只是立不住。</p>
      <p>两个问题用的是同两条方程。先把方程写出来，再问它两次。</p>

      <Beside id="rod" picture={<Rod />} notes={[
        <>从上面看，车头朝上，直着开。淡的是真车的四个轮子，亮的是合成以后的两个。{m`\vL`} 从前轴量到后轴，单位 m。两团质量各是 {m`\vWf/\vg`} 和 {m`\vWr/\vg`}，单位 kg。</>,
        <>{m`\vFf`}、{m`\vFr`} 横着，朝弯心为正，单位 N。{m`\vaf`}、{m`\var`} 是那一头的横向加速度，同一个方向，单位 m/s²。{m`\vdom`} 往弯里转为正，单位 rad/s²。</>,
        <>角度都画大了，实际只有几度；往弯里（逆时针）为正，单位弧度。{m`\vpsi`}、{m`\vchf`}、{m`\vchr`} 从直行时的方向量起，{m`\vde`} 从车头的方向量起。</>,
        <>长箭头是车速 {m`\vv`}，尖上横着的一小段是一秒里多出来的 {m`\vaf`} 或 {m`\var`}，它把走的方向掰过去一点。{m`\valfd`}、{m`\valrd`} 是侧偏角每秒大多少，变大为正。{m`\vom`} 是车头每秒转多少，往弯里为正，单位 rad/s。</>,
        <>{m`\vv\vchf`} 和 {m`\vv\vchr`} 是两头横着走的快慢，单位 m/s。车头的比车尾的长，多出来的一段是杆在转。</>,
        <>停车场里的车。{m`\vR`} 从弯心量到车，单位 m。前轮打的角，和弯心看整辆车张开的角一样大。</>,
      ]}>
        <Block id="rod" big title="整车换成一根杆，两团质量">
          <p>整车换成<P id="ballast" />的两团质量，一团压在前轴上，一团压在后轴上，中间一根没有重量的杆。同一根轴的左右两个轮子合成一个，这叫<strong>单轨模型</strong>。</p>
          <p>这里假设了四件事：</p>
          <ul>
            <li>车速不变，路面是平的。</li>
            <li>角度只有几度，正弦就当成角度本身。</li>
            <li>两团质量转起来和真车一样难，也就是把 {m`\vkap`} 当成 1，参考车估计是 <V id="kap" />。</li>
            <li>侧向力一变，左右的载荷立刻跟着变。车身其实要花时间才歪过去，后面单独算。</li>
          </ul>
        </Block>
        <Block id="ends" title="前轮只推车头，后轮只推车尾">
          <Step kind="derive">横着推杆的一头，就给了它一个力矩。杆没有重量，一点点力矩就会让它转得无限快，所以它横着传不了力，两头只能沿着杆互相推拉。于是每一头各写一次牛顿第二定律：</Step>
          <Eq id="ends" />
          <Checks>
            <li>两头一样快，{m`\vaf=\var=\vn\vg`}，车头不会越转越快，就是<R eq="whole/demand" />。</li>
            <li>两头不一样快，杆就转得越来越快：{m`\vdom = (\vaf-\var)/\vL`}。前轴多出力，车头往弯里转。</li>
          </Checks>
        </Block>
        <Block id="angles" title="侧偏角：朝着的方向，减去走的方向">
          <Step kind="derive">侧向力要靠侧偏角。前轮朝着 {m`\vpsi+\vde`}，车头那一团正往 {m`\vchf`} 走；后轮不能打方向，朝着 {m`\vpsi`}，车尾正往 {m`\vchr`} 走：</Step>
          {d`\valf = \vpsi+\vde-\vchf,\qquad \valr = \vpsi-\vchr`}
          <p>两头各有自己走的方向，所以前后轴的侧偏角可以不一样大。</p>
        </Block>
        <Block id="slip" title="车头在转，路线也在弯">
          <Step kind="derive">{m`\vpsi`} 每秒变 {m`\vom`}。走的方向呢？匀速走弯路时，加速度是车速乘方向变化的快慢，所以方向每秒变 {m`\vaf/\vv`}。两个相减：</Step>
          <Eq id="slip" />
          <p>两件事在拔河。车头转进弯里，侧偏角变大；轮胎出了力，路线也弯过来，侧偏角又变小。</p>
          <p>车越快，同样的力把路线弯过来得越慢，因为除的是 {m`\vv`}。<strong>这一页后面所有和车速有关的事，都从这个除号来。</strong></p>
        </Block>
        <Block id="yaw" title="车头转多快，由两个侧偏角定">
          <Step kind="derive">两头由一根杆连着。车头横着走多快、车尾横着走多快，差的就是杆在转：{m`\vv\vchf-\vv\vchr = \vL\vom`}。把两个侧偏角代进去，{m`\vpsi`} 消掉了：</Step>
          <Eq id="yaw" />
          <p>齐了。未知数只有 {m`\valf`} 和 {m`\valr`} 两个，一人一条方程；力由轮胎曲线给，方向由车手给。</p>
          <Checks><li>单位：{m`\vv/\vL`} 是 {m`1/\mathrm s`}，角度没有单位，{m`\vom`} 是每秒多少弧度。</li></Checks>
        </Block>
        <Block id="slow" title="开得很慢时，只看弯有多急">
          <p>两个侧偏角几乎是零，<R eq="yaw" />只剩下 {m`\vde = \vL\vom/\vv = \vL/\vR`}。方向打多少只看弯有多急。车快起来以后多出来的，都是侧偏角的事。</p>
          <Aside title="旁证：和教科书的写法是一回事">
            <p>教科书常用另外两个未知数：车身比重心走的方向多偏了多少（这里记作 {m`x`}），和车头转多快 {m`\vom`}。换算是 {m`\valf = x+\vde-\vlf\vom/\vv`}，{m`\valr = x+\vlr\vom/\vv`}，只是换了一套坐标，解出来的快慢一个不差。</p>
            <p>书里用 {m`C_f\vlf-C_r\vlr`} 的正负判断车稳不稳，{m`C`} 是一根轴每多斜 1 弧度多出多少牛。换成这里的字母，它等于 {m`(\vcf-\vcr)\,\vm\vlf\vlr/\vL`}：重量和距离都提出去了，剩下的就是后面要比的 {m`\vcf`} 和 {m`\vcr`}。</p>
          </Aside>
        </Block>
      </Beside>

      <Beside id="gain" picture={<Gain />} notes={[<>横着是侧偏角，竖着是那一头的横向加速度，量在刚打方向的时候。{m`\vc`} 是直线的斜率，单位 m/s² 每弧度；1 弧度约 57°。</>]}>
        <Block id="gain" big title="刚打方向时，斜多少就出多少力">
          <Step kind="approx">侧偏角很小时，<R eq="whole/brush" />几乎是一条直线。每多斜 1 弧度，车头那一团多出 {m`${q("cF")}`} m/s² 的加速度，车尾是 {m`${q("cR")}`}。</Step>
          <p>两头几乎一样，因为重的一头要推的质量多，轮胎压得重，力也多。所以合用一个 {m`\vc = ${q("c")}`}：</p>
          {d`\vaf = \vc\valf,\qquad \var = \vc\valr`}
        </Block>
      </Beside>

      <Beside id="relay" picture={<Relay />} notes={[
        <>方向在 0 秒一下打到底，100 km/h，慢放。{m`\vtau`} 从打方向那一刻量起，沿着开头的斜率一直追到最后，要的就是这么久，单位 s。</>,
        <>三样都和自己最后的大小比，虚线是最后。{m`\vard`} 是第三条线有多陡，单位 m/s³。</>,
      ]}>
        <Block id="first" title="车头追着方向走">
          <Step kind="derive">方向一下打到 {m`\vde`}，再也不动。{m`\vdom = (\vaf-\var)/\vL = \vc(\valf-\valr)/\vL`}，而<R eq="yaw" />说 {m`\valf-\valr = \vde-\vL\vom/\vv`}。代进去：</Step>
          <Eq id="first" />
          <p>离目标越远，追得越快，和一杯热水凉到室温是同一条方程。从零开始，解是</p>
          {d`\vom = \frac{\vv\vde}{\vL}\left(1-e^{-t/\vtau}\right)`}
          <Checks><li>单位：{m`\vv/\vc`} 是 {m`\mathrm{(m/s)/(m/s^2)=s}`}。100 km/h 时 {m`\vtau`} 是 <V id="tau" />。</li></Checks>
        </Block>
        <Block id="rear" title="入弯是一场接力">
          <Step kind="derive">车尾呢？把 {m`\valrd = \vom-\var/\vv`} 两边乘 {m`\vc`}：</Step>
          <Eq id="rear" />
          <p>一样的形状，一样的 {m`\vtau`}，只是它追的目标 {m`\vv\vom`} 自己也还在路上。所以<strong>方向打下去，前轮马上出力，车头开始转；车头转过去了，车尾才斜起来，后轮才出力。</strong>第一下全是前轮的事。</p>
          <p>到最后大小的九成，车头要 {m`2.3\,\vtau`}，后轴要 {m`3.9\,\vtau`}，100 km/h 时是 <V id="rearNine" />。</p>
          <Checks><li>等很久以后，{m`\var=\vv\vom=\vv^2/\vR`}，就是稳稳地过弯。</li></Checks>
        </Block>
      </Beside>

      <Explore id="turnin" code={TURN} controls={<TurninKnob />} reads={<TurninReads />} notes={<>
        <p>{m`e^{-t/\vtau} = 0.1`}，所以 {m`t = \vtau\ln 10 = 2.3\,\vtau`}。{m`\vtau`} 正比于车速，车速从 100 到 200 km/h，时间从 <V id="nine" />变成 <V id="nineFast" />，路按车速的平方涨，从 <V id="way" /> 变成 <V id="wayFast" />。</p>
        <p>快车感觉更“灵”，是因为同样一点方向，最后转得多。<strong>转到位要的时间反而更长。</strong></p>
      </>}>
        <Turnin />
      </Explore>

      <Beside id="pace" picture={<Pace ease={EASE} />} notes={[<>100 km/h。虚线是方向要车头转多快，实线是车头真的转多快，竖的一段是差了多少。左右换向用 0.3 秒，是假设的。</>]}>
        <Block id="pace" title="平时感觉不到，急的时候才要紧">
          <p>中速弯里，车手从直行到方向打到底大约花 <V id="ease" />。车头一直跟得上，几乎感觉不到它慢。<strong>要连续左右换向，或者车尾滑了要赶紧救的时候，这零点几秒才要紧。</strong></p>
          <p>手算靠得住吗？把四个轮子、车身侧倾和弯的轮胎曲线都放回去，一步一步按时间算，100 km/h 轻轻打一下方向，车头到九成是 <V id="whole" />，和手算差不多。</p>
          <p>换回真正的横摆惯量，{m`\vtau`} 就乘上 {m`\vkap`}：估计错一成半，车头转起来的快慢也错一成半。</p>
        </Block>
      </Beside>

      <Beside id="nudge" picture={<Nudge />} notes={[<>同一辆车，{m`\vlam`} 是 0.46，都稳在 1.25 g，方向不动。虚线是稳稳过弯时的样子。{m`\vxf`}、{m`\vxr`} 从那里量起，多斜为正，单位弧度，图里写成度，角度画大 6 倍。</>]}>
        <Block id="nudge" big title="碰歪一点，回得来吗">
          <p>现在车稳稳地在弯里，方向不动。有什么东西把它碰歪了一点点，前后轴各多斜了 {m`\vxf`} 和 {m`\vxr`}。</p>
          <p>左边的车慢慢转回原来的样子。右边同一辆车，同样的 g，只是弯大、车快，碰歪的一点越来越大。</p>
          <p>为什么？要先知道每根轴还有多硬，再看偏差怎么变。</p>
        </Block>
      </Beside>

      <Beside id="soft" picture={<Soft />} notes={[
        <>{m`\vUf`} 是前轴用掉了几成抓地，从 0 到 1，没有单位。{m`\vas`} 是整块接地面都滑动的那个角度，单位弧度。箭头从左边读到下面。</>,
        <>同一辆车，1.25 g。{m`\vcf`} 是切线的斜率：竖着多几个 g 乘上 {m`\vg`}，除以横着多斜多少，单位 m/s² 每弧度，越大越硬。灰线是后轴的。</>,
      ]}>
        <Block id="need" title="要几个 g，就得斜多少">
          <Step kind="derive"><P id="whole" />能算出开到 {m`\vn`} 个 g 时前轴用掉了几成抓地 {m`\vUf`}。侧偏角换力的式子是 {m`\vUf = 1-(1-\valf/\vas)^3`}（<R eq="whole/brush" />）。倒过来解出 {m`\valf`}，再对 {m`\vn`} 求导，就知道多要一点点 g 得多斜几度：</Step>
          <Eq id="need" />
          <p>后轴一样，把 {m`f`} 换成 {m`r`}。载荷转移已经在 {m`\vUf`} 里面，所以前轴分走几成也会改变它。</p>
        </Block>
        <Block id="remain" title="这根轴还有多硬">
          <p>{m`\vcf`} 可以读成<strong>前轴还有多硬</strong>：再多斜一点，还能换来多少横向加速度。{m`\vcr`} 是后轴的。</p>
          <p>刚打方向时最硬。越接近用满，曲线越平，再斜也换不来力，它就越接近零。</p>
        </Block>
      </Beside>

      <Beside id="joint" picture={<Joint />} notes={[<>{m`\vlam`} 是 0.46，稳在 1.25 g。{m`\vJ`} 的四个数都朝弯心为正，单位 m/s² 每弧度。下标的第一个数是哪一头变，第二个数是哪根轴多斜。</>]}>
        <Block id="joint" title="一头多斜，另一头也跟着软">
          <p>两头共用一次载荷转移。一根轴多出了力，搬走的载荷变多，另一根轴也跟着软一点。前轴每多斜 1 弧度，车头多 <V id="own" /> m/s²，车尾反而少 <V id="other" />。</p>
          <Step kind="approx">偏得很少，所以曲线换成切线，四个数排成两行两列的矩阵 {m`\vJ`}：它把 {m`(\vxf,\vxr)`} 变成车头、车尾各多出多少加速度。</Step>
          <Step kind="derive">让两头各要各的 g，同样的办法给出 {m`\valf(\vaf,\var)`} 和 {m`\valr(\vaf,\var)`}。各对 {m`\vaf`}、{m`\var`} 求偏导，排成矩阵，再求逆，就是 {m`\vJ`}。两头要是一起多要一点，又回到刚才那条曲线：</Step>
          <Eq id="joint" />
        </Block>
      </Beside>

      <Beside id="tug" picture={<Tug />} notes={[<>同一辆车，同样 1.25 g。偏差也一样，前轴 1°，后轴 1.2°。只画车尾：车身的方向和车尾走的方向之间的角，每秒各边转多少。</>]}>
        <Block id="tug" title="车越快，路线越弯不回来">
          <Step kind="derive">把<R eq="slip" />和<R eq="yaw" />各减去它们在稳态的样子。{m`\vde`} 没有动，减掉了；{m`\vom`} 多出 {m`\vv(\vxr-\vxf)/\vL`}，两个加速度多出 {m`\vJ`} 乘 {m`(\vxf,\vxr)`}：</Step>
          <Eq id="matrix" />
          <p>还是那场拔河。第一项是车头多转进去，乘着 {m`\vv`}；第二项是路线多弯回来，除着 {m`\vv`}。车快了，第一项变大，第二项变小。</p>
        </Block>
      </Beside>

      <Beside id="modes" picture={<Modes />} notes={[<>还是这两个弯。横着是时间，竖着是和一开始比还剩几倍。{m`\vS`} 的单位是 1/s，负的往下掉，正的往上长。</>]}>
        <Block id="modes" title="回不回来，看两个数的正负">
          <Step kind="derive">和<P id="damper" />一样，试 {m`e^{\vS t}`}，{m`\vS`} 就是这个矩阵的特征值，一共两个。偏差要消失，两个 {m`\vS`} 的实部都得是负的。</Step>
          <p>不用真的去解。两个特征值加起来等于对角线的和，乘起来等于行列式。乘开，{m`\vv^2/\vL^2`} 的两项消掉：</p>
          {d`\vSo\vSt = \frac{\det\vJ}{\vv^2}+\frac{(J_{22}-J_{12})-(J_{11}-J_{21})}{\vL}`}
          <p>和永远是负的，所以只看积。积是正的，两个都在消失；积是负的，一定有一个是正的，偏差越长越快。</p>
        </Block>
      </Beside>

      <Beside id="bracket" picture={<Bracket />} notes={[
        <>还是 {m`\vlam`} 0.46、1.25 g 的那辆车。两段长度都从零线往上量，单位 s²/m²。</>,
        <>下面三小幅是碰歪 1° 以后的三秒，车速是临界的八成、正好、一又四分之一倍。最下面的灰线换了一辆后轴更硬的车。</>,
      ]}>
        <Block id="roots" title="正负只由两段长度定">
          <Step kind="derive">二阶矩阵的逆写得出来，由<R eq="joint" />，{m`J_{22}-J_{12} = \det\vJ/\vcf`}，{m`J_{11}-J_{21} = \det\vJ/\vcr`}。所以</Step>
          <Eq id="roots" />
          <p>{m`\det\vJ`} 总是正的，它改得了多快，改不了正负。正负只看方括号：{m`1/\vv^2`} 随车速缩短，另一段只看前后轴差多少。</p>
          <Aside title={<>旁证：为什么只剩下 {m`\vcf`} 和 {m`\vcr`}</>}><p>这不是凑巧。积是零的时候，有一种偏差停在那里不动；不动就是稳稳地过弯，两头要的 g 一样，只认稳态的曲线。</p></Aside>
        </Block>
        <Block id="critical" title="临界车速：比它快，就不再自己回来">
          <p><strong>后轴更硬，{m`\vcr>\vcf`}</strong>：方括号永远是正的，多快都回得来。快到一定程度，车尾会左右摆几下再停。越快，停得越慢。</p>
          <p><strong>前轴更硬，{m`\vcf>\vcr`}</strong>：总有一个车速让两段一样长，这叫<strong>临界车速</strong>：</p>
          <Eq id="critical" />
          <p>再快，软掉的车尾就拉不回多转进去的车头。这时两个 {m`\vS`} 都是实数，所以<strong>它不会先摆几下提醒你，只是回得越来越慢，然后就不回来了</strong>。</p>
          <p>离极限很远时，后轴压得重一点，也会比前轴略软。可是那时的临界车速有 <V id="odd" />，碰不到。</p>
        </Block>
      </Beside>

      <Beside id="wheel" picture={<Wheel />} notes={[<>还是 {m`\vlam`} 0.46 的那辆车，车速一直是 100 km/h，慢慢把弯收紧。{m`\vde`} 从正前方量起，往弯里为正，图里写成度。</>]}>
        <Block id="wheel" title="坐在车里，也能感觉到这个点">
          <Step kind="derive">把<R eq="yaw" />用在稳稳过弯的时候，{m`\vom=\vn\vg/\vv`}：</Step>
          <Eq id="steer" />
          <p>车速不变，每多要 1 个 g，方向要多打 {m`\frac{\vL\vg}{\vv^2}+\frac{\vg}{\vcf}-\frac{\vg}{\vcr}`}。让它等于零，解出来的 {m`\vv`} 正好就是临界车速。过了它，<strong>想多拐一点，反而要把方向往回收</strong>。</p>
        </Block>
      </Beside>

      <Beside id="fade" picture={<Fade />} notes={[<>两辆车只差前轴分走几成 {m`\vlam`}。白线是前轴的 {m`\vcf`}，灰线是后轴的 {m`\vcr`}，都画到各自的极限为止。</>]}>
        <Block id="fade" title="后轴先用满，就先软">
          <p>接回<P id="whole" />的平衡 {m`\vB`}。先用满的那根轴，先软到零。</p>
          <p><strong>后轴先满（{m`\vB<0`}）</strong>，{m`\vcr\to0`}，临界车速也跟着掉到零。所以不管开多快，<strong>还没到极限就已经不再自己回来</strong>。</p>
          <p><strong>前轴先满（{m`\vB>0`}）</strong>，快到极限时 {m`\vcf`} 更小，小模型里就没有临界车速了。整车还要 {m`\vB`} 再正一点，后面数给你看。</p>
        </Block>
      </Beside>

      <Explore id="edge" code={EDGE} controls={<EdgeKnobs />} reads={<EdgeReads />} notes={<>
        <p>{m`\vlam`} 从 0.51 减到 0.46，平衡变成 <V id="bal" />，极限只从 <V id="top0" /> 掉到 <V id="top1" /> g；可是从 <V id="edge" /> 起就不再自己回来，比极限低 <V id="edgeLost" />。</p>
        <p>0.51 刚好在两根轴一起用满的边上，后轴其实早满了一丝。查得再细一些，它从 <V id="edgeEven" /> 起也不再自己回来，离极限只有 <V id="evenLost" />。</p>
        <p>0.46、1.30 g 时 {m`\vcf = ${q("askF")}`}，{m`\vcr = ${q("askR")}`}，代进<R eq="critical" />是 <V id="askV" />，车自己已经开到 <V id="car" />。</p>
      </>}>
        <Edge />
      </Explore>

      <Explore id="poke" code={POKE} controls={<PokeKnobs />} reads={<PokeReads />} notes={<>
        <p>g 一样，两根轴还有多硬就一样，临界车速都是 <V id="hold" />。变的是车自己的速度：从 <V id="vSlow" /> 快到 <V id="vFast" />。大弯里从 <V id="edgeFast" /> 起就不再自己回来，1.25 g 时碰歪的一点三秒以后变成 <V id="rest" /> 倍。</p>
        <p><strong>同一辆车，快弯要比慢弯多留一点转向不足。</strong></p>
      </>}>
        <Poke />
      </Explore>

      <Beside id="three" picture={<Three />} notes={[<>参考车，默认设定，完整计算。上面每个弯从左往右越开越快，实线是碰歪了会自己回来的，竖线是极限。平衡是正的，就是前轴先用满。下面的横条越长，回得越慢。</>]}>
        <Block id="three" big title="放回整车：三个弯都回得来">
          <Step kind="approx">方程不用改，换掉“两头各要几个 g，前后轴各斜几度”这一段就行。整车里有下压力、差速器、外倾角、轮子斜着的影响和真正的横摆惯量，照样得到 {m`\vJ`}、{m`\vcf`} 和 {m`\vcr`}。载荷还是当作立刻到位。</Step>
          <p>参考车默认设定，三个弯的弯中都是前轴先满。小模型说这样的车一直回得来，完整计算也这样说。</p>
          <p>可是<strong>弯越快，回得越慢</strong>。平衡从慢弯的 <V id="BS" /> 减到快弯的 <V id="BF" />，碰歪的一点消掉一半，从 <V id="backS" />变成 <V id="backF" />。快弯剩下的余地最少，换一下设定，它最先出事。</p>
          <p className="dim">实验室自己不算这一页的事，这里的数都是拿它的曲线接着算的。</p>
        </Block>
      </Beside>

      <Beside id="swap" picture={<Swap />} notes={[<>蓝的是默认，红的是把前弹簧从 <V id="springF" /> 放软到 <V id="springSoft" />，别的都不动。空心的一段不会自己回来，竖线是极限。</>]}>
        <Block id="swap" title="极限高了，敢用的反而少了">
          <p><P id="spring" />算过，前弹簧放软，三个弯都能更快。放到最软的 <V id="springSoft" />，慢弯和中速弯都快了，也都还回得来。</p>
          <p>快弯的极限也从 <V id="topF" /> 升到 <V id="easyTopF" />。可是平衡从 <V id="BF" /> 变成 <V id="easyBF" />，后轴先满了：从 <V id="easyEdgeF" /> 起，碰歪了就不再自己回来，离极限还有 <V id="lostEasy" />。</p>
          <p>原来一直到 <V id="topF" /> 都会自己回来，现在只到 <V id="easyEdgeF" />。<strong>只看最多能到几个 g，看不出这辆车变难开了。</strong>快弯的这几个数是按这辆车算的，换一辆车，从哪里开始会不一样。</p>
        </Block>
      </Beside>

      <Beside id="longer" picture={<Longer />} notes={[<>快弯，两辆车的平衡都是 <V id="easyBF" />：一辆是前弹簧最软的整车，一辆是小模型。竖着是后轴有多硬，是前轴的几倍；整车的这个数，轮胎以外还算进了差速器拧车身的那一份。下面空心的一段是不再自己回来的，数字是它占极限的几成。</>]}>
        <Block id="longer" title="整车的后轴，软得更晚，掉得更快">
          <p>还是这辆前弹簧最软的车，快弯。平衡同样是 <V id="easyBF" />，小模型在极限前 <V id="lostSmall" /> 就不再自己回来，整车要到 <V id="lostEasy" />。</p>
          <p>整车多算了好几件事，要紧的是<P id="tyre" />讲的两件：<strong>后轮还要推车，车头和车轮斜着</strong>。只加上这两件，<V id="lostSmall" /> 就变成了 <V id="lostPush" />，其余各件加起来只动了不到一个百分点。</p>
          <p>两件事方向相反。车斜着滚有拖拽（<R eq="tyre/scrub" />），要靠后轮推，而拖拽到接近极限时才猛涨，后轴就软得晚；车头和车轮斜着，又让它软得早一点。两件合起来，推车占上风，所以<strong>警告来得更晚，留给你的余地也更窄</strong>。</p>
        </Block>
      </Beside>

      <Beside id="delay" picture={<Delay />} notes={[<>前弹簧最软的那辆车，快弯 130 m，方向不动。竖着是和刚碰歪时比，偏差是几倍。灰的一条是人的延迟。</>]}>
        <Block id="delay" title="不再自己回来，不等于失控">
          <p>前面一直假设方向不动，真的车手会修。修得轻松还是吃力，可以拿两段时间比一比：偏差翻一倍要多久，人从车动到手动要多久。</p>
          <p>还是这辆车，开到极限的九成半，偏差每 <V id="double95" />翻一倍；到九成八，只要 <V id="double98" />，等 0.3 秒再动手，它已经是原来的 <V id="wait" />。</p>
          <p>人的延迟没有现成的数。<a href="https://publications.lib.chalmers.se/records/fulltext/205692/local_205692.pdf">一组卡车模拟器试验</a>用模型去拟合车手在滑路上救车的动作，得到 0.19 到 0.34 秒。两段时间差不多长。</p>
          <p>救不救得回，还要看那时一共偏了多少、前轮还剩多少力，这一页没有算。</p>
        </Block>
      </Beside>

      <Beside id="cloud" picture={<Cloud />} notes={[<>每个灰点是一对弹簧在一个弯里，前后各从最软到最硬，三个弯都有。蓝圈是默认，红点是前弹簧放到最软以后。</>]}>
        <Block id="cloud" title="看平衡，就知道要往回退多少">
          <p>42 对弹簧、三个弯都算一遍，有一条很好记的规律：<strong>平衡在 +1% 以上，一直回得来。降到零附近，极限前面就空出三四个百分点；再往负走，每负 1 个百分点，大约再多退两个。</strong></p>
          <p>所以要给转向不足留一点余地，不要调到正好是零。点在左边的几乎全是快弯：弯越快，平衡本来就越靠近零。</p>
          <p>换防倾杆又怎样？默认的弹簧下，42 种防倾杆没有一种把哪个弯推过去。它们挪平衡的本事比弹簧小。</p>
          <p>“一直”是查到离极限 0.3% 的地方。这条规律是从参考车上数出来的，不是推出来的。</p>
        </Block>
      </Beside>

      <Beside id="lean" picture={<Lean />} notes={[<>从车后面看，左转，方向在 0.05 秒里打到 2.5°，100 km/h，慢放。歪的角度画大 14 倍。{m`\vph`} 从竖直量起，往弯外歪为正，单位弧度。{m`\vIx`} 单位 kg·m²。{m`\vHf`} 是车身每秒多歪 1 弧度，前轴多顶回来的力矩，单位 N·m·s；后轴的 {m`\vHr`} 一样量。</>]}>
        <Block id="lean" big title="车身歪过去，要花时间">
          <Step kind="derive">补上开头欠的一条。车身自己就是<P id="damper" />的那种弹簧、质量、减振器，只是在转：{m`\vIx\ddot{\vph}+(\vHf+\vHr)\dot{\vph}+(\vKf+\vKr)\vph`} 等于侧向力掀它的力矩。每根轴搬走多少载荷，看这根轴一共顶住了多少力矩：</Step>
          <Eq id="late" />
          <p>停稳以后 {m`\dot{\vph}=0`}，回到<R eq="arb/moment" />，全由弹簧和防倾杆说了算。可是刚开始歪的时候 {m`\vph`} 还几乎是零，{m`\dot{\vph}`} 已经很大，<strong>这时谁多分载荷，由减振器说了算</strong>。</p>
        </Block>
      </Beside>

      <Beside id="late" picture={<Late />} notes={[
        <>同样在 100 km/h 打一下方向，最后稳在 <V id="lateEnd" />。蓝是原始，两条红线是前后减振器各取 150% 和 10%，和反过来。压缩和回弹一样。</>,
        <>同一个比例尺。上面三条是打方向 0.1 秒时，下面一条是车身歪到底以后。单位 N，两根轴加在一起。</>,
      ]}>
        <Block id="late" title="载荷分得差很远，车头几乎没有感觉">
          <p>前后减振器调到完全相反的两头。方向打下去 0.1 秒，前轴分走 <V id="shareA" /> 还是 <V id="shareB" />，全看减振器。</p>
          <p>车头的转动却几乎叠在一起，0.2 秒时只差 <V id="turnGap" />。一秒以后车往弯里走了 <V id="aside" />，两辆车相差 <V id="asideGap" />。</p>
        </Block>
        <Block id="why" title="它说了算的时候，没有多少可分">
          <p>载荷搬来搬去，按<R eq="whole/axle" />，亏掉的抓地是 {m`2\vb\vD^2`}，跟着平方走。刚打方向时一共还没搬多少，平方以后更小，怎么分都亏不了多少。</p>
          <p>等到搬得多了，车身已经快歪到底，减振器又没有速度了。<strong>有得分的时候，它说了不算。</strong></p>
          <p>它也挪不动“不再自己回来”的那个点：在那个点上 {m`\vS=0`}，一切都变得无限慢，和速度有关的力都是零。横摆惯量也一样，只改快慢，改不了正负。</p>
        </Block>
      </Beside>

      <Beside id="toe" picture={<Toe />} notes={[
        <>从上面看前轴，左转，画的是内束。{m`\vbe`} 从不带束角的方向量起，朝车身中线偏为正，单位弧度。角度都画大了。</>,
        <>100 km/h，完整计算。蓝是没有束角，红是外束，灰是内束，都拐到同一个 0.8 g。</>,
      ]}>
        <Block id="toe" title="内束：外侧轮帮的忙更多">
          <p><P id="toe" />讲过，<strong>束角</strong>让左右两个前轮一开始就各斜一点，朝车身中线偏叫内束，朝外偏叫外束。直着走时两边抵消，过弯就不抵消了。</p>
          <Step kind="approx">外侧轮多斜 {m`\vbe`}，压着 {m`\vWf/2+\vDf`}；内侧轮少斜 {m`\vbe`}，压着 {m`\vWf/2-\vDf`}。侧偏角不大时，力大致正比于载荷乘侧偏角，两个加起来正比于 {m`\vWf\valf+2\vDf\vbe`}。内束时外侧轮帮的忙多，前轴就可以少斜一点：</Step>
          <Eq id="toe" />
          <p>{m`\vDf`} 正比于 {m`\vn`}，所以它改的正是这条线的斜率，也就是前轴有多硬。</p>
        </Block>
        <Block id="toeout" title="外束：同一个弯要多打，车头也更早到位">
          <p>完整计算同意：0.8 g 时，前轮内束 0.5° 要斜 <V id="slipIn" />，外束 0.5° 要斜 <V id="slipOut" />。</p>
          <p>外束让前轴变软，要拐同一个弯，方向得多打一点。第一下前轮的力就更大，车头更早到位。<a href="https://www.canberratimes.com.au/story/7160656/">常听到的说法</a>“前轮外束，入弯更灵；后轮内束，车尾更稳”，在这里都成立。</p>
          <p><strong>同样的方向，外束的车其实拐得少；它快，是快在拐同一个弯的时候。</strong></p>
        </Block>
      </Beside>

      <Beside id="knobs" picture={<Knobs />} notes={[<>100 km/h，拐到同一个 0.8 g；右边一栏是前弹簧最软的那辆车，在快弯里。蓝线是没有再改别的时候，圆圈是起点，箭头是终点。防倾杆从 <V id="soft" /> 到 <V id="stiff" />，束角从 0.5° 到反过来 0.5°，惯量从多 15% 到少 15%，减振器同上。</>]}>
        <Block id="knobs" big title="防倾杆挪临界点，束角挪快慢">
          <p>防倾杆挪的主要是“从几个 g 起回不来”，前轮束角挪的主要是“车头转到九成”，后轮束角两样都挪，减振器两样都挪不动。</p>
          <p>默认的车没有这个点，所以右边拿前弹簧最软的那辆车来比。前防倾杆调到最硬、后面最软，快弯就又一直回得来了。</p>
          <p>所以不管调什么，先看它属于哪一边：<strong>改了稳态曲线的，能改变车回不回得来；只跟速度有关的，只能改变它走得多快。</strong>车尾甩出去回不来，要去找弹簧、防倾杆和载荷，不要找减振器。</p>
        </Block>
        <Block id="use" title="坐进 GT7 里怎么用">
          <p><strong>先问它回不回得来，再问它转得快不快。</strong>前一个看弯中的平衡，后一个主要看车速。</p>
          <ul>
            <li><strong>快弯里没有预兆就甩出去</strong>：后轴先软了。先看前弹簧是不是放得太软、后弹簧是不是太硬、后翼是不是减多了，往回收一点；也可以前防倾杆调硬、后防倾杆调软，直到快弯又有一点推头。代价是慢弯也更推头。</li>
            <li><strong>慢弯推头，快弯发飘</strong>：别为了慢弯把前弹簧一直放软，那会把快弯推过临界点。先保快弯。</li>
            <li><strong>左右换向时车头慢半拍</strong>：前轮往外束挪一点，配重放回正中。代价是直道上多一点拖拽，轮胎也磨得快。它本来就只有零点几秒，别指望调出另一辆车。</li>
            <li><strong>后轮不要外束。</strong>车头变慢，临界点也提前，两头都亏。</li>
            <li><strong>入弯的手感，不要去找减振器。</strong>它管颠簸和路肩。</li>
            <li><strong>不调车也能做的</strong>：弯越快，方向打得越早、越柔。</li>
          </ul>
        </Block>
        <Block id="limits" title="什么时候不灵，还欠着什么">
          <p>平衡已经在 +1% 以上的弯，差不多到极限都回得来，再加转向不足只会变慢。上面说的都是车速不变；踩着刹车或者油门，平衡会变，临界点也跟着变。这辆车出弯踩下油门时，三个弯都是后轴先满，默认设定也不例外。GT7 里束角的正负号、有没有像这样算瞬态，都还没有核对。</p>
          <p><strong>假设的。</strong>横摆惯量是估计，上下一成半，车头到位的时间就差大约三十毫秒，回不回得来不受影响。整块滑动的角度取 8°，换成 6° 和 10°，小模型的临界点从 <V id="full6" /> 到 <V id="full10" />，挪得不多。</p>
          <p><strong>没有算的。</strong>轮胎斜了以后，要再滚一小段路，力才跟上来。<a href="https://en.wikipedia.org/wiki/Relaxation_length">公开的数值</a>是 0.12 到 0.45 m，不是 GT3 的实测；取最长的，也只到 {m`\vtau`} 的 <V id="relax" />，会让车头再慢一点。转向机构的松紧、左右前轮打的角度不一样，也没有算。</p>
          <p><strong>还欠着的。</strong>这一页的车速一直不变。可是方向打下去的那一刻，刹车常常还没有松开：载荷跑到了前轮，前轴又要刹又要拐，后轴轻了也要刹。那时哪一头先软，下一个要讲的就是它。</p>
        </Block>
      </Beside>
    </>
  );
}
