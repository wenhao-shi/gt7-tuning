import type { ReactNode } from "react";
import { codeOf } from "../../kit/code.ts" with { type: "macro" };
import { kit } from "../../kit/kit.tsx";
import { Aside, Checks, Sec, Step } from "../../kit/Prose.tsx";
import { Band, Curve, Holes, Lock, Loops, Modes, Settle, Split, Ucurve, Within } from "./figures.tsx";

const { m, d, q, quote, V, Eq, R, P, Figure, Experiment } = kit("damper");

/** 值得放在一起比的几个数。rows 是这一行说什么，后面跟数的名字 */
const Values = ({ head, rows }: { head: ReactNode[]; rows: [ReactNode, ...Parameters<typeof V>[0]["id"][]][] }) => (
  <table className="values"><thead><tr>{head.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr></thead><tbody>{rows.map(([name, ...ids], i) => <tr key={i}><th scope="row">{name}</th>{ids.map((id) => <td key={id}><V id={id} /></td>)}</tr>)}</tbody></table>
);

/** 每个实验背后正在跑的代码 */
const SETTLE = codeOf("learn/chapters/damper/model.ts", "critical", "release"), LOCK = codeOf("learn/chapters/damper/model.ts", "stateOf", "ratios"), SPLIT = codeOf("parts/damper/law.ts", "damperLaw");

export default function Damper() {
  return (
    <>
      <p className="lead">弹簧托住了车身，<P id="arb" />的防倾杆分好了侧倾。现在让车压过一个坎：弹簧被压短，又把车身弹回来；车身冲过原来的高度，再被拉回去，再冲过去。谁来让它停？</p>
      <p>这一页讲那个让它停的零件，<strong>减振器</strong>，也就是 GT7 里“阻尼比”调的东西。最后会遇到一个麻烦：同一个旋钮，管着两种完全不同的晃。</p>

      <Sec title="弹簧只会还，不会收">
        <Step kind="approx">先只看车的一个角，把它简化到最少：分给这个轮子的车身是一个质量 {m`\vms`}，前面是 <V id="ms" />；它压在一根弹簧上，刚度是<P id="arb" />用过的 {m`\vkw`}，<V id="kw" />。车轮先当作不动。{m`\vz`} 是车身离开停稳位置多少，弹簧多出来的力就是 {m`-\vkw\vz`}。</Step>
        <p>车身从最低处被推上来，弹簧里的能量变成车身的速度；冲过中间，速度又变回弹簧里的能量。一点都没少，所以永远停不下来，每秒来回 <V id="own" />。</p>
        <p>换一根形状古怪的弹簧行不行？</p>
        <Step kind="derive">设力是 {m`F(\vz)`}，随便什么形状，只要它<strong>只看位置</strong>。车身往上经过某一小段时，这个力做功 {m`F(\vz)\,\mathrm d\vz`}；往下经过同一小段时，力一样，走的方向反了，做功 {m`-F(\vz)\,\mathrm d\vz`}。一去一回，每一小段都正好抵消：</Step>
        <Eq id="closed" />
        <p>所以要把能量收走，这个力必须分得清车身此刻是在往上还是往下，也就是必须看<strong>速度</strong>。最简单的有两种。</p>
        <p><strong>干摩擦</strong>：大小固定是 {m`\vFo`}，方向总和运动相反。晃一个来回走 {m`4\vX`} 的路（{m`\vX`} 是晃得多大），收走 {m`4\vFo\vX`}。弹簧里存着 {m`\tfrac12\vkw\vX^2`}，所以收走的份额正比于 {m`\vFo/(\vkw\vX)`}：晃得越大，收得越不够；晃得小，弹簧的力还不到 {m`\vFo`}，车身干脆卡住。摩擦如果有 500 N，车身会卡在正负 <V id="stuck" /> 之内的任何高度。</p>
        <Step kind="derive"><strong>和速度成正比</strong>：力是 {m`\vcw`} 乘速度。设这一个来回里 {m`\vz = \vX\cos\vom t`}（晃得慢慢变小，一个来回之内先当作不变），力乘速度再对时间积分，{m`\int \vcw\,\vom^2\vX^2\sin^2\!\vom t\,\mathrm dt = \pi\,\vcw\,\vom\,\vX^2`}。除以弹簧里存着的：</Step>
        <Eq id="share" />
        <p>{m`\vX`} 约掉了。<strong>大晃小晃，每个来回都收走同样的几成。</strong>这就是想要的，也是阻力要跟着速度走的理由。</p>
        <Figure id="loops" note="横着是位置，竖着是力，走一个来回围出的面积就是收走的能量。外面一圈晃得大，里面一圈小一半。"><Loops /></Figure>
        <Checks>
          <li>单位：{m`\vcw\vom`} 是 {m`\mathrm{(N\cdot s/m)\cdot(1/s) = N/m}`}，和 {m`\vkw`} 一样，相除没有单位。</li>
          <li>这里假定晃得慢慢变小。阻尼大到一个来回就快停住时，不能这么算，下面会解出准确的。</li>
          <li>不动就没有力。所以它不改变车停在多高，也不改变<strong>稳稳地</strong>过弯时谁分多少载荷。</li>
        </Checks>
      </Sec>

      <Sec title="油怎么把速度变成力">
        <p>一个阻力恰好跟着速度变的零件，怎么造？赛车用的是一筒油。</p>
        <Within>{{
          together: <><p>减振器是一个装满油的筒，里面有活塞和活塞杆。它<strong>套在弹簧里面</strong>：两者夹在同样的两点之间，上端顶着车身，下端接在摆臂上。</p><p>这样两者走的距离永远一样，力也都沿着同一根轴线，不会把细长的活塞杆别弯。</p></>,
          oil: <p>活塞往下走，下面的油没有地方去，只能从活塞上的孔挤到上面。活塞上有<strong>两圈孔</strong>，各盖着只能朝一边开的薄片：压缩时油走外圈，回弹时走里圈。两圈各管各的，所以压缩和回弹可以分开调，GT7 里也就有两个滑块。<strong>压缩</strong>是车轮往车身靠，<strong>回弹</strong>是车轮离车身远去。</p>,
          fast: <p>活塞快到三倍，力却只到两倍。这是故意做成这样的。为什么，又怎么做到，得从油怎么过孔算起。</p>,
        }}</Within>
        <Step kind="derive">油几乎压不缩。活塞推油的面积是 {m`\vAp`}（这里 <V id="face" />），走得多快，每秒就有 {m`\vQ = \vAp\vvd`} 的油必须过孔。活塞两边差多大的压力 {m`\vdp`}，它就受多大的力 {m`\vFd = \vdp\,\vAp`}。于是只剩一个问题：<strong>要让这么多油过孔，得差多大的压力？</strong></Step>
        <Step kind="derive"><strong>孔又细又长。</strong>相邻两层油滑得不一样快，就互相拖，每单位面积的力是 {m`\veta`} 乘速度沿半径的变化率（这一条是测出来的）。取半径 {m`x`} 的一根油柱，两端的压力差推它，外面一层油拖它：{m`\vdp\,\pi x^2 = -\veta\,\frac{\mathrm du}{\mathrm dx}\,2\pi x\,\vLh`}。贴着孔壁（半径 {m`b`}）的油不动，积分得到速度 {m`u = \vdp(b^2-x^2)/(4\veta\vLh)`}。再把一圈一圈的油加起来，{m`\vQ = \int_0^{b} u\cdot 2\pi x\,\mathrm dx = \pi b^4\vdp/(8\veta\vLh)`}。用孔的面积 {m`\vAh = \pi b^2`} 来写：</Step>
        <Eq id="pipe" />
        <Step kind="approx"><strong>孔很短。</strong>孔壁来不及拖住它，油只是从几乎不动加速到 {m`\vQ/\vAh`}。每立方米油要的动能是 {m`\tfrac12\vro(\vQ/\vAh)^2`}，只能由压力差来付。冲出孔以后，这股油打成漩涡，动能全变成热，一点也不还。（油流过孔口还会再缩窄一些，这里没有算。）</Step>
        <Eq id="jet" />
        <p>细长的孔正好给出想要的正比，可是造不出来。阀门刚要打开时（<V id="knee" />），这支减振器的力是 <V id="kneeForce" />。短孔直径 <V id="hole" /> 就能给出这么大的力；同样粗的长管要 <V id="pipe" /> 长，活塞没有这么厚。（油的密度和黏度取的是常见值，是假设。）而且油一热，黏度 {m`\veta`} 会掉好几倍，减振器跟着变软；密度 {m`\vro`} 却几乎不变。<strong>所以孔要做得短。</strong></p>
        <p>短孔的麻烦是平方。压上路肩时活塞能快到 1 m/s，照 <R eq="jet" />，力会到整车重量的 <V id="times" />。减振器等于焊死了。</p>
        <Step kind="approx">办法是让孔自己开大：在孔口压一叠<strong>薄钢片</strong>。它像一根弹簧，抬起的缝和压力差成正比，{m`\vAh \propto \vdp`}。油过缝的速度由 <R eq="jet" /> 是 {m`\propto\sqrt{\vdp}`}。两者相乘就是流量：</Step>
        <Eq id="valve" />
        <p>平方变成了三分之二次方：<strong>越快，力涨得越慢</strong>，曲线往另一边弯。</p>
        <Figure id="holes" note="油从左往右。第三格里蓝色虚线是没有压力时的阀片，红色是被油推开以后。"><Holes /></Figure>
        <Step kind="fit">真的减振器两样都有：一个一直开着的小孔管慢的，阀片管快的。实验室不去追这条曲线的细节，用两段直线代替：慢的时候斜率是 {m`\vcd`}，阀门打开以后减半。</Step>
        <Eq id="law" />
        <Figure id="curve" note={<>阀门打开以后，两条线在 300 mm/s 以内最多差 {quote("fitWorst")}。再快下去，实验室的力就越来越偏大。“减半”和分界的速度都是假设：<a href="https://www.chassissim.com/wp-content/uploads/DN_Damp_guide_part_2.pdf">ChassisSim 分析的一条赛车曲线</a>和 <a href="https://www.ohlins.eu/download/db/Ohlins_Europe_owners-manual-oehlins-automotive-ttx40--00003394.pdf">Öhlins 的手册</a>里也有这样的一折，但都不是 GT3 的实测。</>}><Curve /></Figure>
      </Sec>

      <Sec title="压一下，松手">
        <Step kind="derive">减振器不在车轮上。车轮走 1，它只走 {m`1/\vi`}（这个 {m`\vi`} 叫<strong>运动比</strong>，这里 <V id="i" />，由摆臂的几何决定）。走得慢，力就小 {m`\vi`} 倍；力经过同一根摆臂传到车轮，又小 {m`\vi`} 倍，因为两头做的功一样多：</Step>
        <Eq id="wheel" />
        <p>弹簧套在同一个位置，所以<R eq="spring/wheel" />除的也是这个 {m`\vi^2 = ${q("square")}`}。</p>
        <Step kind="derive">回到一个质量。牛顿第二定律是 {m`\vms\ddot{\vz} = -\vkw\vz-\vcw\dot{\vz}`}。试 {m`\vz = e^{\vS t}`}，得到 {m`\vms\vS^2+\vcw\vS+\vkw = 0`}，两个根是</Step>
        {d`\vS = -\frac{\vcw}{2\vms}\pm\sqrt{\left(\frac{\vcw}{2\vms}\right)^{2}-\frac{\vkw}{\vms}}`}
        <p>根号里是负的，{m`\vS`} 有虚部，车身来回晃着停；是正的，两个实根，慢慢爬回去，不来回。正好是零的时候 {m`\vcw = 2\sqrt{\vkw\vms}`}，叫<strong>临界阻尼</strong>，前面是 <V id="cc" />，后面 <V id="ccR" />。实际的阻尼是它的几倍，叫<strong>阻尼比</strong>：</p>
        <Eq id="zeta" />
        <p>滑块上的 100% 就是 {m`\vze = 1`}。<a href="https://www.gran-turismo.com/tw/gt7/manual/carsettings/02">GT7 的手册</a>也把“无振荡”设为 100%。这辆车默认压缩 <V id="bump" />、回弹 <V id="rebound" />。走同样一段路，收走的能量正比于阻尼乘速度。来回一趟，两个方向走的路一样长；<strong>要是走得也一样快，算能量时就只看两个的平均</strong>，<V id="mean" />，像正弦那样晃就是。一边快一边慢，快的那边说话更重。</p>
        <Step kind="derive">{m`\vze < 1`} 时，每过半个来回，车身走到另一边的最远处。半个来回要 {m`\pi/(\vom\sqrt{1-\vze^2})`} 秒，其中 {m`\vom = \sqrt{\vkw/\vms}`}，这段时间里晃的大小按 {m`e^{-\vze\vom t}`} 缩小。相乘，{m`\vom`} 约掉，松手以后第一次冲过头的份额是</Step>
        <Eq id="over" />
        <Experiment id="settle" code={SETTLE} ask="100% 是刚好不来回晃。想让车身最快停进 ±5% 以内，该调到多少？" options={["就是 100%", "比 100% 小一些", "越大越快"]} right={1}
          task={<>允许它冲过头，但是正好只冲过 5%。用 <R eq="over" /> 算出这时的阻尼比，写成百分数。</>}
          why={<p>100% 从不冲过头，可是最后一段爬得慢。放松到 <V id="found" />，擦着 5% 的边冲过去，反而早一点停稳：从 <V id="atHundred" /> 缩短到 <V id="best" />。默认的平均是 <V id="mean" />，差不多就在这里。下一个实验从你算出来的这个数开始。</p>}>
          <Settle />
        </Experiment>
      </Sec>

      <Sec title="一个角上有两个质量">
        <p>把阻尼调到刚刚好，问题就解决了？刚才有一条假设：车轮不动。可是车轮自己有 <V id="mu" />（假设），它踩着的轮胎也是一根弹簧，刚度 {m`\vkt`} 是 <V id="kt" />，比车身底下那根还硬。</p>
        <Step kind="derive">车轮也写一次牛顿第二定律。{m`\vy`} 是车轮的位置，{m`\vr`} 是路面的高度。弹簧和减振器只看两者的差 {m`\vz-\vy`}，对车身和车轮的力大小相等、方向相反；轮胎的力是 {m`\vkt(\vr-\vy)`}。两条方程写在一起：</Step>
        <Eq id="two" />
        <Step kind="derive">先把减振器拿掉，路面放平，找一种<strong>两个质量步调一致</strong>的晃：{m`\vz`} 和 {m`\vy`} 都按 {m`\cos\vom t`} 变，只是大小不同。每求两次导就多出一个 {m`-\vom^2`}，所以</Step>
        {d`\begin{pmatrix}\vkw-\vms\vom^2&-\vkw\\-\vkw&\vkw+\vkt-\vmw\vom^2\end{pmatrix}\begin{pmatrix}\vz\\\vy\end{pmatrix}=0`}
        <p>要有不全是零的解，行列式必须是零，{m`(\vkw-\vms\vom^2)(\vkw+\vkt-\vmw\vom^2)=\vkw^2`}。这是 {m`\vom^2`} 的二次方程，也就是在求一个矩阵的特征值。两个根是 <V id="slow" /> 和 <V id="fast" />。代回第一行，{m`\vy/\vz = 1-\vms\vom^2/\vkw`}，就得到各自谁动得多，也就是特征向量：</p>
        <Figure id="modes" note="前面的角，不装减振器。两边都放慢十倍；上下的幅度是放大画的，旁边的数是比例，负号是方向相反。"><Modes /></Figure>
        <p>这两个数不用解方程也看得懂。</p>
        <Step kind="approx">慢的那种，车轮很轻，来不及攒什么惯性，弹簧和轮胎就像首尾相接的两根弹簧，托着车身。快的那种，车身太重，几乎不动，车轮夹在弹簧和轮胎中间，两根一起推它：</Step>
        <Eq id="modes" />
        <Checks>
          <li>代进去是 <V id="slowNear" /> 和 <V id="fastNear" />，和解方程得到的几乎一样。</li>
          <li>轮胎无限硬：慢的回到 {m`\vkw/\vms`}，就是刚才的一个质量。实验室里写的“自然频率”是那一个，<V id="own" />，没有算轮胎。</li>
        </Checks>
        <p>线性方程的解可以相加，所以这个角不管怎么动，都是这两种晃法各占一份。压过一个坎，两种会一起被激起来。<strong>减振器要同时让它们都停下。</strong></p>
      </Sec>

      <Sec title="一个旋钮，管着两种晃">
        <Step kind="approx">快的那种，只有车轮在动，质量小、弹簧硬，照 <R eq="zeta" /> 的样子，临界阻尼是 {m`2\sqrt{(\vkw+\vkt)\,\vmw}`}，只要 <V id="wheelC" />，滑块推到 <V id="wheelAt" /> 就够了。</Step>
        <Step kind="approx">慢的那种正相反。车身下沉 1，轮胎也被压扁，车轮跟着下沉，减振器只被压短 <V id="give" />。它走得少，收走的能量按平方变少。</Step>
        <p>所以同一个默认阻尼，对两种晃差得很远：一个质量时说好的阻尼比是 <V id="promise" />，车身慢晃实际只有 <V id="body" />；车轮却已经过了临界，根本不来回跳。</p>
        <Step kind="derive">要算准，就不能再分开看。把速度也当成未知数，{m`\vz`}、{m`\vy`}、{m`\dot{\vz}`}、{m`\dot{\vy}`} 从上到下排成一列，两条二阶方程就变成四条一阶的：这一列每秒的变化，等于下面的矩阵乘上它自己。</Step>
        <Eq id="state" />
        <p>试 {m`e^{\vS t}`}，{m`\vS`} 就是这个矩阵的特征值，一共四个。实部说消失得多快，虚部说来回得多快，成对出现的只画一个。阻尼比仍然是 {m`-\mathrm{Re}\,\vS/|\vS|`}。</p>
        <Experiment id="lock" code={LOCK} ask={<>一个质量时，<V id="found" /> 停得最快。装上车轮，再把它加一倍，车身慢晃的阻尼比会怎样？</>} options={["也大一倍", "几乎不变", "反而变小"]} right={2}
          task={<>把滑块一直往右推，看车身那个点往哪里走。如果减振器硬到完全锁死，车还会晃吗？算出它每秒来回几次。</>}
          why={<><p>锁死以后，弹簧两端的距离不变，它出不了力。还在动的只有轮胎这根弹簧，上面压着车身和车轮：</p>{d`\voml^2 = \frac{\vkt}{\vms+\vmw}`}<p>前面的角是 <V id="lock" />。阻尼越大，车身那个点就越靠近它，也就消失得越慢。所以加了一倍，阻尼比反而从 <V id="once" /> 掉到 <V id="twice" />。</p></>}>
          <Lock />
        </Experiment>
        <p>减振器硬到锁死，车身和车轮就粘成一块，在轮胎上弹。轮胎几乎不吸收能量（实验室当作完全不吸收），谁也不去收它。所以<strong>阻尼太大，等于没有阻尼</strong>，只是换了一种晃法。</p>
        <p>往上加，车身的阻尼比会先到顶，再往下掉。顶有多高，由弹簧和轮胎谁硬决定：弹簧越硬，动得越多的是轮胎，减振器越插不上手。后面的弹簧软，所以顶高得多：</p>
        <Values head={["每个角", "前面", "后面"]} rows={[["车身慢晃", "slow", "slowR"], ["车轮快跳", "fast", "fastR"], ["车身的阻尼比，默认设定", "body", "bodyR"], ["车身的阻尼比，最高能到", "top", "topR"]]} />
      </Sec>

      <Sec title="轮胎只认接地力">
        <p>停得快不快，是坐在车里的人在意的。车能不能拐、能不能停，要看轮胎压着地面的力，<strong>接地力</strong>，也就是<P id="whole" />的载荷 {m`\vN`}。</p>
        <Step kind="derive">把车身和车轮当成一个整体。弹簧和减振器是它们之间的力，互相抵消；从外面碰到它们的只有重力和地面：</Step>
        <Eq id="contact" />
        <p>接地力变多少，正好是两个质量被晃得多厉害。压得重的时候多出来的抓地，补不回压得轻的时候少掉的，道理和左右压得不一样相同（<R eq="whole/axle" />）；离了地则什么都没有。所以<strong>接地力越稳越好</strong>。</p>
        <p>路面每秒起伏几次，看它的波长和车速。把各种快慢都试一遍：</p>
        <Figure id="band" note="前面的角。每条线问同一件事：路面按这个快慢起伏，每高出 1 毫米，接地力跟着变多少。"><Band /></Figure>
        <p>阻尼太小，两种晃法各有一个尖。阻尼太大，尖没有消失，而是搬到了 <V id="lock" /> 附近，就是刚才锁死的那种。中间有一大段，阻尼越大反而越差：车轮本来可以自己让开，减振器却把它和车身拴在一起。</p>
        <Step kind="approx">从哪里开始变坏？慢的时候车轮的惯性可以不计。完全没有阻尼，车身压在串联的两根弹簧上，动的是路面的 {m`\frac{\vkst}{\vkst-\vms\vom^2}`} 倍，{m`\vkst = \frac{\vkw\vkt}{\vkw+\vkt}`}；完全锁死，只剩轮胎，是 {m`\frac{\vkt}{\vkt-\vms\vom^2}`} 倍。过了第一个尖，前一个是负的，后一个是正的。两者大小相等的地方，就是分界：</Step>
        <Eq id="cross" />
        <p>前面的角是 <V id="cross" />。比它慢的起伏，加阻尼让车身更稳；比它快的，加阻尼让车身更颠：每秒起伏 5 次，阻尼从 35% 加到 140%，车身晃的幅度从路面的 <V id="swayLow" />变成 <V id="swayHigh" />。开到 <V id="slowRoad" />，分界相当于每 <V id="long" /> 一个起伏，<strong>“减振器越硬，车身越稳”只对比这更长的起伏成立</strong>。</p>
        <p>变颠也有个头。再快，车轮的惯性就不能不计了。快到 {m`\vom^2=\vkt/\vmw`}，它正好抵掉轮胎被车轮压出来的弹力，路面推上来的 {m`\vkt\vr`} 全部经过弹簧和减振器传给车身，阻尼是多少都一样。这里是 <V id="end" />，每 <V id="endLong" /> 一个起伏。比它更密的，阻尼对车身的影响只有路面起伏的 1% 上下，它管的是车轮跳不跳。</p>
        <p>真的路面什么波长都有。把阻尼从小到大各跑一遍，看看实验室怎么说：</p>
        <Figure id="ucurve" note="右前轮的接地力波动：标准差除以静载。越低越稳。四支减振器的力一起乘上同一个倍数。"><Ucurve /></Figure>
        <ul>
          <li><strong>太小，四种路面都更差。</strong></li>
          <li><strong>太大，三种更差</strong>：压上路肩、单个颠簸、粗糙路面都是一个浅碗，碗底很平，在原来的一半到一倍之间。</li>
          <li><strong>锯齿路肩不听话。</strong><V id="slowRoad" /> 时它每秒敲 <V id="tap" />，比两种晃法都快，怎么调都差不多。这时该换的是走线。</li>
        </ul>
        <Aside title="旁证：只有一个角的小模型，和整车差多少">
          <p>默认设定下，右前轮的波动：</p>
          <Values head={["右前轮的波动", "小模型", "实验室的整车"]} rows={[["压上路肩", "kerbOwn", "kerbLab"], ["锯齿路肩", "teethOwn", "teethLab"], ["单个颠簸", "humpOwn", "humpLab"], ["粗糙路面", "roughOwn", "roughLab"]]} />
          <p><strong>压上路肩，小模型偏高</strong>，因为只有一侧被顶起来，车身可以歪过去让开，小模型却只会直着往上抬。让实验室的左右两侧压上同样的路肩，波动升到 <V id="kerbBoth" />，差距就几乎没有了。单个颠簸对得这么准，有运气：参考车的重量前后摆得刚好，前后两个角可以分开算。</p>
        </Aside>
      </Sec>

      <Sec title="为什么回弹要比压缩硬">
        <p>两个方向走得差不多快时，收走多少能量只看平均。那为什么不各给一半？</p>
        <Step kind="derive">看车身受的力。车轮被顶起来时，弹簧往上推车身，减振器也往上推，<strong>两个力相加</strong>。车轮落回去时，弹簧还在往上推，减振器却往下拉，<strong>两个力相减</strong>。要收走同样多的能量，放在回弹时收，车身挨的那一下就轻一些。</Step>
        <p>把默认的 <V id="stock" /> 反过来装成 <V id="flip" />，平均没变，四种路面上车身却都挨得更重。车身受的冲击，m/s²：</p>
        <Values head={["压缩/回弹", <V id="stock" />, <V id="flip" />]} rows={[["压上路肩", "joltKerb", "joltFlip"], ["锯齿路肩", "joltTeeth", "joltTeethFlip"], ["单个颠簸", "joltHump", "joltHumpFlip"], ["粗糙路面", "joltRough", "joltRoughFlip"]]} />
        <p>收走的能量呢？粗糙路面上坑和坎一样多，两个方向轮换着来，右前减振器收走 <V id="eatRough" />，反过来装是 <V id="eatRoughFlip" />，看平均就够了。单个颠簸只有坎，没有坑，两个方向走得不一样，平均没变，收走的却从 <V id="eatHump" /> 变成 <V id="eatHumpFlip" />。</p>
        <Step kind="derive">代价是车身会被越拉越低。在粗糙路面上，车轮上去多少就下来多少，所以两个方向的速度平均各占一半，可是往下拉的力更大：</Step>
        <Eq id="jack" />
        <p>这个力要靠弹簧多压一点来平衡。默认设定在粗糙路面上，车头比两边一样硬时低 <V id="sink" />。不多，但是下压力跟着车高变，见<P id="height" />。</p>
        <p>另一个代价：车轮落回地面只能靠弹簧推，回弹把它拉住，飞起来以后就落得更晚。</p>
        <Experiment id="split" code={SPLIT} ask="平均不变，把压缩换成回弹：45/90 改成 30/105。粗糙路面上右前轮的接地力会怎样？" options={["更稳", "几乎不变", "更不稳"]} right={1}
          task={<>这辆车常压路肩，粗糙路面上的表现却不想动。找一组压缩和回弹：压上路肩时右前轮的波动降到 29% 以下，右侧车轮不离地；粗糙路面上前后轮的波动，比原来最多大 0.3 个百分点。</>}
          why={<><p>粗糙路面坑和坎一样多，车轮不停地来回，两个方向轮流出力，所以波动几乎只认平均。压上路肩是单方向的一下，压缩先挨着，所以压缩越小越稳：</p><Values head={["右前轮的波动", "粗糙路面", "压上路肩"]} rows={[[<V id="more" />, "roughMore", "kerbMore"], [<V id="stock" />, "roughLab", "kerbLab"], [<V id="flip" />, "roughFlip", "kerbFlip"]]} /><p>不是白来的。回弹把车轮拉住，过单个颠簸时它在空中多待了一会儿，从 <V id="airStock" /> 变成 <V id="airMore" />。压缩减得太多，后轮还会在路肩上离地。</p></>}>
          <Split />
        </Experiment>
      </Sec>

      <Sec title="曲线是弯的，前面的还算不算数">
        <p>特征值只对“力和速度成正比”的减振器成立，真的那条曲线会弯，两边还不一样。两种晃法还在，快慢和形状主要由质量和弹簧决定。两个方向走得一样快，收能量就只认平均，这也还成立：两边的阀门在同一个速度打开，力始终差同一个倍数。上面的实验用的就是弯的曲线。</p>
        <p>变了的是<strong>阻尼比不再是一个数</strong>，它随动得多快而变。粗糙路面上活塞走得慢，力几乎还在原来的直线上；压上路肩时它快到 <V id="kerbSpeed" />，力只剩直线的 <V id="kerbLeft" />。所以滑块上写的那个数，路肩只看到一半左右。</p>
        <p>这正是阀片的用处：车身慢慢晃的时候阻尼大，路肩猛地顶一下的时候让开。假如阀门从不打开，压上路肩时右前轮的波动会从 <V id="kerbLab" /> 升到 <V id="kerbStraight" />。</p>
      </Sec>

      <Sec title="坐进 GT7 里怎么用">
        <p>一辆没见过的车，先记这一句：<strong>平均放在七成左右，回弹给压缩的两倍；然后总量管晃和碎，分法管路肩。</strong></p>
        <p>七成不是只对参考车好。用小模型把车重、弹簧、轮胎和车轮各换几档，两种路肩和单个颠簸上，它离各自最好的设定都不到一成。例外是粗糙路面，车身重、弹簧软的车应该再小一些。</p>
        <p>从这里出发，听车说什么，再动手：</p>
        <ul>
          <li><strong>压过去以后还上下晃几下</strong>：总量不够。先加回弹。</li>
          <li><strong>碎颠簸上每个小坑都传上来，抓地发虚</strong>：总量太大。压缩和回弹一起减。减了车身没有变化，是坑太密，阻尼管不着；再减只会放任车轮跳。</li>
          <li><strong>一压路肩就被弹开</strong>：减压缩，把减掉的加到回弹上，总量不动。</li>
          <li><strong>连着颠簸，车越坐越低，车底蹭地</strong>：先查弹簧和车高，回弹比压缩硬太多也会这样。</li>
        </ul>
        <p>默认附近的碗底很平，动 10% 往往感觉不到；一次动 20% 以上，再听一遍。换了更硬的弹簧，同一个百分数对应的力会自己跟着变大，不用另外补；但是轮胎分走的更多，车身会比原来难停。</p>
      </Sec>

      <Sec title="带走一条规则">
        <p>一辆没见过的车，遇到颠簸只问两句：</p>
        <ol>
          <li><strong>晃得慢，还是敲得快？</strong>慢的是车身在晃，加阻尼就停。快的是路在敲，加阻尼只会把车身也拴上去。这辆车的分界在 <V id="cross" /> 附近；快过 <V id="end" />，阻尼就只管车轮，管不着车身了。</li>
          <li><strong>来回都有，还是只来一下？</strong>来回都有，上去和下来差不多，看压缩和回弹的平均，粗糙路面就是。只来一下，先挨着的那个方向说了算，压上路肩时就是压缩。</li>
        </ol>
        <p><strong>什么时候它不灵。</strong>稳稳地过弯时推头还是甩尾，减振器帮不上忙，去调<P id="arb" />的防倾杆。敲得太快的锯齿路肩，它也管不了。</p>
        <p><strong>什么是假设的。</strong>车轮 <V id="mu" />、默认的 <V id="stock" />、阀门的分界速度都没有 GT3 的实测。车轮更重，快的那种晃会更难停；分界取得更高，路肩会更冲。方向不会变。实验室把 100% 定在不算轮胎的临界阻尼，GT7 的百分数是不是同样算的，还没有在游戏里核对。</p>
        <p><strong>还欠着的。</strong>打方向的那一下，车身正在歪过去，还没有歪到底。这时减振器有速度，也就有力：它抵抗侧倾的本事和 <R eq="arb/springRoll" /> 同一个样子，{m`\tfrac12\vcw\vT^2`}，前面 <V id="rollF" />、后面 <V id="rollR" /> kN·m·s/rad。在这一小段时间里，谁多分载荷，它也说了算。实验室的过弯每一刻都当作已经停稳，没有算这件事，留给<P id="transient" />。</p>
      </Sec>
    </>
  );
}
