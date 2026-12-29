import { codeOf } from "../../kit/code.ts" with { type: "macro" };
import { kit } from "../../kit/kit.tsx";
import { Checks, Step } from "../../kit/Prose.tsx";
import { Arms, Flat, Heights, Ledger, Level, LevelKnobs, LevelReads, Low, Pair, PairKnobs, PairReads, Part, Phases, Rake, Run, Share, Sink, Sure, Tip, Turn, Use, Weight, Where } from "./figures.tsx";

const { m, d, q, V, Eq, R, P, Again, Beside, Block, Explore } = kit("height");

/** 每个实验背后正在跑的代码 */
const SETTLE = codeOf("learn/chapters/height/settle.ts"), LAB = codeOf("learn/chapters/height/model.ts", "full", "against", "change", "better");

export default function Height() {
  return (
    <>
      <p className="lead">都说车身越低越快。把这辆车前后一起降 15 mm，完整计算的极限是这样变的：</p>
      <table className="values"><thead><tr><th scope="col">车高</th><th scope="col">慢弯 20 m</th><th scope="col">中速弯 55 m</th><th scope="col">快弯 130 m</th></tr></thead><tbody>
        <tr><th scope="row">前后都降 15 mm</th><td><V id="lowSlow" /></td><td><V id="lowMid" /></td><td><V id="lowFast" /></td></tr>
      </tbody></table>
      <p>三个弯都快了，老话没有错。可是快弯赚得最多，是慢弯的好几倍。如果只因为重心低了，三个弯该赚得差不多。快弯里多出来的是从哪里来的？<P id="air" />也留了一个问题：底板有一个最好的高度，那该把车调多高，前后各多高？这一页先看滑块到底动了什么，把每一样单独称一称，再合起来。</p>

      <Beside id="part" picture={(at) => <Part at={at} />} notes={[
        <>右前轮，从车里往外看，车身降了 15 mm，按真实比例。红色的是座圈。蓝色虚线是原来两根摆臂的位置：车轮这一头没有动。</>,
        <>红色的是缓冲块，套在活塞杆上，下面是减振器筒的上口。弹簧画成半透明。</>,
      ]}>
        <Block id="part" big title="滑块动的是一个座圈">
          <p>弹簧的下端坐在一个<strong>座圈</strong>上，座圈拧在减振器筒的螺纹上。调车身高度，就是把它往上或者往下拧。</p>
          <p>座圈往下，弹簧跟着往下，车身也就低了。变的是两根摆臂的斜度：车身端低了，车轮端还在原处。</p>
        </Block>
        <Block id="stop" title="留给颠簸的行程也短了">
          <p>减振器短了一截，活塞杆上的<strong>缓冲块</strong>离筒口就近了。缓冲块是一段很硬的橡胶，用来挡住最后一点行程。车身降多少，留给颠簸的行程就少多少。</p>
        </Block>
      </Beside>

      <Beside id="turn" picture={<Turn />} notes={[<>前轴的一侧，从车后面看，车停着。{m`\vxc`} 沿着减振器量，往下拧为正；{m`\vH`} 从地面量到底板，往上为正，单位都是 m。蓝是拧以前，红是拧以后，降的画大了。</>]}>
        <Block id="turn" title="车低了，不等于硬了">
          <Step kind="derive">车轮走 {m`\vi`} 米，弹簧那里走 1 米，这是<P id="spring" />量过的杠杆。现在反过来，车轮踩着地不动，座圈下移 {m`\vxc`}，弹簧长度不变，车身就下降 {m`\vi`} 倍：</Step>
          <Eq id="collar" />
          <p>这辆车前轴 {m`\vi = ${q("i")}`}，降 15 mm 要拧下去 <V id="turn" />。弹簧压着的重量没有变，所以<strong>它的长度没有变，刚度也没有变</strong>，前轴的自然频率还是 <V id="hzF" />。</p>
          <p>所以稳稳过弯时，滑块只经过三样东西影响车：重心的高度、摆臂的斜度、底板离地多高。下面一样一样称。</p>
        </Block>
      </Beside>

      <Beside id="weight" picture={<Weight />} notes={[
        <>{m`\vh`} 从地面量到重心，单位 m。{m`\vD`} 是外侧轮比不过弯时多压的，内侧少压同样多，单位 N。{m`\vxi`} 是一根轴的，没有单位，重心在地面时是 0。蓝是原来，红是降低以后。</>,
        <>前后都降 15 mm，只让重心跟着变，完整计算。</>,
      ]}>
        <Block id="weight" big title="重心低了，总是赚">
          <Step kind="derive">由<R eq="whole/transfer" />，载荷转移 {m`\vD`} 和 {m`\vn\vh`} 成正比。由<R eq="whole/limit" />，一根轴用满时 {m`\vn + 2\vb\vD^2/\vW`} 等于一个和车高无关的数。把第二项写成 {m`\vn\vxi`}，{m`\vxi`} 就是载荷转移扣掉的占几成。{m`\vn\vxi`} 和 {m`\vn^2\vh^2`} 成正比，所以两边各动一点：</Step>
          {d`\mathrm d\vn + \vn\vxi\left(\frac{2\,\mathrm d\vn}{\vn}+\frac{2\,\mathrm d\vh}{\vh}\right) = 0`}
          <Eq id="mass" />
          <Checks><li>{m`\vb = 0`}，橡胶不怕压得重：{m`\vxi = 0`}，重心多高都一样。</li></Checks>
        </Block>
        <Block id="little" title="可是赚得少">
          <p>降 15 mm，重心低 <V id="dh" />。中速弯里 {m`\vxi`} 前轴 <V id="xiF" />、后轴 <V id="xiR" />，式子说极限变 <V id="gainR" /> 到 <V id="gainF" />。完整计算只让重心变，三个弯是 <V id="massSlow" />、<V id="massMid" />、<V id="massFast" />。</p>
          <p>重心低了百分之几，极限只高千分之几，因为载荷转移本来就只扣掉一成左右的抓地。</p>
        </Block>
      </Beside>

      <Beside id="arms" picture={<Arms />} notes={[
        <>{m`\vh`} 和侧倾中心 {m`\vhc`} 都从地面往上量，单位 m，取前后按重量的平均。车停着，没有歪。粗线是侧向力掀车身的力臂。</>,
        <>{m`\vlam`} 是前轴分走的载荷转移，从 0 到 1，没有单位。右边写的是中速弯的平衡，只让摆臂跟着变。</>,
      ]}>
        <Block id="arms" big title="两头一起降，车歪得还是那么多">
          <p>车身端低了，<R eq="links/height" />里的侧倾中心也跟着低，降 15 mm 要低 <V id="hc" />，比重心还多。<P id="links" />说过后果：两头一起降，车歪的角度几乎不变。</p>
          <p>只算摆臂这一份，三个弯的极限变 <V id="armsSlow" />、<V id="armsMid" />、<V id="armsFast" />，可以不管。</p>
          <p>摆臂斜了，车轮上下走时自己倒得多快也变了一点。这一份在这里比上面的都小，倾斜怎样影响抓地，<P id="camber" />算过。</p>
        </Block>
        <Block id="nose" title="哪一头降，哪一头就少分">
          <p>前轴分走的载荷转移 {m`\vlam`}，原始是 <V id="lam0" />。都降 15 mm 是 <V id="lamBoth" />，只降前面是 <V id="lamNose" />，只降后面是 <V id="lamTail" />。</p>
          <p>中速弯的平衡，只降前面动 <V id="armsNose" /> 点，往甩尾走；只降后面动 <V id="armsTail" /> 点，往推头走。</p>
        </Block>
      </Beside>

      <Beside id="heights" picture={<Heights />} notes={[<>都从地面往上量到底板，量在车轴正上方，单位 m，图里写成 mm。{m`\vHfo`}、{m`\vHro`} 是停着时的，也就是滑块上的数；{m`\vHf`}、{m`\vHr`} 是此刻的。上面的小车是真实比例。</>]}>
        <Block id="heights" big title="三种高度，别弄混">
          <p>空气只认底板此刻离地多高。可是空气自己又把车往下压，所以同一头有三个高度：</p>
          <ul>
            <li><strong>停着的</strong>：滑块定的。这辆车前 <V id="f0" />、后 <V id="r0" />。</li>
            <li><strong>跑起来的</strong>：被空气压低以后剩下的。200 km/h 时前 <V id="f200" />、后 <V id="r200" />。</li>
            <li><strong>最好的</strong>：<P id="air" />讲过，底板在这么高时下压力最大。前 <V id="bestF" />、后 <V id="bestR" />。它不跟着滑块和车速走。</li>
          </ul>
          <p>要对上最好那个高度的，是跑起来的，不是停着的。</p>
        </Block>
      </Beside>

      <Beside id="sink" picture={<Sink />} notes={[<>从前面看前轴。{m`\vZf`} 是空气压在整根前轴上的，往下为正，单位 N。{m`\vkwf`} 和 {m`\vkt`} 都是一个车轮的，单位 N/m：弹簧折算到车轮处的，和轮胎的。</>]}>
        <Block id="sink" title="跑起来会沉多少">
          <Step kind="derive">前轴多压 {m`\vZf`}，左右两侧各扛一半。每一侧是弹簧和轮胎串联，同一个力让两样都短一截，短的加起来。停着时的高度减去它：</Step>
          <Eq id="sink" />
          <Checks>
            <li>{m`\vZf = 0`}：停着多高，跑起来就多高。弹簧无限硬：还有轮胎那一份要沉。</li>
            <li>后轴一样写。每多压 1000 N，前面沉 <V id="softF" />，后面沉 <V id="softR" />，因为后弹簧软。</li>
            <li>左边的 {m`\vHf`} 又决定 {m`\vZf`}（<R eq="air/height" />），所以要来回代几次。实验里的代码就是这样做的。</li>
          </Checks>
        </Block>
      </Beside>

      <Beside id="run" picture={<Run />} notes={[<>前后车高都是原始。竖着的尺寸线是车尾比车头高出多少，单位 mm。横着的虚线是两头各自最好的高度。</>]}>
        <Block id="run" title="越跑越平">
          <p>后轴分到的下压力多，弹簧又软，所以车尾沉得更快。停着时车尾比车头高 <V id="rake0" />，100 km/h 时 <V id="rake100" />，200 km/h 时只剩 <V id="rake200" />，250 km/h 时 <V id="rake250" />。</p>
          <p>开得越快，前面离最好的高度越近；后面不到 200 km/h 就已经到了它下面。</p>
        </Block>
      </Beside>

      <Explore id="level" code={SETTLE} controls={<LevelKnobs />} reads={<LevelReads />} notes={<p>200 km/h 时前轴多压 <V id="Zf" />。{m`\vkwf = ${q("kwf")}`}，{m`\vkt = ${q("kt")}`}，代进<R eq="sink" />，前面沉 <V id="falls" />。降低以后下压力又多一点，再沉一点，所以停着时要留 <V id="found" />。<strong>静止的车高，是为跑起来的那个高度挑的</strong>：弹簧越软、弯越快，就要留得越高。</p>}><Level /></Explore>

      <Beside id="share" picture={<Share />} notes={[<>一整条是全部下压力。{m`\vet`} 是前轴占几成，从左头量起，从 0 到 1，没有单位。{m`\vHf`}、{m`\vHr`} 是此刻底板离地多高，高低画得比前后大。蓝是原来的分界，红是动了以后的。</>]}>
        <Block id="share" big title="前后怎么分，跟着车高跑">
          <p>车高还改另一件事。<R eq="air/height" />的第二行说，前轴分到几成，跟着两头的高度按直线变：</p>
          <Eq id="share" />
          <p>车头每低 10 mm，就有 <V id="ten" /> 个百分点的下压力从后轴搬到前轴。车尾低 10 mm，往回搬的只有它的三分之一左右。</p>
        </Block>
      </Beside>

      <Beside id="flat" picture={<Flat />} notes={[<>完整计算，快弯 130 m，后面停在原始高度。横轴是停着时的前车高，白点是原始。</>]}>
        <Block id="flat" title="总量是平的，分配是斜的">
          <p>那就把前面降到 <V id="found" />？先看这样能多得多少。在最好的高度附近，曲线是平的：前面偏开 10 mm，下压力总共只少 <V id="off10" />。</p>
          <p>分配却不平。从原始车高往下降前面，总量那一份几乎不动，分配那一份先让快弯一路变快，降到前后一起滑，再往下又慢慢掉回来。</p>
        </Block>
      </Beside>

      <Beside id="tip" picture={<Tip />} notes={[<>快弯开到极限时，两根轴各压着多少，单位 N。{m`\vWf`}、{m`\vWr`} 是车停着时压着的重量，{m`\vZf`}、{m`\vZr`} 是空气多压的，都是一整根轴的。</>]}>
        <Block id="tip" title="分配为什么这么要紧">
          <Step kind="approx">由<R eq="air/press" />，一根轴的极限主要跟着 {m`1+\vz`} 走，也就是跟着 {m`\vW+\vZ`} 走。总量不变，前轴多拿 {m`\mathrm d\vet`}，前轴的极限就多 {m`(\vZf+\vZr)\,\mathrm d\vet/(\vWf+\vZf)`} 成，后轴少掉对应的一份。平衡是后轴比前轴多出几成，所以两份都要减：</Step>
          <Eq id="tip" />
          <Checks>
            <li>停着，{m`\vZf+\vZr = 0`}：怎么分都没有区别。越快，括号前面越大。</li>
            <li>前后都降 15 mm，{m`\mathrm d\vet`} 是 <V id="dEta" /> 个百分点。快弯极限时车速 <V id="fastV" />，一共多压 <V id="allZ" />，式子给出 <V id="tipFast" /> 点，完整计算只换分配是 <V id="realFast" /> 点；中速弯 <V id="tipMid" /> 对 <V id="realMid" />。</li>
            <li>式子只看轮子压着多少，别的几样也会跟着变，所以它总是算少了一些。滑块的全部范围里，方向都一样，大小最多差 <V id="tipOff" /> 个点。</li>
          </Checks>
        </Block>
      </Beside>

      <Beside id="ledger" picture={<Ledger />} notes={[<>完整计算，前后都降 15 mm，每次只让一样东西跟着变。条往右是极限变高，往左是变低，都用同一把尺子。</>]}>
        <Block id="ledger" big title="合起来：慢弯靠重心，快弯靠分配">
          <p>现在可以回答开头那张表了。<strong>慢弯里赚的，多半是重心低了；中速弯和快弯里赚的，大半是下压力往前搬了。</strong>摆臂和下压力的总量，在哪个弯里都很小。</p>
          <p>弯中先滑的都是前轴，下压力往前搬，帮的正是它。车越快，下压力越大，搬过去的也越多；慢弯里没有多少可搬。</p>
          <p>上面几行加起来和最后一行差一点，因为几样东西会互相影响。</p>
        </Block>
      </Beside>

      <Beside id="rake" picture={<Rake />} notes={[
        <>前后都降 15 mm。高度从地面往上量，画的是停着时的，下面的分配也按这个高度算，先不管跑起来沉多少。一整条是全部下压力，{m`\vet`} 是前轴占几成。</>,
        <>前面降 10 mm，后面降 30 mm。也按停着时的高度算。</>,
      ]}>
        <Block id="rake" title="只看倾角不够">
          <p>车尾比车头高出的那一截叫<strong>倾角</strong>，这辆车是 <V id="rake0" />，合 <V id="level" />°。常说“倾角越大，下压力越往前”，方向没错，可是只看倾角不够：前后一起降，倾角一点没变，下压力照样往前跑，因为前面的一毫米比后面的管用。</p>
        </Block>
        <Block id="keep" title="后面要降三倍">
          <Again eq="share" />
          <Step kind="derive">要让分配不变，令它等于零：</Step>
          <Eq id="keep" />
          <p>前面降 1 毫米，后面要降 3 毫米，下压力才留在原来的地方。</p>
          <p>这是先用的估计：它假设跑起来以后，两头都沉得和原来一样多。前面降到 <V id="found" />、后面降到 <V id="keptR" />，快弯极限时车尾压上缓冲块，只沉 <V id="sinkKept" />，原来要沉 <V id="sinkR" />。车尾比估计的高，前轴还是多分了 <V id="keptMoved" /> 个百分点。</p>
        </Block>
      </Beside>

      <Explore id="pair" code={LAB} controls={<PairKnobs />} reads={<PairReads />} notes={<>
        <p>比原始高出 <V id="goal" /> 以上才算更快。前面降到 <V id="found" />、后面不动，快弯变 <V id="foundFast" />，大半是分配换来的，车尾也更容易甩。不想让分配动，按<R eq="keep" />，后面要跟着降到 <V id="keptR" />；中速弯也就不赚了。负的平衡是往甩尾偏。上面那句话里，下压力搬了多少，说的是两辆车各自开到快弯极限、已经沉下去的时候。</p>
      </>}><Pair /></Explore>

      <Beside id="map" picture={<Where />} notes={[<>两根轴都是停着时的高度，单位 mm。涂灰的是三个弯都比原始快 0.2% 以上的地方，完整计算，每 2 mm 算一格。蓝圈是原始，红点是实验里的几个设定。</>]}>
        <Block id="map" title="三个弯都要快，前面得低">
          <table className="values"><thead><tr><th scope="col">车高</th><th scope="col">慢弯 20 m</th><th scope="col">中速弯 55 m</th><th scope="col">快弯 130 m</th></tr></thead><tbody>
            <tr><th scope="row">只降前面 15 mm</th><td><V id="noseSlow" /></td><td><V id="noseMid" /></td><td><V id="noseFast" /></td></tr>
            <tr><th scope="row">只降后面 15 mm</th><td><V id="tailSlow" /></td><td><V id="tailMid" /></td><td><V id="tailFast" /></td></tr>
            <tr><th scope="row">后面降三倍</th><td><V id="keptSlow" /></td><td><V id="keptMid" /></td><td><V id="keptFast" /></td></tr>
          </tbody></table>
          <p>涂灰的几乎都在原始的左边：前面低一点，后面不用跟着动。只降后面，没有一个弯更快。左上角前低后高，下压力搬得太多，快弯里换成车尾先滑，又不赚了。</p>
          <p>后面降三倍，分配没有变，中速弯就不赚。快弯里那 <V id="keptFast" />，大半来自车尾压上缓冲块（只算这一样是 <V id="stopFast" />）：后面突然变硬，后轴多分了载荷转移，帮了前轴。别指望它：行程已经用完，路一颠轮子就压不稳，快弯出弯也更容易甩，从 <V id="x0" /> 到 <V id="xKept" />。</p>
        </Block>
      </Beside>

      <Beside id="phases" picture={<Phases />} notes={[<>快弯 130 m，完整计算的平衡。灰的竖线是 0，前后同时滑；往左是负的，车尾先滑。都降、只降前、只降后，各降 15 mm。蓝线是原始。</>]}>
        <Block id="phases" title="人感觉到的，是平衡">
          <p>极限只说能跑多快。人在车里感觉到的是平衡，入弯、弯中、出弯各不一样。</p>
          <p><strong>降前面，三段都更容易甩；降后面，三段都稳一些。</strong>前后都降，也是更容易甩，出弯最明显，那里本来就是车尾先滑。所以降前面换来的速度，是用车尾的余量付的。</p>
        </Block>
      </Beside>

      <Beside id="sure" picture={<Sure />} notes={[<>完整计算，快弯 130 m，降 15 mm。横轴是把“分配随车高变多快”乘几倍，最左边是完全不变。</>]}>
        <Block id="sure" title="一个推断的数，会不会推翻它">
          <p>前后分配随车高变多快，只有量级可信。把它换成别的倍数再算一遍：<strong>前后都降还是快，只降后面还是慢，方向都不变。</strong></p>
          <p>快多少、慢多少，却要看它。如果分配根本不随车高变，前后都降只剩 <V id="both0" />，差不多就是重心那一份；原始设定的快弯入弯会从 <V id="e0" /> 变成 <V id="eStill" />，推头更重。</p>
        </Block>
      </Beside>

      <Beside id="low" picture={<Low />} notes={[
        <>底板在前轴处离地多高，快弯前的重刹车，完整计算。圆点是最低的那一刻。</>,
        <>上：车身往弯外歪，从中线的高度量到底板的边。下：车身受到的冲击，单位 g。</>,
        <>原始设定，都从地面往上量，单位 mm。箭头是 200 km/h 时空气压下去的。粗的短线是最好的高度。</>,
      ]}>
        <Block id="low" big title="拦住你的，是重刹车">
          <p>上面说的都是稳稳地过弯。真正拦住你的是不稳的时候。</p>
          <p>快弯前在 <V id="diveV" /> 踩下去，下压力还在，车头又往下点，底板前面只剩 <V id="dive" />。前后都降 15 mm，只剩 <V id="diveLow" />，缓冲块已经顶上，出力 <V id="hit" />。那一头突然变得很硬，轮子就压不稳路面。</p>
        </Block>
        <Block id="edge" title="还有底板的边，和路肩">
          <p>车身歪 1°，底板外侧的边比中线低 <V id="edge" />。实验室只看中线，所以真车会比它更早蹭地。</p>
          <p>同一个路肩，车身挨的那一下从 <V id="kerb" /> 变成 <V id="kerbLow" />，因为行程不够，压到了缓冲块。</p>
        </Block>
        <Block id="why" title="原始设定为什么是这两个数">
          <p>后面高，是因为后弹簧软、沉得多：200 km/h 时落到 <V id="r200" />，离最好的 <V id="bestR" /> 很近。前面没有降到最好的高度，是给刹车留的，也免得下压力跑到前面去。</p>
          <p>这辆车是虚构的，两个数是照同类赛车取的，缓冲块离得多远是假设的，但取法就是这个道理。</p>
        </Block>
      </Beside>

      <Beside id="use" picture={<Use />} notes={[<>快弯 130 m，完整计算。白线只动前面，灰线只动后面，另一头停在原始高度。降前面和升后面，都是把下压力往前搬，照顾先滑的前轴。</>, <>慢弯 20 m，完整计算。白线只动前面，灰线只动后面。灰线几乎贴着零：后面高低，慢弯里几乎没有关系。</>]}>
        <Block id="use" big title="坐进 GT7 里怎么用">
          <p>车高值得动的，是快弯的平衡。它不像尾翼那样要拿直道来换，所以<strong>快弯有毛病、又不想丢最高车速，先试车高</strong>。</p>
          <ul>
            <li><strong>快弯里车头推，或者就想更快</strong>：降前面。按这辆车的数，降 10 mm，大约搬 <V id="noseMoved" /> 个百分点的下压力过去，快弯 <V id="tenFast" />。前后已经差不多一起滑，再降就少赚了，降 15 mm 是 <V id="noseFast" />。代价是刹车时离地更近，入弯、出弯都更容易甩。</li>
            <li><strong>快弯里车尾甩</strong>：降后面。这辆车降 15 mm，弯中的平衡从 <V id="m0" /> 到 <V id="mTail" />，车稳了；可是先滑的本来是前轴，所以快弯的极限要付 <V id="tailFast" />。升前面也能稳，付得更多，升 15 mm 是 <V id="riseFast" />。</li>
            <li><strong>想整车低一点</strong>：前后降一样多，三个弯都快，快弯和出弯也更容易甩。不想让它更甩，后面就要降得比前面多，这辆车先按三倍试，速度也就几乎不赚了。后面最多降十毫米左右：再低，车尾会压上缓冲块，出弯又更容易甩。</li>
          </ul>
        </Block>
        <Block id="slow" title="慢弯、烂路和没有下压力的车">
          <ul>
            <li><strong>全是慢弯</strong>：降前面，极限 <V id="noseSlow" />；后面跟不跟着降，几乎一样。重心低了，前轴也少分一点载荷转移。赚得不多，代价是快弯更容易甩。</li>
            <li><strong>路面颠、要压路肩</strong>：先把前面升回来，再说别的。</li>
            <li><strong>没有下压力的普通车</strong>：只剩重心和摆臂。前后一起降 15 mm，哪个弯都赚不到千分之五。</li>
          </ul>
          <p>什么时候它不灵：慢弯里它动平衡的力气只有快弯的五分之一左右，那里的毛病先找<P id="arb" />的防倾杆和<P id="diff" />的差速器；换了更软的弹簧，车跑起来沉得更多，原来的车高就不对了，要重新调。</p>
          <p>菜单里的叫法和单位没有在游戏里核对过。前 40 到 90、后 60 到 120 的范围是实验室定的。GT7 有没有算底板离地的高度，也没有公布。能带走的是方向和次序，不是毫米数。</p>
        </Block>
      </Beside>

      <Block id="rule" big title="带走一条规则">
        <p><strong>车高改的主要不是抓地有多少，是快弯里哪一头先滑。</strong>在最好的高度附近，下压力的总量是平的，前后怎么分却是斜的：降几毫米，总量几乎不动，分配已经挪了。</p>
        <p><strong>要快，把下压力往先滑的那一头搬，搬到前后差不多一起滑就停；要稳，往后搬。</strong>这辆车先滑的是前轴，所以降前面更快，也更容易甩，是同一件事的两面。</p>
        <p><strong>还欠着的</strong>有这几样：</p>
        <ul>
          <li>侧倾中心和重心都按停着的车高算，跑起来又沉下去的那一截没有再改它们；</li>
          <li>车身被空气压低，车轮就相对车身抬起，自己也朝车身多倒一点：由<R eq="camber/lost" />里的 {m`1/\vxO`}，每沉 10 mm 大约 <V id="sunk" />，等于多装了这么多外倾。完整计算里有这一份，小模型没有；</li>
          <li>阻力当作不随车高变，一份仿真里的变化不到百分之五；</li>
          <li>颠簸时车高一直在抖，前后分配也跟着抖。<P id="damper" />只算了车身被越拉越低的那一份，抖动本身没有算。</li>
        </ul>
      </Block>
    </>
  );
}
