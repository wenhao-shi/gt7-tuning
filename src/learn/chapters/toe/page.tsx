import { BOOK } from "../../book.ts";
import { codeOf } from "../../kit/code.ts" with { type: "macro" };
import { kit } from "../../kit/kit.tsx";
import { Checks, Step } from "../../kit/Prose.tsx";
import { Back, BackKnobs, BackReads, Curve, Fight, Knock, Lever, Limit, Lock, Pair, PairKnobs, PairReads, Peak, Price, RodStage, Ruler, Steer, Stop, Terms } from "./figures.tsx";

const { m, d, q, V, Eq, R, P, Again, Beside, Block, Explore } = kit("toe");

/** 每个实验背后正在跑的代码 */
const PAIR = codeOf("learn/chapters/toe/pair.ts", "bite", "each", "rear", "extra"), BACK = codeOf("learn/chapters/toe/back.ts", "settled", "push", "after");

/** 讲过渡过程的那一章。书里有它就给链接，还没有就只说名字 */
const later = BOOK.pages.find((p) => String(p.id) === "transient"), Moving = () => (later ? <a className="ref" href={`#${later.id}`}>讲过渡过程的那一章</a> : <>讲过渡过程的那一章</>);

export default function Toe() {
  return (
    <>
      <p className="lead"><P id="whole" />把同一根轴上的两个轮子当成装得完全平行。真车故意不平行，差零点几度，还能调。有人按 0.01° 去试，说感觉得到；也有人说，左右两个轮子一个多斜、一个少斜，正好抵消，什么也改变不了。</p>
      <p>谁说得对？这一页先算稳稳过弯的时候，看它的作用从哪里漏出来；再算车被推歪以后，和方向刚打下去的那一下。</p>

      <Beside id="rod" picture={(at) => <RodStage at={at} />} notes={[
        <>从上往下看车尾，上方是车头。盖在拉杆上面的上摆臂画成半透明。</>,
        <>灰线是车走的方向，白线是车轮朝着的方向，{m`\vep`} 是它们的夹角。车轮实际只转了 0.5°，画大 16 倍。</>,
        <>前端朝外，{m`\vep`} 是负的。同样是 0.5°，画大 16 倍。</>,
      ]}>
        <Block id="where" big title="一根拉杆定的角度">
          <p>车轮装在上下两个球头上，可以绕着它们的连线转。前轮靠这个转向；后轮不该转，就用一根<strong>束角拉杆</strong>把它拉住。拉杆一头接在车身上，一头接在车轴前面一点。</p>
        </Block>
        <Block id="in" title="拧短，前端朝里：内束">
          <p>把拉杆拧短一点，车轮的前端就被拉向里面。左右都朝里，从上面看像内八字，叫<strong>内束</strong>。</p>
          <p>这个角记作 {m`\vep`}，叫<strong>束角</strong>。它是一个车轮的：左右每个车轮各转这么多，内束算正，朝正前方是零。</p>
        </Block>
        <Block id="out" title="拧长，前端朝外：外束">
          <p>拧长一点，前端朝外，叫<strong>外束</strong>，{m`\vep`} 是负的。前轮也一样，那里的拉杆另一头接在转向机上。</p>
          <p>零件长这样是有原因的：两端用螺纹，才能一点一点地拧；它只受拉和压，不受弯，一根细钢管就够。</p>
        </Block>
      </Beside>

      <Beside id="ruler" picture={<Ruler />} notes={[
        <>右后轮，从上面看。{m`\vep`} 从正前方量到车轮朝着的方向；{m`\vxt`} 是拉杆比平行时短了多少，缩短为正，单位 m；{m`\vrt`} 从转动轴线垂直量到拉杆。0.5° 画大 24 倍。</>,
        <>弯里的外侧后轮。地面的力落在接地面中心后面，隔着接地面长度的六分之一。拉杆两头的红箭头是它被拉的方向。</>,
      ]}>
        <Block id="ruler" title="0.01°，比头发丝还细">
          <Step kind="derive">拉杆离车轮的转动轴线 {m`\vrt`}。车轮转过一个小角 {m`\vep`}，这一点走过一小段圆弧，拉杆就要短这么多：</Step>
          <Eq id="rod" />
          <p>实验室的连杆几何给出 {m`\vrt`} 是 <V id="rodArm" />。所以 0.01° 只是 <V id="hair" /> 的长度，比头发丝还细。拉杆离轴线越远，同样的角度对应的长度越大，越好拧；车轮扭它的力也越小。</p>
        </Block>
        <Block id="flex" title="拉杆自己也会让这么多">
          <Step kind="approx">侧偏角不大时，刷毛的力从前到后沿直线增大，合力落在接地面中心后面六分之一处，就会去扭车轮，把拉杆拉长。假设接地面长 15 cm，钢管外径 16 mm、壁厚 2 mm，按 {m`\vE`} 算，中等快慢的弯里，拉长的这一点相当于 <V id="give" />。还没有算摆臂和轴承。</Step>
          <p><strong>0.01° 的调整，和零件自己的变形差不多大。</strong></p>
        </Block>
      </Beside>

      <Beside id="fight" picture={<Fight />} notes={[
        <>后轴，左转，所以右轮是外侧轮。每个角都从轮子真正走的方向（竖虚线）量起，往弯心转为正；点线是整根轴朝着的方向。束角画大 40 倍，侧偏角画大 12 倍。</>,
        <>箭头是地面推轮子的力。下面的条和两轮平行时比，往左为正。后轮内束 0.2°，画大 40 倍。</>,
        <>整根轴朝左斜 1°，画大 12 倍；左右压得一样重。条的长短和前一屏同一个比例。</>,
        <>横向加速度 <V id="peak" />。外侧轮压得重，内侧轮压得轻。条的长短还是同一个比例。</>,
      ]}>
        <Block id="slips" big title="一个多斜，一个少斜">
          <p>沿用<P id="whole" />的刷毛，再加三条假设：方向盘和拉杆都不动；轮子笔直地踩在地上，先不算<P id="camber" />的倾斜；一根轴上两个轮子走的方向一样。整根轴斜 {m`\val`} 时，</p>
          <Eq id="slip" />
          <p>外侧轮的前端朝里，就是朝着弯心多转一点，所以多斜；内侧轮的前端朝着弯外，所以少斜。</p>
        </Block>
        <Block id="fight" title="直着开，两个轮子在较劲">
          <p>直着开时 {m`\val = 0`}，两个轮子各斜 {m`\vep`}，方向相反。内束 0.2°，每个后轮已经有 <V id="alone" /> 的侧向力，两边顶着，<strong>合起来是零</strong>。</p>
          <p>于是有一种常见的解释：轮胎早就绷着了，所以一打方向马上有反应。这个解释经不起算。</p>
        </Block>
        <Block id="cancel" title="“早就绷着”换不来力">
          <Step kind="derive">角度小的时候，力和角度成正比，每弧度给 {m`c`} 牛。左右压得一样重，两个 {m`c`} 相同：</Step>
          {d`c\,(\val+\vep) + c\,(\val-\vep) = 2c\,\val`}
          <p>{m`\vep`} 消掉了。一边先绷着的，正好是另一边反着绷的。力建立得快还是慢都不要紧，只要两边一样，加起来就一样。图里还差的那一点，是因为曲线不完全是直的。</p>
          <p>束角要有作用，必须有东西让左右不对称，或者让力不再和角度成正比。</p>
        </Block>
        <Block id="bend" title="弯里，压得重的那个轮子说了算">
          <p>过弯时载荷搬到外侧，左右就不对称了。外侧轮压得重，多斜一点，多出很多力；内侧轮压得轻，少斜一点，少出的不多。</p>
          <p>抵消不掉的，就是束角给的：<strong>后轴多出 <V id="best" /></strong>。侧向力够了，后轴就不用斜那么多，车尾更稳。</p>
        </Block>
      </Beside>

      <Beside id="curve" picture={<Curve />} notes={[
        <>白点是两轮平行时，红点是加上束角以后。{m`\vFo`}、{m`\vFi`} 是一个轮子最多能出的力。柱子的单位是 N。为了看得清，这张图用内束 0.5°。</>,
        <>{m`\vFe`} 是整根后轴的：两个轮子加起来，比平行时多出多少 N。柱子按式子里的两项画。</>,
        <>整根轴斜到 {m`\vas`}，两个轮子都到了平的地方。</>,
      ]}>
        <Block id="split" big title="一条陡，一条平">
          <Step kind="derive">由 <R eq="whole/brush" />，外侧轮出 {m`\vFo[1-(1-\vt-x)^3]`}，内侧轮出 {m`\vFi[1-(1-\vt+x)^3]`}。这里 {m`\vt = \val/\vas`}，{m`x = \vep/\vas`}。把立方展开，和 {m`x = 0`} 时相减，多出来的是：</Step>
          {d`\begin{aligned}\text{外侧}&\ \ \vFo\left[\,3(1-\vt)^2x - 3(1-\vt)x^2 + x^3\right]\\ \text{内侧}&\ \ \vFi\left[-3(1-\vt)^2x - 3(1-\vt)x^2 - x^3\right]\end{aligned}`}
          <p>同样差一个 {m`\vep`}，外侧轮的曲线陡，涨得多；内侧轮的平，掉得少。</p>
        </Block>
        <Block id="gain" title="赚的一项，亏的一项">
          <Step kind="approx">加起来。{m`x`} 只有百分之几，扔掉 {m`x^3`}：</Step>
          <Eq id="gain" />
          <p><strong>第一项</strong>来自外侧轮压得重。内束让重的那个轮子多斜，所以多出力；外束反过来。</p>
          <p><strong>第二项</strong>总是扣，内束外束都扣：曲线往下弯，两个轮子一前一后分开，平均就低一点，和 <R eq="whole/axle" /> 里左右压得不均是同一种亏。</p>
        </Block>
        <Block id="edge" title="用满的那根轴，什么也不剩">
          <Again eq="gain" />
          <Checks>
            <li>整根轴用满，{m`\vt = 1`}：两项都是零。外侧轮已经到顶，再斜也不多；内侧轮还差一点点，0.5° 时只差 {m`(0.5/8)^3 = ${q("end")}`}。</li>
            <li>左右压得一样重：第一项是零，只亏不赚。</li>
            <li>内束太大时，第二项会追上第一项。所以内束不是越多越好。</li>
            <li>单位：角度相除以后没有单位，剩下的是牛。</li>
          </Checks>
          <p>这辆车在弯中先用满的是前轴，那时后轴还没有用满，后轮的束角还有作用。</p>
        </Block>
      </Beside>

      <Beside id="peak" picture={<Peak />} notes={[<>{m`\vn`} 是横向加速度，几个 g；{m`\vnr`} 是后轴用满时的 {m`\vn`}。“剩下的坡度”是侧偏角再多一点，力还能涨多快。红线画高了一倍。前轴用满时，后轴走到自己极限的 <V id="reach" />。</>]}>
        <Block id="peak" title="最管用的地方，在六成">
          <Step kind="approx">只看第一项。由 <R eq="whole/grip" />，{m`\vFo-\vFi = 2\vDr(\va-\vb\vWr)`}，正比于载荷转移，也就正比于 {m`\vn`}。又由 <R eq="whole/brush" />，{m`(1-\vt)^3 = 1-\vn/\vnr`}。所以第一项正比于 {m`\vn\,(1-\vn/\vnr)^{2/3}`}。对 {m`\vn`} 求导，令它等于零，{m`3(\vnr-\vn) = 2\vn`}：</Step>
          <Eq id="peak" />
          <p>束角要管用，得有两个条件：左右压得不一样重，曲线还没有变平。直着开缺第一个，到了极限缺第二个，中间才两个都有。</p>
        </Block>
      </Beside>

      <Explore id="pair" code={PAIR} controls={<PairKnobs />} reads={<PairReads />} notes={<>
        <p>后轴自己要到 <V id="nr" /> 才用满，六成是 <V id="peak" />。原始的内束在这里让后轴多出 <V id="best" />，是它侧向力的 <V id="bestPart" />。改成外束，亏的比内束赚的多，因为第二项两边都扣。</p>
        <p><strong>可是前轴在 <V id="nf" /> 就先用满，车只能到这里。</strong>那时后轴还多出 <V id="left" />，车尾少斜一点，前轴要出的力却没有因此少掉。这里算的车还没有装差速器，也没有下压力。</p>
      </>}><Pair /></Explore>

      <Beside id="lever" picture={<Lever />} notes={[<>四个轮子都内束 0.2°，画大 60 倍。点线是每个侧向力的延长线，红点是它们在车身中线上的交点。{m`\vlf`}、{m`\vlr`} 从重心量到车轴，{m`\vT`} 从左轮中线量到右轮中线，单位 m。</>]}>
        <Block id="lever" big title="漏出来的第一份：力歪了">
          <p>后轴多出的力帮不到前轴。可是在实验室里，原始的后束角让中速弯的平衡多了 <V id="step" /> 个点，往转向不足走。它是从两个地方漏出来的。第一个是力的方向。</p>
          <Step kind="derive">侧向力垂直于车轮，车轮转了 {m`\vep`}，力也跟着转。内束时，外侧轮的力有一份朝后，内侧轮的有一份朝前，两份都在拦着车头往弯里转。合起来，就像这根轴往后挪了 {m`\tfrac{\vT}2\sin\vep`}。<P id="whole" />里前后力矩相等的式子变成：</Step>
          <Eq id="arm" />
          <Checks>
            <li>后轮内束，力臂长了，后轴可以少出力，偏向转向不足。前轮内束，力臂短了，前轴要多出力，也偏向转向不足。</li>
            <li>{m`\sin 0.2^\circ`} 乘 <V id="track" />，后轴只“挪”了 <V id="slid" />。和 {m`\vlr`} 相比，值 <V id="byArm" /> 点。</li>
          </Checks>
        </Block>
      </Beside>

      <Beside id="lock" picture={<Lock />} notes={[
        <>快弯，后轮内束 0.5°，束角画大四倍。蓝虚线是平行时力的方向，红的是内束时的。竖着的箭头是朝前的那一份。箭头只看方向，不看大小。</>,
        <>实验室的完整计算，比原始的极限低百分之三。单位 N，正是内侧推得多，负是外侧推得多。红块是后束角从外束 0.5° 推到内束 0.5°，蓝虚线是原始的内束 0.2°。</>,
      ]}>
        <Block id="lock" big title="漏出来的第二份：锁住的差速器">
          <p>第二份大得多。<P id="diff" />讲过，锁住的时候两个后轮转得一样快。每个轮子的力朝哪边，看毛根往前错开多少、往旁边错开多少。</p>
          <Step kind="derive">内束时，外侧轮往旁边错得更多，力就更偏向侧面，<strong>推得少了</strong>；内侧轮往旁边错得少，力更偏向前，<strong>推得多了</strong>。内侧推得多，按 <R eq="diff/yaw" />，车头被往弯外拧，前轴要多出力。外束正好反过来。</Step>
          <p>所以后轮内束让车更推头，后轮外束让车更肯转。</p>
        </Block>
        <Block id="slipping" title="慢弯里离合片在打滑，束角插不上手">
          <p>能不能换边，要看差速器锁没锁住。</p>
          <ul>
            <li><strong>慢弯</strong>里两条路差得太多，离合片已经在打滑。左右差多少由离合片说了算：外束 <V id="apartSO" />，内束 <V id="apartSI" />，几乎一样。</li>
            <li><strong>中速弯</strong>快到极限时，离合片锁得住：从 <V id="apartMO" /> 变成 <V id="apartMI" />。</li>
            <li><strong>快弯</strong>里本来是外侧推得多，内束让它少推：从 <V id="apartFO" /> 变成 <V id="apartFI" />。</li>
          </ul>
        </Block>
      </Beside>

      <Beside id="limit" picture={<Limit />} notes={[
        <>实验室的完整计算。正是车头先滑。红块是后束角从外束 0.5° 推到内束 0.5° 时平衡走过的范围，蓝虚线是原始的内束 0.2°。</>,
        <>同一套计算，弯中最多能有的横向加速度。红的是后轮外束 0.5°，灰的是内束 0.5°，零是原始的内束 0.2°。</>,
      ]}>
        <Block id="limit" title="加起来：慢弯几乎不动，中速弯和快弯三四个点">
          <p>中速弯里，原始的后束角和平行比，一份一份加：</p>
          <ul>
            <li>力臂值 <V id="byArm" /> 点。放进小模型，后轮多拖了一点，车头少斜了一点，又还回去一些，剩 <V id="bySmall" />。</li>
            <li>装上差速器，变成 <V id="byDiff" />。别的几件事也打开，就是<P id="again" />那张图里的 <V id="step" />。</li>
          </ul>
          <p>推到两头，中速弯一共走 <V id="spanAll" /> 个点；换成开放式差速器，只走 <V id="spanOpen" />。</p>
          <table className="values"><thead><tr><th scope="col">弯中的平衡</th><th scope="col">慢弯</th><th scope="col">中速弯</th><th scope="col">快弯</th></tr></thead><tbody>
            <tr><th scope="row">后轮外束 0.5°</th><td><V id="aS" /></td><td><V id="aM" /></td><td><V id="aF" /></td></tr>
            <tr><th scope="row">原始，内束 0.2°</th><td><V id="bS" /></td><td><V id="bM" /></td><td><V id="bF" /></td></tr>
            <tr><th scope="row">后轮内束 0.5°</th><td><V id="cS" /></td><td><V id="cM" /></td><td><V id="cF" /></td></tr>
          </tbody></table>
        </Block>
        <Block id="faster" title="外束让弯里快一点，拿车尾去换">
          <p>慢弯和中速弯，弯中先滑的是前轴；快弯前后差不多，按这辆车的数也偏向前轴。车头少推一点，前轴就能撑到更快：</p>
          <table className="values"><thead><tr><th scope="col">弯中的极限，和原始比</th><th scope="col">慢弯</th><th scope="col">中速弯</th><th scope="col">快弯</th></tr></thead><tbody>
            <tr><th scope="row">后轮外束 0.5°</th><td><V id="upS" /></td><td><V id="upM" /></td><td><V id="upF" /></td></tr>
            <tr><th scope="row">后轮内束 0.5°</th><td><V id="downS" /></td><td><V id="downM" /></td><td><V id="downF" /></td></tr>
          </tbody></table>
          <p>换出去的有三样：</p>
          <ul>
            <li><strong>弯里车尾更飘。</strong>中速弯同样快，后轴从斜 <V id="slipWas" /> 变成 <V id="slipOut" />。</li>
            <li><strong>出弯更甩。</strong>出弯本来就是后轴先滑，中速弯从 <V id="exitM" /> 变成 <V id="exitMO" />，快弯从 <V id="exitF" /> 变成 <V id="exitFO" />。</li>
            <li><strong>直道上被碰一下，车歪得更多。</strong>这一样最麻烦，下面算。</li>
          </ul>
        </Block>
      </Beside>

      <Beside id="knock" picture={<Knock />} notes={[
        <>四个轮子平行。{m`\vMz`} 绕着重心，把车头转回来为正，单位 N·m；车头没有歪时是零。1° 画大 14 倍。</>,
        <>每根柱子是一根轴的侧向力乘它到重心的距离。柱子从零画起，红的是后轴比前轴多的那一点。</>,
        <>同一辆车，被推歪以后 0.1 秒。{m`\vpsi`} 和 {m`\vchi`} 从原来的方向量起，{m`\val`} 是车头和车走的方向的夹角；都是朝歪的那一边为正，画大 14 倍。</>,
      ]}>
        <Block id="knock" big title="被推了一下，车头先往哪边转">
          <p>现在换一个问题。车直着开 200 km/h，一阵侧风或者一道坎把车头推歪了 1°，车还在往原来的方向走。从这里起，是这一页自己的估算：没有装差速器，轮子也当作笔直地踩在地上。</p>
          <Step kind="derive">两根轴都斜了 1°，侧向力都朝同一边。前轴在重心前面，把车头往外推；后轴在重心后面，把车头转回来，和风向标的尾巴一样：</Step>
          <Eq id="back" />
          <p>大于零，车头先往回转；小于零，先接着往外转。最后停在哪里，还要看车走的方向怎么变。</p>
        </Block>
        <Block id="leftover" title="两个大数相减，只剩一点点">
          <p>先把空气关掉，只剩车重。由<P id="whole" />，{m`\vWf\,\vlf = \vWr\,\vlr`}。四条轮胎一样，假如摩擦系数也不随载荷变，侧向力就正比于载荷，两项恰好相等：这一刻，车头不会开始转。</p>
          <p>再把空气放回来。200 km/h 时，它在后轴压得比前轴多，两项就不相等了。连同摩擦系数随载荷变一起算，每一项大约 <V id="arms" />，等左右的载荷搬完，相减只剩 <V id="M0" />，这个零头就是真正的 {m`\vMz`}。</p>
          <Step kind="approx">还有一个先后问题。车刚歪过去时，侧向力马上就有了，车身却还没来得及侧倾，经过弹簧和防倾杆的载荷要等它歪过去才搬。所以算两次：左右还压得一样重，和已经搬完。</Step>
          <p><strong>谁能给后轴多添一点点力，剩下的零头就变很多。</strong>车会不会也变很多，要接着算。</p>
        </Block>
        <Block id="after" big title="对齐了，可是没有回去">
          <p>力矩只说车头先往哪边转。同时还有一件事：两根轴的侧向力都朝歪的那一边，把车走的方向也掰了过去。</p>
          <Step kind="derive">{m`\vpsi`} 是车头离原来的方向多少，{m`\vchi`} 是车走的方向离原来的方向多少，{m`\val = \vpsi-\vchi`}。侧向力马上就让走的方向转；车头有惯性，转速 {m`\vom`} 要从零一点点攒起来：</Step>
          <Eq id="turn" />
          <p>这里假设车速一直是 200 km/h，方向盘不动，载荷立刻搬完。歪 1° 时，走的方向每秒转 <V id="way" />，车头往回转最快也只有每秒 <V id="noseRate" />。所以约 <V id="soon" />，两个方向就对齐了：夹角只剩一成。</p>
          <p><strong>可是车没有回到原来的方向。</strong>车头只往回转了约 <V id="turned" />。剩下的约 <V id="rest" />，是车自己拐过去的，要车手修回来。</p>
        </Block>
      </Beside>

      <Explore id="back" code={BACK} controls={<BackKnobs />} reads={<BackReads />} notes={<>
        <p>和后轮平行时比，内束 0.2° 让后轴的力只多 <V id="rise" />，搬完以后的力矩却多 <V id="riseM" />。可是车最后偏出去的只少 <V id="less" />：<strong>对齐主要靠走的方向转过来，不靠这个力矩。</strong></p>
        <p>后轮外束才看得出差别：外束 0.5° 偏出去的，是原来的 <V id="worse" /> 倍。假如载荷晚 0.1 到 0.2 秒才跟上，对齐的时间只差百分之几秒。</p>
      </>}><Back /></Explore>

      <Beside id="terms" picture={<Terms />} notes={[<>和后轮平行时比，后轴多出的力，单位 N。车歪 1°，载荷已经搬完。力臂那一份折算成同样效果的力。</>]}>
        <Block id="terms" title="多出的力，赚一份，扣一份">
          <Again eq="gain" />
          <p>后轴歪 1°，全滑是 8°，所以 {m`\vt`} 是八分之一。内束 0.2° 时，第一项赚 <V id="l2" />，第二项扣掉一些，剩 <V id="net2" />；力臂再添一点。</p>
          <table className="values"><thead><tr><th scope="col">后轴多出的力（N）</th><th scope="col">内束 0.2°</th><th scope="col">内束 0.5°</th></tr></thead><tbody>
            <tr><th scope="row">外侧轮压得重</th><td><V id="l2" /></td><td><V id="l5" /></td></tr>
            <tr><th scope="row">曲线是弯的</th><td><V id="b2" /></td><td><V id="b5" /></td></tr>
            <tr><th scope="row">力臂变长</th><td><V id="r2" /></td><td><V id="r5" /></td></tr>
          </tbody></table>
          <p>第一行随束角按比例涨，第二行按平方涨，所以加到 0.5° 已经不划算。</p>
        </Block>
        <Block id="trust" title="外束更差，信得过；内束更好，信不过">
          <p>这里最不可靠的是两条轮胎假设。</p>
          <ul>
            <li>全滑的角度不随载荷变，等于说轮胎的侧向刚度几乎跟着载荷一起涨。真的轮胎涨得慢一些，“外侧轮压得重”那一份会小一些；假如完全不涨，它在角度小时就没有了。</li>
            <li>刷毛的曲线从零开始就往下弯。真的轮胎开头更直，“曲线是弯的”那一份也会小一些。</li>
          </ul>
          <p>把这两条换掉，或者装上差速器、算上轮子的倾斜，再算车最后偏出去多少。<strong>后轮外束 0.5° 每次都比平行偏得多。</strong>“内束比平行好一点点”守不住：假如轮胎的刚度不跟着载荷涨，内束反而略差。</p>
        </Block>
      </Beside>

      <Beside id="steer" picture={<Steer />} notes={[
        <>前轮刚打过 1°，后轮还没有动静。每一点是一个前束角。纵轴不是从零画起，差别因此看着大。</>,
        <>灰的是前轮平行，红的是前轮外束 0.2°。横的虚线上，两辆车拐的是同一个弯；竖线往上，是载荷还没搬时的第一下。</>,
        <>同一个前束角，竖着的两个点只差一件事：载荷搬没搬过去。</>,
      ]}>
        <Block id="turnin" big title="刚打方向的那一下">
          <p>都说前轮外束让车更肯入弯。用同一套算法：前轮刚打过 1°，后轮还没有动静，前轴能出多少侧向力（N）？</p>
          <table className="values"><thead><tr><th scope="col">前轮</th><th scope="col">外束 0.2°</th><th scope="col">平行</th><th scope="col">内束 0.2°</th></tr></thead><tbody>
            <tr><th scope="row">载荷还没搬</th><td><V id="tOut" /></td><td><V id="t0" /></td><td><V id="tIn" /></td></tr>
            <tr><th scope="row">载荷搬完</th><td><V id="tOutLate" /></td><td><V id="t0Late" /></td><td><V id="tInLate" /></td></tr>
          </tbody></table>
          <p>第一行，内束外束一样，都亏一点点，这就是 <R eq="gain" /> 的第二项。第二行，外束让压得重的外侧前轮少斜，力反而更小。<strong>方向打得一样多，前轮外束不会让车头更灵，还略钝一点。</strong></p>
        </Block>
        <Block id="same" title="过同一个弯，外束早到一点点">
          <p>流行的说法是“前轮外束，入弯更灵”。它问的是另一件事：<strong>过同一个弯。</strong>外束让前轴变软了一点，车手要多打一点方向才拐得过去。载荷还没搬的时候，外束几乎不亏，多打的这一点方向就让第一下的力更大，车头早一点点到位。</p>
          <p>两句话都对，一句比的是同样的方向，一句比的是同样的弯。早多少，要按时间一步一步算，那是<Moving />的事；答案是很少，半度也只早百分之几秒。</p>
          <p>所以“轮胎早就绷着”这个理由不成立，外束早到位靠的是方向多打了一点。</p>
        </Block>
        <Block id="steady" title="这一下，实验室看不见">
          <p>实验室求的是<strong>稳态</strong>：给定车速和弯，找一个所有东西都停下来不再变的状态。答案里只有最后那个样子，没有怎么走到那里的。</p>
          <p>可是同样的车速、同样的侧偏角，载荷搬没搬过去，力就不一样。“搬了多少”取决于已经过了多久。稳态的答案里没有时间，所以不管算得多准，都分不出这两条线。它的弯道回放也一样，每一刻都当成已经停稳。</p>
        </Block>
      </Beside>

      <Beside id="price" picture={<Price />} notes={[<>后轮内束 0.2°，画大 60 倍。{m`\vFd`} 是一个轮子朝后的那一份，和车走的方向相反，单位 N。红的是付出的代价。</>]}>
        <Block id="price" big title="代价：直道上一直拖着">
          <p>由 <R eq="tyre/scrub" />，直着开时，每个轮子的侧向力都有 {m`\sin\vep`} 那么大的一份朝后。力本身正比于 {m`\vep`}，再乘 {m`\sin\vep`}，所以拖拽按<strong>平方</strong>涨。</p>
          <p>200 km/h，完整计算里两个后轮内束 0.2° 一共多拖 <V id="drag2" />，0.5° 就是 <V id="drag5" />。四个轮子都是 0.5°，最高车速少 <V id="slow5" />。</p>
          <p>轮胎每滚一公里，还要横着多蹭 <V id="side5" />（0.5° 时）。拖掉的功大多变成胎面上的热，胎也磨得更快；热多少、磨多少，实验室没有算。</p>
        </Block>
      </Beside>

      <Beside id="stop" picture={<Stop />} notes={[
        <>横轴是后束角，前轮平行。蓝圈是原始的内束 0.2°。上面是车被推歪 1°，最后偏离原来的方向多少，零是完全回去。下面是 200 km/h 直着开时多出的拖拽。</>,
        <>上面换成前束角，后轮停在原始的内束 0.2°；蓝圈是前轮原始的平行。下面是前轮自己多出的拖拽。刻度和上一屏一样。</>,
      ]}>
        <Block id="stop" big title="坐进 GT7：后轮加到 0.2° 先停下">
          <p><strong>高速上被颠一下，车就偏到一边，老要修方向</strong>：先看后轮是不是外束，是就往内束加。</p>
          <p>加到 0.2° 左右就停下。从平行加到 0.2°，偏出去的只少 <V id="less" />；再加到 0.5°，按这个估算又退了回去，拖拽却按平方涨，中速弯和快弯也更推头：</p>
          <table className="values"><thead><tr><th scope="col">后轮</th><th scope="col">外束<wbr />0.5°</th><th scope="col">外束<wbr />0.2°</th><th scope="col">平行</th><th scope="col">内束<wbr />0.2°</th><th scope="col">内束<wbr />0.5°</th></tr></thead><tbody>
            <tr><th scope="row">几秒对齐</th><td><V id="tOut5" /></td><td><V id="tOut2" /></td><td><V id="tFlat" /></td><td><V id="tIn2" /></td><td><V id="tIn5" /></td></tr>
            <tr><th scope="row">最后偏出去（°）</th><td><V id="eOut5" /></td><td><V id="eOut2" /></td><td><V id="eFlat" /></td><td><V id="eIn2" /></td><td><V id="eIn5" /></td></tr>
          </tbody></table>
          <p><strong>后轮不要外束</strong>，除非车钝得怎么都不肯转，而且你愿意一直修方向。车越快越要小心。外束 0.5° 时，对齐要花的时间，<V id="slowV" /> 是 <V id="slowT" />，<V id="fastV" /> 是 <V id="fastT" />，200 km/h 是 <V id="midT" />。</p>
          <p>再快下去，总有一个车速，两个方向不再对齐：夹角停在一个小角度，车自己一直拐，要等车手修正。实验室的整辆车装着差速器，也算轮子的倾斜，外束 0.5° 时约 <V id="lostV" /> 就到了；原始的内束，开到最高车速也不会。这个车速跟着轮胎的假设走，换一套能差几十 km/h。</p>
        </Block>
        <Block id="front" title="前轮从零开始，一次动 0.1°">
          <ul>
            <li><strong>前轮从零开始。</strong>方向打得一样多，外束略钝、更稳，被推歪以后，外束 0.2° 偏出去的少 <V id="frontLess" />；内束反过来，更敏感。过同一个弯，外束要多打一点方向，车头早一点点到位。两边各试 0.2°，相信你试出来的。</li>
            <li><strong>弯中推头，先调防倾杆、弹簧和空力。</strong>还差一点，再把后轮从内束 0.2° 减到平行：按这辆车的数，中速弯的极限 <V id="flatM" />，快弯 <V id="flatF" />。减到平行就停，别再往外束走。</li>
            <li><strong>一次动 0.1°，不要动 0.01°。</strong>后轮动 0.01°，最管用的时候也只换来 <V id="hairN" />，中速弯的平衡只动 <V id="hairB" /> 个点。</li>
          </ul>
          <p>正负号要先弄清楚。实验室里正数是内束，GT7 的正负号我们没有在游戏里核对过。可以把后束角先后推到两头，各跑一次高速直道，轻点一下方向再松开：<strong>车尾更快安静下来的那一头，按这一页的算法就是内束。</strong></p>
        </Block>
      </Beside>

      <Block id="rule" big title="带走一条规则">
        <p><strong>后轮别外束，内束 0.2° 左右就够。</strong>束角让一个轮子多斜一点，另一个少斜一点。左右压得不一样重，就抵消不干净；差速器锁着，两个后轮推多少也跟着换边。内束让车尾更稳，中速弯和快弯多推头一点；外束反过来，弯里快一点，直道和出弯都更难开。</p>
        <p><strong>还欠着的</strong>有这几样：</p>
        <ul>
          <li>被推歪以后，这一页当作载荷立刻搬完，方向盘不动。弯里被碰歪会怎样，留给<Moving />。</li>
          <li>杆件和衬套会让。如果左右让得一样，它和束角一样会抵消；刹车和加油时让得不一样，后轮就自己转了方向；转向的杆件也会让，左右让得不一样。实验室没有算。</li>
          <li>弯很急时，内侧前轮走的圆更小，本来就该多转一点，外束正好补上。这一页没有算。</li>
          <li>车手的手感来自方向盘上的力，不是来自侧向力。这一页也没有算。</li>
        </ul>
      </Block>
    </>
  );
}
