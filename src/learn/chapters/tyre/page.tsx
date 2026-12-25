import { codeOf } from "../../kit/code.ts" with { type: "macro" };
import { kit } from "../../kit/kit.tsx";
import { Aside, Checks, Sec, Step } from "../../kit/Prose.tsx";
import { CAUSE } from "../../model/gap.ts";
import { Circle, Exit, Scrub, Steady, Throttle } from "./figures.tsx";

const { m, d, q, quote, V, Eq, R, P, Figure, Experiment } = kit("tyre");

/** 每个实验背后正在跑的代码 */
const PULL = codeOf("learn/chapters/tyre/bristle.ts", "pull", "both"), DRIVE = codeOf("learn/chapters/tyre/drive.ts", "wheels"), EDGE = codeOf("learn/chapters/tyre/drive.ts", "wheels", "edge");

export default function Tyre() {
  return (
    <>
      <p className="lead"><P id="whole" />一直说过弯时“快慢不变”。可是真的在弯里把油门松开，一下刹车都不踩，车也会自己慢下来，快到极限时，相当于 <V id="coast" /> 的减速。</p>
      <p>所以快慢不变是有人在出力：后轮得一直往前推。同一块接地面，既要把车往弯心拉，又要把车往前推。<strong>推掉一份以后，拐弯还剩多少？</strong>前轮不用推车，这笔账只记在后轮头上，它会不会改变哪一头先滑？</p>

      <Sec title="先说清楚省掉了什么">
        <ul>
          <li>发动机只推后轮，左右两个推得一样多。后轴中间的一组齿轮会把扭矩平分给两边；把两边锁在一起的装置叫差速器锁止，留给讲差速器的一章。</li>
          <li>刷毛往前歪和往旁边歪一样硬，路面朝哪个方向的摩擦系数都一样。</li>
          <li>轮子笔直地踩在地上，<P id="camber" />的倾斜先放下。空气只往后拖，先不算它往下压。</li>
          <li>其余照旧：载荷怎么在四个轮子之间分，用<P id="whole" />的 <R eq="whole/transfer" /> 和<P id="arb" />算出来的 {m`\vlam = ${q("arb/lam")}`}。</li>
        </ul>
      </Sec>

      <Sec title="刷毛可以往任何方向歪">
        <p><P id="whole" />把胎面想成一排刷毛，毛尖踩住地面，毛根跟着轮子走。那里的轮子只是滚，毛根只往旁边错开。现在发动机推着它转，轮子转得比车走得快一点，毛根还会往后多走一点。</p>
        <Step kind="define">轮子每送出 1 m 胎面，毛根相对地面往后多走 {m`\vsx`} 米，往旁边错开 {m`\vsy`} 米。</Step>
        <Step kind="derive">送出 1 m 胎面的时间里，轮子沿着自己朝着的方向只前进了 {m`1-\vsx`} 米。它真正走的方向和这个方向差 {m`\val`}，所以同时往旁边走了 {m`(1-\vsx)\tan\val`} 米：</Step>
        <Eq id="slip" />
        <p>不推车时 {m`\vsx = 0`}，{m`\vsig = \tan\val`}，就是<P id="whole" />的情形。</p>
        <Step kind="derive">从前端走到 {m`\vu`}，送出了 {m`\vell\vu`} 米胎面，毛根一共错开 {m`\vell\vu\,\vsig`}，方向始终是 {m`(\vsx,\vsy)`} 这个方向。刷毛哪边都一样硬，每米胎面出的力是 {m`\vk\vell\vu\,\vsig`}，把轮子往前、往弯心拉。这和 <R eq="whole/bristle" /> 是同一个式子，只是 {m`\tan\val`} 换成了 {m`\vsig`}。</Step>
        <Step kind="derive">踩不住的刷毛会滑。滑动摩擦的方向和毛根相对地面走的方向相反，仍旧是同一条线。于是每一根刷毛，不管粘住还是在滑，出的力都朝同一个方向，可以直接相加。<P id="whole" />从 <R eq="whole/sliding" /> 到 <R eq="whole/brush" /> 的每一步都不用改：</Step>
        <Eq id="any" />
        <Step kind="derive">滑动的那一截最多占满整块接地面，{m`\vt = 1`}，所以合力最大是 {m`\vmu\vN`}，<strong>不管朝哪个方向都一样大</strong>：</Step>
        <Eq id="circle" />
        <p>以朝前和朝侧面的力为两根轴，它是一个圆，半径 {m`\vmu\vN`}，叫<strong>摩擦圆</strong>。它不是另外的规定，是刷毛加出来的。</p>
        <Step kind="derive">朝前已经用掉 {m`\vFx`}，侧面最多就只剩圆上对应的那一点。推得不多时可以把根号展开：</Step>
        <Eq id="side" />
        <Checks>
          <li>不推车，{m`\vFx = 0`}，侧面还是 {m`\vmu\vN`}；全拿去推，侧面一点不剩。</li>
          <li>单位：{m`\vFx^2/(\vmu\vN)`} 是 {m`\mathrm{N^2/N = N}`}。</li>
          <li>推得不多时，亏掉的和推力的平方成正比：推力加倍，亏四倍。越靠近圆边，涨得比平方还快。轮子压得越轻，分母越小，同样的推力亏得越多。</li>
        </Checks>
        <Experiment id="circle" code={PULL} ask="一个后轮拿出一半的抓地去推车，侧面最多还剩几成？" options={["一半", "七成左右", "快九成"]} right={2}
          task={<>这个轮子压着 <V id="inner" />，是内侧后轮在极限附近的样子。朝前推多少牛时，侧面最多能出的力正好少一成？先算，填对以后它会摆到图上。</>}
          why={<><p>一半的平方是四分之一，侧面还剩 {m`\sqrt{1-0.25}`}，也就是 <V id="half" />。少一成要推 {m`\sqrt{1-0.9^2}`} 倍的 <V id="innerMost" />，是 <V id="tenth" />，抓地的 <V id="tenthShare" />。头一点推力几乎是白送的，越往后越贵。</p><p>把侧偏角拉小一点看左图：推着车的时候，每一根刷毛都斜着指向前方，后端先开始滑。力还没到圆边时，圆只说“最多”，不说“现在”，现在多少要靠刷毛来算。</p></>}>
          <Circle />
        </Experiment>
        <Aside title="旁证：圆里面，实验室用的是一条捷径">
          <p>实验室没有解刷毛。它先按圆扣掉朝前用的，剩下的再乘上<P id="whole" />那条侧偏角曲线。碰到圆边时两种算法一样；在圆里面，这辆车的后轮用得到的范围内，侧向力最多差最大值的 <V id="apart" />。推力占到八成时会差到 <V id="apart80" />，那时该信刷毛。</p>
          <p>刷毛前后和左右一样硬也是假设。真的轮胎连着会变形的胎体，两个方向不完全一样，圆会稍微变成椭圆。轮子倒着的时候也一样：往侧面和往前的最大值各变各的，所以这一页和<P id="camber" />叠在一起时，小模型按椭圆扣，不按圆。</p>
        </Aside>
      </Sec>

      <Sec title="斜着滚，就会被往后拖">
        <p>后轮到底要推多少？先找出是什么在拖车。</p>
        <Step kind="derive">看一个不推车的前轮。毛根只往旁边错开，所以力 {m`\vF`} 垂直于轮子朝着的方向。可是轮子真正走的方向差着 {m`\val`}，力就有一份正对着来路：</Step>
        <Eq id="scrub" />
        <Figure id="scrub" note="角度画大了，真正只有几度。侧向力垂直于轮子，不垂直于车走的方向，所以拐弯的力里总带着一点往后拖的力。"><Scrub /></Figure>
        <p>不斜就没有侧向力，斜了就有拖拽，两样分不开。这就是松开油门车会慢下来的主要原因。</p>
        <Step kind="fit">另一份来自空气，和车速的平方成正比，比例要在风洞里测。这辆车的 {m`\vAd`} 是 <V id="area" />，从一份 GT3 仿真推算，怎么来的留给讲空气的一章，这里只当一个数用：</Step>
        <Eq id="air" />
        <Step kind="derive">快慢不变，动能就不变，所有的力每秒做的功加起来是零。力做功的快慢等于力乘上沿着力的方向走多快。后轮朝着自己的方向推，做正功 {m`\vP\vv\cos\valr`}；前后轴的侧向力各做负功 {m`\vFf\vv\sin\valf`} 和 {m`\vFr\vv\sin\valr`}；空气做负功 {m`\vFa\vv`}：</Step>
        {d`\vP\cos\valr = \vFf\sin\valf + \vFr\sin\valr + \vFa`}
        <Step kind="approx">侧偏角不到 8°，{m`\cos\valr`} 比 {m`1`} 小不到百分之一，不再写它：</Step>
        <Eq id="push" />
        <Checks>
          <li>直着开，两个侧偏角都是零，只剩空气阻力。</li>
          <li>前轮自己不推，它的拖拽也要后轮来还。</li>
          <li>这些功去了哪里？{m`\vF\vv\sin\val`} 是侧向力乘上胎面横着搓地的速度，全变成了热。所以跑几圈弯，轮胎就热了。</li>
        </Checks>
        <Experiment id="steady" code={DRIVE} ask="横向加速度从 1.0 g 加到 1.3 g，多三成。匀速要的推力变成几倍？" options={["1.3 倍", "1.7 倍", `${quote("times")} 倍`]} right={2}
          task={<>停在 1.3 g，用图下的读数算出两个后轮一共要推多少。</>}
          why={<><p>三份加起来是 <V id="p13" />，1.0 g 时只要 <V id="p10" />。侧向力只多三成，但是<R fig="whole/slip" /> 里的曲线快到顶时很平，要多挤一点力，侧偏角就得大很多，拖拽是两者的乘积。</p><p>横着的虚线是你在<R fig="circle" /> 里算出来的推力，两个后轮都推那么多。它看着很高，其实 <V id="nTenth" /> g 就碰到了，正好在极限跟前。<strong>越接近极限，推力涨得越陡</strong>，偏偏那时侧面一点都不能少。</p></>}>
          <Steady />
        </Experiment>
      </Sec>

      <Sec title="后轴还剩多少">
        <Step kind="derive">后轴正好用满时，后轮斜到 {m`\vas`}。左右各推 {m`\vP/2`}，每个后轮能出的侧向力由 <R eq="side" /> 给出。{m`\vFi`} 和 {m`\vFo`} 是内侧和外侧后轮不推车时各自最多能出的，由 <R eq="whole/grip" /> 算。后轴的极限从 <R eq="whole/limit" /> 换成：</Step>
        <Eq id="rear" />
        <p>前轴不变，还是 {m`\vnf = ${q("nf")}`}。后轴从 {m`\vnr = ${q("nr0")}`} 掉到 {m`${q("nr1")}`}。{m`\vB`} 从 <V id="arb/B" /> 变成 <V id="B1" />：<strong>一个明显推头的模型，只因为后轮要推车，就几乎变成了中性。</strong>实验室里只打开“{CAUSE.push}”这一件，得到的也是 <V id="real1" />。</p>
        <Checks>
          <li>{m`\vP = 0`}：两个根号就是两个轮子各自的极限，回到原来的后轴。</li>
          <li>{m`\vP/2`} 等于 {m`\vFi`}：内侧后轮侧面一点不剩，只会空转。推力比这还大时，式子就不能用了。</li>
        </Checks>
        <p>为什么后轴亏得这么重？那一刻两个后轮一共推 <V id="P" />，三个原因凑在一起：</p>
        <ul>
          <li><strong>它替别人还账。</strong>推力里有 <V id="frontPart" /> 是前轮的拖拽，再加上空气的。</li>
          <li><strong>左右推得一样，压得却不一样。</strong>每边都推 <V id="each" />，外侧后轮只亏 <V id="lostOut" />；内侧后轮压得轻，亏 <V id="lostIn" />。</li>
          <li><strong>最贵的时候要得最多。</strong>拖拽在极限前猛增，每个轮子的代价又至少按推力的平方涨。</li>
        </ul>
        <p>一共亏 <V id="lost" />，比后轴左右压得不均亏掉的 <V id="uneven" /> 还多。防倾杆动的只是后面那一份。</p>
        <p><strong>轮胎的样子也从这里来。</strong>由 <R eq="whole/sliding" />，{m`\tan\vas = 6\vmu\vN/(\vk\vell^2)`}：胎面越难拉歪，{m`\vk`} 越大，用满抓地时斜得越少，拖拽就越小。赛车光头胎的胎面薄，也不刻花纹：高高的花纹块就是又长又软的刷毛。假如这辆车的轮胎斜 5° 就用满，后轮只要推 <V id="P5" />。</p>
        <p>8° 是假设的，GT3 轮胎没有公开的实测，合理的范围大约是 5° 到 9°。这个范围里，推车让平衡变 <V id="by5" /> 到 <V id="by9" /> 点。大小说不准，方向不变。</p>
        <Step kind="approx">还有两处省略值得算一算。车头朝弯里歪着走，前轮又打着方向，严格说每个力都要再按几度的角分一次；后轮也不必真的斜到 8°，最后一度几乎换不来侧向力，拖拽却照样增加。</Step>
        <p>把这些角度全部老实带进去，后轴斜到 <V id="honestA" /> 左右就到了极限，{m`\vnr`} 是 <V id="honestR" />，{m`\vB`} 是 <V id="honestB" />，不是 <V id="B1" />。实验室做了和我们一样的省略，所以两边对得上，<strong>但对得上不等于都对：推车这一项，大约多算了 1 个点。</strong></p>
        <p>这一项到底值多少，还要看先后。这里它第一个打开，是 <V id="by" /> 点；按<P id="again" />的次序，前面几件事已经打开，它是 <V id="step" />。八件事不管怎么排，它总是最大的，也总是往转向过度走。</p>
      </Sec>

      <Sec title="出弯：再加一脚油门">
        <p>匀速已经这样，出弯还要加速。加速 {m`\vax`} 要再推 {m`\vm\vax`}，全部加进 {m`\vP`}。不过它也帮后轮一点忙。</p>
        <Step kind="derive">把 <R eq="whole/transfer" /> 转 90°：推车的力在地面，重心在 {m`\vh`} 那么高，车头想抬起来，只能由前轴少压、后轴多压来顶住，这次相隔的是轴距 {m`\vL`}：</Step>
        <Eq id="shift" />
        <p>前轴变轻，后轴变重却要推车，两头的极限都往下掉。掉得多快？</p>
        <Experiment id="throttle" code={EDGE} ask="已经在极限上。横向让出 5%，也就是少拐一点点，能换来多少向前的加速度？" options={[`${quote("naive")}，让多少换多少`, `${quote("gain")}，两倍还多`, "几乎没有"]} right={1}
          task={<>不加速时，这辆车最多到 {m`${q("nf")}\,\mathrm g`}，前轴先用满。把横向停在它的 95%，再加油门，直到后轴正好用满。</>}
          why={<><p>让出这 5%，换来 <V id="gain" /> 的加速。在圆的最左边，圆周几乎是竖直的：往回缩一点点，就能往上走很远。再让 5%，只多换来 <V id="gain2" />。最先让出的那一点最值钱。</p><p>两条线一开始几乎贴着走：轻轻加速时，前轴变轻亏掉的和后轴推车亏掉的差不多。过了大约 0.2 g，后轴掉得快得多，这时踩重了就是车尾先走。</p></>}>
          <Throttle />
        </Experiment>
        <p>实验室出弯那一格要大得多，中速弯是 <V id="mid" />，明显的转向过度。想知道每件事各出了多少力，就在中速弯那一格单独关掉它，看平衡差多少。图里画的是它<strong>在的时候</strong>把平衡推向哪边：</p>
        <Figure id="exit" note="上面三条都要后轮多推，是这一页讲的；下面三条是别的事。几件事互相影响，加起来不等于那一格的数。"><Exit /></Figure>
        <p>加速度不变，车速再高一点，后轴就用满了。那一刻后轮要推的，是匀速走到后轴极限时的 <V id="exitTimes" /> 倍，侧面因此少掉的是 <V id="exitLoss" /> 倍。涨得比推力快，却不到平方那么多：多出来的推力有 <V id="exitOuter" /> 落在压得重的外侧后轮上，内侧后轮也比匀速时压得重。要推的有轮胎的拖拽、空气和加速三份，加速占了 <V id="exitShare" />；拿掉它，侧面少掉的能省回 <V id="exitSaved" />。它又是唯一自己能管的，最先该少的就是它。</p>
        <p>不全是推车的错。方向回正时，正在转的车头要停下来，得靠后轮多出侧向力，这一件就有 <V id="yaw" /> 点；差速器把推力搬到外侧，又是一份。它们各有自己的一章。</p>
      </Sec>

      <Sec title="坐进 GT7 里怎么用">
        <p>GT7 里没有一个滑块叫“推车占多少”。这一页管的是右脚，和看清哪些滑块帮得上忙。</p>
        <ul>
          <li><strong>先回方向，再加油。</strong>让出一点点横向，就换来一大截加速；方向还打满时踩下去，后轮没有东西可给。油门跟着方向一起慢慢来。</li>
          <li><strong>弯里车尾要甩，先看是不是在给油。</strong>油门收到刚好维持车速，后轮少推一点，侧面就多出一截，代价只是晚一点加速。但是不要整脚松开：车一减速，载荷搬去前轴，后轮省下的几乎全被变轻抵消，前轮却抓得更牢，平衡反而走到 <V id="coastB" />。这还没算发动机往回拖后轮。</li>
          <li><strong>用弹簧和防倾杆治出弯，要拿入弯来换。</strong>它们从入弯到出弯一直在改左右压得均不均。下面的表里，两样都往转向不足的方向调到头，出弯好了一截，入弯推头也多了一截。</li>
          <li><strong>先动差速器的加速灵敏度。</strong>它只改左右两个后轮怎么分推力，在后轮用力推的时候才起作用。中速弯里减到最小，出弯好得一样多，这个弯的入弯和弯中不动；慢弯的弯中会跟着动，见<P id="diff" />。它靠的是让车头钝一点，后轮并没有多抓住多少，所以车更听话，不会更快。</li>
          <li><strong>也可以把后轮压重，</strong>加后下压力。弯越快越管用，代价是入弯推头，直道变慢。这两样各有自己的一章。</li>
          <li><strong>别指望换更软的轮胎。</strong>抓地变大，拖拽也一起变大，两头一起变快，平衡只动 <V id="softB" /> 点。</li>
          <li><strong>没见过的车，先看哪根轴在推。</strong>同一辆车假如改成前轮推，还是这几个式子，{m`\vB`} 会变成 <V id="fwd" />，匀速就严重推头。四个轮子分着推，每个只推一半，前后压得差不多重时，两根轴加起来最多亏原来的一半，推得越狠省得越多。</li>
        </ul>
        <table className="values"><thead><tr><th scope="col">设定</th><th scope="col">入弯</th><th scope="col">弯中</th><th scope="col">出弯</th></tr></thead><tbody>
          <tr><th scope="row">原始</th><td><V id="stockIn" /></td><td><V id="stockMid" /></td><td><V id="mid" /></td></tr>
          <tr><th scope="row">弹簧和防倾杆调到头</th><td><V id="bestIn" /></td><td><V id="bestMid" /></td><td><V id="bestOut" /></td></tr>
          <tr><th scope="row">加速灵敏度减到最小</th><td><V id="lockIn" /></td><td><V id="lockMid" /></td><td><V id="lockOut" /></td></tr>
          <tr><th scope="row">后下压力加到最大</th><td><V id="wingIn" /></td><td><V id="wingMid" /></td><td><V id="wingOut" /></td></tr>
        </tbody></table>
        <p>表里是中速弯的平衡，正的推头，负的甩尾。百分数都属于这辆虚构的参考车，方向可以带走。</p>
      </Sec>

      <Sec title="带走一条规则">
        <p>查一辆车为什么慢，先问一句：<strong>这时候后轮在推多少？</strong>同一块接地面，朝前推得轻，侧面几乎不亏；往后至少按推力的平方亏（<R eq="side" />），推得越狠，再多推一点就亏得越多。</p>
        <p><strong>还欠着的</strong>有这几样：</p>
        <ul>
          <li>左右各推一半不是唯一的办法。内侧后轮亏得最多，让外侧多推一点会怎样？这是<P id="diff" />差速器的问题，它也要用到刷毛的 {m`\vsx`}：推得越多，轮子转得越快。</li>
          <li>空气往后拖，也往下压。车越快，拖拽越大，轮子也压得越重，要放在一起算，见<P id="air" />。</li>
          <li>这里全是稳定的状态。一脚油门刚踩下去那一瞬间、轮胎热了以后、滚动本身的阻力，这个模型都没有算，实验室也没有。</li>
        </ul>
      </Sec>
    </>
  );
}
