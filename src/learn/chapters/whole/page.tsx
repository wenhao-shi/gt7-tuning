import { codeOf } from "../../kit/code.ts" with { type: "macro" };
import { kit } from "../../kit/kit.tsx";
import { Aside, Checks, Step } from "../../kit/Prose.tsx";
import { Bodies, Circle, Ends, EndsKnobs, EndsReads, Limits, Load, LoadKnob, LoadReads, Missing, Question, Rubber, Shift, Slip, SlipKnobs, SlipReads, SpeedKnob, SpeedReads, Tread, Turning } from "./figures.tsx";

const { m, d, q, V, Eq, R, P, Again, Block, Beside, Explore } = kit("whole");

/** 每个实验背后正在跑的代码 */
const TURN = codeOf("learn/chapters/whole/bend.ts"), SLIP = codeOf("learn/model/tyre.ts", "slipUse", "grip"), LOAD = codeOf("learn/model/tyre.ts", "grip", "axleGrip"), ENDS = codeOf("learn/model/car.ts", "plain", "used", "limits", "balance");

export default function Whole() {
  return (
    <>
      <p className="lead">同一辆车，同一个弯，每次都比上一次快一点。总有一次它不肯再拐了：要么车头一直往外推，要么车尾先甩出去。</p>
      <p>这一页一屏讲一件事，按 J 往后一屏，按 K 往前一屏。指着一个字母，图里的同一个量会亮起来；式子和图的编号也能点开看。需要的只有牛顿第二定律、力矩和积分，汽车方面的词用到时再解释。</p>

      <Beside id="question" picture={<Question />} notes={[<>从上面看，车往上开、往左转。这一页所有的图都是左转：弯心在左，右边的轮子是外侧轮。</>]}>
        <Block id="question" big title="哪一头先滑">
          <p>调校里的很多项目，改的都是这件事：<strong>哪一头先滑</strong>。接下来就追着它问到底。</p>
          <p>这一页从牛顿定律出发，搭一个能算的小模型，最后剩下一个未知数；<P id="arb" />讲一个零件，把它算出来；<P id="again" />拿结果去和实验室的完整计算比，看差多少，差在哪里。</p>
          <p>每一步都标着它的来历：<b className="kind">推导</b>是从前面算出来的，<b className="kind">近似</b>是为了算得动而有意简化的，<b className="kind">实验拟合</b>是测出来的，<b className="kind">定义</b>只是起个名字。</p>
        </Block>
      </Beside>

      <Beside id="circle" picture={<Circle />} notes={[
        <>{m`\vR`} 从弯心量到重心，单位 m。{m`\vv`} 沿着路，单位 m/s。{m`\vay`} 和 {m`\vF`} 指向弯心为正，直走时是 0；{m`\vay`} 的单位 m/s²，{m`\vF`} 是整辆车的，单位 N。</>,
        <>{m`\vn`} 没有单位，直走时是 0。{m`\vg`} 朝下，单位 m/s²。下面两支箭头按 <V id="v100" /> 时的比例画。</>,
      ]}>
        <Block id="turn" big title="车为什么能拐弯">
          <Step kind="derive">先把整辆车当成一个点。它以速度 {m`\vv`} 走半径 {m`\vR`} 的圆弧，快慢不变，方向一直在变，所以有一个指向弯心的加速度 {m`\vay = \vv^2/\vR`}。有加速度就要有力，这个往弯心拉的力叫<strong>侧向力</strong>：</Step>
          <Eq id="turn" />
        </Block>
        <Block id="patches" title="力只能来自四块接地面">
          <p>碰得到车的只有空气和地面。空气主要把车往后拖、往下压，留到<P id="again" />再算。往弯心拉的力只能来自地面，而车碰到地面的地方只有四块，每块大约一只手掌那么大，叫做<strong>接地面</strong>。</p>
          <Step kind="define">把横向加速度写成重力加速度的倍数，{m`\vn = \vay/\vg`}。平时说“过弯 1.4 个 g”，说的就是 {m`\vn = 1.4`}。</Step>
          <p>代进 <R eq="turn" />，要的侧向力是 {m`\vF = \vn\,\vm\vg`}。{m`\vm\vg`} 正好是四个轮子压地面的力，所以 {m`\vn`} 还有第二个意思：<strong>四块接地面平均要达到的摩擦系数</strong>。这辆车用 <V id="v100" /> 过半径 <V id="radius" /> 的弯，{m`\vn = ${q("n100")}`}。</p>
        </Block>
      </Beside>
      <Explore id="turning" code={TURN} controls={<SpeedKnob />} reads={<SpeedReads />} notes={<>
        <p>车速加一成，要的力加两成多，因为它正比于速度的平方。弯没有变，车也没有变，只是快了一点。</p>
        <p>图里那条“最多能给”的线，是这一页最后算出来的。一块接地面最多能出多少侧向力？它又是怎么出的？从一个轮子看起。</p>
      </>}><Turning /></Explore>

      <Beside id="tread" picture={<Tread />} notes={[
        <>{m`\val`} 从轮子朝着的方向量到它真正走的方向，两个方向一样时是 0；轮子朝弯内多偏是正。单位是度，放进式子里换成弧度。图里画大了。</>,
        <>毛尖踩在哪里，就留在哪里；毛根跟着轮子走。图里歪得比真的厉害很多。</>,
        <>{m`\vu`} 从前端的 0 到后端的 1；{m`\vell`} 是接地面的长度，单位 m。{m`\vq`} 指向弯心为正，单位 N/m。{m`\vk`}：取一米长的胎面，量它拉歪一米要多大力，单位 N/m²。</>,
        <>{m`\vp`} 其实朝下压进地面，这里横过来画，好和刷毛的力比。单位 N/m；整块加起来就是一个轮子压着地面的力 {m`\vN`}，单位 N。</>,
        <>{m`\vmu`} 是最大侧向力除以载荷，没有单位。{m`\vt`} 从后端往前量，占全长的几成：0 是全粘住，1 是全在滑。</>,
        <>{m`\vF`} 是这一个轮子的侧向力，单位 N，指向弯心。</>,
        <>{m`\vas`} 是整块刚好全部滑动时的 {m`\val`}，单位也是度或弧度。</>,
      ]}>
        <Block id="angle" big title="轮胎怎么出侧向力">
          <p>轮子朝着哪边滚，就往哪边走，这时没有侧向力。要让地面从侧面推它，轮子朝着的方向和它真正走的方向必须差一个角度。这个角度叫<strong>侧偏角</strong>，记作 {m`\val`}。</p>
          <p>只有几度，坐在车里看不出来，但轮胎的侧向力全靠它。</p>
        </Block>
        <Block id="brush" title="把胎面想成一排刷毛">
          <p>为什么差几度就有力？把胎面想成一排竖着的橡胶刷毛，毛根长在轮胎上，毛尖踩着地。接下来要用到四条假设：</p>
          <ul>
            <li>刷毛互不相连，每一根都像弹簧，歪多少就出多少力；</li>
            <li>毛根所在的胎体不变形，在接地面里走直线；</li>
            <li>接地面前后两端压得轻、中间压得重，压力按抛物线分布；</li>
            <li>毛尖踩得住就不滑；踩不住就滑，这时摩擦力等于摩擦系数乘压力。</li>
          </ul>
        </Block>
        <Block id="bristle" title="越往后，歪得越厉害">
          <Step kind="approx">跟着一根刷毛走。它在前端踩到地，毛尖从此停在那里不动。轮子继续往前，等这根刷毛到了 {m`\vu`} 这个位置，轮子已经朝着自己的方向滚过了 {m`\vell\vu`}。两个方向差一个 {m`\val`}，所以毛根和毛尖在侧面错开了 {m`\vell\vu\tan\val`}。</Step>
          <p>过弯时轮子朝向弯内多偏一点，毛根随着轮子往弯外挪，毛尖被地面留在靠弯内的一侧，歪了的刷毛就把轮子往弯内拉。每米胎面每错开一米要 {m`\vk`} 牛的力，于是</p>
          <Eq id="bristle" />
          <p>力从前到后沿直线增大。可是地面能不能给出这么大的力，要看那里压得有多重。</p>
        </Block>
        <Block id="pressure" title="中间压得重，两头压得轻">
          <Step kind="approx">压力是抛物线，两端为零，可以写成 {m`C\,\vu(1-\vu)`}。它在整个接地面上加起来必须等于这个轮子压着的力 {m`\vN`}，叫做<strong>载荷</strong>。也就是 {m`\int_0^1 C\,\vu(1-\vu)\,\vell\,\mathrm d\vu = C\vell/6 = \vN`}，由此定出 {m`C = 6\vN/\vell`}：</Step>
          <Eq id="pressure" />
        </Block>
        <Block id="sliding" title="滑动从后端开始">
          <Again eq="bristle" /><Again eq="pressure" />
          <Step kind="derive">刷毛踩得住的条件是 {m`\vq \le \vmu\vp`}。越靠后，想要的力越大，压力却在变小，所以<strong>滑动总是从后端开始</strong>。踩得住和踩不住的分界处两边相等：</Step>
          {d`\vk\vell\vu\tan\val = \vmu\,\frac{6\vN}{\vell}\,\vu(1-\vu) \qquad\Rightarrow\;\; 1-\vu = \frac{\vk\vell^2\tan\val}{6\vmu\vN}`}
          <p>分界点后面的 {m`1-\vu`} 正是在滑的那一截，给它一个名字 {m`\vt`}：</p>
          <Eq id="sliding" />
        </Block>
        <Block id="sum" title="整块加起来">
          <Step kind="derive">前面 {m`1-\vt`} 这一截按刷毛的力算，后面 {m`\vt`} 这一截按摩擦的上限算：</Step>
          {d`\vF = \int_0^{1-\vt}\!\!\vk\vell\vu\tan\val\;\vell\,\mathrm d\vu \qquad+ \int_{1-\vt}^{1}\!\!\vmu\,\frac{6\vN}{\vell}\vu(1-\vu)\;\vell\,\mathrm d\vu`}
          <p>由 <R eq="sliding" />，第一项里的 {m`\vk\vell^2\tan\val`} 就是 {m`6\vmu\vN\vt`}。两个积分分别是 {m`3\vmu\vN\,\vt(1-\vt)^2`} 和 {m`\vmu\vN\,[\,3\vu^2-2\vu^3\,]_{1-\vt}^{1}`}。令 {m`x = 1-\vt`}，中间的项全部消掉：</p>
          {d`\frac{\vF}{\vmu\vN} = 3(1-x)x^2 + 1 - 3x^2 + 2x^3 = 1 - x^3`}
          <Eq id="brush" />
        </Block>
        <Block id="slid" title="斜到头，就是普通的滑动摩擦">
          <Again eq="brush" />
          <p>侧偏角到 {m`\vas`} 时 {m`\vt = 1`}，整块接地面都在滑。这辆车的轮胎取 {m`\vas = 8^\circ`}，是假设的数。</p>
          <Checks>
            <li>{m`\vt = 1`} 时 {m`\vF = \vmu\vN`}，就是中学的滑动摩擦。再加大角度也不会更多。</li>
            <li>侧偏角很小时，{m`1-(1-\vt)^3 \approx 3\vt`}，{m`\vF \approx \tfrac12\vk\vell^2\tan\val`}。力和角度成正比，也和摩擦系数无关，因为几乎没有哪里在滑。</li>
            <li>单位：{m`\vt`} 是两个力的比，没有单位；{m`\vmu\vN`} 是牛。</li>
          </Checks>
        </Block>
      </Beside>
      <Explore id="slip" code={SLIP} controls={<SlipKnobs />} reads={<SlipReads />} notes={<>
        <p>用掉 90% 要求 {m`(1-\vt)^3 = 0.1`}，{m`\vt = 0.536`}，乘 8° 得 <V id="ninety" />。前几度换来大部分的力，后几度只是把剩下的一点挤出来。</p>
        <p>式子里用的是 {m`\tan`}，这里的读数直接用角度算：{m`\vt = \val/\vas`}。1°、压着 3500 N 时，读数是 <V id="byAngle" />，按 {m`\tan`} 算是 <V id="byTan" />。8° 以内，两种算法最多差出最大力的 <V id="tanGap" />。</p>
        <p>到 8° 时整块都在滑，{m`\vt = 1`}。从 8° 拖到 10°，{m`\vt`} 停在 1，力停在 {m`\vmu\vN`}，两种算法都不再变。</p>
        <p>改载荷时，用掉几成不变，最大的力变了，但是没有按比例变：压得重一倍，力没有大一倍。</p>
      </>}><Slip /></Explore>

      <Beside id="rubber" picture={<Rubber />} notes={[
        <>两条都是一个轮子的曲线。{m`\vas`} 是同一个角度，两条都在那里走平。</>,
        <>{m`\vmu`} 是一个轮子的，没有单位。{m`\va`} 是把直线延长到载荷为零时的 {m`\vmu`}；{m`\vb`} 是直线往下的斜率，单位 1/N。{m`\vs`} 是载荷每多一个 {m`\vNz`}，少掉 {m`\vmuz`} 的几成。</>,
        <>{m`\vFax`} 是一个轮子整块在滑时的侧向力，单位 N，压着 0 时是 0。灰虚线是 {m`\va\vN`}，两条线之间差的就是 {m`\vb\vN^2`}。</>,
      ]}>
        <Block id="together" title="左右两个轮子同时用满">
          <Step kind="approx">同一根轴上的两个轮子互相平行，侧着走的速度一样，往前走的速度不一样：外侧比内侧快。快出来的占这根轴中点速度的几成，等于轮距除以弯道半径，这里是 <V id="trackOverR" />。所以两边的侧偏角也只差角度自己的 <V id="trackOverR" />：4° 时只差 <V id="slipGap" />，直走时不差。这一点差别不算。而 {m`\vas`} 随载荷变得不多，这里当成不变，压得重的和压得轻的就在同一个角度用满。所以可以当成<strong>左右两个轮子同时用满</strong>。</Step>
          <p>从这里起，只要知道每个轮子最多能出多少力 {m`\vmu\vN`} 就够了。</p>
          <Aside title="旁证：为什么全部滑动的角度随载荷变得不多">
            <p>由 <R eq="sliding" />，{m`\tan\vas = 6\vmu\vN/(\vk\vell^2)`}。看起来压得越重角度越大，可是接地面也会变长。一个圆被压扁一点点，由勾股定理，接触长度的平方和压扁的深度成正比。轮胎在上下方向像一根弹簧，压扁的深度又和 {m`\vN`} 成正比。于是 {m`\vell^2`} 正比于 {m`\vN`}，两者消掉。剩下的只有 {m`\vmu`} 随载荷的下降：从 1000 N 到 6000 N，{m`\vmu`} 降 <V id="muDrop" />，全部滑动的角度也该跟着小这么多。实验室里没有算它，{m`\vas`} 当成不变。</p>
          </Aside>
        </Block>
        <Block id="rubber" big title="压得越重，每一牛换来的抓地越少">
          <p>中学里的摩擦系数是常数，和压力无关。橡胶不是这样。它很软，压在粗糙的路面上，真正贴住的面积先随压力增大；压得越重越接近贴满，再加力就换不来多少新的面积了。</p>
          <Step kind="fit">所以摩擦系数随载荷下降。轮胎在试验台上测出来的结果，在常用的载荷范围里接近一条直线。这一步没有更基本的道理可以推，只能靠测：</Step>
          <Eq id="sensitivity" />
          <p>{m`\vNz`} 是一个参考载荷，取这辆车平均每个轮子压着的力。{m`\vmuz = ${q("mu0")}`}、{m`\vs = ${q("s")}`} 是按赛车光头胎的常见水平假设的。</p>
        </Block>
        <Block id="grip" title="一个轮子最多能出多少">
          <Step kind="derive">乘上 {m`\vN`}，就是一个轮子最多能出的侧向力。把常数合并成两个：</Step>
          <Eq id="grip" />
          <p>这辆车 {m`\va = ${q("a")}`}，{m`\vb`} 的意思是每多压 1000 N，摩擦系数少 <V id="bk" />。{m`\va\vN`} 是中学的那部分，{m`-\vb\vN^2`} 是橡胶扣掉的那部分。</p>
          <Checks>
            <li>单位：{m`\va`} 没有单位，{m`\vb`} 是 {m`1/\mathrm N`}，两项都是牛。</li>
            <li>压着 1000 N 的轮子，摩擦系数是 <V id="muLight" />；压着 6000 N 的，只有 <V id="muHeavy" />。</li>
            <li>抛物线到 <V id="peak" /> 会掉头往下，那已经不是轮胎，是公式用过了头。这辆车压得最重的轮子也只有 <V id="heavy" />，离得很远。</li>
          </Checks>
        </Block>
      </Beside>

      <Beside id="shift" picture={<Shift />} notes={[
        <>{m`\vW`} 是一整根轴压着的，单位 N。{m`\vD`} 和停着时比，停着是 0；是一个轮子的变化，左右两个轮子相差 {m`2\vD`}。单位 N。箭头是地面往上顶轮子的力。</>,
        <>正方形的边长是一个轮子压着的力，所以面积就是式子里的那个平方。蓝虚线是左右一样重的时候，红的是现在。</>,
        <>{m`\vD`} 最多到 {m`\vW/2`}，这时内侧轮压着 0。</>,
      ]}>
        <Block id="shift" big title="左右压得不一样，就亏了">
          <p>过弯时外侧的轮子压得更重，内侧的更轻，原因等一下再说，先看后果。一根轴一共压着 {m`\vW`}，外侧轮多压 {m`\vD`}，内侧轮少压 {m`\vD`}。</p>
          <p>{m`\vD`} 叫这根轴的<strong>载荷转移</strong>。</p>
        </Block>
        <Block id="axle" title="平方的那一项抵消不掉">
          <Step kind="derive">两个轮子各用一次 <R eq="grip" />，加起来：</Step>
          {d`\begin{aligned}\vFax &= \va\!\left(\tfrac{\vW}2+\vD\right)-\vb\!\left(\tfrac{\vW}2+\vD\right)^2\\ &\quad+\va\!\left(\tfrac{\vW}2-\vD\right)-\vb\!\left(\tfrac{\vW}2-\vD\right)^2\\ &= \va\vW-\vb\left(\tfrac12\vW^2+2\vD^2\right)\end{aligned}`}
          <Eq id="axle" />
          <p>一次的项里，外侧多得的正好是内侧少掉的，抵消了。平方的项抵消不掉。所以<strong>左右差 {m`\pm\vD`}，这根轴就正好亏掉 {m`2\vb\vD^2`} 的抓地</strong>，不多不少，也和轴压得多重无关。差两倍，亏四倍。</p>
        </Block>
        <Block id="extremes" title="推到头，看看对不对">
          <Again eq="axle" />
          <Checks>
            <li>{m`\vD = \vW/2`}：内侧轮刚好离地，式子变成 {m`\va\vW-\vb\vW^2`}，正是一个轮子独自压着 {m`\vW`}。</li>
            <li>{m`\vD = 0`}：就是两个一样的轮子各压 {m`\vW/2`}。</li>
            <li>{m`\vb = 0`}：怎么分都不亏。<strong>如果摩擦系数不随载荷下降，左右压得均不均就无所谓，<P id="arb" />的零件也就调不了车。</strong></li>
            <li>单位：{m`\vb\vD^2`} 是 {m`\mathrm N^{-1}\cdot\mathrm N^2 = \mathrm N`}。</li>
          </Checks>
        </Block>
      </Beside>
      <Explore id="load" code={LOAD} controls={<LoadKnob />} reads={<LoadReads />} notes={<>
        <p>前轴压着 {m`\vWf = ${q("Wf")}`}。{m`\vD = 0`} 时它最多出 {m`\va\vWf-\tfrac12\vb\vWf^2 = ${q("evenF")}`}。{m`\vD`} 到 {m`${q("delta5")}`}，{m`2\vb\vD^2`} 正好是它的 5%。</p>
        <p>斜着的红线把两个轮子连起来。曲线往下弯，连线的中点总在曲线下面，低的那一段就是平均每个轮子亏的 {m`\vb\vD^2`}。</p>
      </>}><Load /></Explore>

      <Beside id="bodies" picture={<Bodies />} notes={[
        <>{m`\vh`} 从地面量到重心，单位 m。{m`\vF`} 是四个轮子的侧向力加起来，作用在地面上，单位 N。</>,
        <>{m`\vDf`}、{m`\vDr`} 是前轴、后轴各自的载荷转移：和停着时比，外侧轮多压、内侧轮少压的 N。{m`\vT`} 是左右轮胎中线的距离，单位 m。</>,
        <>{m`\vFf`}、{m`\vFr`} 是一整根轴的，左右两个轮子加起来，指向弯心为正，单位 N。{m`\vlf`}、{m`\vlr`} 沿着车身量，单位 m。</>,
        <>{m`\vWf`}、{m`\vWr`} 是一整根轴的，车停在平地上时量，单位 N。{m`\vL = \vlf+\vlr`}，单位 m。</>,
      ]}>
        <Block id="moment" big title="一共搬多少，悬挂说了不算">
          <p>载荷为什么会从内侧搬到外侧？把整辆车当成一个硬的整体，看它的力矩。假设车在稳定地过弯：速度不变，车身歪到一个角度以后不再动，路面是平的，空气先不算。</p>
          <Step kind="derive">从车后面看，绕重心算力矩。四个轮子的侧向力加起来是 {m`\vm\vay`}，作用在地面上，比重心低 {m`\vh`}，要把车往弯外掀，力矩是 {m`\vm\vay\vh`}。</Step>
        </Block>
        <Block id="transfer" title="左右压力的差，把它顶住">
          <Step kind="derive">车身没有越转越快，所以必须有别的力矩顶住它，只能是左右轮子压地面的力不一样：每根轴外侧多 {m`\vD`}、内侧少 {m`\vD`}，各离中线 {m`\vT/2`}，合起来是 {m`\vD\vT`}。两根轴加起来：</Step>
          <Eq id="transfer" />
          <p>右边只有质量、加速度、重心高、轮距。<strong>没有弹簧，也没有防倾杆。</strong>悬挂再怎么调，一共搬多少都不变，能变的只有前后两根轴各分多少。这辆车每 1 g 要搬 <V id="sum1" />，相当于把 <V id="sum1kg" /> 的重量从内侧挪到外侧。</p>
          <Checks>
            <li>单位：{m`\mathrm{kg\cdot m/s^2\cdot m/m} = \mathrm N`}。</li>
            <li>重心贴着地（{m`\vh\to0`}）或者车无限宽（{m`\vT\to\infty`}），就不搬了。赛车做得又低又宽，原因在这里。</li>
          </Checks>
        </Block>
        <Block id="yaw" title="前后两股力，谁也不能让车头越转越快">
          <Step kind="derive">再从上面看。前轴离重心 {m`\vlf`}，后轴离重心 {m`\vlr`}，加起来是轴距 {m`\vL`}。车头转动的快慢也不变，所以前后侧向力绕重心的力矩相等：{m`\vFf\,\vlf = \vFr\,\vlr`}。它们加起来又是 {m`\vm\vay`}，于是 {m`\vFf = \vm\vay\,\vlr/\vL`}。</Step>
          <p>前轮打着方向，力会偏一些，左右两个轮子出的力又不一样大。这一页先不计，讲到<P id="tyre" />再补上。</p>
        </Block>
        <Block id="demand" title="压着多少，就要出多少">
          <Step kind="derive">车停着的时候，绕后轴取力矩，前轴压着的重量是 {m`\vWf = \vm\vg\,\vlr/\vL`}，比例和侧向力的一模一样。两式相除：</Step>
          <Eq id="demand" />
          <p>每根轴要出的侧向力，是它自己压着的重量的 {m`\vn`} 倍。所以车头重，前轴不一定就先滑：它要干的活多，压着它帮它抓地的重量也按同样的比例多。</p>
          <p>前后谁先滑，差别只能来自前面那个 {m`2\vb\vD^2`}，和重量本身扣掉的 {m`\tfrac12\vb\vW^2`}。</p>
        </Block>
      </Beside>

      <Beside id="limits" picture={<Limits />} notes={[
        <>{m`\vlam`} 从 0 到 1，没有单位。{m`\vDo`} 是横向加速度 1 g 时两根轴一共搬的，单位 N；开到 {m`\vn`} 个 g 就是 {m`\vDo\vn`}。图里先画 {m`\vlam = 0.65`}，是举例。</>,
        <>{m`\vnf`}：车速慢慢加，前轴刚好用满时的 {m`\vn`}，单位是几个 g。仍然按 {m`\vlam = 0.65`} 画。</>,
        <>{m`\vnr`} 是后轴的。{m`\vB`} 写成 %：正是前轴先用满，负是后轴先用满，0 是一起用满。</>,
        <>重心放到地面上：两根轴能出的力都不随 {m`\vn`} 下降了。</>,
      ]}>
        <Block id="split" big title="哪一头先用满">
          <Step kind="define">一共要搬的载荷，前轴分走几成？先给它一个名字 {m`\vlam`}，数值还不知道。{m`\vDo`} 是 1 g 时一共要搬的，也就是上面的 <V id="sum1" />：</Step>
          <Eq id="split" />
        </Block>
        <Block id="limit" title="要出的，碰上能出的">
          <Step kind="derive">一根轴“用满”，就是它要出的力等于它最多能出的力。前轴：<R eq="demand" /> 等于 <R eq="axle" />，</Step>
          {d`\vn\,\vWf = \va\vWf-\tfrac12\vb\vWf^2-2\vb\,\vlam^2\vDo^2\,\vn^2`}
          <p>两边除以 {m`\vWf`}，把带 {m`\vn`} 的移到左边。满足它的 {m`\vn`} 就是前轴的极限 {m`\vnf`}。后轴同样，只是 {m`\vlam`} 换成 {m`1-\vlam`}：</p>
          <Eq id="limit" />
          <p>都是普通的一元二次方程。右边是左右压得一样时能到几个 g，左边第二项是载荷转移吃掉的。{m`\vlam`} 越大，前轴被吃掉的越多，{m`\vnf`} 越小，后轴正相反。</p>
        </Block>
        <Block id="balance" title="差几成，就是平衡">
          <Step kind="define">比较两个极限，就知道哪一头先滑，也知道差多少：</Step>
          <Eq id="balance" />
          <p>{m`\vB`} 为正，前轴先用满，后轴还有余量：再打方向车头也不多拐，往弯外推，这叫<strong>转向不足</strong>。{m`\vB`} 为负，后轴先用满，车尾往外甩，叫<strong>转向过度</strong>。实验室里“转向特性”表的百分数，说的就是这件事。</p>
        </Block>
        <Block id="flat" title="没有载荷可搬，λ 就不起作用">
          <Checks>
            <li>{m`\vh\to0`}：没有载荷可搬，{m`\vlam`} 不起作用。这辆车后轴重一点，每个后轮的摩擦系数低一点，{m`\vB = ${q("flat")}`}。</li>
            <li>{m`\vb = 0`}：两根轴都是 {m`\vn = \va`}，不管 {m`\vlam`} 是多少，{m`\vB = 0`}。</li>
            <li>前后一样重、{m`\vlam = 0.5`}：两个方程相同，{m`\vB = 0`}。</li>
            <li>单位：{m`\vb\vDo^2/\vWf`} 是 {m`\mathrm N^{-1}\mathrm N^2/\mathrm N`}，没有单位，和 {m`\vn`} 一样。</li>
            <li>内侧轮离地以后，这根轴分不到更多了，多出来的全归另一根轴。式子里没有这一条，代码里有。</li>
          </Checks>
        </Block>
      </Beside>
      <Explore id="ends" code={ENDS} controls={<EndsKnobs />} reads={<EndsReads />} notes={<>
        <p>整车的极限由先用满的那根轴决定，另一根轴剩下的余量全浪费了。两条线一条往下、一条往上，交点处谁也不浪费，极限最高：{m`\vlam = ${q("star")}`}，{m`\vn = ${q("starLimit")}`}。</p>
        <p>这个 {m`\vlam`} 会带到<P id="arb" />，看看零件给不给得出来。</p>
      </>}><Ends /></Explore>

      <Block id="rule" big title="带走一条规则">
        <p>一辆没见过的车，弯里不够快，先问一句：<strong>哪根轴先用满？</strong>往弯外推，是前轴；车尾往外甩，是后轴。整车的极限由它决定，所以要帮的是它。去帮另一根，只是多出用不上的余量。</p>
        <p>怎么帮？这一页只找到一个办法：让它少分一点载荷转移。一共要搬多少，由重心高、轮距和过弯有多猛决定，躲不掉；搬在哪根轴上，可以挑。</p>
      </Block>

      <Beside id="missing" picture={<Missing />} notes={[<>{m`\vlam`} 从 0 到 1，没有单位：0 是全归后轴，1 是全归前轴。</>]}>
        <Block id="missing" big title="还差一个数">
          <p>模型齐了。给它质量、前后重量、重心高、轮距和一条轮胎曲线，它就能说出每根轴的极限，以及哪一头先滑。</p>
          <p>这些数都给定了，其中 {m`\vas`}、{m`\vmuz`}、{m`\vs`} 是假设的轮胎。还没有着落的只剩 {m`\vlam`}，载荷转移里前轴分走几成：前面的实验里，它是随手拖出来的。最好的地方在 {m`\vlam = ${q("star")}`} 附近。</p>
          <p>这辆车自己的 {m`\vlam`} 由弹簧、防倾杆和摆臂决定，换了它们就能挪。后面几页从这些零件把它算出来。</p>
        </Block>
      </Beside>
    </>
  );
}
