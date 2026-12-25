import { BOOK } from "../../book.ts";
import { codeOf } from "../../kit/code.ts" with { type: "macro" };
import { kit } from "../../kit/kit.tsx";
import { Checks, Sec, Step } from "../../kit/Prose.tsx";
import { Back, Fight, Pair, RodStory } from "./figures.tsx";

const { m, d, q, quote, V, Eq, R, P, Figure, Experiment } = kit("toe");

/** 每个实验背后正在跑的代码 */
const PAIR = codeOf("learn/chapters/toe/pair.ts", "bite", "each", "gain", "rear"), BACK = codeOf("learn/chapters/toe/back.ts", "settled", "back");

/** 讲过渡过程的那一章。书里有它就给链接，还没有就只说名字 */
const later = BOOK.pages.find((p) => String(p.id) === "transient"), Moving = () => (later ? <a className="ref" href={`#${later.id}`}>讲过渡过程的那一章</a> : <>讲过渡过程的那一章</>);

export default function Toe() {
  return (
    <>
      <p className="lead"><P id="whole" />把同一根轴上的两个轮子当成装得完全平行。真车故意不平行，差零点几度，还能调。有人按 0.01° 去试，说感觉得到；可是在实验室里，它只让平衡动 <V id="step" /> 个点，是八件事里最小的一件。</p>
      <p>谁说得对？这一页先算稳稳过弯的时候，看它的作用去了哪里；再算车刚被推歪、方向刚打下去的那一下。</p>

      <Sec title="一根拉杆定的角度">
        <RodStory>{{
          where: <p>车轮装在上下两个球头上，可以绕着它们的连线转。前轮靠这个转向；后轮不该转，就用一根<strong>束角拉杆</strong>把它拉住。拉杆一头接在车身上，一头接在车轴前面一点。</p>,
          in: <p>把拉杆拧短一点，车轮的前端就被拉向里面。左右都朝里，从上面看像内八字，叫<strong>内束</strong>。这个角记作 {m`\vep`}，每个车轮各转这么多，内束算正。</p>,
          out: <p>拧长一点，前端朝外，叫<strong>外束</strong>，{m`\vep`} 是负的。前轮也一样，那里的拉杆另一头接在转向机上。</p>,
        }}</RodStory>
        <Step kind="derive">拉杆离车轮的转动轴线 {m`\vrt`}。车轮转过一个小角 {m`\vep`}，这一点走过一小段圆弧，拉杆就要短这么多：</Step>
        <Eq id="rod" />
        <p>实验室的连杆几何给出 {m`\vrt`} 是 <V id="rodArm" />。所以 0.01° 只是 <V id="hair" /> 的长度，比头发丝还细。这也说明了零件为什么长这样：两端用螺纹，才能一点一点地拧；离轴线远，同样的角度对应的长度才大，车轮扭它的力也才小；它只受拉和压，不受弯，一根细钢管就够。</p>
        <Step kind="approx">钢管自己有多硬？侧偏角不大时，刷毛的力从前到后沿直线增大，合力落在接地面中心后面六分之一处，就会去扭车轮。假设接地面长 15 cm，钢管外径 16 mm、壁厚 2 mm，按 {m`\vE`} 算，中等快慢的弯里这根拉杆会缩短相当于 <V id="give" /> 的长度。还没有算摆臂和轴承。<strong>0.01° 的调整，和零件自己的变形一样大。</strong></Step>
      </Sec>

      <Sec title="直着开，两个轮子在较劲">
        <p>沿用<P id="whole" />的刷毛，再加三条假设：方向盘和拉杆都不动；轮子笔直地踩在地上，先不算<P id="camber" />的倾斜；一根轴上两个轮子走的方向一样。整根轴斜 {m`\val`} 时，</p>
        <Eq id="slip" />
        <p>外侧轮的前端朝里，就是朝着弯心多转一点，所以多斜；内侧轮的前端朝着弯外，所以少斜。直着开时 {m`\val = 0`}，两个轮子各斜 {m`\vep`}，方向相反。</p>
        <Figure id="fight" note="两个后轮都内束 0.2°，左右压得一样重。箭头是地面推轮子的力，按真实比例；角度画大了。"><Fight /></Figure>
        <p>内束 0.2°，每个后轮已经有 <V id="alone" /> 的侧向力，两边顶着，合起来是零。于是有一种常见的解释：轮胎早就绷着了，所以一打方向马上有反应。这个解释经得起算吗？</p>
        <Step kind="derive">角度小的时候，力和角度成正比，每弧度给 {m`c`} 牛。左右压得一样重，两个 {m`c`} 相同：</Step>
        {d`c\,(\val+\vep) + c\,(\val-\vep) = 2c\,\val`}
        <p>{m`\vep`} 消掉了。一边先绷着的，正好是另一边反着绷的。力建立得快还是慢都不要紧，只要两边一样，加起来就一样。<strong>“早就绷着”换不来一点多出来的力。</strong>束角要有作用，必须有东西让左右不对称，或者让力不再和角度成正比。</p>
      </Sec>

      <Sec title="压得重的那个轮子说了算">
        <p>这两样东西前面都有：过弯时外侧轮压得重，侧偏角的曲线又是弯的。把它们一起算进去。</p>
        <Step kind="derive">{m`\vFo`} 和 {m`\vFi`} 是外侧、内侧轮最多能出的侧向力。由 <R eq="whole/brush" />，外侧轮出 {m`\vFo[1-(1-\vt-x)^3]`}，内侧轮出 {m`\vFi[1-(1-\vt+x)^3]`}。这里 {m`\vt = \val/\vas`}，{m`x = \vep/\vas`}。把立方展开，和 {m`x = 0`} 时相减，多出来的是：</Step>
        {d`\begin{aligned}\text{外侧}&\ \ \vFo\left[\,3(1-\vt)^2x - 3(1-\vt)x^2 + x^3\right]\\ \text{内侧}&\ \ \vFi\left[-3(1-\vt)^2x - 3(1-\vt)x^2 - x^3\right]\end{aligned}`}
        <Step kind="approx">加起来。{m`x`} 只有百分之几，扔掉 {m`x^3`}：</Step>
        <Eq id="gain" />
        <p>第一项说，外侧轮多出的比内侧轮少出的多，因为它压得重。内束让重的那个轮子多斜，所以多出力；外束反过来。第二项总是扣，内束外束都扣：曲线往下弯，两个轮子一前一后分开，平均就低一点，和 <R eq="whole/axle" /> 里左右压得不均是同一种亏。</p>
        <Checks>
          <li>单位：角度相除以后没有单位，剩下的是牛。</li>
          <li>左右压得一样重：第一项是零，只亏不赚。</li>
          <li>整根轴用满，{m`\vt = 1`}：两项都是零。外侧轮已经到顶，再斜也不多；内侧轮还差一点点，0.5° 时只差 {m`(0.5/8)^3 = ${q("end")}`}。</li>
          <li>内束太大时，第二项会追上第一项。所以内束不是越多越好。</li>
        </Checks>
        <Step kind="approx">过弯时它在哪里最大？只看第一项。由 <R eq="whole/grip" />，{m`\vFo-\vFi = 2\vDr(\va-\vb\vWr)`}，正比于载荷转移，也就正比于 {m`\vn`}。又由 <R eq="whole/brush" />，{m`(1-\vt)^3 = 1-\vn/\vnr`}。所以第一项正比于 {m`\vn\,(1-\vn/\vnr)^{2/3}`}，对 {m`\vn`} 求导，令它等于零，{m`3(\vnr-\vn) = 2\vn`}：</Step>
        <Eq id="peak" />
        <Experiment id="pair" code={PAIR} ask="后轮内束 0.2°，横向加速度从零慢慢加到极限。后轴什么时候得到的帮助最多？" options={["直着开的时候", "用到六成左右的时候", "开到极限的时候"]} right={1}
          task={<>把后束角停在 0.2°，再把横向加速度停在束角最管用的地方。先用 <R eq="peak" /> 算出是几个 g。</>}
          why={<><p>束角要管用，得有两个条件：左右压得不一样重，曲线还没有变平。直着开缺第一个，到了极限缺第二个，中间才两个都有。</p><p>后轴在 <V id="nr" /> 用满，六成是 <V id="peak" />。这时后轴多出 <V id="best" />，是它侧向力的 <V id="bestPart" />。把滑块拖到外束，亏的比内束赚的多，因为第二项两边都扣。</p></>}>
          <Pair />
        </Experiment>
      </Sec>

      <Sec title="放回整车：表格恰好在它消失的地方看">
        <p>实验室的平衡表问的是极限：哪根轴先用满。<R eq="gain" /> 在那里正好是零。那 <V id="step" /> 个点是从哪里来的？</p>
        <Step kind="derive">从力的方向来。侧向力垂直于车轮，车轮转了 {m`\vep`}，力也跟着转。内束时，外侧轮的力有一份朝后，内侧轮的有一份朝前，两份都在拦着车头往弯里转。它们离中线 {m`\vT/2`}，合起来的力矩是整根轴的侧向力乘 {m`\tfrac{\vT}2\sin\vep`}，就像后轴往后挪了这么远，或者前轴往后挪了这么远。<P id="whole" />里前后力矩相等的式子变成：</Step>
        <Eq id="arm" />
        <Checks>
          <li>后轮内束，力臂长了，后轴可以少出力，偏向转向不足。前轮内束，力臂短了，前轴要多出力，也偏向转向不足。</li>
          <li>{m`\sin 0.2^\circ`} 乘 <V id="track" />，后轴只“挪”了 <V id="slid" />。和 {m`\vlr`} 相比，值 <V id="byArm" /> 点。</li>
        </Checks>
        <p>真正得到的更少。内束让压得重的轮子斜得更多，轮胎往后拖得多一点，后轮要多推一点，按 <R eq="tyre/rear" /> 又还回去一些。两样都放进小模型，原始的后束角 0.2° 值 <V id="bySmall" /> 点，完整计算只打开推车和束角这两件，也是 <V id="byReal" />。再加上别的几件事，就剩下<P id="again" />那张图里的零点一。</p>
        <table className="values"><thead><tr><th scope="col">弯中的平衡</th><th scope="col">慢弯</th><th scope="col">中速弯</th><th scope="col">快弯</th></tr></thead><tbody>
          <tr><th scope="row">后轮外束 0.5°</th><td><V id="aS" /></td><td><V id="aM" /></td><td><V id="aF" /></td></tr>
          <tr><th scope="row">原始，内束 0.2°</th><td><V id="bS" /></td><td><V id="bM" /></td><td><V id="bF" /></td></tr>
          <tr><th scope="row">后轮内束 0.5°</th><td><V id="cS" /></td><td><V id="cM" /></td><td><V id="cF" /></td></tr>
        </tbody></table>
        <p>表格没有错，它只是问了一个束角答不上来的问题。</p>
      </Sec>

      <Sec title="被推了一下，车头回不回得来">
        <p>现在换一个问题。车直着开 200 km/h，一阵侧风或者一道坎把车头推歪了 1°，车还在往原来的方向走。从这里起，是这一页自己的估算，实验室没有东西可以核对。</p>
        <Step kind="derive">两根轴都斜了 1°，侧向力都朝同一边。前轴在重心前面，把车头推得更歪；后轴在重心后面，把车头转回来，和风向标的尾巴一样：</Step>
        <Eq id="back" />
        <p>大于零，车头自己回来；小于零，越歪越多。可是由<P id="whole" />，{m`\vWf\,\vlf = \vWr\,\vlr`}。四条轮胎一样，假如摩擦系数也不随载荷变，侧向力就正比于载荷，<strong>两项恰好相等，车既不回来也不继续歪</strong>。真正的 {m`\vMz`}，是两个几乎相等的大数相减。这辆车每一项大约是 <V id="arms" />，相减只剩 <V id="M0" />，主要靠空气在后轴压得多一些。</p>
        <Step kind="approx">还有一个先后问题。车刚歪过去时，侧向力马上就有了，车身却还没来得及侧倾，经过弹簧和防倾杆的载荷要等它歪过去才搬。所以算两次：左右还压得一样重，和已经搬完。</Step>
        <Experiment id="back" code={BACK} ask="载荷搬完以后，后轮内束 0.2° 让后轴的力只多百分之一二。回正的力矩会多多少？" options={["也是百分之一二", "一成左右", "四成多"]} right={2}
          task={<>后束角 0.2°，接着<R fig="pair" />。载荷已经搬完，后轴歪 1°，用 <R eq="gain" /> 算出后轴多出多少侧向力。两个轮子最多能出的力在读数里。</>}
          why={<><p>后轴的力只多 <V id="rise" />，回正的力矩却多 <V id="riseM" />，因为原来的力矩是减剩下的一点点。各件事折算成后轴多出的力（N）：</p>
            <table className="values"><thead><tr><th scope="col">后轮内束</th><th scope="col">0.2°</th><th scope="col">0.5°</th></tr></thead><tbody>
              <tr><th scope="row">外侧轮压得重</th><td><V id="l2" /></td><td><V id="l5" /></td></tr>
              <tr><th scope="row">曲线是弯的</th><td><V id="b2" /></td><td><V id="b5" /></td></tr>
              <tr><th scope="row">力臂变长</th><td><V id="r2" /></td><td><V id="r5" /></td></tr>
            </tbody></table>
            <p>第一行随束角按比例涨，第二行按平方涨，所以加到 0.5° 已经不划算。把后束角拖到外束 0.5°，力矩变成负的，车头不肯回来了。</p>
            <p>再看左边那一条：<strong>载荷还没搬时，后轮内束一点忙也帮不上，还亏一点。</strong>它要等车身歪过去才起作用。</p></>}>
          <Back />
        </Experiment>
        <p>这里最不可靠的是两条轮胎假设。第一，全滑的角度不随载荷变，等于说轮胎的侧向刚度几乎跟着载荷一起涨；真的轮胎涨得慢一些，第一行会小一些，假如完全不涨，它在角度小时就没有了。第二，刷毛的曲线从零开始就往下弯，真的轮胎开头更直，第二行也会小一些。方向不变，几成这个数不要当真。</p>
      </Sec>

      <Sec title="刚打方向的那一下">
        <p>都说前轮外束让车更肯入弯。用同一套算法试试：前轮刚打过 1°，后轮还没有动静，前轴能出多少侧向力（N）？</p>
        <table className="values"><thead><tr><th scope="col">前轮</th><th scope="col">外束 0.2°</th><th scope="col">平行</th><th scope="col">内束 0.2°</th></tr></thead><tbody>
          <tr><th scope="row">载荷还没搬</th><td><V id="tOut" /></td><td><V id="t0" /></td><td><V id="tIn" /></td></tr>
          <tr><th scope="row">载荷搬完</th><td><V id="tOutLate" /></td><td><V id="t0Late" /></td><td><V id="tInLate" /></td></tr>
        </tbody></table>
        <p>第一行，内束外束一样，都亏一点点，这就是 <R eq="gain" /> 的第二项。第二行，外束让压得重的外侧前轮少斜，力反而更小。<strong>方向打得一样多，前轮外束不会让车头更灵，还略钝一点。</strong>在<R fig="back" /> 里拖前束角也看得到：前轮外束，回正的力矩变大，车更稳；前轮内束，力矩几乎没了，车更敏感。</p>
        <p>可是流行的说法是“前轮外束，入弯更灵”。它问的是另一件事：<strong>过同一个弯。</strong>外束让前轴变软了一点，车手要多打一点方向才拐得过去。载荷还没搬的时候，外束几乎不亏，多打的这一点方向就让前轮第一下的力更大，<strong>车头早一点点到位</strong>。两句话都对，前一句比的是同样的方向，后一句比的是同样的弯。早多少，要按时间一步一步算，那是<Moving />的事；答案是很少，半度也只早百分之几秒。</p>
        <p>所以常听到的理由“轮胎早就绷着”不成立，外束早到位靠的是方向多打了一点。还有三件事这里没有算：弯很急时，内侧前轮走的圆更小，本来就该多转一点，外束正好补上；转向的杆件会让，左右让得不一样；车手的手感来自方向盘上的力，不是来自侧向力。</p>
      </Sec>

      <Sec title="实验室为什么永远看不见">
        <p>实验室求的是<strong>稳态</strong>：给定车速和弯，找一个所有东西都停下来不再变的状态。答案里只有最后那个样子，没有怎么走到那里的。</p>
        <p>可是上面那张表里，同样的车速、同样的侧偏角，载荷搬没搬过去，力就不一样。“搬了多少”取决于已经过了多久，稳态的答案里没有时间，所以不管算得多准，都分不出这两行。它的弯道回放也一样，每一刻都当成已经停稳。</p>
      </Sec>

      <Sec title="坐进 GT7 里怎么用">
        <ul>
          <li><strong>高速上被颠一下、轻轻动一下方向，车尾就晃着不肯回来</strong>：后轮加内束。压得重的外侧后轮多斜一点，把车尾拉回来。代价是直道上一直拖着。</li>
          <li><strong>加到 0.2° 左右先停下</strong>。再多，回正的好处涨得很慢，拖拽却按平方涨，车刚歪过去的那一下也更差：</li>
        </ul>
        <table className="values"><thead><tr><th scope="col">后轮</th><th scope="col">外束 0.2°</th><th scope="col">平行</th><th scope="col">内束 0.2°</th><th scope="col">内束 0.5°</th></tr></thead><tbody>
          <tr><th scope="row">回正力矩，刚歪过去（N·m）</th><td><V id="mOut" /></td><td><V id="m0" /></td><td><V id="m2" /></td><td><V id="m5" /></td></tr>
          <tr><th scope="row">回正力矩，载荷搬完（N·m）</th><td><V id="mOutLate" /></td><td><V id="m0Late" /></td><td><V id="m2Late" /></td><td><V id="m5Late" /></td></tr>
        </tbody></table>
        <ul>
          <li><strong>后轮不要外束</strong>，除非车钝得怎么都不肯转，而且你愿意随时救车尾。</li>
          <li><strong>前轮从零开始</strong>。方向打得一样多，外束略钝、更稳，内束更敏感；过同一个弯，外束要多打一点方向，车头早一点点到位。两样都很小，两边各试 0.2°，相信你试出来的。</li>
          <li><strong>弯中推头或者甩尾，不要找它</strong>。到了极限它就没有了，去调防倾杆、弹簧和空力。</li>
          <li><strong>一次动 0.1°，不要动 0.01°</strong>。最管用的时候，0.01° 也只换来 <V id="hairN" />。</li>
        </ul>
        <p>代价可以从 <R eq="tyre/scrub" /> 算：直着开，每个轮子的侧向力都有 {m`\sin\vep`} 那么大的一份朝后。四个轮子都是 0.5°，最高车速少 <V id="slow5" />。轮胎每滚一公里，还要横着多蹭 <V id="side5" />，所以会磨得更快；磨多少，实验室没有算。</p>
        <p>正负号要先弄清楚。实验室里正数是内束，GT7 的正负号我们没有在游戏里核对过。可以把后束角先后推到两头，各跑一次高速直道，轻点一下方向再松开：<strong>车尾更快安静下来的那一头，按这一页的算法就是内束。</strong></p>
      </Sec>

      <Sec title="带走一条规则">
        <p><strong>没到极限就不稳，找束角；到了极限才先滑一头，找别处。</strong>束角让一个轮子多斜一点，另一个少斜一点。没到极限，多斜就多出力；到了极限，两个轮子都已经用满，再斜也换不来什么。</p>
        <p><strong>还欠着的</strong>有这几样：</p>
        <ul>
          <li>这一页只算了两个时刻：还没搬，和搬完。中间要多久，车头转起来以后又怎样，留给<Moving />。</li>
          <li>杆件和衬套会让。如果左右让得一样，它和束角一样会抵消；刹车和加油时让得不一样，后轮就自己转了方向。实验室没有算。</li>
        </ul>
      </Sec>
    </>
  );
}
