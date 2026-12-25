import { codeOf } from "../../kit/code.ts" with { type: "macro" };
import { kit } from "../../kit/kit.tsx";
import { Aside, Checks, Sec, Step } from "../../kit/Prose.tsx";
import { Arms, Height, High, Pivot, Point } from "./figures.tsx";

const { m, d, q, V, Eq, R, P, Figure, Experiment } = kit("links");

/** 每个实验背后正在跑的代码 */
const ARMS = codeOf("learn/chapters/links/arms.ts"), SPLIT = codeOf("learn/chapters/links/split.ts");

export default function Links() {
  return (
    <>
      <p className="lead"><P id="spring" />留下一个疑问：把车轮连到车身的那几根摆臂是硬的。侧向力从地面传到车身，会不会有一份顺着摆臂直接过去，弹簧根本不知道？</p>
      <p>会。<P id="arb" />假设侧向力在地面那么高的地方交给车身，所以全部的载荷转移都要靠弹簧和防倾杆来扛。这一页从摆臂的几何算出绕过去的是多大一份，再看它把前后轴的分配改成什么样。</p>

      <Sec title="车轮只剩一种动法">
        <Arms>{{
          arms: <p>红色的是两根<strong>摆臂</strong>，一上一下，这种悬挂叫<strong>双叉臂</strong>。摆臂靠车身的一头装在销轴上，只能绕着它上下摆；靠车轮的一头是一个球头，装在<strong>转向节</strong>上。转向节就是托着车轮的那块铁。弹簧的下端压在下摆臂上。</p>,
          up: <p>销轴不动，臂长也不变，所以每个球头只能走一小段圆弧（白线）。自由的车轮有 {m`6`} 种动法，两个球头各管住 {m`2`} 种，还有一根转向拉杆管住朝哪边打的 {m`1`} 种，只剩 {m`6-2-2-1=1`} 种。<strong>车轮上下走的时候，往旁边挪多少、倒多少，都由摆臂定死了。</strong></p>,
          top: <p>从上面看，摆臂是一个 A 字。刹车时地面把车轮往后拽，一条腿受拉，另一条受压，臂几乎不弯。只有一条腿的话，就会被这个力扳着转。两条腿绕的是同一根轴，所以上下走的那一种动法一点没变。</p>,
        }}</Arms>
        <p>下面要找出这唯一的动法。先写下假设：</p>
        <ul>
          <li>只看从车后面看过去的这个平面，前后方向的事不管；</li>
          <li>摆臂不变形，销轴和球头没有摩擦；</li>
          <li>轮胎踩着地的那一点，跟着车轮一起动。</li>
        </ul>
        <Step kind="derive">坐在车身上看。下球头绕着销轴走圆弧，所以它此刻的速度垂直于下摆臂；上球头的速度垂直于上摆臂。平面里的刚体，每一瞬间都等于绕着某一点在转，每一点的速度都垂直于它到那一点的连线。所以车轮绕着转的那一点，既在下摆臂的延长线上，也在上摆臂的延长线上，只能是两条线的交点。它叫<strong>瞬心</strong>，记作 {m`\vO`}。</Step>
        <Figure id="point" note="从车后面看右侧车轮，摆臂的斜度画得比真的大。车轮抬起时，球头和接地点都绕着 O 走；地面给的两个力，对 O 各有一个力臂。"><Point /></Figure>
        <Step kind="derive">接地点也绕着 {m`\vO`} 转。从接地点量，{m`\vO`} 在车内侧 {m`\vxO`} 远、{m`\vyO`} 高的地方。车轮转过一个很小的角度，接地点升高的是 {m`\vxO`} 乘这个角度，往外挪的是 {m`\vyO`} 乘这个角度。两者相除：</Step>
        <Eq id="path" />
        <p>车轮自己也倒过了同一个角度，所以每抬 1 米要倒 {m`1/\vxO`} 弧度。后面会用到，先记下来。</p>
        <Checks>
          <li>单位：米除以米，没有单位。</li>
          <li>两根摆臂都水平：交点在无穷远，{m`\veta = 0`}，接地点直上直下。</li>
          <li>这辆车的摆臂：{m`\vxO = ${q("xO")}`}，已经到了车的另一侧外面；{m`\vyO = ${q("yO")}`}。{m`\veta = ${q("eta")}`}，车轮抬 10 mm，接地点往外挪 <V id="out10" />。</li>
        </Checks>
      </Sec>

      <Sec title="弹簧没有见过的那一份">
        <p>往外挪这么一点点，看起来可以不管。可是侧向力很大，它推着接地点走过这一点距离，就做了功。</p>
        <Step kind="derive">设想过弯时，外侧车轮相对车身再抬起一点 {m`\mathrm d\vz`}。地面往上的力 {m`\vNout`} 做功 {m`\vNout\,\mathrm d\vz`}。侧向力 {m`\vFout`} 指向弯心，对外侧车轮来说就是朝着车身；接地点却往外挪了 {m`\veta\,\mathrm d\vz`}，方向相反，所以它做的是负功。摆臂不变形、没有摩擦，一点功也不吃，剩下的全部压进弹簧和防倾杆。它们在车轮处一共出力 {m`\vSout`}，于是</Step>
        {d`\vNout\,\mathrm d\vz - \vFout\,\veta\,\mathrm d\vz = \vSout\,\mathrm d\vz`}
        <Step kind="derive">内侧车轮的侧向力也指向弯心，但对它来说是背着车身、朝外，和接地点挪的方向一样，做的是正功，符号反过来。约掉 {m`\mathrm d\vz`}：</Step>
        <Eq id="wheel" />
        <p>外侧轮压地面的力，比弹簧和杆给它的多出 {m`\veta\vFout`}；内侧轮少掉 {m`\veta\vFin`}。<strong>这两份力真的压在地上，弹簧却没有因为它们多压短一丝一毫。</strong>它们是顺着摆臂过去的。</p>
        <p>换个办法也能看到。不算弹簧压在下摆臂上的力，两根摆臂只能沿着自己推或拉，这两个力都穿过 {m`\vO`}，对 {m`\vO`} 没有力矩。所以地面的两个力对 {m`\vO`} 的力矩之差，{m`\vN\vxO-\vF\vyO`}，只能由弹簧和杆来顶，见<R fig="point" />的右半边。除以 {m`\vxO`}，就是上面的式子。如果地面的合力正好对着 {m`\vO`}，弹簧就什么也感觉不到。</p>
        <Checks>
          <li>{m`\veta = 0`}：{m`\vNout = \vSout`}，全部经过弹簧和杆。</li>
          <li>这辆车开到极限，外侧前轮出 <V id="outF" /> 侧向力，压着地面 <V id="outN" />，其中 <V id="by" /> 是摆臂直接传下去的。</li>
        </Checks>
      </Sec>

      <Sec title="两个车轮合起来，是一个高度">
        <Step kind="derive">载荷转移 {m`\vD`} 是外侧多压的，也是内侧少压的，所以等于两轮之差的一半。把<R eq="wheel" />的两个式子相减：</Step>
        {d`\vD = \tfrac12\left(\vNout-\vNin\right) \qquad {}= \tfrac12\left(\vSout-\vSin\right) \qquad {}+ \tfrac12\,\veta\left(\vFout+\vFin\right)`}
        <p>最后的括号正好是这根轴的全部侧向力 {m`\vF`}，左右两个轮子各出多少都没有关系。两边乘轮距 {m`\vT`}，最后一项变成 {m`\vF`} 乘 {m`\veta\vT/2`}。</p>
        <Step kind="define">力乘 {m`\veta\vT/2`} 得到力矩，所以它是一个高度。在图上也找得到：从接地点往 {m`\vO`} 画一条线，走到车的中线时，正好升到这么高。左右对称，另一侧的线也在这里穿过中线。这个点叫<strong>侧倾中心</strong>：</Step>
        <Eq id="height" />
        <Eq id="axle" />
        <p>侧向力想把车掀翻，力臂是重心高 {m`\vh`}。其中 {m`\vhc`} 那一截由摆臂顶住，剩下的 {m`\vh-\vhc`} 才轮到弹簧和杆。<strong>看起来，就像侧向力在 {m`\vhc`} 这么高的地方交给了车身。</strong>这是算出来的结果，不是假设。</p>
        <Checks>
          <li>{m`\vhc = 0`}：回到<R eq="arb/moment" />，那里的 {m`\vK\vph`} 就是这里的第一项。</li>
          <li>换一条路：车身相对车轮绕 {m`\vO`} 转，车轮相对地面绕接地点转，两个转动合起来，车身相对地面的转动中心就在这两点的连线上。左右各有一条这样的线，交点是侧倾中心。所以<strong>车身刚开始歪的时候，就是绕着它转的</strong>。在这一点上横着推，推力走不出距离，不做功，车身也就不歪。两种说法是同一件事。</li>
        </Checks>
        <Experiment id="pivot" code={ARMS} ask="别的都不动，只把上摆臂靠车身的那一头往下挪。侧倾中心会怎样？" options={["跟着变低", "变高", "不动"]} right={1}
          task={<>实验室里，这辆车后轴的侧倾中心是 <V id="rcR" />。上摆臂的车身端要放到离地多少毫米，才画得出这个高度？用图下面的尺寸算，再把滑块拖过去看。</>}
          why={<>
            <p>上摆臂越斜，两条延长线交得越近。{m`\vO`} 的高度没变，{m`\vxO`} 变小，从接地点看过去的线就更陡，到中线时升得更高。</p>
            <p>要 <V id="rcR" />，由<R eq="height" />，{m`\vxO`} 得从 <V id="xO" /> 缩到 <V id="goalO" />。再从那里往上球头连线，走到车身端时离地 <V id="pivot" />。</p>
            <p>代价也在图里：{m`1/\vxO`} 跟着变大，车轮每抬 10 mm 倒的角度从 <V id="tiltWas" /> 变成 <V id="tiltNow" />。动一个尺寸，两件事一起变。</p>
          </>}>
          <Pivot />
        </Experiment>
        <p>这里有一处对不上，要说清楚。画出来的摆臂前后轴一样，侧倾中心都在 <V id="drawn" />；实验室计算过弯时，用的却是前 <V id="rcF" />、后 <V id="rcR" />。这两个数是假设的，不是从这套摆臂量出来的。实验室只向摆臂要一样东西：车身高度改了以后，侧倾中心跟着变多少。后面都用 <V id="rcF" /> 和 <V id="rcR" />。</p>
      </Sec>

      <Sec title="放回整车">
        <p>现在有两根轴，每根轴的载荷转移都分成两份。车身歪多少，前轴分走几成，都要重新算。</p>
        <Step kind="derive">摆臂那一份绕过了弹簧，却绕不过轮胎，它最后还是压在外侧轮胎上。所以车身歪的角度仍然是两段相加，只是两段受的力矩不一样大：弹簧和杆受的是 {m`\vD\vT`} 减去摆臂那一份，轮胎受的是全部。这根轴的侧向力取 {m`\vF = \vn\vW`}（<R eq="whole/demand" />）。车头正在转、左右后轮推得不一样时，它会偏开一点，这里和实验室都没有跟着改：稳稳过弯时几乎没有影响，入弯和出弯时，平衡会差零点几个百分点。于是</Step>
        {d`\vph = \frac{\vD\,\vT-\vn\vW\vhc}{\vK}+\frac{\vD\,\vT}{\vKt}`}
        <Step kind="derive">解出 {m`\vD\vT`}。两边乘 {m`\vK`}，{m`\vD\vT`} 前面是 {m`1+\vK/\vKt`}，由<R eq="spring/tyre" />，它就是 {m`\vK/\vKx`}：</Step>
        <Eq id="tyre" />
        <p>摆臂那一份没有全留住，要乘 {m`\vKx/\vK`}。它把轮胎压扁，车身因此多歪一点，弹簧和杆又接过去一些。这个倍数<P id="spring" />算过：前轴 <V id="keptF" />，后轴 <V id="keptR" />。</p>
        <Step kind="define">全部要顶住的力矩是 {m`\vn\,\vm\vg\vh`}。摆臂留住的在里面占几成，记作 {m`\vQ`}：</Step>
        <Eq id="part" />
        <Step kind="derive">两根轴的<R eq="tyre" />加起来，得到 {m`(\vKxf+\vKxr)\vph+\vn\,\vm\vg\vh(\vQf+\vQr)`}。它要顶住侧向力的 {m`\vn\,\vm\vg\vh`}，还有重心歪出去以后重力的那一份。车身绕着侧倾中心歪，所以重心移出去的不是 {m`\vh\vph`}，是 {m`(\vh-\vhb)\vph`}，其中 {m`\vhb = (\vWf\vhcf+\vWr\vhcr)/(\vm\vg)`}。两边相等，解出 {m`\vph`}：</Step>
        <Eq id="roll" />
        <Step kind="approx">重心歪出去的那一点，<P id="spring" />算过不到百分之二，这里略去（代码里没有略）。那么 {m`(\vKxf+\vKxr)\vph = \vn\,\vm\vg\vh(1-\vQf-\vQr)`}。前轴按刚度分走其中的 {m`\vlamp = \vKxf/(\vKxf+\vKxr)`}，再加上自己摆臂的 {m`\vQf`}，就是 {m`\vlam = \vlamp(1-\vQf-\vQr)+\vQf`}。整理一下：</Step>
        <Eq id="share" />
        <p>读一读这个式子。{m`\vlamp`} 是<P id="spring" />的结果，由弹簧、杆和轮胎决定。后面两项是摆臂改的：<strong>前轴的侧倾中心抬高，前轴一定多分；后轴的抬高，前轴一定少分。</strong></p>
        <p>这辆车 {m`\vQf = ${q("Qf")}`}，{m`\vQr = ${q("Qr")}`}，{m`\vlam`} 从 <V id="lamP" /> 降到 <V id="lam" />。小模型的平衡从 <V id="spring/B" /> 变成 <V id="B" />，1 g 时车身歪的角度从 <V id="spring/roll1" /> 减到 <V id="roll" />。</p>
        <Checks>
          <li>{m`\vhcf = \vhcr = 0`}：两个 {m`\vQ`} 都是零，回到<P id="spring" />。</li>
          <li>轮胎压不扁，两个侧倾中心都和重心一样高：{m`\vQf+\vQr = 1`}，{m`\vph = 0`}，车一点不歪；{m`\vlam = \vQf = \vWf/(\vm\vg)`}，每根轴按自己压着的重量分，刚度从式子里消失了。</li>
          <li>两个高度都是假设的。后轴如果差 20 mm，{m`\vlam`} 就差 <V id="offBy" />。</li>
        </Checks>
        <Experiment id="height" code={SPLIT} ask={<>后轴的侧倾中心是 <V id="rcR" />。前轴要放多高，摆臂才一点都不改变 {m`\vlam`}？</>} options={["也是这么高", "比它低", "比它高"]} right={2}
          task={<>后轴留在<R fig="pivot" />里调出来的 <V id="rcR" />，算出前轴要放多高。{m`\vlamp = ${q("lamP")}`}，前轴压着的重量占 <V id="weightF" />，{m`\vKx/\vK`} 前 <V id="keptF" />、后 <V id="keptR" />。</>}
          why={<>
            <p>两项要抵消，{m`(1-\vlamp)\vQf = \vlamp\vQr`}。代进去以后轮胎的 {m`\vKx`} 全部约掉，只剩</p>
            {d`\frac{\vhcf}{\vhcr} = \frac{\vKf/\vWf}{\vKr/\vWr}`}
            <p>右边是每压 1 N 重量，各有多硬。前轴硬得多，侧倾中心就要高出差不多一倍，到 <V id="even" />。所以<strong>前后一样高，并不等于不偏</strong>。这辆车前低后高，离这个条件更远，摆臂就把载荷往后轴推。</p>
            <p>完整计算同意吗？弯中的平衡：</p>
            <table className="values"><thead><tr><th scope="col">侧倾中心</th><th scope="col">慢弯 20 m</th><th scope="col">中速弯 55 m</th><th scope="col">快弯 130 m</th></tr></thead><tbody>
              <tr><th scope="row">都在地面，摆臂不传</th><td><V id="z20" /></td><td><V id="z55" /></td><td><V id="z130" /></td></tr>
              <tr><th scope="row">这辆车</th><td><V id="s20" /></td><td><V id="s55" /></td><td><V id="s130" /></td></tr>
              <tr><th scope="row">前轴抬到算出来的高度</th><td><V id="e20" /></td><td><V id="e55" /></td><td><V id="e130" /></td></tr>
            </tbody></table>
            <p>第三行和第一行几乎一样。中间一行往甩尾那边偏，中速弯和快弯更明显。</p>
          </>}>
          <Height />
        </Experiment>
      </Sec>

      <Sec title="抬到重心那么高，让车一点不歪？">
        <p>从<R eq="roll" />看，侧倾中心越高，车歪得越少。为什么不干脆抬到重心，弹簧想多软就多软？</p>
        <p><strong>第一个代价：平衡没法调了。</strong>弹簧和杆只能分配经过它们的那一份。摆臂传走的越多，留给它们分的越少：</p>
        <Figure id="high" note="前后两个侧倾中心一起抬高。灰色的范围是两根防倾杆能调出来的 λ。到了重心那么高，怎么调都是同一个数。"><High /></Figure>
        <p>一起抬高时，{m`\vlam`} 从按刚度分，一路走到按重量分。这辆车刚度偏前，重量偏后，所以往下走，更容易甩尾。一辆车头很重、前面却很软的车，方向就反过来。</p>
        <p><strong>第二个代价：车身被顶起来。</strong></p>
        <Step kind="derive">把<R eq="wheel" />的两个式子相加，不是相减：{m`\vNout+\vNin = \vSout+\vSin+\veta(\vFout-\vFin)`}。左边是这根轴压着的重量，没有变。所以弹簧少扛了后面那一份，要伸长一点，车身就升高了：</Step>
        <Eq id="jack" />
        <p>外侧轮压得重，出的侧向力也大，所以只要侧倾中心在地面以上，{m`\vU`} 就总是往上。这叫<strong>抬升</strong>。用这辆车的数，开到极限时后轴被抬 <V id="upR" />，车尾升高 <V id="riseNow" />，前面更少。实验室没有算这一项，所以在那里你看不到它。</p>
        <p><strong>第三个代价：过坎时轮胎横着蹭地。</strong>车轮上下跳，接地点就按 {m`\veta`} 左右挪。侧倾中心越高，挪得越多，轮胎凭空多出一点侧偏角，抓地跟着忽大忽小，胎也磨得快。放在一起看：</p>
        <table className="values"><thead><tr><th scope="col">前后侧倾中心</th><th scope="col">在地面</th><th scope="col">这辆车</th><th scope="col">都是 <V id="high" /></th><th scope="col">重心，<V id="top" /></th></tr></thead><tbody>
          <tr><th scope="row">1 g 时车身歪</th><td><V id="roll0" /></td><td><V id="roll" /></td><td><V id="rollHigh" /></td><td><V id="rollTop" /></td></tr>
          <tr><th scope="row">两根杆能把 λ 挪动</th><td><V id="swing0" /></td><td><V id="swingNow" /></td><td><V id="swingHigh" /></td><td><V id="swingTop" /></td></tr>
          <tr><th scope="row">极限时车尾被抬高</th><td><V id="rise0" /></td><td><V id="riseNow" /></td><td><V id="riseHigh" /></td><td><V id="riseTop" /></td></tr>
          <tr><th scope="row">{"后轮跳 30\u00a0mm，横着蹭"}</th><td><V id="scrub0" /></td><td><V id="scrubNow" /></td><td><V id="scrubHigh" /></td><td><V id="scrubTop" /></td></tr>
        </tbody></table>
        <p>最右边一列车还是会歪一点，那是轮胎被压扁，摆臂管不着。</p>
        <p>那就放到地面以下？{m`\vhc`} 变成负数，摆臂倒过来帮着掀车，弹簧和杆要扛的比全部还多，车歪得更厉害：低 50 mm 时是 <V id="rollLow" />。所以一般放在离地不高的地方，剩下的侧倾交给弹簧和杆，它们可以调。</p>
        <Aside title="旁证：车身歪了以后，侧倾中心还在原来的地方吗">
          <p>不在。车身一歪，两侧摆臂的斜度就不再一样，外侧的 {m`\veta`} 变小，内侧的变大，而外侧出的侧向力多。用这套摆臂算，车身歪 1° 时，效果相当于侧倾中心从 <V id="drawn" /> 降到 <V id="leaning" />。实验室把它当作不变，所以摆臂那一份多算了一成左右。</p>
        </Aside>
      </Sec>

      <Sec title="为什么做成这个样子">
        <p>设计摆臂，就是挑 {m`\vO`} 放在哪里。它有两个坐标，正好管两件事：{m`\vyO/\vxO`} 决定侧倾中心多高，{m`1/\vxO`} 决定车轮抬起时倒多快。</p>
        <p><strong>为什么上面短、下面长，还不平行。</strong>两根一样长又平行，{m`\vO`} 永远在无穷远，车轮就永远和车身平行，车身往外歪多少，车轮也跟着往外歪多少。上面短一点、斜一点，车轮抬起时顶部就往车内倒，抵掉一部分。</p>
        <p><strong>为什么不能太短。</strong>车身上下动的时候，摆臂的斜度跟着变，{m`\vO`} 也就跟着跑。臂越短，同样的高度变化转过的角度越大，跑得越远。这辆车的车身每降 1 mm，侧倾中心要降 <V id="perMm" /> mm：</p>
        <table className="values"><thead><tr><th scope="col">车身</th><th scope="col">{"低 20\u00a0mm"}</th><th scope="col">默认</th><th scope="col">{"高 20\u00a0mm"}</th></tr></thead><tbody>
          <tr><th scope="row">侧倾中心（由这套摆臂算）</th><td><V id="low20" /></td><td><V id="drawn" /></td><td><V id="up20" /></td></tr>
          <tr><th scope="row">{"车轮每抬 10\u00a0mm，倒多少"}</th><td><V id="tiltLow" /></td><td><V id="tiltWas" /></td><td><V id="tiltUp" /></td></tr>
        </tbody></table>
        <p>想让它稳，臂要长；可是车身里面还要放发动机和变速箱，长不到哪里去。</p>
        <p><strong>凭什么说摆臂是硬的。</strong>对两个球头取力矩，外侧前轮的下摆臂要沿着自己顶 <V id="force" />，比侧向力还大，因为地面在它下面，像一根杠杆。力沿着臂走，钢只被压短，不被扳弯。就算每条腿只有 1 平方厘米的钢，也只短 <V id="short" />；同一时刻，车轮的行程是 <V id="travel" />。所以当它不变形，没有问题。A 字形的两条腿也是为了这个：让力都沿着腿走，臂才能又轻又硬。</p>
      </Sec>

      <Sec title="坐进 GT7 里怎么用">
        <p>GT7 的菜单里没有摆臂，也没有公布侧倾中心。唯一能碰到它的是<strong>车身高度</strong>（菜单的叫法还没有在游戏里核对）。所以这里能用的只有几条判断：</p>
        <ul>
          <li><strong>别指望降车身来减少侧倾。</strong>侧倾中心降得比重心还多，力臂没有变短，这辆车前后都降 10 mm，歪的角度几乎不变。降车身的好处在别处：重心低了，左右一共少搬一点载荷。</li>
          <li><strong>只降一头，平衡会动一点。</strong>降前面，前轴少分，往甩尾走；降后面，往推头走。不过光是摆臂这一份，降 10 mm 还抵不上前防倾杆从默认挪一格。车高还会改变空气往下压的力，那一份要另外算。</li>
          <li><strong>换一辆车，防倾杆可能没那么灵。</strong>杆只能分经过它的那一份。如果把两根杆从头调到尾，平衡都不怎么动，除了内侧轮已经离地，也可能是这辆车的侧倾中心高。这时去改别的，不要继续拧杆。</li>
        </ul>
        <p>侧倾中心的高度是假设的，所以别记这里的大小。能带走的是方向：抬高哪一头的侧倾中心，哪一头就比原来多分一份载荷，而且这一份不听弹簧和杆的。</p>
      </Sec>

      <Sec title="带走一条规则">
        <p><strong>动手拧弹簧和杆以前，先问有多少载荷根本不经过它们。</strong>侧倾中心越高，顺着摆臂直接走的就越多，留给弹簧和杆去分的就越少。抬高哪一头，哪一头就比原来多分一份，而这一份，弹簧和杆怎么拧都几乎不变。</p>
        <p><strong>还欠着的。</strong>补上摆臂以后，载荷怎么分就讲完了：一份顺着摆臂走，一份经过弹簧和杆，最后都压在轮胎上。小模型和只打开这几件事的完整计算差不到 0.1 个点。例外是车身降到最低、弹簧又很软：过弯时车会压到限位的缓冲块，小模型没有算它。</p>
        <p>不过默认设定下，小模型说 <V id="B" />，全部打开的完整计算说 <V id="s55" />。剩下的差别不在载荷怎么分。</p>
        <p>下一笔账刚才已经露了头。车轮每抬 1 米，自己要倒 {m`1/\vxO`} 弧度；车身又带着它往外歪。两件事合起来，轮子踩在地上是正的还是斜的？斜着的轮胎，抓地还一样吗？</p>
        <p>另外两笔记在这里：抬升没有放进实验室；刹车和加速时，摆臂在前后方向上也会传走一份，让车头少点一点头，这里和实验室都没有算。</p>
      </Sec>
    </>
  );
}
