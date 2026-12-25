import type { ReactNode } from "react";
import { codeOf } from "../../kit/code.ts" with { type: "macro" };
import { kit } from "../../kit/kit.tsx";
import { Aside, Checks, Sec, Step } from "../../kit/Prose.tsx";
import { Edge, Late, Poke, Rod, Turnin } from "./figures.tsx";

const { m, d, q, V, Eq, R, P, Figure, Experiment } = kit("transient");

/** 值得放在一起比的几个数。rows 是这一行说什么，后面跟数的名字 */
const Values = ({ head, rows }: { head: ReactNode[]; rows: [ReactNode, ...ReactNode[]][] }) => (
  <table className="values"><thead><tr>{head.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr></thead><tbody>{rows.map(([name, ...cells], i) => <tr key={i}><th scope="row">{name}</th>{cells.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody></table>
);
type Name = Parameters<typeof V>[0]["id"];
const To = ({ a, b }: { a: Name; b: Name }) => <><V id={a} /> → <V id={b} /></>;

/** 每个实验背后正在跑的代码 */
const TURN = codeOf("learn/chapters/transient/model.ts", "lag", "step"), EDGE = codeOf("learn/chapters/transient/model.ts", "need", "grips", "critical"), POKE = codeOf("learn/chapters/transient/model.ts", "joint", "matrix", "after");

export default function Transient() {
  return (
    <>
      <p className="lead">前面几页里，车都已经稳稳地在弯里了。可是方向刚打下去的那一刻，它还在走直线。从直线到弯里，中间发生了什么，要多久？</p>
      <p>还有一个更要紧的问题。<P id="whole" />算出了车最多能到几个 g，意思是它<strong>能停在那里</strong>。路上有一颗石子，把车头碰歪了一点点，它会自己回去，还是越歪越多？铅笔也能笔尖朝下立着，只是立不住。</p>
      <p>两个问题用的是同两条方程。先把方程写出来，再问它两次。</p>

      <Sec title="一根杆，两团质量">
        <p>假设：</p>
        <ul>
          <li>车速不变，路面是平的；</li>
          <li>同一根轴的左右两个轮子合成一个，这叫<strong>单轨模型</strong>。角度都只有几度，正弦就当成角度本身；</li>
          <li>整车换成<P id="ballast" />的两团质量，一团压在前轴上，一团压在后轴上，中间一根没有重量的杆。那是把 {m`\vkap`} 当成 1，参考车估计是 <V id="kap" />；</li>
          <li>侧向力一变，左右的载荷立刻跟着变。车身其实要花时间才歪过去，后面单独算。</li>
        </ul>
        <Step kind="derive">这样换有一个好处。横着去推杆的一头，就给了它一个力矩；杆没有重量，一点点力矩就会让它转得无限快，所以它横着传不了力，两头只能沿着杆互相推拉。所以<strong>前轮的侧向力只推车头那一团，后轮的只推车尾那一团</strong>，各写一次牛顿第二定律：</Step>
        <Eq id="ends" />
        <Checks>
          <li>两头一样快，{m`\vaf=\var=\vn\vg`}，车头不会越转越快，就是<R eq="whole/demand" />。</li>
          <li>两头不一样快，杆就转得越来越快：{m`\vdom = (\vaf-\var)/\vL`}。前轴多出力，车头往弯里转。</li>
        </Checks>
        <Figure id="rod" note="角度画大了很多，实际只有几度。虚线是轮子朝着的方向，灰色箭头是那一头真正在走的方向，两者之间就是侧偏角。"><Rod /></Figure>
        <Step kind="derive">侧向力要靠侧偏角，侧偏角是“轮子朝着的方向”减去“正在走的方向”。车头朝 {m`\vpsi`}，前轮再多打 {m`\vde`}，车头那一团正往 {m`\vchf`} 走，所以 {m`\valf = \vpsi+\vde-\vchf`}；后轮不能打方向，{m`\valr = \vpsi-\vchr`}。</Step>
        <Step kind="derive">这些角度各自变多快？{m`\vpsi`} 每秒变 {m`\vom`}。走的方向呢？匀速走弯路时，加速度是车速乘方向变化的快慢，所以方向每秒变 {m`\vaf/\vv`}。于是</Step>
        <Eq id="slip" />
        <p>两件事在拔河：车头转进弯里，侧偏角变大；轮胎出了力，路线也跟着弯过来，侧偏角又变小。车越快，同样的力把路线弯过来得越慢，因为除的是 {m`\vv`}。<strong>这一页后面所有和车速有关的事，都从这个除号来。</strong></p>
        <Step kind="derive">还差 {m`\vom`}。两头由一根杆连着，车头横着走多快、车尾横着走多快，差的就是杆在转：{m`\vv\vchf-\vv\vchr = \vL\vom`}。把上面两个侧偏角代进去，{m`\vpsi`} 消掉了：</Step>
        <Eq id="yaw" />
        <p>齐了。未知数只有 {m`\valf`} 和 {m`\valr`} 两个，一人一条方程；力由轮胎曲线给，方向由车手给。</p>
        <Checks>
          <li>单位：{m`\vv/\vL`} 是 {m`1/\mathrm s`}，角度没有单位，{m`\vom`} 是每秒多少弧度。</li>
          <li>开得很慢，两个侧偏角几乎是零，{m`\vde = \vL\vom/\vv = \vL/\vR`}。方向打多少只看弯有多急，这是停车场里的车。</li>
        </Checks>
        <Aside title="旁证：和教科书的写法是一回事">
          <p>教科书常用另外两个未知数：车身比重心走的方向多偏了多少（这里记作 {m`x`}），和车头转多快 {m`\vom`}。换算是 {m`\valf = x+\vde-\vlf\vom/\vv`}，{m`\valr = x+\vlr\vom/\vv`}，只是换了一套坐标，解出来的快慢一个不差。</p>
          <p>书里用 {m`C_f\vlf-C_r\vlr`} 的正负判断车稳不稳，{m`C`} 是一根轴每多斜 1 弧度多出多少牛。换成这里的字母，它等于 {m`(\vcf-\vcr)\,\vm\vlf\vlr/\vL`}：重量和距离都提出去了，剩下的就是后面要比的 {m`\vcf`} 和 {m`\vcr`}。</p>
        </Aside>
      </Sec>

      <Sec title="方向打下去的头半秒">
        <Step kind="approx">方向刚打，侧偏角很小，<R eq="whole/brush" /> 几乎是一条直线：斜多少，就按比例出多少力。每多斜 1 弧度，车头那一团多出 {m`${q("cF")}`} m/s² 的加速度，车尾是 {m`${q("cR")}`}。几乎一样，因为重的一头要推的质量多，轮胎压得重，力也多。所以合用一个 {m`\vc = ${q("c")}`}：{m`\vaf = \vc\valf`}，{m`\var = \vc\valr`}。</Step>
        <Step kind="derive">方向一下打到 {m`\vde`}，再也不动。{m`\vdom = (\vaf-\var)/\vL = \vc(\valf-\valr)/\vL`}，而 <R eq="yaw" /> 说 {m`\valf-\valr = \vde-\vL\vom/\vv`}。代进去：</Step>
        <Eq id="first" />
        <p>离目标越远，追得越快，和一杯热水凉到室温是同一条方程。从零开始，解是</p>
        {d`\vom = \frac{\vv\vde}{\vL}\left(1-e^{-t/\vtau}\right)`}
        <Step kind="derive">车尾呢？把 {m`\valrd = \vom-\var/\vv`} 两边乘 {m`\vc`}：</Step>
        <Eq id="rear" />
        <p>一样的形状，一样的 {m`\vtau`}，只是它追的目标 {m`\vv\vom`} 自己也还在路上。所以入弯是一场接力：<strong>方向打下去，前轮马上出力，车头开始转；车头转过去了，车尾才斜起来，后轮才出力。</strong>第一下全是前轮的事。</p>
        <Checks>
          <li>单位：{m`\vv/\vc`} 是 {m`\mathrm{(m/s)/(m/s^2)=s}`}。100 km/h 时 {m`\vtau`} 是 <V id="tau" />。</li>
          <li>等很久以后，{m`\var=\vv\vom=\vv^2/\vR`}，就是稳稳地过弯。</li>
        </Checks>
        <Experiment id="turnin" code={TURN} ask="同样一下方向，车速从 100 加到 200 km/h。车头转到最后快慢的九成，要花的时间会怎样？" options={["短一半，快车更灵", "一样", "长一倍"]} right={2}
          task={<>算出 200 km/h 时，车头转到九成要几秒。{m`\vc = ${q("c")}`} m/s² 每弧度。</>}
          why={<><p>{m`e^{-t/\vtau} = 0.1`}，{m`t = \vtau\ln 10 = 2.3\,\vtau`}。{m`\vtau`} 正比于车速，所以从 <V id="nine" /> 变成 <V id="nineFast" />。图上灰线更晚：后轴到九成要 {m`3.9\,\vtau`}，100 km/h 时是 <V id="rearNine" />。</p><p>快车感觉更“灵”，是因为同样一点方向，最后转得多。<strong>转到位要的时间反而更长。</strong>这段时间里走的路按车速的平方涨，从 <V id="way" /> 变成 <V id="wayFast" />。快弯要提前打方向，道理在这里。</p></>}>
          <Turnin />
        </Experiment>
        <p>把两团质量换回真正的横摆惯量，{m`\vtau`} 就乘上 {m`\vkap`}：估计错一成半，车头转起来的快慢也错一成半。再把四个轮子、车身侧倾和弯的轮胎曲线都放回去，一步一步按时间算，100 km/h 轻轻打一下方向，车头到九成是 <V id="whole" />，和手算差不多。</p>
        <p>这个时间算长还是短？中速弯里，车手从直行到方向打到底大约花 <V id="ease" />，车头一直跟得上，几乎感觉不到它慢。<strong>要连续左右换向，或者车尾滑了要赶紧救的时候，这零点几秒才要紧。</strong></p>
      </Sec>

      <Sec title="碰歪一点，回得来吗">
        <p>现在车稳稳地在弯里，方向不动。有什么东西把它碰歪了一点点，前后轴各多斜了 {m`\vxf`} 和 {m`\vxr`}。</p>
        <Step kind="approx">偏得很少，所以把力随侧偏角变的曲线，在这一点换成它的切线。不过两头共用一次载荷转移：一根轴多出了力，搬走的载荷变多，另一根轴也跟着软一点。所以要用一个两行两列的矩阵 {m`\vJ`}，把 {m`(\vxf,\vxr)`} 变成车头、车尾各多出多少加速度。λ 是 0.46、稳在 1.25 g 时，前轴每多斜 1 弧度，车头多 <V id="own" /> m/s²，车尾反而少 <V id="other" />。先看怎么得到它。</Step>
        <Step kind="derive"><P id="whole" />能算出开到 {m`\vn`} 个 g 时前轴用掉了几成抓地 {m`\vUf`}。侧偏角换力的式子是 {m`\vUf = 1-(1-\valf/\vas)^3`}（<R eq="whole/brush" />），倒过来解出 {m`\valf`}，就知道要斜多少。再对 {m`\vn`} 求导，就知道多要一点点 g 得多斜几度：</Step>
        <Eq id="need" />
        <p>后轴一样，把 {m`f`} 换成 {m`r`}。{m`\vc`} 可以读成<strong>这根轴还有多硬</strong>。越接近用满，曲线越陡，再斜也换不来力，{m`\vc`} 就越接近零。载荷转移已经在 {m`\vUf`} 里面，所以前轴分走几成也会改变它。</p>
        <Step kind="derive">稳稳地过弯，两头要的 g 总是一样。让它们各要各的，同样的办法就给出 {m`\valf(\vaf,\var)`} 和 {m`\valr(\vaf,\var)`}。各对 {m`\vaf`}、{m`\var`} 求偏导，排成矩阵，再求逆，就是 {m`\vJ`}。两头要是一起多要一点，又回到上面那条曲线：</Step>
        <Eq id="joint" />
        <Step kind="derive">把 <R eq="slip" /> 和 <R eq="yaw" /> 各减去它们在稳态的样子。{m`\vde`} 没有动，减掉了；{m`\vom`} 多出 {m`\vv(\vxr-\vxf)/\vL`}，两个加速度多出 {m`\vJ`} 乘 {m`(\vxf,\vxr)`}：</Step>
        <Eq id="matrix" />
        <Step kind="derive">和<P id="damper" />一样，试 {m`e^{\vS t}`}，{m`\vS`} 就是这个矩阵的特征值。两阶的矩阵不用真的去解：两个特征值加起来等于对角线的和，乘起来等于行列式。乘开，{m`\vv^2/\vL^2`} 的两项消掉：</Step>
        {d`\vSo\vSt = \frac{\det\vJ}{\vv^2}+\frac{(J_{22}-J_{12})-(J_{11}-J_{21})}{\vL}`}
        <p>二阶矩阵的逆写得出来，由 <R eq="joint" />，{m`J_{22}-J_{12} = \det\vJ/\vcf`}，{m`J_{11}-J_{21} = \det\vJ/\vcr`}。所以</p>
        <Eq id="roots" />
        <p>偏差要消失，两个 {m`\vS`} 的实部都得是负的。和永远是负的，所以只看积。积是正的，两个都在消失；积是负的，一定有一个是正的，偏差按 {m`e^{\vS t}`} 越长越快。</p>
        <p>{m`\det\vJ`} 总是正的，它改得了多快，改不了正负。正负只看方括号，里面只有 {m`\vcf`} 和 {m`\vcr`}。这不是凑巧：积是零的时候，有一种偏差停在那里不动；不动就是稳稳地过弯，两头要的 g 一样，只认稳态的曲线。</p>
        <ul>
          <li><strong>后轴更硬，{m`\vcr>\vcf`}</strong>：方括号永远是正的，多快都回得来。快到一定程度，两个 {m`\vS`} 变成一对复数，车尾会左右摆几下再停。和里除着 {m`\vv`}，所以越快，停得越慢。</li>
          <li><strong>前轴更硬，{m`\vcf>\vcr`}</strong>：第二项是负的，第一项随车速变小，总有一个车速让它变成零：</li>
        </ul>
        <Eq id="critical" />
        <p>这叫<strong>临界车速</strong>。比它慢，路线弯过来得够快，把偏差收走；比它快，车头多转进去的那一点，软掉的车尾拉不回来。这时两个 {m`\vS`} 都是实数，所以<strong>它不会先摆几下提醒你，只是回得越来越慢，然后就不回来了</strong>。</p>
        <Step kind="derive">坐在车里也能感觉到这个点。把 <R eq="yaw" /> 用在稳稳过弯的时候，{m`\vom=\vn\vg/\vv`}：</Step>
        <Eq id="steer" />
        <p>车速不变，每多要 1 个 g，方向要多打 {m`\frac{\vL\vg}{\vv^2}+\frac{\vg}{\vcf}-\frac{\vg}{\vcr}`}。让它等于零，解出来的 {m`\vv`} 正好就是临界车速。过了它，<strong>想多拐一点，反而要把方向往回收</strong>。</p>
        <p>最后一步，接回<P id="whole" />的平衡 {m`\vB`}。先用满的那根轴，{m`\vc`} 先掉到零。后轴先满（{m`\vB<0`}），{m`\vcr\to0`}，临界车速也跟着掉到零，所以不管开多快，<strong>还没到极限就已经不再自己回来</strong>。前轴先满（{m`\vB>0`}），快到极限时 {m`\vcf`} 更小，小模型里就没有临界车速了；整车还要 {m`\vB`} 再正一点，后面数给你看。</p>
        <p>离极限很远的时候，后轴因为压得重一点，也会比前轴略软一点点。可是那时的临界车速有 <V id="odd" />，碰不到。</p>
        <Experiment id="edge" code={EDGE} ask={<>λ 从 0.51 减到 0.46，平衡变成 <V id="bal" />，后轴先满，极限只从 <V id="top0" /> 掉到 <V id="top1" /> g。在 55 m 的弯里慢慢加快，车到哪里开始不再自己回来？</>} options={["正好在极限", "极限前一两个百分点", "极限前七八个百分点"]} right={2}
          task={<>把 {m`\vlam`} 放到 0.46，横向加速度放到 1.30 g，从读数里抄下前后各有多硬，用 <R eq="critical" /> 算出临界车速。它比车自己的速度快，还是慢？</>}
          why={<><p>{m`\vcf = ${q("askF")}`}，{m`\vcr = ${q("askR")}`}，临界车速是 <V id="askV" />，车自己已经开到 <V id="car" />：早就过了。图上两条线在 <V id="edge" /> 就碰上了，比极限低 <V id="edgeLost" />。</p><p>极限只少了一个多百分点，能放心用的却少了一大截。蓝色刻度是你在<R fig="whole/ends" /> 里调出来的 {m`\vlam`}（没做过就是标准答案）。拖回那里，两根轴一起竖起来，红线几乎贴着极限才掉下来；再大一点，红线就没有了。</p></>}>
          <Edge />
        </Experiment>
        <p>刚才弯没有变，变的是前后怎么分。算式里还有另一个数，车自己的速度：同样几个 g，弯越大，开得越快。那么把车原样搬进一个更大的弯，刚才回得来的，还回得来吗？这一次不用再算，直接碰它一下，看着它走。</p>
        <Experiment id="poke" code={POKE} ask="55 m 的弯，1.25 g，碰一下回得来。换成 130 m 的弯，还是 1.25 g，同一辆车呢？" options={["一样，g 没有变", "回得更快", "回不来了"]} right={2}
          task={<>把弯放大到 130 m，看看碰歪 1° 以后会怎样。然后只动 {m`\vlam`}，让偏差三秒以后剩不到 5%，极限不低于 1.385 g。</>}
          why={<><p>g 一样，两根轴还有多硬就一样，临界车速也一样，都是 <V id="hold" />。变的是车自己的速度：同样的 g，大弯里从 <V id="vSlow" /> 快到了 <V id="vFast" />，一个在临界的这边，一个在那边。大弯里从 <V id="edgeFast" /> 起就回不来了，碰歪的那一点三秒以后变成 <V id="rest" /> 倍。</p><p>要救回来，得让后轴别先软下去，也就是让前轴多分一点载荷。再往上加，回得来，可是前轴先满，极限又掉了。<strong>同一辆车，快弯要比慢弯多留一点转向不足。</strong></p></>}>
          <Poke />
        </Experiment>
        <p><strong>不再自己回来，不等于失控。</strong>前面一直假设方向不动，真的车手会修。修得轻松还是吃力，可以拿两段时间比一比：偏差翻一倍要多久，人从车动到手动要多久。后一个没有现成的数，<a href="https://publications.lib.chalmers.se/records/fulltext/205692/local_205692.pdf">一组卡车模拟器试验</a>用模型去拟合车手在滑路上救车的动作，得到的延迟在 0.19 到 0.34 秒之间。要是两段时间差不多长，手动的时候偏差已经大了一倍。救不救得回，还要看那时一共偏了多少、前轮还剩多少力，这一页没有算。</p>
      </Sec>

      <Sec title="放回整车">
        <Step kind="approx">方程不用改，换掉“两头各要几个 g，前后轴各斜几度”这一段就行。实验室的整车也答得出来，那里面有下压力、差速器、外倾角、后轮推车和真正的横摆惯量。照样求偏导、求逆，得到整车的 {m`\vJ`}、{m`\vcf`} 和 {m`\vcr`}。实验室自己不算这一页的事，下面的数都是拿它的曲线在这一页接着算的，载荷还是当作立刻到位。</Step>
        <Values head={["参考车，默认设定", "慢弯 20 m", "中速弯 55 m", "快弯 130 m"]} rows={[
          [<>弯中的平衡 {m`\vB`}</>, <V id="BS" />, <V id="BM" />, <V id="BF" />], ["极限", <V id="topS" />, <V id="topM" />, <V id="topF" />], ["从几个 g 起不再自己回来", <V id="edgeS" />, <V id="edgeM" />, <V id="edgeF" />],
        ]} />
        <p>方向和小模型说的一样：慢弯的平衡是正的，一直回得来；另外两个是负的，极限前面就有一段回不来，弯越快，这一段越长，快弯里占到 <V id="lostF" />。在那里开到极限的九成半，偏差每 <V id="double95" />翻一倍；到九成八，只要 <V id="double98" />，等 0.3 秒再动手，它已经是原来的 <V id="wait" />。</p>
        <p><strong>可是长度对不上。</strong>平衡同样是 <V id="BM" />，小模型在极限前 <V id="lostSmall" /> 就回不来了，整车要到 <V id="lostM" />。把整车多算的事一件一件关掉再比，原因几乎只有一件：<strong>后轮还要推车</strong>。只加上它，<V id="lostSmall" /> 就变成了 <V id="lostPush" />，其余各件加起来几乎不动。车斜着滚有拖拽（<R eq="tyre/scrub" />），要靠后轮推，而拖拽到接近极限时才猛涨。所以整车的后轴不是慢慢变软，是到最后突然变软：警告来得更晚，留给你的余地也更窄。</p>
        <p>前后防倾杆能把它挪多远？从默认换成 <V id="stiff" />（前面最硬、后面最软）：</p>
        <Values head={["默认 → 换过以后", "慢弯 20 m", "中速弯 55 m", "快弯 130 m"]} rows={[
          ["平衡", <To a="BS" b="stiffBS" />, <To a="BM" b="stiffBM" />, <To a="BF" b="stiffBF" />], ["极限", <To a="topS" b="stiffTopS" />, <To a="topM" b="stiffTopM" />, <To a="topF" b="stiffTopF" />], ["从几个 g 起回不来", <V id="stiffEdgeS" />, <To a="edgeM" b="stiffEdgeM" />, <To a="edgeF" b="stiffEdgeF" />],
        ]} />
        <p>中速弯和快弯里，极限只多了一点点，放心能用的多了很多。代价在慢弯：它本来就推头，现在推得更多。</p>
        <p>42 种防倾杆、中速和快弯都算一遍，有一条很好记的规律：<strong>平衡负几个百分点，从极限往回退它的一倍半到两倍，就是不再自己回来的地方。</strong>平衡在零附近，整车没有小模型那么干净：极限前还留着一小段，最长两个百分点左右；把慢弯也算上，平衡要到 +1.5% 以上才一直回得来。这条规律是从参考车上数出来的，不是推出来的。</p>
      </Sec>

      <Sec title="减振器和束角，到底管多少">
        <Step kind="derive">现在补上开头欠的一条：车身歪过去要时间。它自己就是<P id="damper" />的那种弹簧、质量、减振器，只是在转：{m`\vIx\ddot{\vph}+(\vHf+\vHr)\dot{\vph}+(\vKf+\vKr)\vph`} 等于侧向力掀它的力矩。每根轴搬走多少载荷，看这根轴一共顶住了多少力矩：</Step>
        <Eq id="late" />
        <p>停稳以后 {m`\dot{\vph}=0`}，回到<R eq="arb/moment" />，全由弹簧和防倾杆说了算。可是刚开始歪的时候 {m`\vph`} 还几乎是零，{m`\dot{\vph}`} 已经很大，<strong>这时谁多分载荷，由减振器说了算</strong>。<P id="damper" />最后说的那句话是对的。</p>
        <p>接着自然会想：那么调减振器就能调入弯的手感。先算一算。同样在 100 km/h 打一下方向，前后减振器调到完全相反的两头：</p>
        <Figure id="late" note={<>前后减振器各取 150% 和 10%，压缩和回弹一样。方向在 0.05 秒里打到 2.5°，最后稳在 <V id="lateEnd" />。</>}><Late /></Figure>
        <p>载荷的分法差得很远：方向打下去 0.1 秒，前轴分走 <V id="shareA" /> 还是 <V id="shareB" />，全看减振器。车头的转动几乎叠在一起，0.2 秒时只差 <V id="turnGap" />。一秒以后车往弯里走了 <V id="aside" />，两辆车相差 <V id="asideGap" />。</p>
        <p>为什么分得这么不一样，车却不在乎？载荷搬来搬去，按 <R eq="whole/axle" />，亏掉的抓地是 {m`2\vb\vD^2`}，跟着平方走。刚打方向时一共还没搬多少，平方以后更小，怎么分都亏不了多少。等到搬得多了，车身已经快歪到底，减振器又没有速度了。<strong>它说了算的时候没有多少可分，有得分的时候它说了不算。</strong></p>
        <p>它也挪不动“不再自己回来”的那个点：在那个点上 {m`\vS=0`}，一切都变得无限慢，和速度有关的力都是零。横摆惯量也一样，它只让两个特征值的积整个变大变小，变不了正负。</p>
        <p><strong>束角</strong>是另一回事。<P id="toe" />讲过，它让左右两个前轮一开始就各斜一点，朝车身中线偏叫内束，朝外偏叫外束。直着走时两边抵消，过弯就不抵消了。</p>
        <Step kind="approx">外侧轮多斜 {m`\vbe`}，压着 {m`\vWf/2+\vDf`}；内侧轮少斜 {m`\vbe`}，压着 {m`\vWf/2-\vDf`}。侧偏角不大时，力大致正比于载荷乘侧偏角，两个加起来正比于 {m`\vWf\valf+2\vDf\vbe`}。内束时外侧轮帮的忙多，前轴就可以少斜一点：</Step>
        <Eq id="toe" />
        <p>{m`\vDf`} 正比于 {m`\vn`}，所以它改的正是这条线的斜率，也就是前轴有多硬。实验室的整车同意：0.8 g 时，前轮内束 0.5° 要斜 <V id="slipIn" />，外束 0.5° 要斜 <V id="slipOut" />。</p>
        <p>前轮外束，前轴变软，后轴相对更硬。要拐同一个弯，方向得多打一点，第一下前轮的力就更大，车头也更早到位。<a href="https://www.canberratimes.com.au/story/7160656/">常听到的说法</a>“前轮外束，入弯更灵；后轮内束，车尾更稳”，在这里都成立。但是要分清楚：<strong>同样的方向，外束的车其实拐得少；它快，是快在拐同一个弯的时候。</strong></p>
        <p>把各项都推到头，放在一起看。车速 100 km/h，拐到同一个 0.8 g；临界点是整车在中速弯的：</p>
        <Values head={["从一头推到另一头", "车头转到九成", "从几个 g 起回不来"]} rows={[
          ["默认", <V id="tStock" />, <V id="edgeM" />],
          [<>防倾杆 <V id="soft" /> → <V id="stiff" /></>, <To a="tSoft" b="tStiff" />, <To a="eSoft" b="eStiff" />],
          ["前轮内束 0.5° → 外束 0.5°", <To a="tFi" b="tFo" />, <To a="eFi" b="eFo" />],
          ["后轮外束 0.5° → 内束 0.5°", <To a="tRo" b="tRi" />, <To a="eRo" b="eRi" />],
          ["横摆惯量多 15% → 少 15%", <To a="tYb" b="tYa" />, "不变"],
          ["减振器 前硬后软 → 前软后硬", <To a="tDa" b="tDb" />, "不变"],
        ]} />
        <p>防倾杆挪的主要是“从几个 g 起回不来”，束角挪的主要是“车头转到九成”，减振器两样都挪不动。前轮束角对临界点的那一点点作用，中速弯和快弯方向正好相反：接近极限时，要紧的是左右哪个轮子先用满，不再是上面那个近似。</p>
      </Sec>

      <Sec title="坐进 GT7 里怎么用">
        <p>一辆没见过的车，先记这一句：<strong>先问它回不回得来，再问它转得快不快。</strong>前一个看弯中的平衡，后一个主要看车速。</p>
        <ul>
          <li><strong>快弯里没有预兆就甩出去</strong>：后轴先软了。前防倾杆调硬，或者后防倾杆调软，直到快弯不再是明显的转向过度。代价是慢弯更推头。</li>
          <li><strong>慢弯推头，快弯发飘</strong>：很常见，不要用防倾杆去救慢弯，那会把快弯推过临界点。先保快弯。</li>
          <li><strong>左右换向时车头慢半拍</strong>：前轮往外束挪一点，配重放回正中。代价是直道上多一点拖拽，轮胎也磨得快。它本来就只有零点几秒，别指望调出另一辆车。</li>
          <li><strong>后轮不要外束。</strong>车头变慢，临界点也提前，两头都亏。</li>
          <li><strong>入弯的手感，不要去找减振器。</strong>它管颠簸和路肩。</li>
          <li><strong>不调车也能做的</strong>：弯越快，方向打得越早、越柔。车头要的时间正比于车速，那段路正比于车速的平方。</li>
        </ul>
        <p><strong>什么时候不灵。</strong>平衡已经在 +1.5% 以上的弯，没有临界点可挪，再加转向不足只会变慢。上面说的都是车速不变；踩着刹车或者油门，后轴还要分心做别的，平衡会变，临界点也跟着变。</p>
        <p>GT7 里束角的正负号还没有在游戏里核对：先看界面上写的是内束还是外束。GT7 有没有像这样算瞬态，也没有核对。</p>
      </Sec>

      <Sec title="带走一条规则">
        <p>不管调什么，先看它属于哪一边：<strong>改了稳态曲线的，能改变车回不回得来；只跟速度有关的，只能改变它走得多快。</strong>稳态没变，临界点就没变。所以车尾甩出去回不来，要去找防倾杆和载荷，不要找减振器。</p>
        <p><strong>什么是假设的。</strong>横摆惯量是估计，上下一成半，车头到位的时间就差大约三十毫秒，回不回得来不受影响。整块滑动的角度取 8° 也是假设：它越小，轮胎越硬，车头越快到位，换成 6° 和 10°，图上那辆车的临界点从 <V id="full6" /> 到 <V id="full10" />，挪得不多。</p>
        <p><strong>没有算的。</strong>轮胎斜了以后，要再滚一小段路，力才跟上来。<a href="https://en.wikipedia.org/wiki/Relaxation_length">公开的数值</a>是 0.12 到 0.45 m，不是 GT3 的实测；取最长的，也只到 {m`\vtau`} 的 <V id="relax" />，会让车头再慢一点。转向机构的松紧、左右前轮打的角度不一样，也没有算。</p>
        <p><strong>还欠着的。</strong>这一页的车一直匀速。可是最容易甩尾的时候，恰恰是方向打下去、刹车还没有松开的那一刻：载荷跑到了前轮，后轴又轻又要刹车。那时哪一头先软，下一个要讲的就是它。</p>
      </Sec>
    </>
  );
}
