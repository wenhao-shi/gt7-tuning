import { codeOf } from "../../kit/code.ts" with { type: "macro" };
import { kit } from "../../kit/kit.tsx";
import { Checks, Step } from "../../kit/Prose.tsx";
import { Back, Bends, Cost, Ease, Entry, Even, Forces, FourNumbers, Loss, Low, LowKnob, LowReads, Lumps, Move, MoveKnob, MoveReads, Plates, Rest, Slope, Spin, TurnKnob, TurnLab, TurnReads, Use } from "./figures.tsx";

const { m, d, q, V, Eq, R, P, Again, Beside, Block, Explore } = kit("ballast");

/** 每个实验背后正在跑的代码 */
const LOW = codeOf("learn/chapters/ballast/model.ts", "laden", "loss", "evenHeight"), MOVE = codeOf("learn/chapters/ballast/model.ts", "Block", "laden", "loss"), TURN = codeOf("learn/chapters/ballast/model.ts", "yawOf", "turnForce");

export default function Ballast() {
  return (
    <>
      <p className="lead">赛车想尽办法减重，然后又往车上装钢板。加重量不会让车变快，那为什么要装？装了以后，放在哪里有什么区别？</p>
      <p>装钢板通常是规则的要求：一个组别规定了最低车重，或者要让快的车慢一点，不够的就用<strong>配重</strong>补上。车做得越轻，要补的就越多，而<strong>补上去的这些公斤放在哪里，可以自己挑</strong>。原来就长在发动机和车架里的公斤，挑不了。</p>
      <p>所以问题有两半。加上去一定要亏多少？放对地方，能要回来多少？</p>

      <Beside id="four" picture={<FourNumbers />} notes={[
        <>{m`\vmb`} 是整块配重，单位 kg。{m`\vxb`} 从原来的重心往后量，放在前面就是负的；{m`\vhb`} 从地面往上量，单位都是 m。车停着。</>,
        <>{m`\vdx`} 往后是正，{m`\vh`} 和 {m`\vhn`} 从地面量起，单位都是 m。蓝圈是原来的重心，红点是新的；重心挪的距离画大了八倍。</>,
        <>{m`\vdWf`}、{m`\vdWr`} 各是一整根轴的，和不加配重时比多出来的，单位 N。箭头是地面托住车轮的力，车停着。</>,
      ]}>
        <Block id="four" big title="一块钢板，改了四个数">
          <p>配重用螺栓拧死在车上，跟着车一起动，所以它没有自己的“作用”，只是改了整车的四个数：总重、前后怎么分、重心多高，还有车头转起来有多难。图的最下面一直写着这四个，亮着的是正在讲的。前三个在<P id="whole" />的小模型里都有，最后一个是新的，放到后面讲。假设：</p>
          <ul>
            <li>钢板当作一个点，重 {m`\vmb`}，在原来的重心后面 {m`\vxb`}，离地 {m`\vhb`}；</li>
            <li>弹簧、防倾杆都没有动，所以前轴分走的 {m`\vlam`} 不变，还是<P id="arb" />算出来的那个；</li>
            <li>先不算<P id="air" />的空气，也不算<P id="tyre" />的后轮推车。这两样后面会补，而且会改变结论。</li>
          </ul>
        </Block>
        <Block id="place" title="重心朝钢板挪过去">
          <Step kind="derive">重心是按重量加权的平均位置。以原来的重心为原点，原来的车贡献是零，钢板贡献 {m`\vmb\vxb`}，除以总重就是新的重心。高度同样：</Step>
          <Eq id="place" />
          <p>钢板再重也只占一小份，所以重心只挪了一点点。</p>
        </Block>
        <Block id="lever" title="前后两根轴，各多压一份">
          <Step kind="derive">用杠杆：绕后轴取力矩，钢板离后轴 {m`\vlr-\vxb`}；绕前轴取，它离前轴 {m`\vlf+\vxb`}：</Step>
          <Eq id="lever" />
          <Checks>
            <li>{m`\vdWf+\vdWr = \vmb\vg`}，因为 {m`\vlf+\vlr=\vL`}。</li>
            <li>{m`\vxb=0`}：按原来的比例分，前后比例不变。放在前轴正上方（{m`\vxb=-\vlf`}），全归前轴，后轴一点不多。</li>
            <li>这辆车前轴原来占 <V id="fwas" />。加 100 kg，推到最前是 <V id="fFore" />，推到最后是 <V id="fAft" />。</li>
          </Checks>
        </Block>
      </Beside>

      <Beside id="loss" picture={<Loss />} notes={[
        <>{m`\vmo`} 是一根轴上内侧轮的：0 是左右一样，1 是内侧轮离地，没有单位。{m`\vnl`} 是这根轴正好用满时的横向加速度，单位 g。画的是前轴在极限时。</>,
        <>蓝虚线是不加配重，红的是多扣的那一截。钢板放在原来重心的高度，所以重心高没有变，只有总重变了。</>,
      ]}>
        <Block id="loss" big title="抓地扣在哪两份上">
          <Step kind="derive">过弯时外侧轮多压 {m`\vD`}，内侧轮少压 {m`\vD`}。内侧轮原来压着 {m`\vW/2`}，被搬走的比例是 {m`\vmo = 2\vD/\vW`}。把 {m`\vD = \vmo\vW/2`} 代进<R eq="whole/axle" />，</Step>
          {d`\vFax = \va\vW - \tfrac12\vb\vW^2 - 2\vb\,\frac{\vmo^2\vW^2}{4}`}
          <p>用满时要出的力 {m`\vnl\vW`} 等于它。两边除以 {m`\vW`}：</p>
          <Eq id="loss" />
          <p>{m`\va`} 是轮胎压得很轻时的摩擦系数，谁也达不到。扣掉的一份是<strong>自己太重</strong>，一份是<strong>左右压得不匀</strong>。前轴在极限时 {m`\vmo = ${q("etaF")}`}，各扣 <V id="own" /> 和 <V id="uneven" />，合起来 <V id="gap" />。</p>
          <Checks>
            <li>{m`\vb=0`}：什么也不扣。<strong>加重量之所以亏抓地，只因为橡胶越压越不划算。</strong></li>
            <li>{m`\vmo=1`}：两份一样大。一个轮子独自压着 {m`\vW`}，扣的正是 {m`\vb\vW`}。</li>
          </Checks>
        </Block>
        <Block id="heavier" title="只加重量：要的照样多，给的跟不上">
          <Again eq="loss" />
          <Step kind="approx">把钢板放在原来的重心上，前后比例和高度都不变。同样过 {m`\vnl`} 个 g，{m`\vD`} 和 {m`\vW`} 一起变大，搬走的比例 {m`\vmo`} 不变。于是扣掉的两份都乘上 {m`1+\vmb/\vm`}。原来一共扣 {m`\va-\vnl`}，所以</Step>
          <Eq id="heavier" />
          <p>要的侧向力和质量成正比，一点不打折；抓地也跟着多，可是少跟了一点。车重多 <V id="part" />，按这个式子极限少 <V id="guess" /> g。小模型实际少 <V id="real" />：极限低了一点，搬的载荷也少了一点，式子没有算这一层。</p>
        </Block>
      </Beside>

      <Beside id="cost" picture={<Cost />} notes={[<>都是加 100 kg、放在重心上，和不加时比。弯里比的是极限低了几成，直道比的是从 100 加到 200 km/h 多花几成时间，用的都是实验室的完整计算。</>]}>
        <Block id="cost" title="弯里亏一点，直道亏足">
          <p>完整计算里，弯越快越亏：慢弯亏 <V id="costSlow" />，快弯亏 <V id="costFast" />。因为空气压下来的力不会跟着车重变大，它要管的公斤却多了。</p>
          <Step kind="derive">直线上更直接。同一个车速，发动机的推力和空气阻力都和车重无关，剩下的力除以质量就是加速度。所以从 100 加到 200 km/h，每一小段用的时间都正比于质量，总时间也正比于质量。原来 <V id="t0" />，加 100 kg 是 <V id="t1" />。这里没有折扣可打。</Step>
          <p><strong>只看重量，加了就亏，弯里亏一点，直道亏足。</strong>放在哪里，只能决定弯里那一点。</p>
        </Block>
      </Beside>

      <Beside id="even" picture={<Even />} notes={[<>{m`\vh`} 和 {m`\vhb`} 都从地面往上量，单位 m。红线是左右不匀的那一份，画在蓝虚线的哪一边，就是比不加时多扣还是少扣。</>]}>
        <Block id="even" big title="放低，能要回来一部分">
          <Step kind="derive">重心高只影响左右不匀的那一份。左右一共要搬的载荷正比于总重乘重心高（<R eq="whole/transfer" />）。前后比例不变时，{m`\vmo`} 正比于 {m`\vhn`}，所以这一份 {m`\tfrac12\vb\vW\vmo^2`} 正比于 {m`(\vm+\vmb)\,\vhn^2`}。把<R eq="place" /> 的 {m`\vhn`} 代进去，让它和原来的 {m`\vm\vh^2`} 相等：</Step>
          <Eq id="even" />
          <p>这辆车重 1440 kg，重心高 0.43 m，加 100 kg，解出来是 <V id="even" />。放得比它低，左右不匀的那一份反而变小；比它高，这一份也跟着变大。</p>
          <Checks>
            <li>钢板很轻时，把左边展开，只留 {m`\vmb`} 的一次项：{m`\vm\vh^2 + \vmb\vh(2\vhb-\vh)`}。多出来的那一项在 {m`\vhb = \vh/2`} 时等于零。所以分界大约在<strong>重心高的一半</strong>，不是重心那么高。</li>
            <li>放在重心的高度，重心没有动，可是要搬的载荷还是多了，因为总重多了。</li>
          </Checks>
        </Block>
      </Beside>
      <Explore id="low" code={LOW} controls={<LowKnob />} reads={<LowReads />} notes={<>
        <p>自己太重的那一份和高度无关，放在哪里都一样长。左右不匀的那一份能缩到蓝线左边，可是缩回来的总比它短。</p>
        <p>所以两份合起来一直在蓝线右边：<strong>放得再低，也赚不回加上去的重量。</strong></p>
      </>}><Low /></Explore>
      <Beside id="back" picture={<Back />} notes={[<>整条是放在重心的高度一共亏掉的极限，单位 g。空框是放到离地 0.1 m 要回来的，红的是要不回来的。</>]}>
        <Block id="back" title="能要回几成，不能要回什么">
          <p>从重心的高度放到离地 0.1 m，小模型说亏掉的能要回来 <V id="backSmall" />，完整计算在中速弯只有 <V id="backFull" />。少的有两处：前轴分到的载荷没有小模型说的多，左右不匀的那一份本来就小一些；下压力被摊薄的亏，放低也补不了。</p>
          <p>直道上亏的时间，一点也要不回来。</p>
          <p>反过来看，就是这一页开头的答案。两辆车一样重，一辆本来就这么重，另一辆轻 100 kg，再把钢板铺在底板上，后一辆更快。<strong>重量相同的时候，低是白送的。</strong></p>
          <p>实验室和 GT7 的滑块里都没有高度。实验室把配重算在重心的高度上，画面里放在底板上只是示意；这里的完整计算是把降低以后的重心高单独交给它算的。GT7 有没有算高度，没有核对过。</p>
        </Block>
      </Beside>

      <Beside id="slope" picture={<Slope />} notes={[
        <>画的是一根轴。横着是它压着的重量 {m`\vW`}，单位 N，左右搬的 {m`\vD`} 一直不变。竖着是从 {m`\va`} 里扣掉的几个 g，线越高，极限越低。</>,
        <>{m`\vdW`} 从后轴挪到前轴，单位 N。{m`\vmof`}、{m`\vmor`} 各是前轴、后轴内侧轮被搬走几成。{m`\vdB`} 往转向不足是正，写成 %。实心的两段接起来，就是式子的方括号。</>,
      ]}>
        <Block id="slope" big title="往前挪，前轴为什么更容易先滑">
          <p>“车头重，所以推头（转向不足）”，听起来很对，但<P id="whole" />推过：前轴压得更重，要出的侧向力和压着它的重量按同样的比例变多。<strong>重量本身在两边抵消了。</strong>真正的原因在没有抵消干净的地方。</p>
          <Step kind="derive">总重已经定了，只在前后之间挪，一共要搬的载荷不变，{m`\vlam`} 也没变，所以每根轴的 {m`\vD`} 不变。把 <R eq="loss" /> 写回 {m`\vD`}：{m`\vnl = \va - \tfrac12\vb\vW - 2\vb\vD^2/\vW`}，对 {m`\vW`} 求导，再把 {m`2\vD/\vW`} 换回 {m`\vmo`}：</Step>
          <Eq id="slope" />
          <p>压得更重，橡胶更不划算，这是 {m`1`}。可是同样搬走 {m`\vD`}，现在占的比例小了，左右反而匀一些，这是 {m`-\vmo^2`}。只要内侧轮还踩着地，{m`\vmo<1`}，第一件总是占上风：<strong>压得更重的那根轴，极限变低。</strong></p>
          <Checks>
            <li>{m`\vb=0`}：等于零，前后怎么分都无所谓。</li>
            <li>{m`\vmo\to1`}：内侧轮快要离地，等于零。所以内侧轮越轻，这个作用越小。</li>
          </Checks>
        </Block>
        <Block id="shift" title="两根轴，两份都往同一边">
          <Step kind="approx">把 {m`\vdW`} 从后轴挪到前轴，前轴的极限降一点，后轴的升一点。平衡 {m`\vB = \vnr/\vnf-1`} 就变了 {m`(\delta\vnr-\delta\vnf)/\vnl`}。这里把两根轴的极限都当成 {m`\vnl`}，也不算极限变了以后载荷跟着变的那一点：</Step>
          <Eq id="shift" />
          <p>放进这辆车的数。钢板放在 <V id="even" /> 高，从最后推到最前，一共挪 2.4 m，轴距 2.63 m；放在正中时 {m`\vmof = ${q("eF")}`}，{m`\vmor = ${q("eR")}`}，{m`\vnl = ${q("nMid")}`}，{m`\vb = ${q("b")}\times10^{-5}`}。</p>
          <p>平衡变 <V id="hand" /> 点，都是往前轴更容易先滑。其中 <V id="aftHalf" /> 点来自后轴：前轴的内侧轮已经很轻，再压重一点，它也变差不了多少。</p>
        </Block>
      </Beside>
      <Explore id="move" code={MOVE} controls={<MoveKnob />} reads={<MoveReads />} notes={<>
        <p>GT7 的位置，负数在前面，正数在后面，和图里 {m`\vxb`} 的正负是同一个方向；0 是轴距的正中，离重心只有几厘米。两条红条量的都是比放在正中时变了多少，画得很大，真正只有千分之几个 g。</p>
        <p>这是小模型算的，钢板放在<R fig="even" /> 的分界高度。小模型里这辆车一直是车头先滑，完整计算在三个弯的弯中也都是。往前挪更推头，往后挪更甩尾，两边说的方向也一样。</p>
      </>}><Move /></Explore>

      <Beside id="rest" picture={<Rest />} notes={[
        <>100 kg 从最后推到最前，平衡变几个百分点，往右是前轴更容易先滑。灰的是小模型，红的是完整计算。</>,
        <>中速弯。尖头指着平衡往哪边挪，每一条从上一条停下的地方接着走，最后一条是合起来的。“后轮推车和差速器”里也算上了<P id="tyre" />讲的车头和车轮斜着。打开的次序不同，每一条的长短会变，头尾不变。</>,
      ]}>
        <Block id="compare" title="对得近，先怀疑是不是碰巧">
          <p>式子里的近似去掉以后，小模型说 <V id="smallBy" /> 点。把它和完整计算放在一起，慢弯和中速弯差不到一个点。</p>
          <p>可是完整计算里弯越快作用越大，小模型却每个弯都一样，到快弯就差远了。<strong>所以前两个弯对得近，只是碰巧。</strong></p>
        </Block>
        <Block id="rest" title="一项一项加上去">
          <p>把完整计算多算的几件事分成三组，一组一组打开。</p>
          <p>在中速弯，橡胶的那份作用是真的，可是后轮推车那一组把它全抵掉，还多抵了一点。这一组的根子是推车：拿掉推车，剩下的几乎不起作用。最后仍然是往前挪更推头，靠的是下压力。</p>
          <p>推车和下压力这两组有同一个道理：侧向力的需求跟着重量走，<strong>空气和发动机给的力不跟</strong>。</p>
        </Block>
      </Beside>

      <Beside id="forces" picture={<Forces />} notes={[
        <>{m`\vDa`} 是空气往一根轴上压的力，朝下，车停着是 0，单位 N。两根轴画的一样大。灰块越高，这根轴压着的重量 {m`\vW`} 越大。</>,
        <>从上往下看一根轴，圈是地面最多能给的力 {m`\vmu\vW`}。{m`\vX`} 朝前是推车，朝后是刹车，单位 N，两根轴画的一样大。红线是还能往侧面拉的力。</>,
      ]}>
        <Block id="help" big title="帮忙的不跟着变，重的一头先滑">
          <Step kind="approx">空气往一根轴上压 {m`\vDa`}，它只管压，不带来要拐弯的质量。暂时把摩擦系数当成不变，用满时 {m`\vnl\vW = \vmu(\vW+\vDa)`}：</Step>
          <Eq id="help" />
          <p>{m`\vDa`} 不变，{m`\vW`} 越大，分到每公斤上的帮助越少。所以推到前面，前轴的下压力被摊薄，后轴的变浓，<strong>重的一头先滑</strong>。下压力正比于车速的平方，所以弯越快，这一份越大。</p>
        </Block>
        <Block id="chore" title="活不跟着变，轻的一头先滑">
          <Step kind="approx">一根轴除了拐弯，还要出 {m`\vX`} 的纵向力，推车或者刹车。一块接地面一共只有 {m`\vmu\vW`}，两个方向按勾股定理合成（<R eq="tyre/circle" />），留给侧向的是 {m`\sqrt{(\vmu\vW)^2-\vX^2}`}，除以 {m`\vW`}：</Step>
          <Eq id="chore" />
          <p>这次反过来：活是固定的，{m`\vW`} 越大越不当回事，<strong>轻的一头先滑</strong>。匀速过弯时后轮要推着车走，钢板推到前面，后轴变轻，推同样大的力更吃紧，车就往转向过度走。三个弯都是这样。</p>
        </Block>
      </Beside>
      <Beside id="bends" picture={<Bends />} notes={[<>100 kg 从最后推到最前，平衡变几个百分点，往右是前轴更容易先滑。“橡胶”里包括载荷细算和外倾角，“推车”里包括差速器，也包括<P id="tyre" />讲的车头和车轮斜着。打开的次序和<R fig="rest" /> 一样。</>]}>
        <Block id="bends" title="三份合起来，就是前后挪的全部道理">
          <ul>
            <li>橡胶越压越不划算：重的一头先滑；</li>
            <li>有一份固定的帮忙（下压力）：重的一头先滑，弯越快越明显；</li>
            <li>有一份固定的活（推车、刹车）：轻的一头先滑。</li>
          </ul>
          <p>慢弯里下压力最小，橡胶那份又被推车抵掉了大部分，从头推到尾只剩 <V id="fullSlow" /> 点。快弯里下压力说了算，有 <V id="fullFast" /> 点。大小差得多，方向却一样：<strong>三个弯的弯中，越往前放越推头，越往后放越甩尾。</strong></p>
        </Block>
      </Beside>

      <Beside id="lumps" picture={<Lumps />} notes={[
        <>{m`\vIz`} 是整车的，绕过重心的竖直轴量，单位 {m`\mathrm{kg\cdot m^2}`}。两团的大小按前后轴压着的重量。{m`\vkap`} 没有单位。</>,
        <>{m`\vIzn`} 绕新的重心量。蓝圈是原来的重心，红点是新的，{m`\vdx`} 画大了五倍；{m`\vxb`} 往后是正，放在前面也是一样的式子。</>,
      ]}>
        <Block id="lumps" big title="车头转起来有多难">
          <p>到这里算的都是弯中：车头转动的快慢不变。入弯的时候，车头要从不转变成转。让一个东西转起来，难不难还要看质量离转轴多远。整车绕竖直轴转的那个“难”，叫<strong>横摆惯量</strong> {m`\vIz = \sum m_i r_i^2`}，{m`r_i`} 是每一小块离重心的水平距离。</p>
          <Step kind="fit">几千个零件没法一个个加，先把整车换成两团质量，重量和两个秤的读数一样。前面 {m`\vm\vlr/\vL`} 离重心 {m`\vlf`}，后面 {m`\vm\vlf/\vL`} 离重心 {m`\vlr`}，加起来是 {m`\vm\vlf\vlr`}。真车有的质量在两轴中间，有的伸到两轴外面，实测的双门后驱车是这个数的 0.94 到 1.24 倍。把倍数记作 {m`\vkap`}：</Step>
          <Eq id="lumps" />
          <p>这辆车取 {m`\vkap = ${q("lump")}`}，{m`\vIz = ${q("yaw")}`}，两团质量给的是 <V id="two" />。<strong>这是估计，没有 GT3 的实测。</strong>赛车拆了内饰，发动机也靠后，所以取了偏低的一头。合理的范围大约是上下一成多，下面跟 {m`\vIz`} 成正比的数也就有同样大的出入。</p>
        </Block>
        <Block id="parallel" title="离重心多远，要平方">
          <Step kind="derive">再装上配重。重心先朝它挪了 {m`\vdx`}，原来的车现在绕着自己重心外面 {m`\vdx`} 的地方转，要多 {m`\vm\vdx^2`}；钢板离新的重心 {m`\vxb-\vdx`}，自己是 {m`\vmb(\vxb-\vdx)^2`}。代入 <R eq="place" />，{m`\vxb-\vdx = \vm\vxb/(\vm+\vmb)`}：</Step>
          {d`\vm\,\frac{\vmb^2\vxb^2}{(\vm+\vmb)^2}+\vmb\,\frac{\vm^2\vxb^2}{(\vm+\vmb)^2} \qquad= \frac{\vm\,\vmb}{\vm+\vmb}\,\vxb^2`}
          <Eq id="parallel" />
          <Checks>
            <li>单位：{m`\mathrm{kg\cdot m^2}`}。{m`\vxb=0`} 时一点不加：<strong>放在重心正下方的公斤，车头感觉不到。</strong></li>
            <li>{m`\vmb`} 远小于 {m`\vm`} 时就是 {m`\vmb\vxb^2`}，和一个小球绕固定轴转一样。</li>
            <li>往前往后都是平方，所以都变大。100 kg 推到最前多 <V id="carPart" />，也就是多 <V id="yawMore" />。</li>
          </Checks>
        </Block>
      </Beside>

      <Beside id="spin" picture={<Spin />} notes={[<>{m`\vdom`} 往左转得越来越快是正，单位 rad/s²。{m`\vdF`} 是一整根轴的，单位 N：前轴朝弯心多出是正，后轴同时少出同样大。下面是 100 km/h 过中速弯，每一处的 {m`\vdF`}。</>]}>
        <Block id="spin" title="转起来，要一对力">
          <Step kind="derive">转起来要力矩，力矩只能由轮胎出。前轴多出 {m`\vdF`}，后轴少出 {m`\vdF`}，合力不变，车还是走原来的弯；力矩多了 {m`\vdF\,\vlf+\vdF\,\vlr = \vdF\,\vL`}，它等于 {m`\vIz\vdom`}：</Step>
          <Eq id="turn" />
          <p>弯中 {m`\vdom=0`}，这份力是零。入弯时前轴多出，<strong>更容易推头</strong>；出弯时 {m`\vdom`} 是负的，轮到后轴多出，<strong>更容易甩尾</strong>，也就是转向过度。</p>
        </Block>
      </Beside>
      <Beside id="ease" picture={<Ease />} notes={[
        <>{m`\vst`} 沿着路量，从直行到方向打到底，单位 m。{m`\vlf`} 从重心量到前轴，和路用同一把尺子。下面的横条是前轴要出的侧向力。</>,
        <>灰的是 {m`\vkap\vL/\vst`}，整段的平均；红的是完整计算里单独关掉这一项，入弯的平衡差多少，单位是百分点。</>,
      ]}>
        <Block id="ratio" title="有多大，看两个长度的比">
          <Step kind="approx">车头转动的快慢是 {m`\vv/\vR`}。从直行到方向打到底，车走了 {m`\vst`}，花了 {m`\vst/\vv`} 秒，所以平均 {m`\vdom \approx \vv^2/(\vR\vst) = \vn\vg/\vst`}。前轴平时要出 {m`\vFf = \vn\vm\vg\,\vlr/\vL`}。相除，把<R eq="lumps" /> 代进去，车速、质量、{m`\vlr`} 全部约掉：</Step>
          <Eq id="ratio" />
          <p>只剩两个长度的比：<strong>重心到前轴有多远，比方向打到底要走多远。</strong>中速弯要走 39 m 才打到底，前轴平均多出 <V id="rMid" />。</p>
        </Block>
        <Block id="sharp" title="弯越急，这一份越大">
          <p>后轴同样少 {m`\vkap\vlr/\vst`}，所以平衡一共挪 {m`\vkap\vL/\vst`} 左右。拿它和完整计算比，越急的弯越大，两边都这么说。</p>
          <p>出弯时方向反过来，中速弯是 <V id="yExit" /> 点。</p>
          <p>式子说的是整段的平均，完整计算是边刹车边转的某一刻，所以只该比大小和方向。</p>
        </Block>
      </Beside>
      <Explore id="turn" code={TURN} controls={<TurnKnob />} reads={<TurnReads />} notes={<>
        <p>总重、前后比例、重心高都没变，所以弯中完全一样，区别只在入弯和出弯。要让 {m`\vIz`} 多一成，两半得各离重心 <V id="apart" />，而前轴离重心只有 <V id="lf" />：前面那块要装到前轴前面去，实验室的滑块也推不到那里。</p>
        <p>所以区别不大。100 kg 从正中推到最前，单单横摆惯量这一项，最急的慢弯入弯也只多 <V id="iSlow" /> 点。大头在车自己身上。GT7 只有一个位置滑块，拆不成两半；这里拆开，是为了把“前后怎么分”和“离中间多远”分开看。</p>
      </>}><TurnLab /></Explore>

      <Beside id="entry" picture={<Entry />} notes={[
        <>中速弯，带 100 kg，实验室的完整计算。横着是平衡：右边是转向不足，左边是转向过度，单位 %。</>,
        <>箭头是刹车时地面往后拉车轮的力，前后加起来是全部刹车力。最下面一行让前轮的那几成，跟着前轴的重量占比挪同样多个点。</>,
      ]}>
        <Block id="flip" big title="入弯为什么会反过来">
          <p>实验室的转向特性表里，弯中和上面说的一样，放在前面更偏向推头。</p>
          <p>慢弯和中速弯的入弯反了：<strong>放在后面，反而更推头。</strong>快弯没有反，那里下压力那一份太大，盖过去了。</p>
          <p>横摆惯量解释不了，它往前往后都一样。答案在前面第三条，有一份固定的活。</p>
        </Block>
        <Block id="brake" title="刹车的活，没有跟着重量挪">
          <p>入弯时还踩着刹车，前轮要出全部刹车力的 <V id="split" />，这个比例由刹车系统定死，不会因为挪了钢板就跟着变。钢板推到后面，前轴变轻，活却没有少，于是轻的一头先不够用。</p>
          <p>这个解释可以检验：让刹车的比例跟着前轴的重量占比挪同样多个点。这样一来，三个弯的入弯都不反了，又和弯中一样，放在前面更推头，中速弯前后相差 <V id="inGapB" /> 个点。可见反过来的那一份，就是刹车的活。</p>
          <p>所以<strong>挪了配重，刹车平衡也该跟着往同一边挪一点</strong>。</p>
        </Block>
      </Beside>

      <Beside id="plates" picture={<Plates />} notes={[
        <>一块钢板，重 10 kg。长和宽是规则定的，厚度是按钢的密度算出来的。</>,
        <>十块叠成 100 kg，高低按同一把尺子。红点是这一摞自己的重心，虚线是<R fig="even" /> 的分界，从地面量起。底板离地是车停着时轴距正中的，假设。</>,
      ]}>
        <Block id="plates" big title="为什么做成一摞小钢板">
          <p>真的 GT3 就是这样做的。国际汽联的 GT3 技术规则（附录 J <a href="https://www.fia.com/sites/default/files/257a_2024.pdf">第 257A 条</a>，2024 年版）规定，用来限制快车的配重由一样大的金属板叠起来，每块 250 × 180 mm，用五颗 M12 螺栓拧进一个专门的盒子；要用工具才能拆，开起来以后不许移动。</p>
          <p><strong>为什么分成很多块。</strong>规则每次加减的通常只是几公斤到几十公斤，一块一块加才凑得准。每块一个人搬得动，也方便检查。</p>
          <p><strong>为什么要用那么粗的螺栓。</strong>100 kg 在中速弯的极限，侧面就要 <V id="shove" /> 才拉得住，撞车时还要大很多倍。松开的钢板会在车里乱飞，而且一动，前面算的四个数就全变了。</p>
        </Block>
        <Block id="dense" title="为什么放在底板上，还要用密的材料">
          <p><strong>放低是白送的。</strong>GT3 的盒子装在哪里，车厂报批时就定了，车队不能随便挪；早一些的车装在副驾驶的位置，低，也离重心不远。</p>
          <p>一块 10 kg 的钢板厚 <V id="one" />。叠到 100 kg，这一摞自己的重心就离底面 <V id="midS" />，再加上底板离地的高度，正好落在 <V id="even" /> 的分界附近，左右不匀的那一份几乎赚不回来。</p>
          <p>换成钨，这一摞矮一半还多，重心离底面只有 <V id="midW" />。钨贵得多，买的就是这几厘米。摊开铺在底板上，钢也够低，只是要有那么大一块空地方。</p>
        </Block>
      </Beside>

      <Beside id="use" picture={<Use />} notes={[
        <>下面的数是 GT7 的位置，负的在前，正的在后。箭头说的是弯中哪一头先滑，就往哪边挪。</>,
        <>都是完整计算，中速弯。蓝虚线是原来的极限。</>,
      ]}>
        <Block id="use" big title="坐进 GT7 里怎么用">
          <ul>
            <li><strong>没有要求，就不加。</strong>放在哪里都比不加慢，直道的亏一点也要不回来。</li>
            <li><strong>必须加，先放在正中附近。</strong>前后比例和横摆惯量都几乎不变。</li>
            <li><strong>再按弯中的感觉挪。</strong>车尾先滑，往前放；车头推，往后放。弯越快越灵，快弯里 100 kg 从头推到尾有 <V id="fullFast" /> 点；慢弯和中速弯只有一两个点，别指望它。</li>
            <li><strong>只问快慢，往后放亏得少。</strong>这辆车弯中先滑的是前轴，放在后面就是帮它。按这辆车的数，快弯里放最后能到 <V id="fastAft" /> g，放最前只有 <V id="fastFore" /> g；慢弯和中速弯几乎一样。</li>
            <li><strong>挪了以后看入弯。</strong>往后放，慢弯和中速弯的入弯会更推头，刹车平衡跟着往后挪一点；往前放则往前挪。快弯的入弯不反，所以别挪多。</li>
            <li><strong>连续急弯多的赛道</strong>，少往两头推。车头要不停地转过来、转回去。</li>
          </ul>
        </Block>
        <Block id="price" title="不要为了平衡去加配重">
          <p>这辆车弯中推头，中速弯是 <V id="b0" />。加 200 kg 推到最后，平衡只到 <V id="b200" />，极限却从 <V id="lim0" /> 掉到 <V id="lim200" /> g。同一个弯，只动两根防倾杆，前面调到最软、后面调到最硬，平衡到 <V id="bBars" />，极限还涨到 <V id="limBars" /> g，一公斤都不用加。</p>
          <p>每辆车能加多少、能推多远不同，2026 年 10 月的 1.72 版以后还可能受限。实验室里推到头离轴距正中 <V id="reach" />，是假设；真的更远，前后挪的作用按比例变大，横摆惯量按平方变大。</p>
          <p>GT7 比赛常按性能分（PP）限制，加配重怎么改变性能分，这里没有核对，以游戏里显示的为准。</p>
        </Block>
      </Beside>

      <Block id="rule" big title="带走一条规则">
        <p>改了一根轴的重量，不要问“它压得更重了，会怎样”，要问<strong>“哪些力没有跟着重量一起变”</strong>。帮忙的没跟上，重的一头吃亏；活没跟着减，轻的一头吃亏。</p>
        <p><strong>还欠着的。</strong>没算的有两件。一是装配重以后弹簧也被多压下去一点，车身变低，下压力会跟着变，实验室没有算，默认重新调回了原来的高度。二是入弯这一段，这里只比了某一刻要多大的力。车头从不转到转，中间到底怎么过去，花多少时间，要把 {m`\vIz`} 真正放进随时间变化的方程里，<P id="transient" />再算。</p>
      </Block>
    </>
  );
}
