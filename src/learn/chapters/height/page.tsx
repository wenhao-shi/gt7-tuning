import { codeOf } from "../../kit/code.ts" with { type: "macro" };
import { kit } from "../../kit/kit.tsx";
import { Checks, Sec, Step } from "../../kit/Prose.tsx";
import { Collar, Flat, Level, Pair } from "./figures.tsx";

const { m, d, q, V, Eq, R, P, Figure, Experiment } = kit("height");

/** 每个实验背后正在跑的代码 */
const SETTLE = codeOf("learn/chapters/height/settle.ts"), LAB = codeOf("learn/chapters/height/model.ts", "full", "against", "change", "left");

export default function Height() {
  return (
    <>
      <p className="lead">都说车身越低越快。把这辆车前后一起降 15 mm，完整计算的极限是这样变的：</p>
      <table className="values"><thead><tr><th scope="col">车高</th><th scope="col">慢弯 20 m</th><th scope="col">中速弯 55 m</th><th scope="col">快弯 130 m</th></tr></thead><tbody>
        <tr><th scope="row">前后都降 15 mm</th><td><V id="lowSlow" /></td><td><V id="lowMid" /></td><td><V id="lowFast" /></td></tr>
      </tbody></table>
      <p>慢弯快了一点，快弯反而慢了。这句老话漏掉了什么？<P id="air" />也留了一个问题：底板有一个最好的高度，那该把车调多高，前后各多高？这一页先看滑块到底动了什么，把每一样单独称一称，再合起来。</p>

      <Sec title="滑块动的是一个座圈">
        <Collar>{{
          collar: <p>弹簧的下端坐在一个<strong>座圈</strong>上，座圈拧在减振器筒的螺纹上。调车身高度，就是把它往上或者往下拧。</p>,
          low: <p>座圈往下，弹簧跟着往下，车身也就低了。弹簧压着的重量没有变，所以<strong>它的长度没有变，刚度也没有变</strong>。变的是两根摆臂的斜度：车身端低了，车轮端还在原处。</p>,
          stop: <p>减振器短了一截，活塞杆上的<strong>缓冲块</strong>离筒口就近了。缓冲块是一段很硬的橡胶，用来挡住最后一点行程。车身降多少，留给颠簸的行程就少多少。</p>,
        }}</Collar>
        <Step kind="derive">车轮走 {m`\vi`} 米，弹簧那里走 1 米，这是<P id="spring" />量过的杠杆。现在反过来，车轮踩着地不动，座圈下移 {m`\vxc`}，弹簧长度不变，车身就下降 {m`\vi`} 倍：</Step>
        <Eq id="collar" />
        <p>这辆车前轴 {m`\vi = ${q("i")}`}，降 15 mm 要拧下去 <V id="turn" />。前轴的自然频率还是 <V id="hzF" />，<strong>车低了不等于硬了</strong>。</p>
        <p>所以稳稳过弯时，滑块只经过三样东西影响车：重心的高度、摆臂的斜度、底板离地多高。</p>
      </Sec>

      <Sec title="重心：总是赚，但赚得少">
        <Step kind="derive">由<R eq="whole/transfer" />，载荷转移 {m`\vD`} 和 {m`\vn\vh`} 成正比。由<R eq="whole/limit" />，一根轴用满时 {m`\vn + 2\vb\vD^2/\vW`} 等于一个和车高无关的数。把第二项写成 {m`\vn\vxi`}，{m`\vxi`} 就是载荷转移扣掉的占几成。{m`\vn\vxi`} 和 {m`\vn^2\vh^2`} 成正比，所以两边各动一点：</Step>
        {d`\mathrm d\vn + \vn\vxi\left(\frac{2\,\mathrm d\vn}{\vn}+\frac{2\,\mathrm d\vh}{\vh}\right) = 0`}
        <Eq id="mass" />
        <Checks>
          <li>{m`\vb = 0`}，橡胶不怕压得重：{m`\vxi = 0`}，重心多高都一样。</li>
          <li>降 15 mm，重心低 <V id="dh" />。中速弯里 {m`\vxi`} 前轴 <V id="xiF" />、后轴 <V id="xiR" />，式子说极限变 <V id="gainR" /> 到 <V id="gainF" />。完整计算只让重心变，三个弯是 <V id="massSlow" />、<V id="massMid" />、<V id="massFast" />。</li>
        </Checks>
        <p>重心低了百分之几，极限只高千分之几，因为载荷转移本来就只扣掉一成左右的抓地。</p>
      </Sec>

      <Sec title="摆臂：一起降不变，只降一头才变">
        <p>车身端低了，<R eq="links/height" />里的侧倾中心也跟着低，降 15 mm 要低 <V id="hc" />，比重心还多。<P id="links" />说过后果：两头一起降，车歪的角度几乎不变。现在看分配，前轴分走的载荷转移 {m`\vlam`}：</p>
        <table className="values"><thead><tr><th scope="col">前轴分走几成</th><th scope="col">原始</th><th scope="col">都降 15 mm</th><th scope="col">只降前面</th><th scope="col">只降后面</th></tr></thead><tbody>
          <tr><th scope="row">{m`\vlam`}</th><td><V id="lam0" /></td><td><V id="lamBoth" /></td><td><V id="lamNose" /></td><td><V id="lamTail" /></td></tr>
        </tbody></table>
        <p>哪一头降，哪一头就少分。中速弯的平衡，只降前面动 <V id="armsNose" /> 点，往甩尾走；只降后面动 <V id="armsTail" /> 点，往推头走。两头一起降，三个弯的极限变 <V id="armsSlow" />、<V id="armsMid" />、<V id="armsFast" />，可以不管。</p>
        <p>摆臂斜了，车轮上下走时自己倒得多快也变了一点。这一份在这里比上面的都小，倾斜怎样影响抓地，<P id="camber" />算过。</p>
      </Sec>

      <Sec title="空气：停着的高度，不是跑起来的高度">
        <p>空气只认底板此刻离地多高。可是空气自己又把车往下压，所以滑块上的数和跑起来的数不是一回事。</p>
        <Step kind="derive">前轴多压 {m`\vZf`}，左右两侧各扛一半。每一侧是弹簧和轮胎串联，同一个力让两样都短一截，短的加起来。停着时的高度减去它：</Step>
        <Eq id="sink" />
        <Checks>
          <li>{m`\vZf = 0`}：停着多高，跑起来就多高。弹簧无限硬：还有轮胎那一份要沉。</li>
          <li>后轴一样写。每多压 1000 N，前面沉 <V id="softF" />，后面沉 <V id="softR" />，因为后弹簧软。</li>
          <li>左边的 {m`\vHf`} 又决定 {m`\vZf`}（<R eq="air/height" />），所以要来回代几次。下面的代码就是这样做的。</li>
        </Checks>
        <Experiment id="level" code={SETTLE} ask={<>停着时，车尾比车头高 <V id="rake0" />。跑到 200 km/h，还高多少？</>} options={["差不多还是这么多", "只剩一半左右", "更多了"]} right={1}
          task={<>前面最好的高度是 <V id="bestF" />。要在 200 km/h 时正好落在那里，停着时前面该留多高？车速拖到 200 km/h 读出 {m`\vZf`}，{m`\vkwf = ${q("kwf")}`}，{m`\vkt = ${q("kt")}`}。</>}
          why={<>
            <p>后轴分到的下压力多，弹簧又软，所以车尾沉得更快，车身越跑越平：</p>
            <table className="values"><thead><tr><th scope="col">底板</th><th scope="col">停着</th><th scope="col">100 km/h</th><th scope="col">200 km/h</th><th scope="col">250 km/h</th></tr></thead><tbody>
              <tr><th scope="row">前面离地</th><td><V id="f0" /></td><td><V id="f100" /></td><td><V id="f200" /></td><td><V id="f250" /></td></tr>
              <tr><th scope="row">后面离地</th><td><V id="r0" /></td><td><V id="r100" /></td><td><V id="r200" /></td><td><V id="r250" /></td></tr>
              <tr><th scope="row">车尾高出</th><td><V id="rake0" /></td><td><V id="rake100" /></td><td><V id="rake200" /></td><td><V id="rake250" /></td></tr>
            </tbody></table>
            <p><V id="Zf" /> 让前面沉 <V id="falls" />。降低以后下压力又多一点，再沉一点，所以停着时要留 <V id="found" />。<strong>静止的车高，是为跑起来的那个高度挑的</strong>：弹簧越软、弯越快，就要留得越高。</p>
          </>}>
          <Level />
        </Experiment>
        <p>那就把前面降到 <V id="found" />？先看这样能多得多少。在最好的高度附近，曲线是平的：前面偏开 10 mm，下压力总共只少 <V id="off10" />。可是<R eq="air/height" />的第二行不平，前后分配是一条斜线：</p>
        <Eq id="share" />
        <p>车头每低 10 mm，就有 <V id="ten" /> 个百分点的下压力从后轴搬到前轴。从原始车高往下降前面，两件事一个几乎不动，一个一路往下：</p>
        <Figure id="flat" note="完整计算，快弯 130 m，后面停在原始高度。白点是原始车高。"><Flat /></Figure>
        <p>为什么分配这么要紧？</p>
        <Step kind="approx">由<R eq="air/press" />，一根轴的极限主要跟着 {m`1+\vz`} 走，也就是跟着 {m`\vW+\vZ`} 走。总量不变，前轴多拿 {m`\mathrm d\vet`}，前轴的极限就多 {m`(\vZf+\vZr)\,\mathrm d\vet/(\vWf+\vZf)`} 成，后轴少掉对应的一份。平衡是后轴比前轴多出几成，所以两份都要减：</Step>
        <Eq id="tip" />
        <Checks>
          <li>停着，{m`\vZf+\vZr = 0`}：怎么分都没有区别。越快，括号前面越大。</li>
          <li>前后都降 15 mm，{m`\mathrm d\vet`} 是 <V id="dEta" /> 个百分点。快弯极限时车速 <V id="fastV" />，一共多压 <V id="allZ" />，式子给出 <V id="tipFast" /> 点，完整计算只换分配是 <V id="realFast" /> 点；中速弯 <V id="tipMid" /> 对 <V id="realMid" />。</li>
          <li>滑块的全部范围里，两边最多差 <V id="tipOff" /> 个点。</li>
        </Checks>
      </Sec>

      <Sec title="合起来">
        <p>现在可以回答开头那张表了。前后都降 15 mm，每次只让一样东西跟着变，极限变多少：</p>
        <table className="values"><thead><tr><th scope="col">只让它变</th><th scope="col">慢弯 20 m</th><th scope="col">中速弯 55 m</th><th scope="col">快弯 130 m</th></tr></thead><tbody>
          <tr><th scope="row">重心</th><td><V id="massSlow" /></td><td><V id="massMid" /></td><td><V id="massFast" /></td></tr>
          <tr><th scope="row">摆臂</th><td><V id="armsSlow" /></td><td><V id="armsMid" /></td><td><V id="armsFast" /></td></tr>
          <tr><th scope="row">下压力的总量</th><td><V id="amountSlow" /></td><td><V id="amountMid" /></td><td><V id="amountFast" /></td></tr>
          <tr><th scope="row">下压力的前后分配</th><td><V id="splitSlow" /></td><td><V id="splitMid" /></td><td><V id="splitFast" /></td></tr>
          <tr><th scope="row">全部一起</th><td><V id="lowSlow" /></td><td><V id="lowMid" /></td><td><V id="lowFast" /></td></tr>
        </tbody></table>
        <p>上面几行加起来不等于最后一行，因为极限由先滑的那根轴决定，换了一头先滑，账就变了。但谁在作主很清楚：<strong>前三样都很小，也几乎都是赚；分配把快弯拖慢了。</strong>慢弯里先滑的是前轴，下压力往前搬是帮忙；快弯里先滑的是后轴，往前搬就是拆台。</p>
        <p>车尾比车头高出的那一截叫<strong>倾角</strong>，这辆车是 <V id="rake0" />，合 <V id="level" />°。常说“倾角越大，下压力越往前”，方向没错，可是只看倾角不够：前后一起降，倾角一点没变，下压力照样往前跑，因为前面的一毫米比后面的管用。</p>
        <Step kind="derive">要让分配不变，令<R eq="share" />等于零：</Step>
        <Eq id="keep" />
        <Experiment id="pair" code={LAB} ask={<>前面照刚才算的降到 <V id="found" />，后面不动。底板前面正好在最好的高度，快弯的极限会怎样？</>} options={["更高", "差不多", "更低"]} right={2}
          task={<>前后车高各调多少，三个弯的极限才能都比原始高 <V id="goal" /> 以上？先用<R eq="keep" />算一个起点。</>}
          why={<>
            <p>只降前面，快弯变 <V id="foundFast" />。总量赚到的那一点，抵不过分配。按三倍算，前面降到 <V id="found" />，后面要降到 <V id="keptR" />：</p>
            <table className="values"><thead><tr><th scope="col">车高</th><th scope="col">慢弯 20 m</th><th scope="col">中速弯 55 m</th><th scope="col">快弯 130 m</th></tr></thead><tbody>
              <tr><th scope="row">只降前面 15 mm</th><td><V id="noseSlow" /></td><td><V id="noseMid" /></td><td><V id="noseFast" /></td></tr>
              <tr><th scope="row">只降后面 15 mm</th><td><V id="tailSlow" /></td><td><V id="tailMid" /></td><td><V id="tailFast" /></td></tr>
              <tr><th scope="row">按三倍降</th><td><V id="keptSlow" /></td><td><V id="keptMid" /></td><td><V id="keptFast" /></td></tr>
            </tbody></table>
            <p>三个弯都快了，但都不到百分之二。车尾已经低到快弯里会压上缓冲块，这一样就吃掉 <V id="stopFast" />，出弯也更容易甩，快弯出弯的平衡从 <V id="x0" /> 到 <V id="xKept" />。</p>
          </>}>
          <Pair />
        </Experiment>
        <p>极限只说能跑多快。人在车里感觉到的是平衡，入弯、弯中、出弯各不一样。快弯里：</p>
        <table className="values"><thead><tr><th scope="col">车高</th><th scope="col">入弯</th><th scope="col">弯中</th><th scope="col">出弯</th></tr></thead><tbody>
          <tr><th scope="row">原始</th><td><V id="e0" /></td><td><V id="m0" /></td><td><V id="x0" /></td></tr>
          <tr><th scope="row">前后都降 15 mm</th><td><V id="eBoth" /></td><td><V id="mBoth" /></td><td><V id="xBoth" /></td></tr>
          <tr><th scope="row">只降前面</th><td><V id="eNose" /></td><td><V id="mNose" /></td><td><V id="xNose" /></td></tr>
          <tr><th scope="row">只降后面</th><td><V id="eTail" /></td><td><V id="mTail" /></td><td><V id="xTail" /></td></tr>
        </tbody></table>
        <p>负数是往甩尾偏。降前面，三段都更容易甩；降后面，三段都稳一些。</p>
        <p><strong>这个结论靠一个推断的数。</strong>前后分配随车高变多快，只有量级可信。把它换成别的倍数再算一遍，快弯的极限：</p>
        <table className="values"><thead><tr><th scope="col">分配变得</th><th scope="col">完全不变</th><th scope="col">现在用的</th><th scope="col">再快一半</th></tr></thead><tbody>
          <tr><th scope="row">前后都降 15 mm</th><td><V id="both0" /></td><td><V id="both1" /></td><td><V id="bothMore" /></td></tr>
          <tr><th scope="row">只降后面 15 mm</th><td><V id="tail0" /></td><td><V id="tail1" /></td><td><V id="tailMore" /></td></tr>
        </tbody></table>
        <p>第一行会变号：如果分配不随车高变，“越低越快”就是对的，连原始设定的快弯入弯都会从 <V id="e0" /> 变成 <V id="eStill" />，从甩尾变成推头。第二行不变号，<strong>降后面能让这辆车的快弯更快，不靠这个数</strong>。</p>
      </Sec>

      <Sec title="低到哪里为止">
        <p>上面说的都是稳稳地过弯。真正拦住你的是不稳的时候。</p>
        <ul>
          <li><strong>重刹车。</strong>快弯前在 <V id="diveV" /> 踩下去，下压力还在，车头又往下点，底板前面只剩 <V id="dive" />。前后都降 15 mm，只剩 <V id="diveLow" />，缓冲块已经顶上，出力 <V id="hit" />。那一头突然变得很硬，轮子就压不稳路面。</li>
          <li><strong>底板的边。</strong>车身歪 1°，底板外侧的边比中线低 <V id="edge" />。实验室只看中线，所以真车会比它更早蹭地。</li>
          <li><strong>路肩。</strong>同一个路肩，车身挨的那一下从 <V id="kerb" /> 变成 <V id="kerbLow" />，因为行程不够，压到了缓冲块。</li>
        </ul>
        <p>所以原始设定为什么是前 <V id="f0" />、后 <V id="r0" />？后面高，是因为后弹簧软、沉得多：200 km/h 时落到 <V id="r200" />，离最好的 <V id="bestR" /> 很近。前面没有降到最好的高度，是给刹车留的，也免得下压力跑到前面去。这辆车是虚构的，两个数是照同类赛车取的，缓冲块离得多远是假设的，但取法就是这个道理。</p>
      </Sec>

      <Sec title="坐进 GT7 里怎么用">
        <p>车高值得动的，是快弯的平衡。它不像尾翼那样要拿直道来换，所以<strong>快弯有毛病、又不想丢最高车速，先试车高</strong>。</p>
        <ul>
          <li><strong>快弯里车尾甩</strong>：降后面。这辆车降 15 mm，快弯极限 <V id="tailFast" />，弯中的平衡从 <V id="m0" /> 到 <V id="mTail" />。代价是慢弯多一点推头。后面已经很低，就升前面，但别超过二十毫米：再高，先滑的就换成车头，极限反而掉。</li>
          <li><strong>快弯里车头推</strong>：降前面，每 10 mm 大约搬 <V id="ten" /> 个百分点的下压力过去。代价是刹车时离地更近，入弯也更容易甩。这辆车快弯本来就甩，照做只会更慢，<V id="noseFast" />。</li>
          <li><strong>想整车低一点</strong>：后面降得比前面多，这辆车是三倍。前后降一样多，快弯会更甩。</li>
          <li><strong>全是慢弯</strong>：降前面，极限 <V id="noseSlow" />。那里先滑的是前轴，侧倾中心降了，前轴少分载荷转移；下压力虽然小，往前搬一点也帮它。代价是快弯更甩。</li>
          <li><strong>路面颠、要压路肩</strong>：先把前面升回来，再说别的。</li>
          <li><strong>没有下压力的普通车</strong>：只剩重心和摆臂。一起降，中速弯和快弯赚千分之五左右；慢弯里不赚：内侧后轮压得实了一点，<P id="diff" />拖住车头的力也跟着大了。</li>
        </ul>
        <p>什么时候它不灵：慢弯里它的力气只有快弯的四分之一左右，那里的毛病先找<P id="arb" />的防倾杆和<P id="diff" />的差速器；换了更软的弹簧，车跑起来沉得更多，原来的车高就不对了，要重新调。</p>
        <p>菜单里的叫法和单位没有在游戏里核对过。前 40 到 90、后 60 到 120 的范围是实验室定的。GT7 有没有算底板离地的高度，也没有公布。能带走的是方向和次序，不是毫米数。</p>
      </Sec>

      <Sec title="带走一条规则">
        <p><strong>车高改的主要不是抓地有多少，是快弯里哪一头先滑。</strong>在最好的高度附近，下压力的总量是平的，前后怎么分却是斜的：降几毫米，总量几乎不动，分配已经挪了。</p>
        <p><strong>还欠着的</strong>有这几样：</p>
        <ul>
          <li>侧倾中心和重心都按停着的车高算，跑起来又沉下去的那一截没有再改它们；</li>
          <li>车身被空气压低，车轮就相对车身抬起，自己也朝车身多倒一点：由<R eq="camber/lost" />里的 {m`1/\vxO`}，每沉 10 mm 大约 <V id="sunk" />，等于多装了这么多外倾。完整计算里有这一份，小模型没有；</li>
          <li>阻力当作不随车高变，一份仿真里的变化不到百分之五；</li>
          <li>颠簸时车高一直在抖，前后分配也跟着抖。<P id="damper" />只算了车身被越拉越低的那一份，抖动本身没有算。</li>
        </ul>
      </Sec>
    </>
  );
}
