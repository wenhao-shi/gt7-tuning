import { codeOf } from "../../kit/code.ts" with { type: "macro" };
import { kit } from "../../kit/kit.tsx";
import { Checks, Step } from "../../kit/Prose.tsx";
import { Across, Angles, Arc, AxleKnob, AxleReads, Axles, Back, Both, CarAxles, Design, Hill, Laps, Laws, Lean, LeanKnobs, LeanReads, Other, OtherKnobs, OtherReads, Three } from "./figures.tsx";

const { m, d, q, V, Eq, R, P, Beside, Block, Explore } = kit("camber");

/** 每个实验背后正在跑的代码 */
const LEAN = codeOf("learn/chapters/camber/lean.ts", "lost", "leans"), AXLE = codeOf("learn/chapters/camber/lean.ts", "times", "timesLong", "bestSet"), OTHER = codeOf("learn/chapters/camber/model.ts", "axleMost", "topOf");

export default function Camber() {
  return (
    <>
      <p className="lead">轮子立直了，胎面才平平地踩在地上。可是走近一辆赛车，四个轮子的顶部都往车身里面歪，看着像坏了。是故意装成这样的，GT7 也让你调。为什么要装歪？歪多少？</p>
      <p><P id="links" />最后留下的问题正好挡在前面：车身往弯外歪，带着轮子一起歪；车轮抬起时，摆臂又把它扳回来一点。先算出过弯时轮子到底朝哪边倒，再问倒着的轮胎抓地还一样吗。</p>

      <Beside id="three" picture={(at) => <Three at={at} />} notes={[
        <>从车后面看右前轮。灰线竖直，白线跟着车轮，角度画大了。红色的是上摆臂。</>,
        <>车往左拐，所以右前轮在外侧。灰线还是竖直的，角度画大了。</>,
        <>单看车轮抬起：车身不歪，只往下沉，角度画大了。</>,
      ]}>
        <Block id="set" big title="装车时就歪">
          <p>三件事一起决定车轮朝哪边倒。第一件是装上去的样子：把上摆臂调短，车轮顶部就被拉向车身。短 <V id="perDeg" /> 大约是 1°。</p>
          <p>停着时顶部朝车身倒的角度叫<strong>外倾角</strong>，记作 {m`\vcs`}。GT7 里叫负外倾角，数越大越往里倒。</p>
        </Block>
        <Block id="roll" title="车身歪，车轮跟着歪">
          <p>过弯时车身往弯外歪 {m`\vph`}。摆臂装在车身上，就把车轮也往外带。白线还朝里，但是离灰线近了。</p>
        </Block>
        <Block id="rise" title="车轮抬起，又倒回来">
          <p>车轮相对车身抬起时，顶部往车身里面多倒一点。<P id="links" />算过，每抬 1 米倒 {m`1/\vxO`} 弧度。</p>
          <p>过弯时外侧轮正好是抬起的那个，所以被带走的，又还回来一点。</p>
        </Block>
      </Beside>

      <Beside id="angles" picture={<Angles />} notes={[
        <>{m`\vcs`}：停着时，从竖直线量到车轮的中线。顶部朝车身是正，立直是 0，单位度或弧度。四个轮子各有一个，左右一样。</>,
        <>虚线和车身一起歪了 {m`\vph`}。从它量到车轮中线，就是相对车身的倾斜，朝车身是正。角度都画大四倍。</>,
        <>{m`\vco`}、{m`\vci`} 从竖直线量，朝弯心是正，立直是 0，每个车轮各一个。点线是车身不歪时车轮的位置，从它量起，{m`\vcl`} 朝弯外是正。</>,
      ]}>
        <Block id="garage" big title="三个角，别弄混">
          <p>都说“车轮倒了几度”，可是从哪条线量，得到的是三个不同的角。</p>
          <p>第一个是<strong>停着时，相对竖直线</strong>。它就是调校单上的外倾 {m`\vcs`}。左右两个轮子都朝车身倒，所以方向相反。这辆车前轮 <V id="setF" />，后轮 <V id="setR" />。</p>
        </Block>
        <Block id="body" title="相对车身，几乎没变">
          <p>第二个是<strong>过弯时，相对车身</strong>。车身歪了，和它一起歪的那条线也歪了，坐在车里看，车轮还是老样子。</p>
          <p>变的只有摆臂扳回来的一点：开到极限，外侧前轮从 <V id="setF" /> 变成 <V id="bodyOut" />，内侧变成 <V id="bodyIn" />。</p>
        </Block>
        <Block id="ground" title="相对路面，才是轮胎感觉到的">
          <p>第三个是<strong>过弯时，相对路面</strong>，叫<strong>倾斜</strong>，记作 {m`\vc`}。顶部朝弯心倒是正的，朝弯外是负的。轮胎只认这一个。</p>
          <Step kind="derive">外侧轮朝车身倒，就是朝弯心倒，从 {m`+\vcs`} 开始；内侧轮朝车身倒却是朝弯外，从 {m`-\vcs`} 开始。车身一歪，两个轮子都往弯外转了同样多，记作 {m`\vcl`}：</Step>
          <Eq id="lean" />
          <p>所以同一次侧倾，把外侧轮扶直，把内侧轮推得更歪。</p>
        </Block>
      </Beside>

      <Beside id="back" picture={<Back />} notes={[<>{m`\vpt`} 是左右轮心的连线和地面的夹角，一整根轴一个，{m`\vph`} 是车身和地面的夹角，停着都是 0，往弯外歪是正。{m`\vxO`} 从接地点水平量到瞬心 <i>O</i>，单位 m。{m`\vT/2`} 是接地点到车身中线。角度画大了。</>]}>
        <Block id="lost" big title="侧倾带走多少">
          <Step kind="derive">车身歪 {m`\vph`}，带走的是整个 {m`\vph`}。但是里面有一份 {m`\vpt = \vD\vT/\vKt`} 是轮胎压扁造成的（<R eq="spring/tyre" />），那时悬挂没有动。剩下的 {m`\vph-\vpt`} 才让外侧车轮收进去 {m`\tfrac{\vT}2(\vph-\vpt)`}。乘 {m`1/\vxO`}，就是扳回来的角度。内侧轮往下伸同样多，扳回来的一样，也是朝弯心：</Step>
          <Eq id="lost" />
          <Checks>
            <li>两根摆臂平行又等长，{m`\vxO\to\infty`}：什么也不扳回来，{m`\vcl = \vph`}。</li>
            <li>这辆车 {m`\vT/2\vxO = ${q("giving")}`}，车身歪掉的角度，扳回来的只有一成半。车身每歪 1°，外侧前轮少朝弯心倒 <V id="per" /> 左右。</li>
          </Checks>
        </Block>
      </Beside>
      <Explore id="lean" code={LEAN} controls={<LeanKnobs />} reads={<LeanReads />} notes={<>
        <p>开到 <V id="edge" /> g，车身歪 <V id="roll" />，扳回来一点，带走 <V id="lost" />。要让外侧轮在弯里正好剩 <V id="best" />，停着时就得多装这么多，是 <V id="outer" />。可是装得越多，内侧轮越往弯外倒。<strong>左右两个轮子要的正好相反，设定却只有一个。</strong></p>
        <p>原始设定开到极限，外侧前轮朝弯心 <V id="outF" />，后轮 <V id="outR" />；内侧朝弯外，前 <V id="inF" />，后 <V id="inR" />。</p>
      </>}><Lean /></Explore>

      <Beside id="arc" picture={<Arc />} notes={[
        <>{m`\vr`} 从轮心量到地面，{m`\vell`} 是接地面的长度，单位都是 m。{m`\vu`} 前端是 0，后端是 1。{m`\vc`} 从竖直线量起。弯曲画得比真的大得多。</>,
        <>{m`\vq`}：每米长的胎面出多少侧向力，单位 N/m，朝着轮子倒的那边是正。上面那条是 {m`\vmu`} 乘压力，摩擦的上限。</>,
      ]}>
        <Block id="arc" big title="倒着滚，毛根走的是弧">
          <p>现在问轮胎。先拿<P id="whole" />的刷毛来推，看能走多远。车还是直着往前走，没有侧偏角。</p>
          <Step kind="derive">胎面上的一圈是个斜着的圆。离最低点 {m`x`} 的地方，这个圆高出 {m`x^2/2\vr`}；圆是斜的，高出多少，就往倒的那边偏出多少的 {m`\sin\vc`} 倍。所以从上面看，毛根走一段弧，两头偏向倒的那边。</Step>
          <Step kind="derive">毛尖在前端踩住地面，以后走直线。前端 {m`x = \vell/2`}，毛根和毛尖错开的是两者之差：</Step>
          {d`\frac{\sin\vc}{2\vr}\left[\frac{\vell^2}{4}-\vell^2\left(\vu-\tfrac12\right)^2\right] \qquad= \frac{\vell^2\sin\vc}{2\vr}\,\vu(1-\vu)`}
          <Eq id="arc" />
        </Block>
        <Block id="early" title="力来得早一点，最大的却没有多">
          <p>毛尖把毛根往倒的那边拉。所以<strong>倾斜的轮子不用侧偏角，自己就有一点侧向力，朝着它倒的方向</strong>。</p>
          <Step kind="derive">加起来是 {m`\int_0^1\vq\,\vell\,\mathrm d\vu = \vk\vell^3\sin\vc/12\vr`}。侧偏角很小时的侧向力是 {m`\tfrac12\vk\vell^2\tan\val`}（<R eq="whole/brush" />的第一条检查）。两者相比，倾斜 1° 只顶得上侧偏角 {m`\vell/6\vr`} 度。接地面按 15 cm 算，是 <V id="thrust" />，很小。</Step>
          <p><strong>最大的侧向力一点也没有多。</strong>整块都在滑时，每一处出的力都是 {m`\vmu\vp`}，加起来还是 {m`\vmu\vN`}，和刷毛先前怎么歪没有关系。刷毛说明不了极限为什么会变高，得换一个方向去看。</p>
        </Block>
      </Beside>

      <Beside id="across" picture={<Across />} notes={[
        <>{m`\vom`}：最外边的压力比平均多出的，除以平均，没有单位。压匀时是 0，外边重是正。一个车轮一个。</>,
        <>按 {m`\vom = 0.8`}、压着参考载荷画。虚线是压匀时每一条能出的力，浅的多出，深的少出。</>,
        <>{m`\vcb`} 从竖直线量起，朝弯心是正，单位度或弧度。角度画大了。</>,
      ]}>
        <Block id="skew" big title="过弯时，外边压得更重">
          <p>前面只看接地面的前后，当作它从里边到外边压得一样重。过弯时不是这样。</p>
          <Step kind="approx">看外侧轮。地面在最下面把它往弯心推，车在高一点的地方把它往弯外拉。两个力一上一下，想把胎面往外翻，靠外的一边就压得更重。把压力当成沿宽度直线变化：从里边 {m`x=-1`} 到外边 {m`x=1`}，每一处是平均值的 {m`1+\vom x`} 倍。</Step>
        </Block>
        <Block id="uneven" title="压得不匀，抓地就亏">
          <Step kind="approx">把胎面沿宽度切成窄条，每一条都按 <R eq="whole/sensitivity" /> 的规律：压得越重，摩擦系数越小。所以重的一条多出的力，抵不上轻的一条少掉的。这一条的摩擦系数是 {m`\va-\vb\vN(1+\vom x)`}，再乘压力，对宽度取平均：</Step>
          {d`\tfrac12\int_{-1}^{1}\left[\va\vN(1+\vom x)-\vb\vN^2(1+\vom x)^2\right]\mathrm dx`}
          <Eq id="across" />
          <p>这和 <R eq="whole/axle" /> 是同一件事：<strong>一根轴左右压得不匀会亏，一条轮胎里外压得不匀也会亏。</strong></p>
        </Block>
        <Block id="flatten" title="朝弯心倒，把压力扳平">
          <p>轮子往弯心倒，里边的胎面被按下去，外边松开，方向正好相反。</p>
          <Step kind="approx">扳回多少和倾斜成正比。总有一个角度正好扳平，叫它 {m`\vcb`}。那么 {m`\vom`} 正比于 {m`1-\vc/\vcb`}，亏掉的抓地正比于它的平方。</Step>
          <p>所以抓地随倾斜的变化是一个小山包：在 {m`\vcb`} 最高，往两边按平方下降。</p>
        </Block>
      </Beside>

      <Beside id="hill" picture={<Hill />} notes={[
        <>竖着量的是一个车轮最多能出的侧向力，朝弯心，单位 N，画成立直时的几倍。{m`\vnu`} 是山顶多出的几成，{m`\vcb`} 从立直量起。纵轴不从 0 开始。</>,
        <>{m`\vFx`}：一个车轮往前推或往后刹的力，单位 N，画的是最多能出的。往里、往外倒一样亏。</>,
      ]}>
        <Block id="grip" big title="多出来的抓地，是一座小山包">
          <Step kind="fit">山包的形状推得出来，两个数推不出来：山顶在几度，比立直时高几成。这取决于胎侧多软、胎面多宽、充了多少气，只能测。把高出的几成叫 {m`\vnu`}，实验室写成</Step>
          <Eq id="grip" />
          <p>写成除法，只是为了倾斜很大时抓地不会变成负数。<strong>这辆车取 {m`\vcb = ${q("best")}`}、{m`\vnu = ${q("more")}`}，两个都是假设的</strong>，后面会看它们错了会怎样。刷毛那一点倾斜力也算进 {m`\vnu`} 里了。</p>
          <Checks>
            <li>{m`\vc = 0`}：和立直时一样。{m`\vc = \vcb`}：多 {m`\vnu`}。{m`\vc = 2\vcb`}：又和立直时一样。</li>
            <li><V id="more" /> 说得通吗？由 <R eq="across" />，压着 {m`\vNz`} 时亏掉 {m`\vs\vom^2/3`}。立直时亏 <V id="more" />，要 {m`\vom`} 约 <V id="skew" />，最外边压得快有平均的两倍重。里边刚好要离地时 {m`\vom = 1`}，也只亏 <V id="third" />；亏得更多，胎面就得有一截悬空。</li>
          </Checks>
        </Block>
        <Block id="brakes" title="刹车和加速，立直最好">
          <Step kind="approx">刹车和加速时没有侧向力来推偏压力，轮子一倒，压力就偏了，纯粹是亏。所以往前、往后的抓地在立直时最大。假设山包一样宽：</Step>
          <Eq id="long" />
          <p>直线刹车时，轮子倒 <V id="best" /> 少 <V id="stockLong" />，倒 6° 少 <V id="sixLong" />。<strong>弯里赚的，要拿直道上的来换。</strong></p>
          <p>往前、往后的这一半完全没有测量过，只有上面的道理。</p>
        </Block>
      </Beside>

      <Beside id="both" picture={<Both />} notes={[
        <>原始设定，开到极限。虚线是 {m`\vcb`}，箭头是还差多少，角度画大四倍。{m`\vFo`}、{m`\vFi`} 是外侧、内侧一个车轮立直时最多能出的侧向力，朝弯心，单位 N。</>,
        <>{m`\vcx`} 和 {m`\vcs`} 量法一样，前轴左右两个轮子共用一个。上面三条线按式子里的平方画，单位 N。</>,
      ]}>
        <Block id="opposite" big title="一个设定，照顾两个轮子">
          <p>两个轮子都想朝弯心倒 {m`\vcb`}。外倾加一度，外侧轮近了一度，内侧轮却远了一度。外侧要多装，内侧最好反过来装。</p>
          <p>听谁的？看谁更能出力。外侧前轮压得重，立直时能出的力大约是内侧的八倍，所以主要听它的，但不能全听。</p>
        </Block>
        <Block id="best" title="两边亏的加起来，哪里最少">
          <Step kind="approx">靠近山顶时，<R eq="grip" /> 比最大值少 {m`\vnu(1-\vc/\vcb)^2`}。两个轮子一共亏掉的，正比于</Step>
          {d`\vFo\left(\vcb-\vco\right)^2+\vFi\left(\vcb-\vci\right)^2 \qquad= \vFo\left(\vcb+\vcl-\vcs\right)^2+\vFi\left(\vcb+\vcl+\vcs\right)^2`}
          <Step kind="derive">对 {m`\vcs`} 求导，令它等于零：{m`\vFo(\vcb+\vcl-\vcs) = \vFi(\vcb+\vcl+\vcs)`}。解出来：</Step>
          <Eq id="best" />
          <p>括号里是只顾外侧轮时的答案：轮胎想要的，加上侧倾带走的。后面的分数是折扣：内侧轮还压得越重，越要打折。<strong>{m`\vnu`} 不在里面</strong>：它决定装错了亏多少，不决定该装多少。</p>
          <Checks>
            <li>内侧轮离地，{m`\vFi = 0`}：不打折，只顾外侧轮。</li>
            <li>左右压得一样重，比如直着开：{m`\vcx = 0`}，立直最好。</li>
          </Checks>
        </Block>
      </Beside>
      <Explore id="axle" code={AXLE} controls={<AxleKnob />} reads={<AxleReads />} notes={<>
        <p>只顾外侧轮要 <V id="outer" />，照顾整根轴退到 <V id="bestF" />：外侧轮在山顶上，退一点几乎不亏；内侧轮在陡坡上，退一点就赚。</p>
        <p>山顶很平：从 <V id="bestF" /> 偏 1°，前轴最多少 <V id="within1" />，没有必要一格一格地找。式子把除法当成了平方，真正的最高处在 <V id="topF" />，抓地几乎一样。直着刹车没有算车头下沉。</p>
      </>}><Axles /></Explore>

      <Beside id="car" picture={<CarAxles />} notes={[
        <>原始设定，开到极限。箭头是每个车轮立直时最多能出的侧向力，朝弯心，长短是真的。倾斜画大四倍。</>,
        <>箭头朝弯心是多出的，朝弯外是少出的，比前一屏的力画大了。百分数是整根轴一共多几成。</>,
      ]}>
        <Block id="rear" big title="哪根轴的内侧轮更轻，哪根轴多装">
          <p>后轴用同一个式子得 <V id="bestR" />，比前轴少一度。侧倾带走的几乎一样，差在折扣。</p>
          <p>前轴分走的载荷转移多，内侧前轮快要离地，说话没有分量；内侧后轮还压着不少，有它的一票。</p>
        </Block>
        <Block id="car" title="前轴占了便宜，少推一点头">
          <p>每个轮子最多能出的力都乘上 <R eq="grip" /> 的倍数。前轴的抓地变 <V id="gainF" />，后轴反而变 <V id="gainR" />：外侧后轮离最好的角度远一点，内侧后轮又朝反方向倒着，压得还不轻。</p>
          <p>放进小模型，平衡从 <V id="was" /> 变成 <V id="B" />；完整计算只多打开这一件事，动的也是 <V id="by" /> 点。前轴占了便宜，车就少推一点头。</p>
        </Block>
      </Beside>

      <Explore id="other" code={OTHER} controls={<OtherKnobs />} reads={<OtherReads />} notes={<>
        <p>前面的数都站在 {m`\vcb`} 和 {m`\vnu`} 两个假设上。没有 GT3 轮胎的公开数据；量过的三种大学生方程式轮胎，一种倒了更抓，一种更差，一种不变。</p>
        <p>改 {m`\vcb`}，整个山头跟着搬。改 {m`\vnu`}，山变陡变平，山顶只挪半度左右。</p>
      </>}><Other /></Explore>
      <Beside id="laws" picture={<Laws />} notes={[<>每一行是一种假设的轮胎：山顶在几度，多出几成。实心点是中速弯里开得最快的前轮外倾，空心点是后轮，横线从 0° 到 6°。红条是都装 0°，蓝框是原始设定，画的是最多能到的横向加速度比那一行最好的少多少。</>]}>
        <Block id="laws" big title="假设错了，哪些话还站得住">
          <p>把两个假设取到合理范围的两头，用完整计算在中速弯里重新找一遍：</p>
          <ul>
            <li><strong>站得住的：</strong>前轮照<R eq="best" />装。换哪一行，完整计算找到的都和它差不到 1°。完全不装可能亏得很多，最多 <V id="zWorst" />；原始设定最多少 <V id="sLow" />。</li>
            <li><strong>站不住的：</strong>前轮到底几度最好。它几乎完全跟着假设走，从 <V id="fLow" /> 到 <V id="fHigh" />。平衡也会跟着变几个点，所以外倾改平衡的百分数只能看方向。</li>
            <li><strong>后轮不照式子走。</strong>式子问的是后轴最多能抓多少，可是弯中先用满的是前轴，后轴还有剩，多抓一点也用不上。有几行甚至要后轮装到头：后轮抓得少了，左右两个后轮拦着车不让转的劲也小（<P id="diff" />会讲），前轴就省力。这不是白赚的，出弯时要还。</li>
          </ul>
          <p>另一个线索来自真车：倍耐力给 GT3 的手册，允许的外倾最多是前 3.5°、后 3.0°。上限是为了不让胎肩过热，不等于最快。</p>
        </Block>
      </Beside>

      <Beside id="design" picture={<Design />} notes={[<>实心点是开到极限时侧倾带走的 {m`\vcl`}，空心点是车轮上下跳 30 mm 时倾斜变多少，都是前轮。横轴按 {m`1/\vxO`} 画。表里亮的一列是这辆车。侧倾中心按下摆臂保持水平算。</>]}>
        <Block id="design" big title="为什么不让摆臂全扳回来">
          <p>装歪是有代价的：内侧轮朝错的方向倒，直线上四个轮子都斜着。让摆臂在过弯时自己扳回来，两样毛病都没有。由 <R eq="lost" />，这要 {m`1/\vxO`} 大，也就是上摆臂比下摆臂更短、更斜。那为什么不全扳回来？</p>
          <ul>
            <li><strong>摆臂分不清侧倾和跳动。</strong>它只知道车轮抬了多少。过坎、刹车点头、被空气压低，车身没有歪，本来不该倒，车轮也会倒。全扳回来的那种，压一次路肩，车轮就来回倒 <V id="jNone" />。</li>
            <li><strong>侧倾中心跟着跑高。</strong>{m`\vxO`} 变短，<R eq="links/height" /> 就变大，<P id="links" />里抬得太高的代价全都来了：防倾杆没用，车身被顶起来。</li>
          </ul>
          <p>所以设计时只扳回一小部分，剩下的靠装歪来补。车身歪得少，要补的也就少，这是赛车弹簧硬的又一个好处。</p>
        </Block>
      </Beside>

      <Beside id="laps" picture={<Laps />} notes={[
        <>蓝线是原始设定，前 <V id="setF" />、后 <V id="setR" />。红条是只把前轮改成 0° 或 5° 以后，平衡变了多少；灰字是原始的平衡，红条旁是改后的。正的推头，负的甩尾。</>,
        <>蓝线是原始设定。红条是只把后轮改成 0° 或 5° 以后，平衡变了多少。正的推头，负的甩尾。</>,
        <>曲线和前面整根前轴的那张一样。箭头只说往哪边改，不说改多少。</>,
      ]}>
        <Block id="front" big title="坐进 GT7：前轮装多了，入弯先坏">
          <p>这是完整计算在中速弯里的结果，只动前轮：</p>
          <ul>
            <li><strong>一刹车转弯就推头，前轮减一点。</strong>轮子倒得多，刹车的抓地就少，刹车和拐弯又抢同一块接地面。加到 5°，弯中只多推一点，入弯从 <V id="a1" /> 变成 <V id="c1" />。</li>
            <li><strong>别拿它调平衡。</strong>前轮从零往上加，弯中先是推得少一点，过了最好的角度又推得多了；后轮也一样会掉头。要改平衡，用防倾杆，它不会半路换方向。</li>
          </ul>
        </Block>
        <Block id="back" title="后轮装多了，出弯要还">
          <p><strong>出弯甩尾，看看后轮是不是装多了。</strong>后轮要推车，倒得太多，往前和往旁边两头都亏。5° 时三个阶段全往甩尾那边走，出弯本来就先滑后轮，从 <V id="a3" /> 变成 <V id="e3" />。</p>
          <p>入弯和弯中本来推头，这样反而推得少，最多能到的横向加速度也高一点，从 <V id="aL" /> g 到 <V id="eL" /> g。慢弯里却几乎一点没有高。弯中推头先去找前轮和防倾杆，别拿出弯来换。</p>
        </Block>
        <Block id="find" title="怎么找到合适的外倾">
          <ul>
            <li><strong>最后再调它。</strong>先定弹簧和防倾杆，因为车身歪多少，决定了要补多少。前后一起放软，两头的外倾都要跟着加一点。只放软一头，载荷转移会挪到另一头：软的那头反而少一点，另一头多一点。</li>
            <li><strong>不知道从哪里开始，就前 3°、后 2° 左右。</strong>前面的假设不管哪一行对，它比最好的最多少 <V id="rough" />，完全不装却可能少 <V id="zWorst" />。慢弯要的比快弯少一点，最多差半度左右：弯慢，能到的横向加速度小，车身歪得也少。</li>
            <li><strong>每次动半度，只动一头，看弯里能不能更快。</strong>不再变快就停，再加就下坡了。更小的一格，在平的山顶上感觉不出来。</li>
          </ul>
          <p>换一辆没见过的车，看三件事：车身歪得多，就多装；过弯时哪根轴的内侧轮快离地，那根轴经得起多装；时间丢在刹车和加速，就少装。</p>
          <p>GT7 没有公布它的轮胎倒几度最好，它给不同轮胎的数也可能不同，我们没有在游戏里核对。能带走的是方向和找法，不是这里的度数。</p>
        </Block>
      </Beside>

      <Block id="rule" big title="带走一条规则">
        <p><strong>弯里整根轴都不够抓，先看外侧轮是不是立得太直；刹车或者加速不够抓，看它是不是倒得太多。</strong>过弯时车身一歪，把压得最重的外侧轮扶直了，装外倾就是预先补上这一份。直着走时没有这一歪，补上的全是多余的。</p>
        <p><strong>还欠着的</strong>有这几样：</p>
        <ul>
          <li>小模型现在是 <V id="B" />，和只打开这几件事的完整计算几乎重合，可是全部打开的是 <V id="links/s55" />。差别不再是哪个轮子压多重、倒多少，而是我们一直只让轮胎拐弯。后轮还要推车，车头和车轮又是斜着的，左右两个后轮互相拉着，还有空气往下压。先问第一件：同一块接地面，又要推车又要拐弯，怎么分？</li>
          <li>倒着跑直道，里边的胎面更热、磨得更快，热了以后抓地又会变。真车的工程师靠量胎面里、中、外的温度来定外倾。这里和实验室都没有算温度和磨损。</li>
        </ul>
      </Block>
    </>
  );
}
