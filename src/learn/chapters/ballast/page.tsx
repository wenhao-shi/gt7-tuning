import { codeOf } from "../../kit/code.ts" with { type: "macro" };
import { kit } from "../../kit/kit.tsx";
import { Checks, Sec, Step } from "../../kit/Prose.tsx";
import { Low, Lumps, Move, Rest, Turn } from "./figures.tsx";

const { m, d, q, V, Eq, R, P, Figure, Experiment } = kit("ballast");

/** 每个实验背后正在跑的代码 */
const LOW = codeOf("learn/chapters/ballast/model.ts", "laden", "loss", "evenHeight"), MOVE = codeOf("learn/chapters/ballast/model.ts", "Block", "laden", "loss"), TURN = codeOf("learn/chapters/ballast/model.ts", "yawOf", "turnForce");

export default function Ballast() {
  return (
    <>
      <p className="lead">赛车想尽办法减重，然后又往车上装钢板。加重量不会让车变快，那为什么要装？装了以后，放在哪里有什么区别？</p>
      <p>装钢板通常是规则的要求：一个组别规定了最低车重，或者要让快的车慢一点，不够的就用<strong>配重</strong>补上。车做得越轻，要补的就越多，而<strong>补上去的这些公斤放在哪里，可以自己挑</strong>。原来就长在发动机和车架里的公斤，挑不了。</p>
      <p>所以问题有两半。加上去一定要亏多少？放对地方，能要回来多少？</p>

      <Sec title="一块钢板，改了四个数">
        <p>配重用螺栓拧死在车上，跟着车一起动，所以它没有自己的“作用”，只是改了整车的四个数：总重、前后怎么分、重心多高，还有车头转起来有多难。前三个在<P id="whole" />的小模型里都有，最后一个是新的，放到后面讲。假设：</p>
        <ul>
          <li>钢板当作一个点，重 {m`\vmb`}，在原来的重心后面 {m`\vxb`}（放在前面就是负的），离地 {m`\vhb`}；</li>
          <li>弹簧、防倾杆都没有动，所以前轴分走的 {m`\vlam`} 不变，还是<P id="arb" />算出来的那个；</li>
          <li>先不算<P id="air" />的空气，也不算<P id="tyre" />的后轮推车。这两样后面会补，而且会改变结论。</li>
        </ul>
        <Step kind="derive">重心是按重量加权的平均位置。以原来的重心为原点，原来的车贡献是零，钢板贡献 {m`\vmb\vxb`}，除以总重就是新的重心。高度同样：</Step>
        <Eq id="place" />
        <Step kind="derive">前后两根轴各多压多少，用杠杆：绕后轴取力矩，钢板离后轴 {m`\vlr-\vxb`}；绕前轴取，它离前轴 {m`\vlf+\vxb`}：</Step>
        <Eq id="lever" />
        <Checks>
          <li>{m`\vdWf+\vdWr = \vmb\vg`}，因为 {m`\vlf+\vlr=\vL`}。</li>
          <li>{m`\vxb=0`}：按原来的比例分，前后比例不变。放在前轴正上方（{m`\vxb=-\vlf`}），全归前轴，后轴一点不多。</li>
          <li>这辆车前轴原来占 <V id="fwas" />。加 100 kg，推到最前是 <V id="fFore" />，推到最后是 <V id="fAft" />。</li>
        </Checks>
      </Sec>

      <Sec title="抓地亏在哪里，分成两份看">
        <p>要知道四个数怎么影响抓地，先把<P id="whole" />的结果换一种写法。</p>
        <Step kind="derive">过弯时外侧轮多压 {m`\vD`}，内侧轮少压 {m`\vD`}。内侧轮原来压着 {m`\vW/2`}，被搬走的比例是 {m`\vmo = 2\vD/\vW`}：{m`0`} 是左右一样，{m`1`} 是内侧轮离地。把 {m`\vD = \vmo\vW/2`} 代进<R eq="whole/axle" />，</Step>
        {d`\vFax = \va\vW - \tfrac12\vb\vW^2 - 2\vb\,\frac{\vmo^2\vW^2}{4}`}
        <p>一根轴用满时，要出的力 {m`\vnl\vW`} 等于它。两边除以 {m`\vW`}：</p>
        <Eq id="loss" />
        <p>{m`\va`} 是轮胎压得很轻时的摩擦系数，谁也达不到。扣掉的两份，一份是<strong>自己太重</strong>，一份是<strong>左右压得不匀</strong>。这辆车的前轴在极限时 {m`\vmo = ${q("etaF")}`}，两份各扣 <V id="own" /> 和 <V id="uneven" />，合起来 <V id="gap" />。</p>
        <Checks>
          <li>{m`\vb=0`}：什么也不扣，和重量无关。<strong>加重量之所以亏抓地，只因为橡胶越压越不划算。</strong></li>
          <li>{m`\vmo=1`}：两份一样大。一个轮子独自压着 {m`\vW`}，扣的正是 {m`\vb\vW`}。</li>
        </Checks>
      </Sec>

      <Sec title="只加重量：要的照样多，给的跟不上">
        <Step kind="approx">把钢板放在原来的重心上，前后比例和高度都不变，每个轮子的载荷都按同一个倍数变大。同样过 {m`\vnl`} 个 g，搬走的比例 {m`\vmo`} 不变，因为 {m`\vD`} 和 {m`\vW`} 一起变大。于是 <R eq="loss" /> 里扣掉的两份都乘上 {m`1+\vmb/\vm`}。原来一共扣 {m`\va-\vnl`}，所以</Step>
        <Eq id="heavier" />
        <p>要的侧向力和质量成正比，一点不打折；抓地也跟着多，可是少跟了一点。车重多 <V id="part" />，按这个式子极限少 <V id="guess" /> g。小模型实际少 <V id="real" />：极限低了一点，搬的载荷也少了一点，式子没有算这一层。</p>
        <p>完整计算里，弯越快越亏：100 kg 在慢弯亏 <V id="costSlow" />，在快弯亏 <V id="costFast" />。因为空气压下来的力不会跟着车重变大，它要管的公斤却多了。</p>
        <Step kind="derive">直线上更直接。同一个车速，发动机的推力和空气阻力都和车重无关，剩下的力除以质量就是加速度。所以从 100 加到 200 km/h，每一小段用的时间都正比于质量，总时间也正比于质量。原来 <V id="t0" />，加 100 kg 是 <V id="t1" />。这里没有折扣可打。</Step>
        <p><strong>只看重量，加了就亏，弯里亏一点，直道亏足。</strong>放在哪里，只能决定弯里那一点。</p>
      </Sec>

      <Sec title="放低，能要回来一部分">
        <Step kind="derive">上面的两份里，重心高只影响第二份。左右一共要搬的载荷正比于总重乘重心高（<R eq="whole/transfer" />）。前后比例不变时，{m`\vmo`} 正比于 {m`\vhn`}，所以第二份 {m`\tfrac12\vb\vW\vmo^2`} 正比于 {m`(\vm+\vmb)\,\vhn^2`}。把<R eq="place" /> 的 {m`\vhn`} 代进去，让它和原来的 {m`\vm\vh^2`} 相等：</Step>
        <Eq id="even" />
        <p>钢板放得比这个高度低，左右不匀的那一份反而变小；放得比它高，这一份也跟着变大。</p>
        <Checks>
          <li>钢板很轻时，把左边展开，只留 {m`\vmb`} 的一次项：{m`\vm\vh^2 + \vmb\vh(2\vhb-\vh)`}。多出来的那一项在 {m`\vhb = \vh/2`} 时等于零。所以分界大约在<strong>重心高的一半</strong>，不是重心那么高。</li>
          <li>放在重心的高度，重心没有动，可是要搬的载荷还是多了，因为总重多了。</li>
        </Checks>
        <Experiment id="low" code={LOW} ask="规则要求多带 100 kg。从重心的高度挪到底板上，过弯会怎样？" options={["一样，只看多重", "少亏一些，但还是比不加慢", "够低的话，比不加还快"]} right={1}
          task={<>钢板放在重心正上方或正下方。放在多高，左右不匀的那一份正好和不加时一样？用 <R eq="even" /> 算出来（这辆车重 1440 kg，重心高 0.43 m，保留两位小数）。</>}
          why={<><p>分界在 <V id="even" />。再低，左右不匀的那一份就比不加时还小。可是自己太重的那一份和高度无关，一定变大，所以两份合起来，红线从头到尾都在蓝线上面：<strong>放得再低，也赚不回加上去的重量。</strong></p><p>能要回来几成？从重心的高度放到离地 0.1 m，小模型说亏掉的能要回来 <V id="backSmall" />，完整计算在中速弯只有 <V id="backFull" />。少的有两处：前轴分到的载荷没有小模型说的多，左右不匀的那一份本来就小一些；下压力被摊薄的亏，放低也补不了。</p><p>反过来看就是这一页开头的答案。两辆车一样重，一辆本来就这么重，另一辆轻 100 kg，再把钢板铺在底板上，后一辆更快。<strong>重量相同的时候，低是白送的。</strong></p></>}>
          <Low />
        </Experiment>
        <p>实验室和 GT7 的滑块里都没有高度。实验室把配重算在重心的高度上，画面里放在底板上只是示意；上面的完整计算是把降低以后的重心高单独交给它算的。GT7 有没有算高度，没有核对过。</p>
      </Sec>

      <Sec title="往前挪，前轴为什么更容易先滑">
        <p>“车头重，所以推头（转向不足）”，听起来很对，但<P id="whole" />推过：前轴压得更重，要出的侧向力和压着它的重量按同样的比例变多。<strong>重量本身在两边抵消了。</strong>真正的原因要到没有抵消干净的地方去找。</p>
        <Step kind="derive">总重已经定了，只在前后之间挪，一共要搬的载荷不变，{m`\vlam`} 也没变，所以每根轴的 {m`\vD`} 不变。把 <R eq="loss" /> 写回 {m`\vD`}：{m`\vnl = \va - \tfrac12\vb\vW - 2\vb\vD^2/\vW`}，对 {m`\vW`} 求导，再把 {m`2\vD/\vW`} 换回 {m`\vmo`}：</Step>
        <Eq id="slope" />
        <p>括号里是两件相反的事。压得更重，橡胶更不划算，这是 {m`1`}。可是同样搬走 {m`\vD`}，现在占的比例小了，左右反而匀一些，这是 {m`-\vmo^2`}。只要内侧轮还踩着地，{m`\vmo<1`}，第一件总是占上风：<strong>压得更重的那根轴，极限变低。</strong></p>
        <Checks>
          <li>{m`\vb=0`}：等于零，前后怎么分都无所谓。</li>
          <li>{m`\vmo\to1`}：内侧轮快要离地，等于零。所以内侧轮越轻，这个作用越小。</li>
        </Checks>
        <Step kind="approx">把 {m`\vdW`} 从后轴挪到前轴，前轴的极限降一点，后轴的升一点。平衡 {m`\vB = \vnr/\vnf-1`} 就变了 {m`(\delta\vnr-\delta\vnf)/\vnl`}，这里把两根轴的极限都当成 {m`\vnl`}，也不算极限变了以后载荷跟着变的那一点：</Step>
        <Eq id="shift" />
        <Experiment id="move" code={MOVE} ask="同样 100 kg，从最后推到最前。前轴压得更重了，它会……" options={["更不容易先滑，压得重抓地就多", "更容易先滑", "不变，要的和给的一起变多"]} right={1}
          task={<>钢板放在<R fig="low" /> 算出的高度 <V id="even" />。看看两个秤怎么变，再用 <R eq="shift" /> 算：从最后推到最前（一共挪 2.4 m，轴距 2.63 m），平衡变几个百分点？放在正中时 {m`\vmof = ${q("eF")}`}，{m`\vmor = ${q("eR")}`}，{m`\vnl = ${q("nMid")}`}；{m`\vb = ${q("b")}\times10^{-5}`}。</>}
          why={<><p>前轴压重了，变差；后轴减轻了，变好。两份都让前轴更容易先滑，手算合起来 <V id="hand" /> 点。其中 <V id="aftHalf" /> 点来自后轴：前轴的内侧轮已经很轻，按 <R eq="slope" />，再压重一点，它也变差不了多少。</p><p>小模型不做近似，算出来稍小一点。把它和完整计算放在一起：</p>
            <table className="values"><caption>100 kg 从最后推到最前，平衡变几个百分点</caption><thead><tr><th scope="col">弯</th><th scope="col">小模型</th><th scope="col">完整计算</th></tr></thead><tbody>
              <tr><th scope="row">慢弯</th><td><V id="smallBy" /></td><td><V id="fullSlow" /></td></tr>
              <tr><th scope="row">中速弯</th><td><V id="smallBy" /></td><td><V id="fullMid" /></td></tr>
              <tr><th scope="row">快弯</th><td><V id="smallBy" /></td><td><V id="fullFast" /></td></tr>
            </tbody></table>
            <p>慢弯和中速弯看起来对得很准。可是完整计算里弯越快作用越大，小模型却每个弯都一样，到快弯就差远了。<strong>对得准，要先怀疑是不是碰巧。</strong></p></>}>
          <Move />
        </Experiment>
      </Sec>

      <Sec title="不跟着重量走的力">
        <p>把完整计算多算的几件事分成三组，一组一组打开，看“从最后推到最前”的作用每次变多少：</p>
        <Figure id="rest" note="100 kg 从最后推到最前，平衡变几个百分点，往右是前轴更容易先滑。第一条是小模型，往下每条是多算一组事，尖头指着平衡往哪边挪，最后一条是合起来的结果。打开的次序不同，每一条的长短会变，头尾不变。"><Rest /></Figure>
        <p>在中速弯，轮胎的那份作用是真的，但是几乎被后轮推车抵消光了，最后剩下的差不多全是下压力。推车和下压力这两组有同一个道理：侧向力的需求跟着重量走，<strong>空气和发动机给的力不跟</strong>。</p>
        <Step kind="approx">先看帮忙的。空气往一根轴上压 {m`\vDa`}，它只管压，不带来要拐弯的质量。暂时把摩擦系数当成不变，用满时 {m`\vnl\vW = \vmu(\vW+\vDa)`}：</Step>
        <Eq id="help" />
        <p>{m`\vDa`} 不变，{m`\vW`} 越大，分到每公斤上的帮助越少。所以推到前面，前轴的下压力被摊薄，后轴的变浓，<strong>重的一头先滑</strong>。下压力正比于车速的平方，所以弯越快，这一份越大。</p>
        <Step kind="approx">再看添活的。一根轴除了拐弯，还要出 {m`\vX`} 的纵向力，推车或者刹车。一块接地面一共只有 {m`\vmu\vW`}，两个方向按勾股定理合成（<R eq="tyre/circle" />），留给侧向的是 {m`\sqrt{(\vmu\vW)^2-\vX^2}`}，除以 {m`\vW`}：</Step>
        <Eq id="chore" />
        <p>这次反过来：活是固定的，{m`\vW`} 越大越不当回事，<strong>轻的一头先滑</strong>。匀速过弯时后轮要推着车走，钢板推到前面，后轴变轻，推同样大的力更吃紧，车就往转向过度走。弯越慢，后轮推车越吃紧，这一份越大。</p>
        <p>三句话合起来，就是配重前后挪的全部道理：</p>
        <ul>
          <li>橡胶越压越不划算：重的一头先滑；</li>
          <li>有一份固定的帮忙（下压力）：重的一头先滑，弯越快越明显；</li>
          <li>有一份固定的活（推车、刹车）：轻的一头先滑。</li>
        </ul>
        <table className="values"><caption>后两条在三个弯里各有多大：100 kg 从最后推到最前，平衡变几个百分点。打开的次序和<R fig="rest" /> 一样</caption><thead><tr><th scope="col">弯</th><th scope="col">活：推车和差速器</th><th scope="col">帮忙：下压力</th></tr></thead><tbody>
          <tr><th scope="row">慢弯</th><td><V id="choreSlow" /></td><td><V id="airSlow" /></td></tr>
          <tr><th scope="row">中速弯</th><td><V id="choreMid" /></td><td><V id="airMid" /></td></tr>
          <tr><th scope="row">快弯</th><td><V id="choreFast" /></td><td><V id="airFast" /></td></tr>
        </tbody></table>
        <p>慢弯里活最重，帮忙又最小，几份抵消得差不多，所以慢弯说不准。照实验室的放法，从最后往前推，车先是越来越推头，过了“前 30”又往回掉一点。把<P id="diff" />的差速器关掉就一路上升，没有这个拐点，可见是后轴变轻以后，两个后轮怎么分推力变了。</p>
      </Sec>

      <Sec title="车头转起来有多难">
        <p>到这里算的都是弯中：车头转动的快慢不变。入弯的时候，车头要从不转变成转；出弯的时候，要从转变成不转。推一个东西走，质量越大越难；让它转起来，难不难还要看质量离转轴多远。整车绕竖直轴转的那个“难”，叫<strong>横摆惯量</strong> {m`\vIz = \sum m_i r_i^2`}，{m`r_i`} 是每一小块离重心的水平距离。</p>
        <p>一辆车有几千个零件，没法一个个加。先估一个：</p>
        <Step kind="fit">把整车换成两团质量，一团在前轴，一团在后轴，重量和两个秤的读数一样。前面 {m`\vm\vlr/\vL`} 离重心 {m`\vlf`}，后面 {m`\vm\vlf/\vL`} 离重心 {m`\vlr`}，加起来是 {m`\vm\vlf\vlr(\vlf+\vlr)/\vL = \vm\vlf\vlr`}。真车有的质量在两轴中间，有的伸到两轴外面，一减一加，实测的双门后驱车是这个数的 0.94 到 1.24 倍。把倍数记作 {m`\vkap`}：</Step>
        <Eq id="lumps" />
        <p>这辆车取 {m`\vkap = ${q("lump")}`}，{m`\vIz = ${q("yaw")}`}，两团质量给的是 <V id="two" />。<strong>这是估计，没有 GT3 的实测。</strong>赛车拆了内饰，发动机也靠后，所以取了偏低的一头。合理的范围大约是上下一成多，下面跟 {m`\vIz`} 成正比的数也就有同样大的出入。</p>
        <Step kind="derive">再装上配重。重心先朝它挪了 {m`\vdx`}，原来的车现在绕着自己重心外面 {m`\vdx`} 的地方转，要多 {m`\vm\vdx^2`}；钢板离新的重心 {m`\vxb-\vdx`}，自己是 {m`\vmb(\vxb-\vdx)^2`}。代入 <R eq="place" />，{m`\vxb-\vdx = \vm\vxb/(\vm+\vmb)`}：</Step>
        {d`\vm\,\frac{\vmb^2\vxb^2}{(\vm+\vmb)^2}+\vmb\,\frac{\vm^2\vxb^2}{(\vm+\vmb)^2} \qquad= \frac{\vm\,\vmb}{\vm+\vmb}\,\vxb^2`}
        <Eq id="parallel" />
        <Figure id="lumps" note="先把整车换成两团质量，重量和两根轴一样，重心也在同一处。装上配重以后，原来的车和配重都绕新的重心转。"><Lumps /></Figure>
        <Checks>
          <li>单位：{m`\mathrm{kg\cdot m^2}`}。{m`\vxb=0`} 时一点不加：<strong>放在重心正下方的公斤，车头感觉不到。</strong></li>
          <li>{m`\vmb`} 远小于 {m`\vm`} 时就是 {m`\vmb\vxb^2`}，和一个小球绕固定轴转一样。</li>
          <li>往前往后都是平方，所以都变大。100 kg 推到最前多 <V id="carPart" />，也就是多 <V id="yawMore" />。</li>
        </Checks>
        <Step kind="derive">转起来要力矩，力矩只能由轮胎出。前轴多出 {m`\vdF`}，后轴少出 {m`\vdF`}，合力不变，车还是走原来的弯；力矩多了 {m`\vdF\,\vlf+\vdF\,\vlr = \vdF\,\vL`}，它等于 {m`\vIz\vdom`}：</Step>
        <Eq id="turn" />
        <p>弯中 {m`\vdom=0`}，这份力是零。入弯时前轴多出，更容易推头；出弯时 {m`\vdom`} 是负的，轮到后轴多出，更容易甩尾，也就是转向过度。</p>
        <Step kind="approx">占多大？车头转动的快慢是 {m`\vv/\vR`}。从直行到方向打到底，车走了 {m`\vst`}，花了 {m`\vst/\vv`} 秒，所以平均 {m`\vdom \approx \vv^2/(\vR\vst) = \vn\vg/\vst`}。前轴平时要出 {m`\vFf = \vn\vm\vg\,\vlr/\vL`}。相除，把<R eq="lumps" /> 代进去，车速、质量、{m`\vlr`} 全部约掉：</Step>
        <Eq id="ratio" />
        <p>只剩两个长度的比：<strong>重心到前轴有多远，比方向打到底要走多远。</strong>中速弯要走 39 m 才打到底，前轴平均多出 <V id="rMid" />。后轴同样少 {m`\vkap\vlr/\vst`}，所以平衡一共挪 {m`\vkap\vL/\vst`} 左右。拿它和完整计算比，那边是单独关掉这一项，看入弯的平衡差多少：</p>
        <table className="values"><caption>为了让车头转起来，入弯的平衡往转向不足挪几个百分点</caption><thead><tr><th scope="col">弯</th><th scope="col">式子</th><th scope="col">完整计算</th></tr></thead><tbody>
          <tr><th scope="row">慢弯</th><td><V id="bSlow" /></td><td><V id="ySlow" /></td></tr>
          <tr><th scope="row">中速弯</th><td><V id="bMid" /></td><td><V id="yMid" /></td></tr>
          <tr><th scope="row">快弯</th><td><V id="bFast" /></td><td><V id="yFast" /></td></tr>
        </tbody></table>
        <p>越急的弯越大，两边都这么说。出弯时方向反过来，中速弯是 <V id="yExit" /> 点。式子说的是整段的平均，完整计算是边刹车边转的某一刻，所以只该比大小和方向。</p>
        <Experiment id="turn" code={TURN} ask="两辆车都多带 100 kg，前后重量也一样。一辆把钢板集中在重心下面，一辆拆成两半，一前一后。弯中谁先滑？" options={["集中的那辆", "拆开的那辆", "弯中一模一样"]} right={2}
          task={<>两半各 50 kg，各离重心多远，横摆惯量才会比原来的 2400 多一成？算出来，再想想车上有没有这个地方。</>}
          why={<><p>要 <V id="apart" />，而前轴离重心只有 <V id="lf" />：得挂到前轮的前面去，车上没有这个地方。</p><p>弯中两辆车一模一样，因为总重、前后比例、重心高都一样，车头转动也没有变快变慢。区别只在入弯和出弯，而且不大：100 kg 从正中推到最前，单单横摆惯量这一项，就算是最急的慢弯，入弯也只多 <V id="iSlow" /> 点。车头转不转得动是大事，但大头在车自己身上，不在这 100 kg 上。</p></>}>
          <Turn />
        </Experiment>
        <p>GT7 只有一个位置滑块，拆不成两半。这里拆开，是为了把“前后怎么分”和“离中间多远”两件事分开看。</p>
      </Sec>

      <Sec title="入弯为什么会反过来">
        <p>去看实验室的转向特性表：</p>
        <table className="values"><caption>中速弯的平衡，带 100 kg，正数是转向不足</caption><thead><tr><th scope="col">配重放在</th><th scope="col">弯中</th><th scope="col">入弯</th></tr></thead><tbody>
          <tr><th scope="row">最前</th><td><V id="foreMid" /></td><td><V id="foreIn" /></td></tr>
          <tr><th scope="row">最后</th><td><V id="aftMid" /></td><td><V id="aftIn" /></td></tr>
        </tbody></table>
        <p>弯中那一列和上面说的一样，放在前面更偏向推头。入弯那一列反了：放在后面，反而更推头。</p>
        <p>横摆惯量解释不了，它往前往后都一样。答案是刚才的第三条。入弯时还踩着刹车，前轮要出全部刹车力的 <V id="split" />，这个比例由刹车系统定死，不会因为你挪了钢板就跟着变。钢板推到后面，前轴变轻，活却没有少，于是轻的一头先不够用。</p>
        <p>这个解释可以检验：让刹车的比例跟着前轴的重量占比挪同样多个点。这样一来，入弯时放最前和放最后的差别只剩 <V id="inGapB" /> 个点。（慢弯不会全消掉，快弯会消过头，因为该挪几个点每个弯不同。）所以<strong>挪了配重，刹车平衡也该跟着往同一边挪一点</strong>。</p>
      </Sec>

      <Sec title="为什么做成一摞小钢板">
        <p>真的 GT3 就是这样做的。国际汽联的 GT3 技术规则（附录 J <a href="https://www.fia.com/sites/default/files/257a_2024.pdf">第 257A 条</a>，2024 年版）规定，用来限制快车的配重由一样大的金属板叠起来，每块 250 × 180 mm，用五颗 M12 螺栓拧进一个专门的盒子；要用工具才能拆，开起来以后不许移动。每一条都能从前面找到理由。</p>
        <p><strong>为什么在底板上。</strong>放低是白送的。GT3 的盒子装在哪里，车厂报批时就定了，车队不能随便挪；早一些的车装在副驾驶的位置，低，也离重心不远。</p>
        <p><strong>为什么要用密的材料。</strong>这样一块板，钢的 10 kg 厚 <V id="one" />。叠到 100 kg，这一摞自己的重心就离底面 <V id="midS" />，再加上底板离地的高度，已经超过 <V id="even" /> 的分界。换成钨，这一摞矮一半还多，重心离底面只有 <V id="midW" />。钨贵得多，买的就是这几厘米。摊开铺在底板上，钢也够低，只是要有那么大一块空地方。</p>
        <p><strong>为什么分成很多块。</strong>规则每次加减的通常只是几公斤到几十公斤，一块一块加才凑得准。每块一个人搬得动，也方便检查。</p>
        <p><strong>为什么要用那么粗的螺栓。</strong>100 kg 在中速弯的极限，侧面就要 <V id="shove" /> 才拉得住，撞车时还要大很多倍。松开的钢板会在车里乱飞，而且一动，前面算的四个数就全变了。</p>
      </Sec>

      <Sec title="坐进 GT7 里怎么用">
        <ul>
          <li><strong>没有要求，就不加。</strong>放在哪里都比不加慢，直道的亏一点也要不回来。</li>
          <li><strong>必须加，先放在正中附近。</strong>前后比例不动，横摆惯量也不加。</li>
          <li><strong>再按弯中的感觉挪。</strong>车尾先滑，往前放；车头推，往后放。弯越快越灵，快弯里 100 kg 从头推到尾有 <V id="fullFast" /> 点；慢弯里又小又说不准，别指望它。</li>
          <li><strong>挪了以后看入弯。</strong>往后放，入弯会更推头，刹车平衡跟着往后挪一点；往前放则往前挪。</li>
          <li><strong>连续急弯多的赛道</strong>，少往两头推。车头要不停地转过来、转回去。</li>
        </ul>
        <p>不要为了平衡去加配重。这辆车弯中有一点转向过度，加 200 kg 推到最前，正好调到中性，极限却从 <V id="lim0" /> 掉到 <V id="lim200" /> g。同一个弯，只动两根防倾杆也调得到中性，一公斤都不用加。</p>
        <p>每辆车能加多少、能推多远不同，2026 年 10 月的 1.72 版以后还可能受限。实验室里推到头离轴距正中 <V id="reach" />，是假设；真的更远，前后挪的作用按比例变大，横摆惯量按平方变大。GT7 比赛常按性能分（PP）限制，加配重怎么改变性能分，这里没有核对，以游戏里显示的为准。</p>
      </Sec>

      <Sec title="带走一条规则">
        <p>改了一根轴的重量，不要问“它压得更重了，会怎样”，要问<strong>“哪些力没有跟着重量一起变”</strong>。帮忙的没跟上，重的一头吃亏；活没跟着减，轻的一头吃亏。</p>
        <p><strong>还欠着的。</strong>没算的有两件。一是装配重以后弹簧也被多压下去一点，车身变低，下压力会跟着变，实验室没有算，默认重新调回了原来的高度。二是入弯这一段，这里只比了某一刻要多大的力。车头从不转到转，中间到底怎么过去，花多少时间，要把 {m`\vIz`} 真正放进随时间变化的方程里，<P id="transient" />再算。</p>
      </Sec>
    </>
  );
}
