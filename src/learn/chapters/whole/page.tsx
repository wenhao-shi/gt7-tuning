import { codeOf } from "../../kit/code.ts" with { type: "macro" };
import { kit } from "../../kit/kit.tsx";
import { Aside, Checks, Sec, Step } from "../../kit/Prose.tsx";
import { hands, usePassed } from "../../state.ts";
import { Bodies, Ends, Load, Slip, Turning } from "./figures.tsx";
import { shareNow } from "./start.ts";

const { m, d, q, quote, V, Eq, R, P, Figure, Experiment } = kit("whole"), { use } = hands("whole");

/** 每个实验背后正在跑的代码 */
const SLIP = codeOf("learn/model/tyre.ts", "slipUse", "grip"), LOAD = codeOf("learn/model/tyre.ts", "grip", "axleGrip"), ENDS = codeOf("learn/model/car.ts", "plain", "used", "limits", "balance");

/** 读者自己调出来的 λ，写进正文 */
function Mine() {
  const lam = use(shareNow), done = usePassed("whole/ends");
  return done ? <>你在<R fig="ends" /> 里调出来的是 {m`\vlam = ${lam.toFixed(3)}`}，</> : <>答案在 {m`\vlam = ${q("star")}`} 附近（<R fig="ends" /> 可以自己调出来），</>;
}

export default function Whole() {
  return (
    <>
      <p className="lead">同一辆车，同一个弯，每次都比上一次快一点。总有一次它不肯再拐了：要么车头一直往外推，要么车尾先甩出去。</p>
      <p>调校里的很多项目，改的都是这件事：<strong>哪一头先滑</strong>。接下来就追着它问到底。这一页从牛顿定律出发，搭一个能算的小模型，最后剩下一个未知数；<P id="arb" />讲一个零件，把这个未知数算出来；<P id="again" />拿结果去和实验室的完整计算比，看差多少，差在哪里。</p>
      <p>需要的只有牛顿第二定律、力矩和积分，汽车方面的词用到时再解释。每一步左边都标着它的来历：<b className="kind">推导</b>是从前面算出来的，<b className="kind">近似</b>是为了算得动而有意简化的，<b className="kind">实验拟合</b>是测出来的，<b className="kind">定义</b>只是起个名字。式子和图的编号、公式里的字母，指一下就能看到内容和单位。</p>

      <Sec title="车为什么能拐弯">
        <Step kind="derive">先把整辆车当成一个点。它以速度 {m`\vv`} 走半径 {m`\vR`} 的圆弧，快慢不变，方向一直在变，所以有一个指向弯心的加速度 {m`\vay = \vv^2/\vR`}。有加速度就要有力：</Step>
        <Eq id="turn" />
        <p>这个力是谁给的？碰得到车的只有空气和地面。空气主要把车往后拖、往下压，留到<P id="again" />再算。往弯心拉的力只能来自地面，而车碰到地面的地方只有四块，每块大约一只手掌那么大，叫做<strong>接地面</strong>。</p>
        <Step kind="define">把横向加速度写成重力加速度的倍数，{m`\vn = \vay/\vg`}。平时说“过弯 1.4 个 g”，说的就是 {m`\vn = 1.4`}。</Step>
        <p>代进 <R eq="turn" />，要的侧向力是 {m`\vF = \vn\,\vm\vg`}。{m`\vm\vg`} 正好是四个轮子压地面的力，所以 {m`\vn`} 还有第二个意思：<strong>四块接地面平均要达到的摩擦系数</strong>。这辆车用 <V id="v100" /> 过半径 <V id="radius" /> 的弯，{m`\vn = ${q("n100")}`}。</p>
        <Figure id="turning" note="拐弯的力只能来自四块接地面。车速加一成，要的力加两成多，因为它正比于速度的平方。"><Turning /></Figure>
        <p>于是问题变小了一点：一块接地面最多能出多少侧向力？它又是怎么出的？</p>
      </Sec>

      <Sec title="轮胎怎么出侧向力">
        <p>轮子朝着哪边滚，就往哪边走，这时没有侧向力。要让地面从侧面推它，轮子朝着的方向和它真正走的方向必须差一个角度。这个角度叫<strong>侧偏角</strong>，记作 {m`\val`}。只有几度，坐在车里看不出来，但轮胎的侧向力全靠它。</p>
        <p>为什么差几度就有力？把胎面想成一排竖着的橡胶刷毛，毛根长在轮胎上，毛尖踩着地。接下来要用到四条假设：</p>
        <ul>
          <li>刷毛互不相连，每一根都像弹簧，歪多少就出多少力；</li>
          <li>毛根所在的胎体不变形，在接地面里走直线；</li>
          <li>接地面前后两端压得轻、中间压得重，压力按抛物线分布；</li>
          <li>毛尖踩得住就不滑；踩不住就滑，这时摩擦力等于摩擦系数乘压力。</li>
        </ul>
        <Step kind="approx">跟着一根刷毛走。它在接地面的前端踩到地，毛尖从此停在那里不动。轮子继续往前，毛根沿着轮子朝着的方向走了 {m`\vell\vu`}（{m`\vell`} 是接地面的长度，{m`\vu`} 从前端的 0 走到后端的 1）。两个方向差一个 {m`\val`}，所以毛根和毛尖在侧面错开了 {m`\vell\vu\tan\val`}。过弯时轮子朝向弯内多偏一点，毛尖被地面留在外面，歪了的刷毛就把轮子往弯内拉。每米胎面每错开一米要 {m`\vk`} 牛的力，于是</Step>
        <Eq id="bristle" />
        <p>刷毛越往后走歪得越厉害，力从前到后沿直线增大。可是地面能不能给出这么大的力，要看那里压得有多重。</p>
        <Step kind="approx">压力是抛物线，两端为零，可以写成 {m`C\,\vu(1-\vu)`}。它在整个接地面上加起来必须等于这个轮子压着的力 {m`\vN`}，也就是 {m`\int_0^1 C\,\vu(1-\vu)\,\vell\,\mathrm d\vu = C\vell/6 = \vN`}，由此定出 {m`C = 6\vN/\vell`}：</Step>
        <Eq id="pressure" />
        <Step kind="derive">刷毛踩得住的条件是 {m`\vq \le \vmu\vp`}。越靠后，想要的力越大，压力却在变小，所以<strong>滑动总是从后端开始</strong>。踩得住和踩不住的分界处两边相等：</Step>
        {d`\vk\vell\vu\tan\val = \vmu\,\frac{6\vN}{\vell}\,\vu(1-\vu) \qquad\Rightarrow\;\; 1-\vu = \frac{\vk\vell^2\tan\val}{6\vmu\vN}`}
        <p>分界点后面的 {m`1-\vu`} 正是在滑的那一截，给它一个名字 {m`\vt`}：</p>
        <Eq id="sliding" />
        <p>侧偏角到 {m`\vas`} 时 {m`\vt = 1`}，整块接地面都在滑。这辆车的轮胎取 {m`\vas = 8^\circ`}，是假设的数。</p>
        <Step kind="derive">把整块接地面的力加起来。前面 {m`1-\vt`} 这一截按刷毛的力算，后面 {m`\vt`} 这一截按摩擦的上限算：</Step>
        {d`\vF = \int_0^{1-\vt}\!\!\vk\vell\vu\tan\val\;\vell\,\mathrm d\vu \qquad+ \int_{1-\vt}^{1}\!\!\vmu\,\frac{6\vN}{\vell}\vu(1-\vu)\;\vell\,\mathrm d\vu`}
        <p>由 <R eq="sliding" />，第一项里的 {m`\vk\vell^2\tan\val`} 就是 {m`6\vmu\vN\vt`}。两个积分分别是 {m`3\vmu\vN\,\vt(1-\vt)^2`} 和 {m`\vmu\vN\,[\,3\vu^2-2\vu^3\,]_{1-\vt}^{1}`}。令 {m`x = 1-\vt`}，合起来：</p>
        {d`\frac{\vF}{\vmu\vN} = 3(1-x)x^2 + 1 - 3x^2 + 2x^3 = 1 - x^3`}
        <p>中间的项全部消掉了，剩下一个很干净的结果：</p>
        <Eq id="brush" />
        <Checks>
          <li>单位：{m`\vt`} 是两个力的比，没有单位；{m`\vmu\vN`} 是牛。</li>
          <li>侧偏角很小时，{m`1-(1-\vt)^3 \approx 3\vt`}，{m`\vF \approx \tfrac12\vk\vell^2\tan\val`}。力和角度成正比，也和摩擦系数无关，因为几乎没有哪里在滑。</li>
          <li>{m`\vt = 1`} 时 {m`\vF = \vmu\vN`}，就是中学的滑动摩擦。再加大角度也不会更多。</li>
        </Checks>
        <Experiment id="slip" code={SLIP} ask="整块滑动要 8°。侧向力用到最大值的 90% 时，侧偏角是多少？" options={["7.2°", "5.6°", quote("ninety")]} right={2}
          task={<>把侧偏角调到正好用掉 90%。然后改这个轮子压着的力，看看这个角度变不变、力变多少。</>}
          why={<p>90% 要求 {m`(1-\vt)^3 = 0.1`}，{m`\vt = 0.536`}，乘 8° 得 <V id="ninety" />。前几度换来大部分的力，后几度只是把剩下的一点挤出来，这就是曲线到顶以前先变平的原因。改载荷时这个角度不动，最大的力变了，但是没有按比例变：压得重一倍，力没有大一倍。下一节就讲这件事。</p>}>
          <Slip />
        </Experiment>
        <Step kind="approx">同一根轴上的两个轮子装在同一辆车上，走的路几乎平行，侧偏角相差大约是轮距除以弯道半径，这里是 <V id="trackOverR" />。而整块滑动的角度 {m`\vas`} 又几乎不随载荷变（见下面的旁证），压得重的和压得轻的会在同一个角度用满。所以可以当成<strong>左右两个轮子同时用满</strong>。从这里起，只要知道每个轮子最多能出多少力 {m`\vmu\vN`} 就够了。</Step>
        <Aside title="旁证：为什么全部滑动的角度几乎不随载荷变">
          <p>由 <R eq="sliding" />，{m`\tan\vas = 6\vmu\vN/(\vk\vell^2)`}。看起来压得越重角度越大，可是接地面也会变长。半径为 {m`r`} 的圆被压扁 {m`x`}，接触的弦长满足 {m`(\vell/2)^2 = r^2-(r-x)^2 \approx 2rx`}，所以 {m`\vell^2 \approx 8rx`}。轮胎在上下方向像一根弹簧，{m`x`} 正比于 {m`\vN`}，于是 {m`\vell^2`} 也正比于 {m`\vN`}，两者消掉。剩下的只有 {m`\vmu`} 随载荷的一点点下降，实验室里没有算它。</p>
          <p>实验室的轮胎还用角度本身代替了 {m`\tan`}。8° 以内两者最多差不到百分之一。</p>
        </Aside>
      </Sec>

      <Sec title="压得越重，每一牛换来的抓地越少">
        <p>中学里的摩擦系数是常数，和压力无关。橡胶不是这样。它很软，压在粗糙的路面上，真正贴住的面积先随压力增大；压得越重越接近贴满，再加力就换不来多少新的面积了。</p>
        <Step kind="fit">所以摩擦系数随载荷下降。轮胎在试验台上测出来的结果，在常用的载荷范围里接近一条直线。这一步没有更基本的道理可以推，只能靠测：</Step>
        <Eq id="sensitivity" />
        <p>{m`\vNz`} 是一个参考载荷，取这辆车平均每个轮子压着的力。{m`\vmuz = ${q("mu0")}`}、{m`\vs = ${q("s")}`} 是按赛车光头胎的常见水平假设的。</p>
        <Step kind="derive">乘上 {m`\vN`}，就是一个轮子最多能出的侧向力。把常数合并成两个：</Step>
        <Eq id="grip" />
        <p>这辆车 {m`\va = ${q("a")}`}，{m`\vb`} 的意思是每多压 1000 N，摩擦系数少 <V id="bk" />。{m`\va\vN`} 是中学的那部分，{m`-\vb\vN^2`} 是橡胶扣掉的那部分。</p>
        <Checks>
          <li>单位：{m`\va`} 没有单位，{m`\vb`} 是 {m`1/\mathrm N`}，两项都是牛。</li>
          <li>压着 1000 N 的轮子，摩擦系数是 <V id="muLight" />；压着 6000 N 的，只有 <V id="muHeavy" />。</li>
          <li>抛物线到 <V id="peak" /> 会掉头往下，那已经不是轮胎，是公式用过了头。这辆车压得最重的轮子也只有 <V id="heavy" />，离得很远。</li>
        </Checks>
      </Sec>

      <Sec title="左右压得不一样，就亏了">
        <p>过弯时外侧的轮子压得更重，内侧的更轻，原因下一节再说。先看后果。一根轴一共压着 {m`\vW`}，外侧轮多压 {m`\vD`}，内侧轮少压 {m`\vD`}。{m`\vD`} 叫这根轴的<strong>载荷转移</strong>。</p>
        <Step kind="derive">两个轮子各用一次 <R eq="grip" />，加起来：</Step>
        {d`\begin{aligned}\vFax &= \va\!\left(\tfrac{\vW}2+\vD\right)-\vb\!\left(\tfrac{\vW}2+\vD\right)^2\\ &\quad+\va\!\left(\tfrac{\vW}2-\vD\right)-\vb\!\left(\tfrac{\vW}2-\vD\right)^2\\ &= \va\vW-\vb\left(\tfrac12\vW^2+2\vD^2\right)\end{aligned}`}
        <Eq id="axle" />
        <p>一次的项里，外侧多得的正好是内侧少掉的，抵消了。平方的项抵消不掉。所以<strong>左右差 {m`\pm\vD`}，这根轴就正好亏掉 {m`2\vb\vD^2`} 的抓地</strong>，不多不少，也和轴压得多重无关。差两倍，亏四倍。</p>
        <Checks>
          <li>单位：{m`\vb\vD^2`} 是 {m`\mathrm N^{-1}\cdot\mathrm N^2 = \mathrm N`}。</li>
          <li>{m`\vD = 0`}：就是两个一样的轮子各压 {m`\vW/2`}。</li>
          <li>{m`\vD = \vW/2`}：内侧轮刚好离地，式子变成 {m`\va\vW-\vb\vW^2`}，正是一个轮子独自压着 {m`\vW`}。</li>
          <li>{m`\vb = 0`}：怎么分都不亏。<strong>如果摩擦系数不随载荷下降，左右压得均不均就无所谓，<P id="arb" />的零件也就调不了车。</strong></li>
        </Checks>
        <Experiment id="load" code={LOAD} ask="Δ 从 1000 N 加到 2000 N，亏掉的抓地变成原来的几倍？" options={["2 倍", "3 倍", "4 倍"]} right={2}
          task={<>前轴压着 {m`\vWf = ${q("Wf")}`}。要让它亏掉 5% 的抓地，{m`\vD`} 得有多大？滑块只告诉你现在亏多少牛，先用 <R eq="axle" /> 算出来再填。</>}
          why={<p>{m`\vD = 0`} 时前轴最多出 {m`\va\vWf-\tfrac12\vb\vWf^2 = ${q("evenF")}`}。令 {m`2\vb\vD^2`} 等于它的 5%，解出 {m`\vD = ${q("delta5")}`}。图上的红线是两个轮子连起来的弦。曲线往下弯，弦的中点总在曲线下面，低的那一段就是平均每个轮子亏的 {m`\vb\vD^2`}。</p>}>
          <Load />
        </Experiment>
      </Sec>

      <Sec title="一共搬多少，悬挂说了不算">
        <p>载荷为什么会从内侧搬到外侧？把整辆车当成一个硬的整体，看它的力矩。假设车在稳定地过弯：速度不变，车身歪到一个角度以后不再动，路面是平的，空气先不算。</p>
        <Step kind="derive">从车后面看，绕重心算力矩。四个轮子的侧向力加起来是 {m`\vm\vay`}，作用在地面上，比重心低 {m`\vh`}，要把车往弯外掀，力矩是 {m`\vm\vay\vh`}。车身没有越转越快，所以必须有别的力矩顶住它，只能是左右轮子压地面的力不一样：每根轴外侧多 {m`\vD`}、内侧少 {m`\vD`}，各离中线 {m`\vT/2`}，合起来是 {m`\vD\vT`}。两根轴加起来：</Step>
        <Eq id="transfer" />
        <p>看看右边有什么：质量、加速度、重心高、轮距。<strong>没有弹簧，也没有防倾杆。</strong>悬挂再怎么调，一共搬多少都不变，能变的只有前后两根轴各分多少。这辆车每 1 g 要搬 <V id="sum1" />，相当于把 <V id="sum1kg" /> 的重量从内侧挪到外侧。</p>
        <Checks>
          <li>单位：{m`\mathrm{kg\cdot m/s^2\cdot m/m} = \mathrm N`}。</li>
          <li>重心贴着地（{m`\vh\to0`}）或者车无限宽（{m`\vT\to\infty`}），就不搬了。赛车做得又低又宽，原因在这里。</li>
        </Checks>
        <Figure id="bodies" note="两次力矩平衡，都绕着重心算。从车后面看：侧向力要把车往外掀，左右压力的差把它顶住。从上面看：前后两根轴的侧向力谁也不能让车头越转越快。"><Bodies /></Figure>
        <Step kind="derive">再从上面看。前轴离重心 {m`\vlf`}，后轴离重心 {m`\vlr`}，加起来是轴距 {m`\vL`}。车头转动的快慢也不变，所以前后侧向力绕重心的力矩相等：{m`\vFf\,\vlf = \vFr\,\vlr`}。它们加起来又是 {m`\vm\vay`}，于是 {m`\vFf = \vm\vay\,\vlr/\vL`}。车停着的时候，绕后轴取力矩，前轴压着的重量是 {m`\vWf = \vm\vg\,\vlr/\vL`}，比例一模一样。两式相除：</Step>
        <Eq id="demand" />
        <p>每根轴要出的侧向力，是它自己压着的重量的 {m`\vn`} 倍。（前轮打着方向，力会偏一点点，这里不计。）所以车头重，前轴不一定就先滑：它要干的活多，压着它帮它抓地的重量也按同样的比例多。前后谁先滑，差别只能来自前面那个 {m`2\vb\vD^2`}，和重量本身扣掉的 {m`\tfrac12\vb\vW^2`}。</p>
      </Sec>

      <Sec title="哪一头先用满">
        <Step kind="define">一共要搬的载荷，前轴分走几成？先给它一个名字 {m`\vlam`}，数值还不知道。{m`\vDo`} 是 1 g 时一共要搬的，也就是上面的 <V id="sum1" />：</Step>
        <Eq id="split" />
        <Step kind="derive">一根轴“用满”，就是它要出的力等于它最多能出的力。前轴：<R eq="demand" /> 等于 <R eq="axle" />，</Step>
        {d`\vn\,\vWf = \va\vWf-\tfrac12\vb\vWf^2-2\vb\,\vlam^2\vDo^2\,\vn^2`}
        <p>两边除以 {m`\vWf`}，把带 {m`\vn`} 的移到左边。满足它的 {m`\vn`} 就是前轴的极限，记作 {m`\vnf`}。后轴同样，只是 {m`\vlam`} 换成 {m`1-\vlam`}：</p>
        <Eq id="limit" />
        <p>都是普通的一元二次方程。右边是左右压得一样时能到几个 g，左边第二项是载荷转移吃掉的。{m`\vlam`} 越大，前轴被吃掉的越多，{m`\vnf`} 越小，后轴正相反。</p>
        <Step kind="define">比较两个极限，就知道哪一头先滑，也知道差多少：</Step>
        <Eq id="balance" />
        <p>{m`\vB`} 为正，前轴先用满，后轴还有余量：再打方向车头也不多拐，往弯外推，这叫<strong>转向不足</strong>。{m`\vB`} 为负，后轴先用满，车尾往外甩，叫<strong>转向过度</strong>。实验室里“转向特性”表的百分数，说的就是这件事。</p>
        <Checks>
          <li>单位：{m`\vb\vDo^2/\vWf`} 是 {m`\mathrm N^{-1}\mathrm N^2/\mathrm N`}，没有单位，和 {m`\vn`} 一样。</li>
          <li>{m`\vb = 0`}：两根轴都是 {m`\vn = \va`}，不管 {m`\vlam`} 是多少，{m`\vB = 0`}。</li>
          <li>前后一样重、{m`\vlam = 0.5`}：两个方程相同，{m`\vB = 0`}。</li>
          <li>{m`\vh\to0`}：没有载荷可搬，{m`\vlam`} 不起作用。这辆车后轴重一点，每个后轮的摩擦系数低一点，{m`\vB = ${q("flat")}`}。</li>
          <li>内侧轮离地以后，这根轴分不到更多了，多出来的全归另一根轴。式子里没有这一条，代码里有。</li>
        </Checks>
        <Experiment id="ends" code={ENDS} ask="λ 从 0.5 加到 0.65，也就是前轴多分一些载荷转移。会怎样？" options={["前轴先滑，极限变低", "前轴先滑，极限变高", "后轴先滑，极限变低"]} right={0}
          task={<>找一个 {m`\vlam`}，让两根轴一起用满，这时整车的横向加速度最高。{m`\vlam`} 的起点来自你在<R fig="load" /> 里的 {m`\vD`}：它在 1 g 时一共要搬的载荷里占几成。</>}
          why={<><p>整车的极限由先用满的那根轴决定，另一根轴剩下的余量全浪费了。两条线一条往下、一条往上，交点处谁也不浪费，极限最高：{m`\vlam = ${q("star")}`}，{m`\vn = ${q("starLimit")}`}。</p><p>这个 {m`\vlam`} 会带到<P id="arb" />，看看零件给不给得出来。</p></>}>
          <Ends />
        </Experiment>
      </Sec>

      <Sec title="带走一条规则">
        <p>一辆没见过的车，弯里不够快，先问一句：<strong>哪根轴先用满？</strong>往弯外推，是前轴；车尾往外甩，是后轴。整车的极限由它决定，所以要帮的是它。去帮另一根，只是多出用不上的余量。</p>
        <p>怎么帮？这一页只找到一个办法：让它少分一点载荷转移。一共要搬多少，由重心高、轮距和过弯有多猛决定，躲不掉；搬在哪根轴上，可以挑。</p>
      </Sec>

      <Sec title="还差一个数">
        <p>模型齐了。给它质量、前后重量、重心高、轮距和一条轮胎曲线，它就能说出每根轴的极限，以及哪一头先滑。算的过程只有上面那几个函数。</p>
        <p>只有一个数是编的：{m`\vlam`}，载荷转移里前轴分走几成。<Mine />可是这辆车自己给的是多少？是什么东西在决定它？能不能调到想要的地方？</p>
        <p>从整车这一层看不出来，得去看零件。</p>
      </Sec>
    </>
  );
}
