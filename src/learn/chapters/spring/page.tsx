import { codeOf } from "../../kit/code.ts" with { type: "macro" };
import { kit } from "../../kit/kit.tsx";
import { Aside, Checks, Step } from "../../kit/Prose.tsx";
import { Agree, Cars, Coil, Corner, Hertz, HertzKnob, HertzReads, Jobs, Lean, Pair, PairKnobs, PairReads, Sag, Split, Turns, Tyre, Use, Wheel, Wire } from "./figures.tsx";

const { m, d, q, V, Eq, R, P, Again, Beside, Block, Explore } = kit("spring");

/** 每个实验背后正在跑的代码 */
const HERTZ = codeOf("learn/chapters/spring/rates.ts", "coilRate", "toWheel", "hertz"), PAIR = codeOf("learn/chapters/spring/rates.ts", "withTyre", "rollPerG", "extra");

export default function Spring() {
  return (
    <>
      <p className="lead"><P id="arb" />把弹簧当成现成的：前面每个车轮 <V id="kwF" />，抵抗侧倾的本事大半在它手里。那就去 GT7 里把它调软一点。可是菜单上没有 N/mm，只有一个以 Hz 为单位的数，叫自然频率。</p>
      <p>弹簧明明是一根钢丝，为什么让人调的是“每秒几次”？弄清楚这件事，才知道改这个数会把车带到哪里。这一页还要还两笔账：<P id="arb" />算 {m`\vlam`} 时，当作轮胎压不扁，也当作车身歪了以后重心还在原地。</p>

      <Beside id="corner" picture={<Corner />} notes={[
        <>{m`\vz`} 从停着的位置量起，往上是正，单位 m。{m`\vms`} 是一根弹簧托着的车身，单位 kg。{m`\vkw`} 是一个车轮的，单位 N/m。箭头是和停着时比，多出来的力。</>,
        <>{m`\vfq`}：放开以后，数一秒里有几个来回，单位 Hz。一个来回用 {m`1/\vfq`} 秒。没有画减振器，所以一直晃下去。</>,
      ]}>
        <Block id="corner" big title="把车身压一下，再放开">
          <p>只看车的一角：一块车身压在一根弹簧上。先写下假设：</p>
          <ul>
            <li>车身只上下动，四个角互不影响；</li>
            <li>轮胎先当作压不扁，后面再加回来；</li>
            <li>没有东西让它停下来。真车靠<strong>减振器</strong>，它决定晃多久，几乎不改变晃多快。</li>
          </ul>
          <p>{m`\vms`} 叫<strong>簧上质量</strong>。车轮、刹车这些跟着路面走的不算，每个车轮按 45 kg 扣掉（假设）。{m`\vkw`} 沿用<P id="arb" />的意思：车轮相对车身每抬一米，要多大的力。</p>
          <Step kind="derive">停着的时候，弹簧的力正好托住重量。车身离开这个位置 {m`\vz`}，弹簧就多出 {m`-\vkw\vz`} 的力，重量没有变。所以牛顿第二定律里只剩多出来的这一份：</Step>
          <Eq id="motion" />
        </Block>
        <Block id="freq" title="每秒几个来回">
          <Again eq="motion" />
          <Step kind="derive">这是简谐运动。代入 {m`\vz = \cos(2\pi\vfq t)`}，两次求导得到 {m`-(2\pi\vfq)^2\vz`}，所以 {m`(2\pi\vfq)^2 = \vkw/\vms`}：</Step>
          <Eq id="freq" />
          <Checks>
            <li>单位：{m`\mathrm{(N/m)/kg = 1/s^2}`}，开方是 {m`\mathrm{1/s}`}，就是 Hz。</li>
            <li>弹簧硬四倍，才快一倍。</li>
            <li>这辆车前面一角 {m`\vms = ${q("msF")}`}，算出来 <V id="hzF" />；后面 <V id="hzR" />。和实验室显示的一样。</li>
          </Checks>
        </Block>
      </Beside>

      <Beside id="sag" picture={<Sag />} notes={[
        <>{m`\vzg`}：车身往上加速，每有 1 g，比停着时低多少，单位 m，画大了。{m`\vg`} 是加速度，单位 m/s²。</>,
        <>{m`\vh`} 从地面量到重心，{m`\vL`} 是前后轮中心相隔，单位都是 m。{m`\vm`} 是整车质量。箭头是和不刹车时比，地面对车多出来的力。</>,
      ]}>
        <Block id="sag" big title="为什么调的是频率">
          <p>路和车手给车的，是坎有多高、刹车有几个 g、弯有几个 g。这些都是位移和加速度，不是力。要多大的力，得看车有多重；车重一倍，弹簧也硬一倍，动起来就一模一样。</p>
          <Step kind="derive">写出来看。先看上下方向，比如冲过坡底：车身有一个竖直的加速度，弹簧上多压的力就是 {m`\vms`} 乘这个加速度。它每有 1 g，车身在弹簧上移动 {m`\vms\vg/\vkw`}。用 <R eq="freq" /> 换掉 {m`\vkw/\vms`}，质量就消失了：</Step>
          <Eq id="sag" />
          <p>这辆车前面 <V id="hzF" />，竖直每 1 g 移动 <V id="sagF" />。</p>
        </Block>
        <Block id="brake" title="刹车也一样，车重约掉了">
          <Step kind="derive">减速 1 g，地面往后拉 {m`\vm\vg`}，重心比地面高 {m`\vh`}，车身就受到往前翻的力矩 {m`\vm\vg\vh`}。顶住它，靠前轴多压、后轴少压，两根轴相隔 {m`\vL`}，所以前轴多压 {m`\vm\vg\vh/\vL`}，每个前轮一半。前弹簧让车头沉下去</Step>
          {d`\frac{\vm\vg\vh}{2\vL}\cdot\frac{1}{\vkw} = \frac{\vm}{\vms}\cdot\frac{\vh}{2\vL}\;\vzg`}
          <p>前面多了一个倍数，可是里面没有车重：车重一倍，{m`\vm`} 和 {m`\vms`} 一起重一倍，比值不变；{m`\vh/\vL`} 只看车的形状。这辆车的倍数是 <V id="brake" />，所以刹 1 g，前弹簧让车头沉 <V id="brakeSag" />。</p>
          <p>别的车只要形状、前后配重和频率都一样，不管多重，都是这两个数。</p>
        </Block>
      </Beside>

      <Beside id="cars" picture={<Cars />} notes={[
        <>三角车身都从压下去的地方放开。细虚线是弹簧没有压时的高度，压缩和晃动画大同样的倍数。方块上是质量（kg），下面是车轮处的刚度（N/mm）和频率（Hz）。</>,
        <>{m`\vff`} 数的是车头，{m`\vfr`} 数的是车尾，都是一秒里几个来回，单位 Hz。虚线是停着时的高度，前后当作互不影响。</>,
      ]}>
        <Block id="cars" title="同样的弹簧，同样的频率">
          <p>只说“<V id="kwF" />”，没法知道车会动多少。左边三角车身用一样硬的弹簧：越重的压得越低，晃得越慢。</p>
          <p>右边把弹簧配到同一个频率：轻的配软的，重的配硬的。三角车身压下去一样多，动得一模一样，三条线重合成一条。</p>
          <p>所以<strong>刚度说的是零件，频率说的是车会怎么动</strong>。</p>
        </Block>
        <Block id="scale" title="拿赫兹去比不同的车">
          <p>GT7 有几百辆车，轻的不到一吨，重的超过两吨，用频率才能放在一起比。<a href="https://optimumg.com/wp-content/uploads/2020/01/SpringsDampers_Tech_Tip_1.pdf">OptimumG 给的大致范围</a>：一般轿车 0.5 到 1.5 Hz；轿车类赛车和中等下压力的方程式 1.5 到 2 Hz；下压力大的赛车 3 到 5 Hz，还可以更高。</p>
          <p>这辆虚构的车前后各有一个数。车头 <V id="hzF" />，在最后一档里；车尾 <V id="hzR" />，比这一档的下沿还低一点。</p>
          <p>有一样东西例外：空气往下压的力不随车重变。下压力大的车要更高的频率，不是因为它重，是因为空气压得狠。</p>
        </Block>
      </Beside>

      <Beside id="coil" picture={(at) => <Coil at={at} />} notes={[
        <>红色的是前弹簧，灰色的是它里面的减振器。白色箭头是压它的力，两头一样大。</>,
        <>拧的角度画得比真的大十倍。车停着时，这一圈实际只拧过 <V id="twist" />。</>,
        <>蓝色虚线：没拧时的一条直线。白线：同一条线，拧了以后。角度画大了三十倍，车停着时实际只拧 <V id="twist" />。</>,
      ]}>
        <Block id="whole" big title="弹簧是一根盘起来的扭杆">
          <p>频率要靠零件做出来。弹簧压短的时候，钢丝里面发生了什么？</p>
          <p>弹簧套在减振器外面，两头的力 {m`\vFs`} 沿着中线压它。钢丝粗 {m`\vdw`}，一圈的平均直径是 {m`\vDm`}，一共有 {m`\vZ`} 圈能动。</p>
        </Block>
        <Block id="ring" title="取出一圈：钢丝在被拧">
          <p>从钢丝两头各画一条想象的胳膊，伸到中线上，长 {m`\vDm/2`}，力就作用在胳膊的尖端。钢丝上不管哪一处，到中线的距离都是 {m`\vDm/2`}，所以<strong>处处受着同样大的扭矩</strong> {m`\vFs\vDm/2`}。钢丝被拧，两头就靠近了。</p>
        </Block>
        <Block id="bar" title="拉直了，就是扭杆">
          <p>把这一圈拉直，就是一根两头带胳膊的杆，和<P id="arb" />的那根一样：力推胳膊，杆被拧。钢丝表面的白线原来和蓝色虚线重合，拧了以后就斜过去了。<strong>弹簧就是一根盘起来省地方的扭杆。</strong></p>
        </Block>
      </Beside>

      <Beside id="wire" picture={<Wire />} notes={[
        <>整根钢丝拉直。{m`\vpsi`} 是一头比另一头多转的角度，绕钢丝的轴线量，没拧时是 0，单位 rad。{m`\vJ`} 按实心的圆算，单位 m⁴。</>,
        <>{m`\vxs`} 从没有压时的高度量起，缩短是正，单位 m。{m`\vDm`} 量到钢丝的中心。{m`\vZ`} 不算两头并紧的各一圈。</>,
      ]}>
        <Block id="wire" title="整根钢丝一共拧过多少">
          <Again eq="arb/torsion" />
          <Step kind="derive">直接用上面这个式子。实心的钢丝没有内径，{m`\vJ = \pi\vdw^4/32`}。钢丝一共长 {m`\pi\vDm\vZ`}（一圈一圈接近水平，斜的那一点不计），扭矩 {m`\vFs\vDm/2`} 让它一共拧过</Step>
          {d`\vpsi = \frac{\vFs\vDm/2}{\vGs\vJ}\cdot\pi\vDm\vZ = \frac{16\,\vFs\,\vDm^2\,\vZ}{\vGs\,\vdw^4}`}
        </Block>
        <Block id="rate" title="拧过的角度，变成缩短的长度">
          <Step kind="derive">每一小段钢丝拧过 {m`\mathrm d\vpsi`}，就把后面整截弹簧绕着自己转一点，中线上的那一点因此移动 {m`\tfrac{\vDm}2\,\mathrm d\vpsi`}，方向沿着中线。全部加起来，弹簧缩短 {m`\vxs = \tfrac{\vDm}2\vpsi`}：</Step>
          <Eq id="coil" />
          <p>钢丝同时还受一点剪切，弯着的内侧也比外侧短，这里都没有算。一般的弹簧，这样算出的刚度只差百分之几。</p>
          <Checks>
            <li>单位：{m`\mathrm{(N/m^2)\cdot m^4/m^3 = N/m}`}。</li>
            <li>圈数多一倍，软一半，因为钢丝长了一倍。</li>
            <li>钢丝直径是四次方。后弹簧 <V id="ksR" />，钢丝 <V id="wireR" />；前弹簧硬 <V id="stiffer" /> 倍，钢丝只粗 <V id="thicker" />。</li>
          </Checks>
        </Block>
      </Beside>

      <Beside id="turns" picture={<Turns />} notes={[<>都是后弹簧，刚度一样，内径一样，画成一样高。红的是这辆车用的。应力是开到极限、弹簧压得最短时，钢丝表面的。</>]}>
        <Block id="turns" title="为什么做成这个尺寸">
          <p>弹簧要套在减振器外面，内径就由减振器定了，这里是 <V id="inner" />，圈不能再小。材料也没得选，各种钢的 {m`\vGs`} 差不多。剩下能改的是钢丝粗细和圈数。</p>
          <p>圈数是在重量和结实之间取舍。绕四圈，一根只有 <V id="fewKg" />，可是每一圈要拧得更多，应力有 <V id="few" />；绕八圈是 <V id="nowKg" />、<V id="now" />；绕十二圈降到 <V id="many" />，却重到 <V id="manyKg" />。做弹簧的钢到几百兆帕就要小心，所以取中间。</p>
          <p>圈数定了，<strong>换一根更硬的弹簧，换的就是更粗的钢丝。</strong></p>
          <p>内径和圈数都是假设的。它们只改变钢丝要多粗，不改变下面任何一个结论，因为车只认得最后的刚度。</p>
        </Block>
      </Beside>

      <Beside id="wheel" picture={<Wheel />} notes={[<>{m`\vi`}：车轮走的路，除以弹簧缩短的长度，没有单位。{m`\vks`} 量在弹簧两头，{m`\vkw`} 量在一个车轮处，单位都是 N/m。摆臂画成一根直杆，{m`\vi`} 的比例是真的。</>]}>
        <Block id="wheel" big title="从弹簧到车轮">
          <p>弹簧不在车轮上。它的下端装在下摆臂中间，车轮走 {m`\vi`}，弹簧只走 1。{m`\vi`} 叫<strong>运动比</strong>，由实验室的连杆几何算出来是 <V id="i" />。</p>
          <Step kind="derive">力做的功在两头相等，所以走得少的那一头力大：弹簧处的力是车轮处的 {m`\vi`} 倍。弹簧压 {m`\vxs`}，出力 {m`\vks\vxs`}，到车轮处只剩 {m`\vks\vxs/\vi`}，而车轮走了 {m`\vi\vxs`}。一除，{m`\vi`} 出现两次：</Step>
          <Eq id="wheel" />
          <p>和防倾杆的 {m`\ve`} 出现两次是同一个道理。{m`\vi^2 = ${q("i2")}`}，所以前弹簧自己是 <V id="ksF" />，到车轮处只剩 <V id="kwF" />。这就是<P id="arb" />里那个现成的数。</p>
          <Checks>
            <li>弹簧直接装在车轮上，{m`\vi = 1`}，什么也不少。</li>
            <li>两辆车的弹簧刚度就算一样，装的位置不同，效果也不同。又一个不拿 N/mm 来比的理由。</li>
          </Checks>
        </Block>
      </Beside>
      <Explore id="hertz" code={HERTZ} controls={<HertzKnob />} reads={<HertzReads />} notes={<>
        <p>过颠簸的赛道，想把前轴从 <V id="hzF" /> 降到 <V id="goal" />。{m`\vff`} 正比于 {m`\sqrt{\vks}`}，质量和运动比都没变，所以刚度要乘 {m`(${q("goal")}/${q("hzF")})^2 = ${q("square")}`}，得到 <V id="goalK" />，最接近的一档是 <V id="softK" />。频率只低两成，弹簧要软三成半。</p>
        <p>再看钢丝：刚度降三成半，它只细一成多。四次方和平方根合在一起，零件上很小的差别就是车上很明显的差别。</p>
        <p>这里松手以前，两根弹簧都从停着的位置再压短 <V id="swing" />，所以晃的幅度一样大，软的只是停得更低、晃得更慢。换成一样大的力去压，或者一样重的刹车，软的才动得更多：多出来的压缩量和刚度成反比。</p>
      </>}><Hertz /></Explore>

      <Beside id="split" picture={<Split />} notes={[<>{m`\vWf`}、{m`\vWr`} 是整根轴压着的重量，两个轮子一起算，单位 N。高度按频率的平方画，从 0 量起。</>]}>
        <Block id="split" big title="看着两个赫兹，就知道 λ 偏哪边">
          <Step kind="approx">先不管防倾杆和轮胎，也不扣车轮的重量。由 <R eq="arb/springRoll" />，侧倾刚度正比于 {m`\vkw`}；由 <R eq="freq" />，{m`\vkw`} 正比于压着的重量乘频率的平方。代进 <R eq="arb/share" />，轮距和常数都约掉：</Step>
          <Eq id="split" />
          <Checks>
            <li>前后频率一样，{m`\vlam`} 就等于前轴占的重量，和车有多重、弹簧多粗都无关。</li>
            <li>参考车代进去是 <V id="splitHz" />，和<P id="arb" />用刚度算的 <V id="arb/springOnly" /> 几乎一样。</li>
          </Checks>
          <p>换一辆没见过的车：前轴压着六成重量，菜单上写着前 2.2、后 2.6 Hz。后面看着硬得多，可是 {m`\vlam`} 是 <V id="other" />，因为车头重。把后面加到 2.9 Hz，{m`\vlam`} 就掉到 <V id="otherUp" />。平方让一点点赫兹也很有分量。</p>
        </Block>
      </Beside>

      <Beside id="tyre" picture={<Tyre />} notes={[
        <>{m`\vkt`}：一条轮胎多受的力，除以它又压扁了多少，单位 N/m。{m`\vKt`} 是左右两条一起的，{m`\vKx`} 是整根轴的，都是力矩除以角度，单位 {m`\mathrm{N\cdot m/rad}`}。角度画大了。</>,
        <>都是一整根轴的。暗的那一段是被轮胎吃掉的。白色竖线是轮胎自己的刚度，前后一样。</>,
      ]}>
        <Block id="tyre" big title="轮胎也是一根弹簧">
          <p>现在还第一笔账。充了气的轮胎，压上去也会扁。这辆车的一条轮胎，刚度是 {m`\vkt = ${q("kt")}`}，只比前悬挂硬一倍。这个数是从倍耐力公布的 GT3 轮胎数据推断的。</p>
          <Step kind="derive">轮胎垫在车轮和地面之间，左右各一条，和 <R eq="arb/springRoll" /> 里的两根弹簧摆法一样，所以它自己的侧倾刚度是 {m`\vKt = \tfrac12\vkt\vT^2`}。扳正车身的力矩从地面传上来，先穿过轮胎，再穿过弹簧和防倾杆，大小不变，歪的角度相加。这就是串联，和防倾杆的管子、胳膊一样，柔度相加：</Step>
          <Eq id="tyre" />
        </Block>
        <Block id="left" title="越硬的悬挂，被吃掉的越多">
          <p>{m`\vKt = ${q("Kt")}`} kN·m/rad，前后一样。前轴从 <V id="KF" /> 降到 <V id="KxF" />，只剩 <V id="leftF" />；后轴从 <V id="KR" /> 降到 <V id="KxR" />，还剩 <V id="leftR" />。前后因此被拉近，{m`\vlam`} 从 <V id="arb/lam" /> 变成 <V id="lamX" />，小模型的平衡从 <V id="arb/B" /> 变成 <V id="squash" />。</p>
          <Checks>
            <li>轮胎压不扁，{m`\vKt\to\infty`}，回到原来的 {m`\vKs+\vKb`}。</li>
            <li>悬挂焊死，剩下的就是 {m`\vKt`}。再硬的弹簧也越不过它，而前后轮胎一样，{m`\vlam`} 会被拉向一半。</li>
            <li>频率也会低一些。GT7 没有说它的赫兹算不算轮胎；实验室和这一页都不算。比较前后、比较改前改后时，影响不大。</li>
          </Checks>
        </Block>
      </Beside>

      <Beside id="lean" picture={<Lean />} notes={[
        <>坐在车上看，{m`\vn\,\vm\vg`} 是把车身往弯外推的力，{m`\vn`} 是横向加速度有几个 g，没有单位。{m`\vh`} 从地面量起。角度画得比真的大很多。</>,
        <>{m`\vDf+\vDr`} 是前后两根轴加在一起，外侧两个轮子一共多压的，单位 N。红的那一段按真的比例画。</>,
        <>两辆车按同一个比例画。圆点是重心。灰条和红条也是同一个比例。</>,
      ]}>
        <Block id="lean" big title="重心跟着歪出去">
          <p>第二笔账。侧向力把车身推歪，重心也跟着往弯外移，重力就多出一个力矩，把它再掀过去一点。</p>
          <Step kind="derive">绕地面上车的中线取力矩（<P id="arb" />已经假设侧向力在地面的高度传给车身）。把车身掀歪的有两份：侧向力的 {m`\vn\,\vm\vg\,\vh`}，和重力的 {m`\vm\vg\cdot\vh\vph`}（角度很小，{m`\sin\vph\approx\vph`}）。扳回来的是两根轴的 {m`(\vKxf+\vKxr)\vph`}。两边相等，解出 {m`\vph`}：</Step>
          <Eq id="lean" />
        </Block>
        <Block id="moved" title="车轮因此多搬多少">
          <Step kind="derive">车轮要顶住的也是这两份力矩，所以在 <R eq="whole/transfer" /> 里，{m`\vn`} 要换成 {m`\vn+\vph`}。代入 <R eq="lean" />：</Step>
          <Eq id="moved" />
          <p>这辆车的 {m`\vm\vg\vh = ${q("lift")}`}，两根轴一共 <V id="sumX" /> kN·m/rad，差得很远。所以 1 g 只歪 <V id="roll1" />，要搬的载荷只多 <V id="extra" />，平衡只动 <V id="leanBy" /> 点，到 <V id="B" />。{m`\vlam`} 不变，因为两根轴歪的是同一个角。</p>
          <Checks>
            <li>{m`\vh\to0`}：不歪，也不多搬。</li>
            <li>弹簧无限硬：{m`\vph\to0`}，回到 <R eq="whole/transfer" />。</li>
            <li>{m`\vKxf+\vKxr`} 小到等于 {m`\vm\vg\vh`}：分母为零，车停着自己就会倒。</li>
          </Checks>
        </Block>
        <Block id="suv" title="什么车不能放过这一份">
          <p>只算弹簧，把 <R eq="freq" /> 代进 <R eq="arb/springRoll" />，质量又消掉了：</p>
          {d`\frac{\vm\vg\vh}{\vKf+\vKr} \approx \frac{4\,\vg\,\vh}{(2\pi\vfq\,\vT)^2}`}
          <p>只剩重心高、轮距和频率。参考车是 <V id="leanRef" />。一辆重心 0.7 米、轮距 1.6 米、1.3 Hz 的 SUV 是 <V id="leanSuv" />：<strong>又高又窄又软的车，歪出去这一份才要紧。</strong></p>
        </Block>
      </Beside>

      <Explore id="pair" code={PAIR} controls={<PairKnobs />} reads={<PairReads />} notes={<>
        <p className="caveat">先滑的是哪一头，这里是小模型算的，它不分快弯慢弯。拿“前软后硬”去问完整计算：慢弯还是车头先滑，中速弯两头差不多同时滑，快弯才是车尾先滑。</p>
      </>}><Pair /></Explore>

      <Beside id="agree" picture={<Agree />} notes={[<>横着是平衡：后轴用满时的横向加速度，比前轴用满时的多几成。正是前轴先用满，负是后轴先用满。蓝虚线是原始设定。</>]}>
        <Block id="agree" title="完整计算同意吗">
          <p>先用小模型算。前弹簧换成 <V id="softK" />，前轴分走的从 <V id="lamX" /> 降到 <V id="softLam" />，平衡从 <V id="B" /> 变成 <V id="softB" />。后轴没有动，所以前轴的 {m`\vKs+\vKb`} 和原来一样，就回得去：弹簧从 <V id="KsF" /> 掉到 <V id="KsSoft" />，杆要从 <V id="KbF" /> 加到 <V id="need" />。最硬的 D6 是 <V id="KbHard" />，刚好够，平衡回到 <V id="fixB" />。</p>
          <p>再让完整计算来核对：慢弯和中速弯都补回来了。</p>
          <p>快弯还差一点，而且弯越快差得越多：前弹簧软，车头被空气压得更低，前面的下压力就多分到一些。这一份是平着往下压出来的，防倾杆管不着。把下压力关掉再算，两行就几乎一样了。</p>
        </Block>
      </Beside>

      <Beside id="jobs" picture={<Jobs />} notes={[
        <>往下的条是车头比停着时低多少，画大了；蓝虚线是原始。最下面是前轮压地的力上下波动，占停着时的几成。都是完整计算。</>,
        <>每一条是把两根弹簧、或者两根杆拧到相反的两头，平衡能到哪里。别的都留在原始。</>,
      ]}>
        <Block id="jobs" big title="弹簧能做、防倾杆做不到的">
          <p>左右一起动的时候，防倾杆不出力，全靠弹簧。</p>
          <p>上面两行说：想让车身稳稳地停在一个高度，要硬。刹车那一行可以和前面对上：前弹簧 <V id="ksF" /> 时，弹簧让车头沉 <V id="brakeSag" />，剩下的 <V id="brakeTyre" /> 是轮胎压扁的。</p>
          <p>最后一行说：想让车轮贴着路，要软。没有人一味装最硬的弹簧，原因就在这里。压得忽重忽轻，和左右压得不一样重是同一种亏：<R eq="whole/grip" /> 是往下弯的，平均下来总要落在曲线下面。亏多少，这个小模型说不准，只能取方向。</p>
          <Aside title="旁证：要多软才算太软">
            <p>放软的一头，拦住你的不是平衡，是高度。弹簧越软，车头沉得越多，底板会擦地；悬挂里还有一块缓冲块，压到它以后，刚度突然变大，前面的式子就都不算数了。这辆车的默认设定过弯碰不到它。</p>
          </Aside>
        </Block>
        <Block id="roles" title="弹簧先定，杆再找回来">
          <p>反过来，防倾杆能做而弹簧做不到的，是<strong>改平衡，却不动车头沉多少</strong>。左右两个轮子一起压过的颠簸，它也不管。只有一侧压上路肩时，它也在出力：原始的前杆让那个车轮硬 <V id="oneSide" />，轮子就没那么贴路。</p>
          <p>改平衡的力气，弹簧更大：两根弹簧能把小模型的平衡从 <V id="springLow" /> 拉到 <V id="springHigh" />，两根杆只有 <V id="barLow" /> 到 <V id="barHigh" />。所以分工很自然：<strong>弹簧先定车身怎么动，杆再把平衡找回来。</strong></p>
        </Block>
      </Beside>

      <Beside id="use" picture={<Use />} notes={[
        <>蓝虚线是原始，红点是改了以后。上一半是前 380、后 210 N/mm，下一半是前弹簧 <V id="softK" />。平衡是小模型的。</>,
        <>每种弯里，先滑的那根轴用满时的横向加速度。往右是更快。</>,
      ]}>
        <Block id="use" big title="坐进 GT7 里怎么用">
          <ul>
            <li><strong>先定高低，看路。</strong>颠簸、要压路肩，前后一起降；路面平、车速高、下压力大，前后一起升。按同样的比例动，平衡几乎不变，变的是车身动多少：前后都硬两成多，每 1 g 从歪 <V id="roll1" /> 减到 <V id="bothRoll" />。</li>
            <li><strong>再定前后之差，看平衡。</strong>推头，前面降一点，或者后面升一点；甩尾，反过来。代价见<R fig="jobs" />：车头沉多少、轮子贴不贴路也跟着变。</li>
            <li><strong>最后用防倾杆收尾。</strong>弹簧动完，平衡差的那一点交给杆，做法见<R fig="pair" />。</li>
          </ul>
        </Block>
        <Block id="limits" title="什么时候不灵">
          <p>帮先滑的那一头，会帮过头。三种弯的弯中都是前轴先用满，所以前弹簧放软，三种弯都变快。慢弯和中速弯放到最软还在变快；快弯不行：放到 <V id="softK" />，平衡已经从 <V id="a130" /> 走到 <V id="b130" />，两根轴几乎一起用满。再软，先滑的换成后轴，反而慢了回来。</p>
          <p>快弯前后本来就差不多，在哪里掉头，只是按这辆车的数算的。能带走的是：<strong>越接近零，越要小步动，再往前就轮到另一头。</strong></p>
          <p>往另一头走也有尽头：前弹簧加到最硬，慢弯的平衡只从 <V id="a20" /> 变到 <V id="slowHard" />。</p>
          <p>GT7 没有公布每辆车的弹簧刚度、运动比，也没有说清楚它的赫兹怎么算，菜单上的叫法我们还没有在游戏里核对。所以这里的百分数只属于参考车，方向和“按平方算”可以带走。</p>
        </Block>
      </Beside>

      <Block id="rule" big title="带走一条规则">
        <p><strong>前后按同样的比例改，改的是车身动多少；只改一头，改的是哪一头先滑。</strong>因为车身动多少，看两头加起来有多硬；载荷怎么分，只看两头的比。</p>
        <p><strong>还欠着的。</strong>从一根钢丝开始，现在能算出车身动多少、歪多少、前后各分多少载荷，并且和只打开这两件事的完整计算对得上，相差不到 0.1 个点。但小模型说 <V id="B" />，完整计算是 <V id="a55" />，还差得远。</p>
        <p>最近的一笔就在悬挂里。这一页一直假设侧向力在地面的高度传给车身，全部载荷转移都要经过弹簧、防倾杆和轮胎。可是把车轮连到车身的那几根摆臂是硬的，它们会不会绕过弹簧，直接传走一份？车身歪多少，也要等算过这一份才准。</p>
        <p>另外两笔记在这里：车身歪了，轮子也跟着歪，轮胎抓地会变，<P id="camber" />来算；车身晃起来以后多久停下，由减振器管，<P id="damper" />来讲。</p>
      </Block>
    </>
  );
}
