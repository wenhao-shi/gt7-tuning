import { codeOf } from "../../kit/code.ts" with { type: "macro" };
import { kit } from "../../kit/kit.tsx";
import { Aside, Checks, Sec, Step } from "../../kit/Prose.tsx";
import { Cars, Coil, Hertz, Lean, Pair } from "./figures.tsx";

const { m, d, q, V, Eq, R, P, Figure, Experiment } = kit("spring");

/** 每个实验背后正在跑的代码 */
const HERTZ = codeOf("learn/chapters/spring/rates.ts", "coilRate", "toWheel", "hertz"), PAIR = codeOf("learn/chapters/spring/rates.ts", "withTyre", "rollPerG", "extra");

export default function Spring() {
  return (
    <>
      <p className="lead"><P id="arb" />把弹簧当成现成的：前面每个车轮 <V id="kwF" />，抵抗侧倾的本事大半在它手里。那就去 GT7 里把它调软一点。可是菜单上没有 N/mm，只有一个以 Hz 为单位的数，叫自然频率。</p>
      <p>弹簧明明是一根钢丝，为什么让人调的是“每秒几次”？弄清楚这件事，才知道改这个数会把车带到哪里。这一页还要还两笔账：<P id="arb" />算 {m`\vlam`} 时，当作轮胎压不扁，也当作车身歪了以后重心还在原地。</p>

      <Sec title="把车身压一下，再放开">
        <p>只看车的一角：一块车身压在一根弹簧上。先写下假设：</p>
        <ul>
          <li>车身只上下动，四个角互不影响；</li>
          <li>轮胎先当作压不扁，后面再加回来；</li>
          <li>没有东西让它停下来。真车靠<strong>减振器</strong>，它决定晃多久，几乎不改变晃多快。</li>
        </ul>
        <p>{m`\vms`} 是压在弹簧上的那一角车身，叫<strong>簧上质量</strong>。车轮、刹车这些跟着路面走的不算，每个车轮按 45 kg 扣掉（假设）。{m`\vkw`} 沿用<P id="arb" />的意思：车轮相对车身每抬一米，要多大的力。</p>
        <Step kind="derive">停着的时候，弹簧的力正好托住重量。车身离开这个位置 {m`\vz`}，弹簧就多出 {m`-\vkw\vz`} 的力，重量没有变。所以牛顿第二定律里只剩多出来的这一份：</Step>
        <Eq id="motion" />
        <Step kind="derive">这是简谐运动。代入 {m`\vz = \cos(2\pi\vfq t)`}，两次求导得到 {m`-(2\pi\vfq)^2\vz`}，所以 {m`(2\pi\vfq)^2 = \vkw/\vms`}：</Step>
        <Eq id="freq" />
        <Checks>
          <li>单位：{m`\mathrm{(N/m)/kg = 1/s^2}`}，开方是 {m`\mathrm{1/s}`}，就是 Hz。</li>
          <li>弹簧硬四倍，才快一倍。</li>
          <li>这辆车前面一角 {m`\vms = ${q("msF")}`}，算出来 <V id="hzF" />；后面 <V id="hzR" />。和实验室显示的一样。</li>
        </Checks>
      </Sec>

      <Sec title="为什么调的是频率">
        <p>路和车手给车的，是坎有多高、刹车有几个 g、弯有几个 g。这些都是位移和加速度，不是力。要多大的力，得看车有多重；车重一倍，弹簧也硬一倍，动起来就一模一样。</p>
        <Step kind="derive">写出来看。先看上下方向，比如冲过坡底：车身有一个竖直的加速度，弹簧上多压的力就是 {m`\vms`} 乘这个加速度。它每有 1 g，车身在弹簧上移动 {m`\vms\vg/\vkw`}。用 <R eq="freq" /> 换掉 {m`\vkw/\vms`}，质量就消失了：</Step>
        <Eq id="sag" />
        <Step kind="derive">刹车的加速度是往后的，压到前弹簧上的力要换一个算法。减速 1 g，地面往后拉 {m`\vm\vg`}，重心比地面高 {m`\vh`}，车身就受到往前翻的力矩 {m`\vm\vg\vh`}。顶住它，靠前轴多压、后轴少压，两根轴相隔 {m`\vL`}，所以前轴多压 {m`\vm\vg\vh/\vL`}，每个前轮一半。前弹簧让车头沉下去</Step>
        {d`\frac{\vm\vg\vh}{2\vL}\cdot\frac{1}{\vkw} = \frac{\vm}{\vms}\cdot\frac{\vh}{2\vL}\;\vzg`}
        <p>前面多了一个倍数，可是里面没有车重：车重一倍，{m`\vm`} 和 {m`\vms`} 一起重一倍，比值不变；{m`\vh/\vL`} 只看车的形状。</p>
        <p>这辆车前面 <V id="hzF" />，竖直每 1 g 移动 <V id="sagF" />；刹车的倍数是 <V id="brake" />，所以刹 1 g，前弹簧让车头沉 <V id="brakeSag" />。别的车只要形状、前后配重和频率都一样，不管多重，都是这两个数。反过来，只说“<V id="kwF" />”，你没法知道车会动多少：</p>
        <Figure id="cars" note="三角轻重不同的车身，压一下再放开。弹簧一样硬，越重晃得越慢；频率一样，三条线重合成一条。"><Cars /></Figure>
        <p>所以<strong>刚度说的是零件，频率说的是车会怎么动</strong>。GT7 有几百辆车，轻的不到一吨，重的超过两吨，用频率才能放在一起比：一般公路车是一点几 Hz，赛车三到五 Hz。</p>
        <p>有一样东西例外：空气往下压的力不随车重变。下压力大的车要更高的频率，不是因为它重，是因为空气压得狠。</p>
      </Sec>

      <Sec title="弹簧是一根盘起来的扭杆">
        <p>频率要靠零件做出来。弹簧压短的时候，钢丝里面发生了什么？</p>
        <Coil note={{ ring: <>拧的角度画得比真的大十倍。车停着时，这一圈实际只拧过 <V id="twist" />。</>, bar: <>蓝色虚线：没拧时的一条直线。白线：同一条线，拧了以后。角度画大了三十倍，车停着时实际只拧 <V id="twist" />。</> }}>{{
          spring: <p>弹簧套在减振器外面，两头的力 {m`\vFs`} 沿着中线压它。钢丝粗 {m`\vdw`}，一圈的平均直径是 {m`\vDm`}，一共有 {m`\vZ`} 圈能动。</p>,
          ring: <p>取出一圈。从钢丝两头各画一条想象的胳膊，伸到中线上，长 {m`\vDm/2`}，力就作用在胳膊的尖端。钢丝上不管哪一处，到中线的距离都是 {m`\vDm/2`}，所以<strong>处处受着同样大的扭矩</strong> {m`\vFs\vDm/2`}。钢丝被拧，两头就靠近了。</p>,
          bar: <p>把这一圈拉直，就是一根两头带胳膊的杆，和<P id="arb" />的那根一样：力推胳膊，杆被拧。钢丝表面的白线原来和蓝色虚线重合，拧了以后就斜过去了。<strong>弹簧就是一根盘起来省地方的扭杆。</strong></p>,
        }}</Coil>
        <Step kind="derive">接下来直接用 <R eq="arb/torsion" />。实心的钢丝没有内径，{m`\vJ = \pi\vdw^4/32`}。钢丝一共长 {m`\pi\vDm\vZ`}（一圈一圈接近水平，斜的那一点不计），扭矩 {m`\vFs\vDm/2`} 让它一共拧过</Step>
        {d`\vpsi = \frac{\vFs\vDm/2}{\vGs\vJ}\cdot\pi\vDm\vZ = \frac{16\,\vFs\,\vDm^2\,\vZ}{\vGs\,\vdw^4}`}
        <Step kind="derive">每一小段钢丝拧过 {m`\mathrm d\vpsi`}，就把后面整截弹簧绕着自己转一点，中线上的那一点因此移动 {m`\tfrac{\vDm}2\,\mathrm d\vpsi`}，方向沿着中线。全部加起来，弹簧缩短 {m`\vxs = \tfrac{\vDm}2\vpsi`}：</Step>
        <Eq id="coil" />
        <p>钢丝同时还受一点剪切，弯着的内侧也比外侧短，这里都没有算。一般的弹簧，这样算出的刚度只差百分之几。</p>
        <Checks>
          <li>单位：{m`\mathrm{(N/m^2)\cdot m^4/m^3 = N/m}`}。</li>
          <li>圈数多一倍，软一半，因为钢丝长了一倍。</li>
          <li>钢丝直径是四次方。后弹簧 <V id="ksR" />，钢丝 <V id="wireR" />；前弹簧硬 <V id="stiffer" /> 倍，钢丝只粗 <V id="thicker" />。</li>
        </Checks>
        <p><strong>为什么做成这个尺寸。</strong>弹簧要套在减振器外面，内径就由减振器定了，这里是 <V id="inner" />，圈不能再小。材料也没得选，各种钢的 {m`\vGs`} 差不多。剩下能改的是钢丝粗细和圈数。</p>
        <p>圈数是在重量和结实之间取舍。同样的刚度，后弹簧只绕四圈，一根 <V id="fewKg" />，可是每一圈要拧得更多，开到极限时钢丝表面的剪应力有 <V id="few" />；绕八圈是 <V id="nowKg" />、<V id="now" />；绕十二圈降到 <V id="many" />，却重到 <V id="manyKg" />。做弹簧的钢到几百兆帕就要小心，所以取中间。圈数定了，<strong>换一根更硬的弹簧，换的就是更粗的钢丝。</strong></p>
        <p>内径和圈数都是假设的。它们只改变钢丝要多粗，不改变下面任何一个结论，因为车只认得最后的刚度。</p>
      </Sec>

      <Sec title="从弹簧到车轮">
        <p>弹簧也不在车轮上。它的下端装在下摆臂中间，车轮走 {m`\vi`}，弹簧只走 1。{m`\vi`} 叫<strong>运动比</strong>，由实验室的连杆几何算出来是 <V id="i" />。</p>
        <Step kind="derive">力做的功在两头相等，所以走得少的那一头力大：弹簧处的力是车轮处的 {m`\vi`} 倍。车轮抬 {m`\vz`}，弹簧压 {m`\vz/\vi`}，出力 {m`\vks\vz/\vi`}，到车轮处又除以一次 {m`\vi`}：</Step>
        <Eq id="wheel" />
        <p>除了两次，和防倾杆的 {m`\ve`} 出现两次是同一个道理。{m`\vi^2 = ${q("i2")}`}，所以前弹簧自己是 <V id="ksF" />，到车轮处只剩 <V id="kwF" />。这就是<P id="arb" />里那个现成的数。</p>
        <Checks>
          <li>弹簧直接装在车轮上，{m`\vi = 1`}，什么也不少。</li>
          <li>两辆车的弹簧刚度就算一样，装的位置不同，效果也不同。又一个不拿 N/mm 来比的理由。</li>
        </Checks>
        <Experiment id="hertz" code={HERTZ} ask={<>要过一条颠簸的赛道，想把前轴从 <V id="hzF" /> 降到 <V id="goal" />，大约低两成。弹簧要软多少？</>} options={["一成左右", "两成左右", "三成半左右"]} right={2}
          task={<>原来的前弹簧是 <V id="ksF" />。算出降到 <V id="goal" /> 要用多硬的弹簧。算完把滑块拖过去核对：红线在一秒里应当正好晃三个来回。</>}
          why={<><p>{m`\vfq`} 正比于 {m`\sqrt{\vks}`}，质量和运动比都没变，所以刚度要乘 {m`(${q("goal")}/${q("hzF")})^2 = ${q("square")}`}，得到 <V id="goalK" />。最接近的一档是 <V id="softK" />。</p><p>反过来看钢丝：刚度要降三成半，钢丝只细一成多。四次方和平方根合在一起，零件上很小的差别就是车上很明显的差别。</p><p>这根弹簧会带到后面的实验。它让车头软了，也就动了 {m`\vlam`}。</p></>}>
          <Hertz />
        </Experiment>
      </Sec>

      <Sec title="看着两个赫兹，就知道 λ 偏哪边">
        <Step kind="approx">先不管防倾杆和轮胎，也不扣车轮的重量。由 <R eq="arb/springRoll" />，侧倾刚度正比于 {m`\vkw`}；由 <R eq="freq" />，{m`\vkw`} 正比于压着的重量乘频率的平方。代进 <R eq="arb/share" />，轮距和常数都约掉：</Step>
        <Eq id="split" />
        <Checks>
          <li>前后频率一样，{m`\vlam`} 就等于前轴占的重量，和车有多重、弹簧多粗都无关。</li>
          <li>参考车代进去是 <V id="splitHz" />，和<P id="arb" />用刚度算的 <V id="arb/springOnly" /> 几乎一样。</li>
        </Checks>
        <p>换一辆没见过的车试试：前轴压着六成重量，菜单上写着前 2.2、后 2.6 Hz。后面看着硬得多，可是 {m`\vlam`} 是 <V id="other" />，因为车头重。把后面加到 2.9 Hz，{m`\vlam`} 就掉到 <V id="otherUp" />。平方让一点点赫兹也很有分量。</p>
      </Sec>

      <Sec title="轮胎也是一根弹簧">
        <p>现在还第一笔账。充了气的轮胎，压上去也会扁。这辆车的一条轮胎，刚度是 {m`\vkt = ${q("kt")}`}，只比前悬挂硬一倍。这个数是从倍耐力公布的 GT3 轮胎数据推断的。</p>
        <Step kind="derive">轮胎垫在车轮和地面之间，左右各一条，和 <R eq="arb/springRoll" /> 里的两根弹簧摆法一样，所以它自己的侧倾刚度是 {m`\vKt = \tfrac12\vkt\vT^2`}。扳正车身的力矩从地面传上来，先穿过轮胎，再穿过弹簧和防倾杆，大小不变，歪的角度相加。这就是串联，和防倾杆的管子、胳膊一样，柔度相加：</Step>
        <Eq id="tyre" />
        <p>{m`\vKt = ${q("Kt")}`} kN·m/rad，前后一样。前轴从 <V id="KF" /> 降到 <V id="KxF" />，只剩 <V id="leftF" />；后轴从 <V id="KR" /> 降到 <V id="KxR" />，还剩 <V id="leftR" />。<strong>越硬的悬挂，被轮胎吃掉的越多。</strong>前后因此被拉近，{m`\vlam`} 从 <V id="arb/lam" /> 变成 <V id="lamX" />，小模型的平衡从 <V id="arb/B" /> 变成 <V id="squash" />。</p>
        <Checks>
          <li>轮胎压不扁，{m`\vKt\to\infty`}，回到原来的 {m`\vKs+\vKb`}。</li>
          <li>悬挂焊死，剩下的就是 {m`\vKt`}。再硬的弹簧也越不过它，而前后轮胎一样，{m`\vlam`} 会被拉向一半。</li>
          <li>频率也会低一些。GT7 没有说它的赫兹算不算轮胎；实验室和这一页都不算。比较前后、比较改前改后时，影响不大。</li>
        </Checks>
      </Sec>

      <Sec title="重心跟着歪出去">
        <p>第二笔账。侧向力把车身推歪，重心也跟着往弯外移，重力就多出一个力矩，把它再掀过去一点。</p>
        <Figure id="lean" note="蓝色是车身直立时，红色是歪了以后。轮胎这一段和弹簧这一段，歪的角度相加。重心移出去 hφ，重力就有了力臂。"><Lean /></Figure>
        <Step kind="derive">绕地面上车的中线取力矩（<P id="arb" />已经假设侧向力在地面的高度传给车身）。把车身掀歪的有两份：侧向力的 {m`\vn\,\vm\vg\,\vh`}，和重力的 {m`\vm\vg\cdot\vh\vph`}（角度很小，{m`\sin\vph\approx\vph`}）。扳回来的是两根轴的 {m`(\vKxf+\vKxr)\vph`}。两边相等，解出 {m`\vph`}：</Step>
        <Eq id="lean" />
        <Step kind="derive">车轮要顶住的也是这两份力矩，所以在 <R eq="whole/transfer" /> 里，{m`\vn`} 要换成 {m`\vn+\vph`}。代入上式：</Step>
        <Eq id="moved" />
        <p>这辆车的 {m`\vm\vg\vh = ${q("lift")}`}，两根轴一共 <V id="sumX" /> kN·m/rad，差得很远。所以 1 g 只歪 <V id="roll1" />，要搬的载荷只多 <V id="extra" />，平衡只动 <V id="leanBy" /> 点，到 <V id="B" />。{m`\vlam`} 不变，因为两根轴歪的是同一个角。</p>
        <p>什么车不能这样放过去？只算弹簧，把 <R eq="freq" /> 代进 <R eq="arb/springRoll" />，质量又消掉了：</p>
        {d`\frac{\vm\vg\vh}{\vKf+\vKr} \approx \frac{4\,\vg\,\vh}{(2\pi\vfq\,\vT)^2}`}
        <p>只剩重心高、轮距和频率。参考车是 <V id="leanRef" />。一辆重心 0.7 米、轮距 1.6 米、1.3 Hz 的 SUV 是 <V id="leanSuv" />：<strong>又高又窄又软的车，歪出去这一份才要紧。</strong></p>
        <Checks>
          <li>{m`\vh\to0`}：不歪，也不多搬。</li>
          <li>弹簧无限硬：{m`\vph\to0`}，回到 <R eq="whole/transfer" />。</li>
          <li>{m`\vKxf+\vKxr`} 小到等于 {m`\vm\vg\vh`}：分母为零，车停着自己就会倒。</li>
        </Checks>
      </Sec>

      <Sec title="放软了前弹簧，拿什么补">
        <p>两笔账都进了小模型。现在接着<R fig="hertz" />：为了颠簸的路面，前弹簧换成了 <V id="softK" />。平衡会怎样？</p>
        <Experiment id="pair" code={PAIR} ask="只把前弹簧放软，别的都不动。车会往哪边变？" options={["更容易推头", "更容易甩尾", "几乎不变"]} right={1}
          task={<>前弹簧放在 <V id="softK" />，后弹簧不动。只用前防倾杆，让平衡回到原来的地方，它的侧倾刚度 {m`\vKb`} 要有多大？图里有你要的数。</>}
          why={<>
            <p>前面软了，前轴分走的从 <V id="lamX" /> 降到 <V id="softLam" />，后轴多分，小模型从 <V id="B" /> 变成 <V id="softB" />，往甩尾走。</p>
            <p>要回去，不用重新算串联和平衡：后轴没有动，前轴的 {m`\vKs+\vKb`} 和原来一样就行。弹簧从 <V id="KsF" /> 掉到 <V id="KsSoft" />，杆从 <V id="KbF" /> 加到 <V id="need" />。最硬的 D6 是 <V id="KbHard" />，刚好够，小模型回到 <V id="fixB" />。</p>
            <p>实验室的完整计算同意吗？弯中的平衡，和最多几个 g：</p>
            <table className="values"><thead><tr><th scope="col">设定</th><th scope="col">慢弯 20 m</th><th scope="col">中速弯 55 m</th><th scope="col">快弯 130 m</th></tr></thead><tbody>
              <tr><th scope="row">原始</th><td><V id="a20" />，<V id="la20" /> g</td><td><V id="a55" />，<V id="la55" /> g</td><td><V id="a130" />，<V id="la130" /> g</td></tr>
              <tr><th scope="row">只放软前弹簧</th><td><V id="b20" />，<V id="lb20" /> g</td><td><V id="b55" />，<V id="lb55" /> g</td><td><V id="b130" />，<V id="lb130" /> g</td></tr>
              <tr><th scope="row">再把前杆拧到 D6</th><td><V id="c20" />，<V id="lc20" /> g</td><td><V id="c55" />，<V id="lc55" /> g</td><td><V id="c130" />，<V id="lc130" /> g</td></tr>
            </tbody></table>
            <p>慢弯和中速弯都补回来了。快弯还差一点，而且弯越快差得越多：前弹簧软，车头被空气压得更低，前面的下压力就多分到一些。这一份是平着往下压出来的，防倾杆管不着。把下压力关掉再算，两行就几乎一样了。</p>
          </>}>
          <Pair />
        </Experiment>
      </Sec>

      <Sec title="弹簧能做、防倾杆做不到的">
        <p>左右一起动的时候，防倾杆不出力，全靠弹簧。只换前弹簧，完整计算给出：</p>
        <table className="values"><thead><tr><th scope="col">前弹簧</th><th scope="col"><V id="kLow" /></th><th scope="col"><V id="ksF" /></th><th scope="col"><V id="kHigh" /></th></tr></thead><tbody>
          <tr><th scope="row">频率</th><td><V id="hzLow" /></td><td><V id="hzF" /></td><td><V id="hzHigh" /></td></tr>
          <tr><th scope="row">200 km/h，空气把车头压低</th><td><V id="sinkLow" /></td><td><V id="sinkNow" /></td><td><V id="sinkHigh" /></td></tr>
          <tr><th scope="row">刹车 1 g，车头沉下去</th><td><V id="diveLow" /></td><td><V id="diveNow" /></td><td><V id="diveHigh" /></td></tr>
          <tr><th scope="row">粗糙路面，前轮压地的力<wbr />上下波动</th><td><V id="shakeLow" /></td><td><V id="shakeNow" /></td><td><V id="shakeHigh" /></td></tr>
        </tbody></table>
        <p>刹车那一行可以和前面对上：前弹簧 <V id="ksF" /> 时，弹簧让车头沉 <V id="brakeSag" />，剩下的 <V id="brakeTyre" /> 是轮胎压扁的。</p>
        <p>中间两行说：想让车身稳稳地停在一个高度，要硬。最后一行说：想让车轮贴着路，要软。没有人一味装最硬的弹簧，原因就在最后一行。压得忽重忽轻，和左右压得不一样重是同一种亏：<R eq="whole/grip" /> 是往下弯的，平均下来总要落在曲线下面。亏多少，这个小模型说不准，只能取方向。</p>
        <p>反过来，防倾杆能做而弹簧做不到的，是<strong>改平衡而不动上面这几行</strong>。改平衡的力气，弹簧更大：两根弹簧能把小模型的平衡从 <V id="springLow" /> 拉到 <V id="springHigh" />，两根杆只有 <V id="barLow" /> 到 <V id="barHigh" />。所以分工很自然：<strong>弹簧先定车身怎么动，杆再把平衡找回来。</strong></p>
        <Aside title="旁证：要多软才算太软">
          <p>放软的一头，拦住你的不是平衡，是高度。弹簧越软，车头沉得越多，底板会擦地；悬挂里还有一块缓冲块，压到它以后，刚度突然变大，前面的式子就都不算数了。这辆车的默认设定过弯碰不到它。</p>
        </Aside>
      </Sec>

      <Sec title="坐进 GT7 里怎么用">
        <ul>
          <li><strong>先定高低，看路。</strong>颠簸、要压路肩，前后一起降；路面平、车速高、下压力大，前后一起升。按同样的比例动，平衡几乎不变，变的是车身动多少：前后都硬两成多，每 1 g 从歪 <V id="roll1" /> 减到 <V id="bothRoll" />。</li>
          <li><strong>再定前后之差，看平衡。</strong>推头，前面降一点，或者后面升一点；甩尾，反过来。代价是上一张表里的那几行也跟着变。</li>
          <li><strong>最后用防倾杆收尾。</strong>弹簧动完，平衡差的那一点交给杆，见<R fig="pair" />。</li>
        </ul>
        <p><strong>什么时候不灵。</strong>同一个改动，快弯和慢弯要的可能正相反。前弹簧放软，这辆车慢弯变快，快弯却变慢：慢弯原来是前轴先用满，软一点正好帮它；快弯原来就是后轴先用满，再让后轴多分，只会更糟。所以先看清楚时间丢在哪一种弯。往另一头走也有尽头：前弹簧加到最硬，慢弯的平衡只从 <V id="a20" /> 变到 <V id="slowHard" />。</p>
        <p>GT7 没有公布每辆车的弹簧刚度、运动比，也没有说清楚它的赫兹怎么算，菜单上的叫法我们还没有在游戏里核对。所以这里的百分数只属于参考车，方向和“按平方算”可以带走。</p>
      </Sec>

      <Sec title="带走一条规则">
        <p><strong>前后按同样的比例改，改的是车身动多少；只改一头，改的是哪一头先滑。</strong>因为车身动多少，看两头加起来有多硬；载荷怎么分，只看两头的比。</p>
        <p><strong>还欠着的。</strong>从一根钢丝开始，现在能算出车身动多少、歪多少、前后各分多少载荷，并且和只打开这两件事的完整计算对得上，相差不到 0.1 个点。但小模型说 <V id="B" />，完整计算是 <V id="a55" />，还差得远。</p>
        <p>最近的一笔就在悬挂里。这一页一直假设侧向力在地面的高度传给车身，全部载荷转移都要经过弹簧、防倾杆和轮胎。可是把车轮连到车身的那几根摆臂是硬的，它们会不会绕过弹簧，直接传走一份？车身歪多少，也要等算过这一份才准。</p>
        <p>另外两笔记在这里：车身歪了，轮子也跟着歪，轮胎抓地会变，<P id="camber" />来算；车身晃起来以后多久停下，由减振器管，<P id="damper" />来讲。</p>
      </Sec>
    </>
  );
}
