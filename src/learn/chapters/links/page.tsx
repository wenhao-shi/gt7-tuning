import { codeOf } from "../../kit/code.ts" with { type: "macro" };
import { kit } from "../../kit/kit.tsx";
import { Checks, Step } from "../../kit/Prose.tsx";
import { Arms, Carry, Centre, Design, Even, Height, HeightKnobs, HeightReads, High, Lift, Own, Parts, Pivot, PivotKnob, PivotReads, Point, Ride, Used, Work } from "./figures.tsx";
import { armsAt } from "./model.ts";

const { m, d, q, V, Eq, R, P, Again, Beside, Block, Explore } = kit("links");

/** 每个实验背后正在跑的代码 */
const ARMS = codeOf("learn/chapters/links/arms.ts"), SPLIT = codeOf("learn/chapters/links/split.ts");
const HARD = armsAt(), POINTS = [["下摆臂，球头", HARD.lower.ball], ["下摆臂，车身端", HARD.lower.pivot], ["上摆臂，球头", HARD.upper.ball], ["上摆臂，车身端", HARD.upper.pivot]] as const;

export default function Links() {
  return (
    <>
      <p className="lead"><P id="spring" />留下一个疑问：把车轮连到车身的那几根摆臂是硬的。侧向力从地面传到车身，会不会有一份顺着摆臂直接过去，弹簧根本不知道？</p>
      <p>会。<P id="arb" />假设侧向力在地面那么高的地方交给车身，所以全部的载荷转移都要靠弹簧和防倾杆来扛。这一页从摆臂的几何算出绕过去的是多大一份，再看它把前后轴的分配改成什么样。</p>

      <Beside id="arms" picture={(at) => <Arms at={at} />} notes={[<>右前轮。红色的是两根摆臂，别的零件都是灰的。</>, <>坐在车身上看，所以车身不动、车轮往上抬。白线是两个球头走的圆弧。车轮抬得比真的高。</>, <>从上往下看同一个车轮。</>]}>
        <Block id="arms" big title="车轮只剩一种动法">
          <p>红色的是两根<strong>摆臂</strong>，一上一下，这种悬挂叫<strong>双叉臂</strong>。摆臂靠车身的一头装在销轴上，只能绕着它上下摆；靠车轮的一头是一个球头，装在<strong>转向节</strong>上。转向节就是托着车轮的那块铁。弹簧的下端压在下摆臂上。</p>
        </Block>
        <Block id="up" title="车轮怎么走，由摆臂定死">
          <p>销轴不动，臂长也不变，所以每个球头只能走一小段圆弧。自由的车轮有 {m`6`} 种动法，两个球头各管住 {m`2`} 种，还有一根转向拉杆管住朝哪边打的 {m`1`} 种，只剩 {m`6-2-2-1=1`} 种。<strong>车轮上下走的时候，往旁边挪多少、倒多少，都由摆臂定死了。</strong></p>
        </Block>
        <Block id="top" title="从上面看，是一个 A 字">
          <p>刹车时地面把车轮往后拽，一条腿受拉，另一条受压，臂几乎不弯。只有一条腿的话，就会被这个力扳着转。两条腿绕的是同一根轴，所以上下走的那一种动法一点没变。</p>
        </Block>
      </Beside>

      <Beside id="point" picture={<Point />} notes={[
        <>{m`\vO`} 是两条虚线的交点。摆臂的斜度画得比真的大，真的 {m`\vO`} 更低、更远。</>,
        <>都从接地点量：{m`\vxO`} 往车内为正，{m`\vyO`} 从地面往上为正，单位 m。{m`\veta`} 是一个车轮的，往车外为正，没有单位。车停着，没有歪。</>,
      ]}>
        <Block id="point" big title="车轮绕着哪一点转">
          <p>找出这唯一的动法，先写下假设：</p>
          <ul>
            <li>只看从车后面看过去的这个平面，前后方向的事不管；</li>
            <li>摆臂不变形，销轴和球头没有摩擦；</li>
            <li>轮胎踩着地的那一点，跟着车轮一起动。</li>
          </ul>
          <Step kind="derive">坐在车身上看。下球头绕着销轴走圆弧，所以它此刻的速度垂直于下摆臂；上球头的速度垂直于上摆臂。平面里的刚体，每一瞬间都等于绕着某一点在转，每一点的速度都垂直于它到那一点的连线。所以车轮绕着转的那一点，既在下摆臂的延长线上，也在上摆臂的延长线上，只能是两条线的交点。它叫<strong>瞬心</strong>，记作 {m`\vO`}。</Step>
        </Block>
        <Block id="path" title="接地点往外挪一点">
          <Step kind="derive">接地点也绕着 {m`\vO`} 转。从接地点量，{m`\vO`} 在车内侧 {m`\vxO`} 远、{m`\vyO`} 高的地方。车轮转过一个很小的角度，接地点升高的是 {m`\vxO`} 乘这个角度，往外挪的是 {m`\vyO`} 乘这个角度。两者相除：</Step>
          <Eq id="path" />
          <p>车轮自己也倒过了同一个角度，所以每抬 1 米要倒 {m`1/\vxO`} 弧度，后面会用到。</p>
          <Checks>
            <li>单位：米除以米，没有单位。</li>
            <li>两根摆臂都水平：交点在无穷远，{m`\veta = 0`}，接地点直上直下。</li>
            <li>这辆车的摆臂：{m`\vxO = ${q("xO")}`}，已经到了车的另一侧外面；{m`\vyO = ${q("yO")}`}。{m`\veta = ${q("eta")}`}，车轮抬 10 mm，接地点往外挪 <V id="out10" />。</li>
          </Checks>
        </Block>
      </Beside>

      <Beside id="work" picture={<Work />} notes={[
        <>箭头都是车轮受到的力，单位 N，{m`N`}、{m`F`} 量在接地点。{m`S`} 是弹簧和防倾杆在这一个车轮处合起来往下压的力。内侧的各个量都小一些。摆臂的斜度画得比真的大。车轮自己的重量没有画。</>,
        <>力臂是从 {m`\vO`} 到力的作用线的垂直距离。只画了外侧车轮，摆臂的斜度画得比真的大。</>,
      ]}>
        <Block id="work" big title="弹簧没有见过的那一份">
          <p>接地点往外挪得很少，可是侧向力很大，它推着接地点走过这一点距离，就做了功。</p>
          <Step kind="approx">先把车轮当成没有质量，下面的式子只管从车身传下来的力。真的车轮这一头每个按 <V id="wheelKg" /> 算（假设），它的重量 <V id="wheelN" /> 直接压在地上，左右一样多，两轮相减时正好消掉。过弯时它自己也往外甩，这一份，本章后面单独补上。</Step>
          <Step kind="derive">设想过弯时，外侧车轮相对车身再抬起一点 {m`\mathrm d\vz`}。地面往上的力做功 {m`\vNout\,\mathrm d\vz`}。侧向力 {m`\vFout`} 指向弯心，也就是朝着车身；接地点却往外挪了 {m`\veta\,\mathrm d\vz`}，方向相反，做的是负功。摆臂不变形、没有摩擦，一点功也不吃，剩下的全部压进弹簧和防倾杆，它们在车轮处一共出力 {m`\vSout`}：</Step>
          {d`\vNout\,\mathrm d\vz - \vFout\,\veta\,\mathrm d\vz = \vSout\,\mathrm d\vz`}
          <Step kind="derive">内侧车轮的侧向力也指向弯心，但对它来说是朝外，和接地点挪的方向一样，做正功，符号反过来。约掉 {m`\mathrm d\vz`}：</Step>
          <Eq id="wheel" />
          <p>外侧轮压地面的力，比弹簧和杆给它的多出 {m`\veta\vFout`}；内侧轮少掉 {m`\veta\vFin`}。<strong>这两份力真的压在地上，弹簧却没有因为它们多压短一丝一毫。</strong>它们是顺着摆臂过去的。</p>
        </Block>
        <Block id="lever" title="换个办法，也看得到">
          <Again eq="wheel" />
          <p>不算弹簧压在下摆臂上的力，两根摆臂只能沿着自己推或拉，这两个力都穿过 {m`\vO`}，对 {m`\vO`} 没有力矩。所以地面的两个力对 {m`\vO`} 的力矩之差，{m`\vNout\vxO-\vFout\vyO`}，只能由弹簧和杆来顶。除以 {m`\vxO`}，就是上面左边的式子。如果地面的合力正好对着 {m`\vO`}，弹簧就什么也感觉不到。</p>
          <Checks>
            <li>{m`\veta = 0`}：{m`\vNout = \vSout`}，全部经过弹簧和杆。</li>
            <li>这辆车开到极限，外侧前轮出 <V id="outF" /> 侧向力，压着地面 <V id="outN" />，其中 <V id="by" /> 是摆臂直接传下去的，<V id="wheelN" /> 是车轮自己的重量，还有 <V id="flung" /> 是它自己往外甩压过来的，剩下的才经过弹簧和杆。</li>
          </Checks>
        </Block>
      </Beside>

      <Beside id="centre" picture={<Centre />} notes={[
        <>两根柱子是两个车轮压地面的力。{m`\vD`} 从不过弯时的那条虚线量起，外侧多压、内侧少压，两边一样多，单位 N。摆臂那一份画得比真的大。</>,
        <>{m`\vhc`} 从地面往上量，地面是 0，往上为正，单位 m。它是一根轴的，左右合起来只有一个。车停着，没有歪。</>,
        <>{m`\vhc`} 和重心高 {m`\vh`} 都从地面量起。高度是示意，不是按这辆车画的。</>,
      ]}>
        <Block id="sum" big title="两个车轮合起来">
          <Step kind="derive">载荷转移 {m`\vD`} 是外侧多压的，也是内侧少压的，所以等于两轮之差的一半。把<R eq="wheel" />的两个式子相减：</Step>
          {d`\vD = \tfrac12\left(\vNout-\vNin\right) \qquad {}= \tfrac12\left(\vSout-\vSin\right) \qquad {}+ \tfrac12\,\veta\left(\vFout+\vFin\right)`}
          <p>最后的括号正好是这根轴的全部侧向力 {m`\vF`}，左右两个轮子各出多少都没有关系。两边乘轮距 {m`\vT`}，最后一项变成 {m`\vF`} 乘 {m`\veta\vT/2`}。</p>
        </Block>
        <Block id="centre" title="侧倾中心，是一个高度">
          <Step kind="define">力乘 {m`\veta\vT/2`} 得到力矩，所以它是一个高度。在图上也找得到：从接地点往 {m`\vO`} 画一条线，走到车的中线时，正好升到这么高。左右对称，另一侧的线也在这里穿过中线。这个点叫<strong>侧倾中心</strong>：</Step>
          <Eq id="height" />
          <Eq id="axle" />
        </Block>
        <Block id="handed" title="就像在这个高度交给车身">
          <p>侧向力想把车掀翻，力臂是重心高 {m`\vh`}。其中 {m`\vhc`} 那一截由摆臂顶住，剩下的 {m`\vh-\vhc`} 才轮到弹簧和杆。<strong>看起来，就像侧向力在 {m`\vhc`} 这么高的地方交给了车身。</strong>这是算出来的结果，不是假设。</p>
          <Checks>
            <li>{m`\vhc = 0`}：回到<R eq="arb/moment" />，那里的 {m`\vK\vph`} 就是这里的第一项。</li>
            <li>换一条路：车身相对车轮绕 {m`\vO`} 转，车轮相对地面绕接地点转，两个转动合起来，车身相对地面的转动中心就在这两点的连线上。左右各有一条这样的线，交点是侧倾中心。所以<strong>车身刚开始歪的时候，就是绕着它转的</strong>。在这一点上横着推，推力走不出距离，不做功，车身也就不歪。两种说法是同一件事。</li>
          </Checks>
        </Block>
      </Beside>

      <Explore id="pivot" code={ARMS} controls={<PivotKnob />} reads={<PivotReads />} notes={<>
        <p>{m`\vO`} 的高度没变，{m`\vxO`} 变小，连线就更陡，到中线时升得更高。要画出后轴的 <V id="rcR" />，由<R eq="height" />，{m`\vxO`} 得从 <V id="xO" /> 缩到 <V id="goalO" />；从那里往上球头连线，走到车身端时离地 <V id="pivot" />。</p>
        <p>代价是 {m`1/\vxO`} 跟着变大，车轮每抬 10 mm 倒的角度从 <V id="tiltWas" /> 变成 <V id="tiltNow" />。动一个尺寸，两件事一起变。</p>
      </>}><Pivot /></Explore>

      <Beside id="used" picture={<Used />} notes={[
        <>{m`\vhcf`} 和 {m`\vhcr`} 是前轴和后轴各自的侧倾中心，从地面往上量，单位 m，图里写成 mm。车停着，没有歪。</>,
        <>蓝：没歪时，接地点到 {m`\vO`} 的连线。红：车身往弯外歪了 1° 以后。斜度放大了，车身歪得也画大了。</>,
      ]}>
        <Block id="used" big title="画出来的，和实验室用的">
          <p>这里有一处对不上，要说清楚。摆臂的硬点前后轴一样，画出来的侧倾中心都在 <V id="drawn" />：</p>
          <table className="values"><thead><tr><th scope="col">右侧（mm）</th><th scope="col">离接地点多远</th><th scope="col">离地多高</th></tr></thead><tbody>
            {POINTS.map(([name, p]) => <tr key={name}><th scope="row">{name}</th><td><data>{Math.round(p.across * 1000)}</data></td><td><data>{Math.round(p.up * 1000)}</data></td></tr>)}
          </tbody></table>
          <p>实验室计算过弯时，用的却是前 <V id="rcF" />、后 <V id="rcR" />。这两个数是假设的，不是从这套摆臂量出来的。实验室只向摆臂要一样东西：车身高度改了以后，侧倾中心跟着变多少。<strong>后面的式子和数，都用 <V id="rcF" /> 和 <V id="rcR" />。</strong></p>
        </Block>
        <Block id="leaning" title="车身歪了以后，它不在原来的地方">
          <p>车身一歪，两侧摆臂的斜度就不再一样，外侧的 {m`\veta`} 变小，内侧的变大，而外侧出的侧向力多。用这套摆臂算，车身歪 1° 时，效果相当于侧倾中心从 <V id="drawn" /> 降到 <V id="leaning" />。</p>
          <p>实验室和这一页都把它当作不变，<strong>所以摆臂那一份多算了一成左右</strong>。</p>
        </Block>
      </Beside>

      <Beside id="own" picture={<Own />} notes={[<>{m`\vhu`} 从地面往上量，单位 m，按真的比例画。{m`\vmw`} 是一个车轮这一头的，单位 kg。{m`\vMu`} 是一整根轴的，往弯外掀为正，单位 {m`\mathrm{N\cdot m}`}，直走时没有。</>]}>
        <Block id="own" big title="车轮自己，也搬走一份">
          <p>过弯时，车轮这一头也要往外甩。拉住它的力直接来自轮胎，没有交给车身，弹簧和杆更不知道。</p>
          <Step kind="derive">{m`\vn`} 个 g 时，两个车轮一共往外甩 {m`2\vmw\vn\vg`}。这股力作用在 {m`\vhu`} 那么高的地方，把整根轴往弯外掀，力矩是 {m`2\vmw\vn\vg\,\vhu`}。这根轴的侧向力里，也有同样大的一份留在车轮上，没有传到车身，摆臂就少传 {m`2\vmw\vn\vg\,\vhc`}。每 1 g 一共多搬</Step>
          <Eq id="own" />
          <p>{m`\vhu = ${q("hub")}`} 是假设的，和车轮的半径差不多。这辆车前轴 {m`\vMu = ${q("MuF")}`}，后轴 <V id="MuR" /> N·m，加起来占全部力矩的 <V id="ownPart" />。</p>
          <Checks>
            <li>{m`\vhc = \vhu`}：侧倾中心和车轮的重心一样高，什么也不多搬。</li>
            <li>单位：{m`\mathrm{kg\cdot m/s^2\cdot m = N\cdot m}`}。</li>
          </Checks>
        </Block>
      </Beside>

      <Beside id="carry" picture={<Carry />} notes={[
        <>说的是一根轴受的力矩，单位 {m`\mathrm{N\cdot m}`}。红的两份不经过弹簧，但是都经过轮胎。</>,
        <>一整条是 1，也就是 {m`\vn\,\vm\vg\vh`}，图里只画了前面一小段。{m`\vQ`} 每根轴各有一个，没有单位；直走也能算，它只看车的形状和刚度。</>,
      ]}>
        <Block id="carry" big title="绕过了弹簧，绕不过轮胎">
          <Step kind="derive">车身歪的角度仍然是两段相加，只是两段受的力矩不一样大：弹簧和杆受的是 {m`\vD\vT`} 减去摆臂的和车轮自己的，轮胎受的是全部。这根轴的侧向力取 {m`\vF = \vn\vW`}（<R eq="whole/demand" />）：</Step>
          {d`\vph = \frac{\vD\,\vT-\vn(\vW\vhc+\vMu)}{\vK}+\frac{\vD\,\vT}{\vKt}`}
          <Step kind="derive">解出 {m`\vD\vT`}。两边乘 {m`\vK`}，{m`\vD\vT`} 前面是 {m`1+\vK/\vKt`}，由<R eq="spring/tyre" />，它就是 {m`\vK/\vKx`}：</Step>
          <Eq id="tyre" />
          <p>车头正在转、左右后轮推得不一样时，侧向力会偏开 {m`\vn\vW`} 一点。实验室用的是真正的侧向力，这一页先不管：对平衡的影响，稳稳过弯时很小，入弯和出弯也只有零点几个百分点。</p>
        </Block>
        <Block id="kept" title="轮胎一让，又还回去一些">
          <p>不经过弹簧的没有全留住，要乘 {m`\vKx/\vK`}。它把轮胎压扁，车身因此多歪一点，弹簧和杆又接过去一些。这个倍数<P id="spring" />算过：前轴 <V id="keptF" />，后轴 <V id="keptR" />。</p>
          <Step kind="define">全部要顶住的力矩是 {m`\vn\,\vm\vg\vh`}。摆臂和车轮自己留住的，在里面占几成，记作 {m`\vQ`}：</Step>
          <Eq id="part" />
          <p>这辆车 {m`\vQf = ${q("Qf")}`}，{m`\vQr = ${q("Qr")}`}。</p>
        </Block>
      </Beside>

      <Beside id="parts" picture={<Parts />} notes={[
        <>{m`\vhb`} 和 {m`\vh`} 都从地面往上量，单位 m。{m`\vph`} 从竖直线量起，往弯外歪为正。歪的角度画大了。</>,
        <>一整条是全部的载荷转移，从 0 到 1。{m`\vlamp`} 只按刚度算，{m`\vlam`} 是把两头红的也算进去以后的。分界往左，就是前轴少分。</>,
      ]}>
        <Block id="roll" big title="放回整车：车身歪多少">
          <Again eq="tyre" />
          <Step kind="derive">两根轴的加起来，得到 {m`(\vKxf+\vKxr)\vph+\vn\,\vm\vg\vh(\vQf+\vQr)`}。它要顶住侧向力的 {m`\vn\,\vm\vg\vh`}，还有重心歪出去以后重力的那一份。车身绕着侧倾中心歪，所以重心移出去的不是 {m`\vh\vph`}，是 {m`(\vh-\vhb)\vph`}，其中 {m`\vhb = (\vWf\vhcf+\vWr\vhcr)/(\vm\vg)`}。两边相等，解出 {m`\vph`}：</Step>
          <Eq id="roll" />
          <p>1 g 时车身歪的角度，从 <V id="spring/roll1" /> 减到 <V id="roll" />。</p>
        </Block>
        <Block id="share" title="抬高哪一头，哪一头就多分">
          <Step kind="approx">重心歪出去的那一点，<P id="spring" />算过不到百分之二，这里略去（代码里没有略）。那么 {m`(\vKxf+\vKxr)\vph = \vn\,\vm\vg\vh(1-\vQf-\vQr)`}。前轴按刚度分走其中的 {m`\vlamp = \vKxf/(\vKxf+\vKxr)`}，再加上自己的 {m`\vQf`}，就是 {m`\vlam = \vlamp(1-\vQf-\vQr)+\vQf`}。整理一下：</Step>
          <Eq id="share" />
          <p>{m`\vlamp`} 由弹簧、杆和轮胎决定，后面两项是没经过弹簧的改的。车轮自己那一份前后差不多大，把 {m`\vlam`} 往一半拉一点，从 <V id="lamP" /> 到 <V id="lamOwn" />。</p>
          <p>摆臂的一份看高低：<strong>前轴的侧倾中心抬高，前轴一定多分；后轴的抬高，前轴一定少分。</strong>这辆车后面高，{m`\vlam`} 再降到 <V id="lam" />。两样加起来，小模型的平衡从 <V id="spring/B" /> 变成 <V id="B" />。</p>
          <Checks>
            <li>{m`\vhcf = \vhcr = 0`}，车轮也没有质量：两个 {m`\vQ`} 都是零，回到<P id="spring" />。</li>
            <li>轮胎压不扁，车轮没有质量，两个侧倾中心都和重心一样高：{m`\vQf+\vQr = 1`}，车一点不歪；{m`\vlam = \vQf = \vWf/(\vm\vg)`}，每根轴按自己压着的重量分，刚度从式子里消失了。</li>
            <li>两个高度都是假设的。后轴如果差 20 mm，{m`\vlam`} 就差 <V id="offBy" />。</li>
          </Checks>
        </Block>
      </Beside>

      <Explore id="height" code={SPLIT} controls={<HeightKnobs />} reads={<HeightReads />} notes={<p>红条和空着的一截不经过弹簧，弹簧和杆怎么调都碰不到它们。只抬前轴到 <V id="even" />，两头的摆臂正好抵消。</p>}><Height /></Explore>

      <Beside id="even" picture={<Even />} notes={[<>横轴是平衡 {m`\vB`}，实验室的完整计算，每一行一种弯。0 是前后两根轴同时用满。箭头是摆臂把这辆车推过去的那一段。</>]}>
        <Block id="even" big title="前后一样高，并不等于不偏">
          <Step kind="derive">摆臂不改变 {m`\vlam`}，就是<R eq="share" />的后两项里，摆臂的两份抵消，{m`(1-\vlamp)\vQf = \vlamp\vQr`}。车轮自己的先不管。代进<R eq="part" />，轮胎的 {m`\vKx`} 全部约掉，只剩</Step>
          {d`\frac{\vhcf}{\vhcr} = \frac{\vKf/\vWf}{\vKr/\vWr}`}
          <p>右边是每压 1 N 重量，各有多硬。{m`\vlamp = ${q("lamP")}`}，前轴压着的重量却只占 <V id="weightF" />，所以前轴硬得多，侧倾中心要高出差不多一倍：后轴 <V id="rcR" />，前轴就要 <V id="even" />。这辆车前低后高，离这个条件更远，摆臂就把载荷往后轴推。</p>
          <p>完整计算同意：前轴抬到 <V id="even" />，三种弯都大致回到摆臂不传时的样子，最多差半个点左右。原来的高度往甩尾那边偏，中速弯和快弯更明显。</p>
        </Block>
      </Beside>

      <Beside id="high" picture={<High />} notes={[
        <>竖轴是横向加速度每 1 g，车身歪多少度。横轴的 0 是地面，往左是地面以下。</>,
        <>灰色的范围是两根防倾杆能调出来的 {m`\vlam`}，竖着的尺寸线量的是它有多宽。中间的白线是原来的防倾杆。</>,
      ]}>
        <Block id="high" big title="抬到重心那么高，让车一点不歪？">
          <p>从<R eq="roll" />看，侧倾中心越高，车歪得越少。抬到重心，车还是会歪 <V id="rollTop" />，那主要是轮胎被压扁，摆臂管不着；弹簧却可以想多软就多软。为什么不这样做？后面三屏是三个代价。</p>
          <p>那就反过来，放到地面以下？{m`\vhc`} 变成负数，摆臂倒过来帮着掀车，弹簧和杆要扛的比全部还多，车歪得更厉害：低 50 mm 时是 <V id="rollLow" />。</p>
          <p>所以一般放在离地不高的地方，剩下的侧倾交给弹簧和杆，它们可以调。</p>
        </Block>
        <Block id="swing" title="第一个代价：平衡没法调了">
          <p>弹簧和杆只能分配经过它们的那一份。摆臂传走的越多，留给它们分的越少。到了重心那么高，怎么调都几乎是同一个数。</p>
          <p>一起抬高时，{m`\vlam`} 从按刚度分，一路走到按重量分。这辆车刚度偏前，重量偏后，所以往下走，更容易甩尾。一辆车头很重、前面却很软的车，方向就反过来。</p>
        </Block>
      </Beside>

      <Beside id="lift" picture={<Lift />} notes={[
        <>{m`\vU`} 是一根轴的，左右合起来，往上为正，单位 N。红箭头是摆臂推车身的力。摆臂的斜度画得比真的大。下面四条是后轴。</>,
        <>坐在车身上看，车轮跳起 30 mm。蓝是跳起以前，红是跳起以后。摆臂的斜度画得比真的大。下面四条是后轴。</>,
      ]}>
        <Block id="jack" title="第二个代价：车身被顶起来">
          <Step kind="derive">把<R eq="wheel" />的两个式子相加，不是相减：{m`\vNout+\vNin = \vSout+\vSin+\veta(\vFout-\vFin)`}。左边是这根轴压着的重量，没有变。所以弹簧少扛了后面那一份，要伸长一点，车身就升高了：</Step>
          <Eq id="jack" />
          <p>外侧轮压得重，出的侧向力也大，所以只要侧倾中心在地面以上，{m`\vU`} 就总是往上。这叫<strong>抬升</strong>。用这辆车的数，开到极限时后轴被抬 <V id="upR" />，车尾升高 <V id="riseNow" />，前面更少。实验室没有算这一项，所以在那里你看不到它。</p>
        </Block>
        <Block id="scrub" title="第三个代价：过坎时轮胎横着蹭地">
          <p>车轮上下跳，接地点就按 {m`\veta`} 左右挪。侧倾中心越高，挪得越多，轮胎凭空多出一点侧偏角，抓地跟着忽大忽小，胎也磨得快。</p>
          <p>侧倾中心都在 <V id="high" /> 时，要蹭 <V id="scrubHigh" />；和重心同高，<V id="top" /> 时，是 <V id="scrubTop" />。</p>
        </Block>
      </Beside>

      <Beside id="design" picture={<Design />} notes={[
        <>坐在车身上看，车身不动、车轮抬起。两组摆臂抬得一样高。</>,
        <>同一套摆臂，三种车身高度，单位 mm，从地面往上量。车停着，没有歪。</>,
        <>外侧前轮开到极限时，车轮这一头受的力。红箭头是摆臂给的，沿着臂。没有画弹簧。</>,
      ]}>
        <Block id="design" big title="为什么上短下长，还不平行">
          <p>设计摆臂，就是挑 {m`\vO`} 放在哪里。它有两个坐标，正好管两件事：{m`\vyO/\vxO`} 决定侧倾中心多高，{m`1/\vxO`} 决定车轮抬起时倒多快。</p>
          <p>两根一样长又平行，{m`\vO`} 永远在无穷远，车轮就永远和车身平行，车身往外歪多少，车轮也跟着往外歪多少。上面短一点、斜一点，车轮抬起时顶部就往车内倒，抵掉一部分。</p>
        </Block>
        <Block id="short" title="为什么不能太短">
          <p>车身上下动的时候，摆臂的斜度跟着变，{m`\vO`} 也就跟着跑。臂越短，同样的高度变化转过的角度越大，跑得越远。这辆车的车身每降 1 mm，侧倾中心要降 <V id="perMm" /> mm：</p>
          <table className="values"><thead><tr><th scope="col">车身</th><th scope="col">{"低 20\u00a0mm"}</th><th scope="col">默认</th><th scope="col">{"高 20\u00a0mm"}</th></tr></thead><tbody>
            <tr><th scope="row">侧倾中心（由这套摆臂算）</th><td><V id="low20" /></td><td><V id="drawn" /></td><td><V id="up20" /></td></tr>
            <tr><th scope="row">{"车轮每抬 10\u00a0mm，倒多少"}</th><td><V id="tiltLow" /></td><td><V id="tiltWas" /></td><td><V id="tiltUp" /></td></tr>
          </tbody></table>
          <p>想让它稳，臂要长；可是车身里面还要放发动机和变速箱，长不到哪里去。</p>
        </Block>
        <Block id="stiff" title="凭什么说摆臂是硬的">
          <p>对两个球头取力矩，外侧前轮的下摆臂要沿着自己顶 <V id="force" />，比侧向力还大，因为地面在它下面，像一根杠杆。</p>
          <p>力沿着臂走，钢只被压短，不被扳弯。就算每条腿只有 1 平方厘米的钢，也只短 <V id="short" />；同一时刻，车轮的行程是 <V id="travel" />。所以当它不变形，没有问题。A 字形的两条腿也是为了这个：让力都沿着腿走，臂才能又轻又硬。</p>
        </Block>
      </Beside>

      <Beside id="ride" picture={<Ride />} notes={[<>粗线是重心到侧倾中心的距离，也就是侧向力掀车身的力臂。侧倾中心取前后按重量的平均。蓝是原来，红是降低以后。</>]}>
        <Block id="ride" big title="坐进 GT7 里怎么用">
          <p>GT7 的菜单里没有摆臂，也没有公布侧倾中心。唯一能碰到它的是<strong>车身高度</strong>（菜单的叫法还没有在游戏里核对）。能用的只有几条判断：</p>
          <ul>
            <li><strong>别指望降车身来减少侧倾。</strong>侧倾中心降得比重心还多，力臂没有变短，这辆车前后都降 10 mm，歪的角度几乎不变。降车身的好处在别处：重心低了，左右一共少搬一点载荷。</li>
            <li><strong>只降一头，平衡会动一点。</strong>降前面，前轴少分，往甩尾走；降后面，往推头走。不过光是摆臂这一份，降 10 mm 还抵不上前防倾杆从默认挪一格。车高还会改变空气往下压的力，那一份要另外算。</li>
            <li><strong>换一辆车，防倾杆可能没那么灵。</strong>杆只能分经过它的那一份。如果把两根杆从头调到尾，平衡都不怎么动，除了内侧轮已经离地，也可能是这辆车的侧倾中心高。这时去改别的，不要继续拧杆。</li>
          </ul>
        </Block>
      </Beside>

      <Block id="rule" big title="带走一条规则">
        <p><strong>动手拧弹簧和杆以前，先问有多少载荷根本不经过它们。</strong>车轮自己往外甩的一份从来不经过。侧倾中心越高，顺着摆臂直接走的就越多，留给弹簧和杆去分的就越少。抬高哪一头，哪一头就比原来多分一份，而这一份，弹簧和杆怎么拧都几乎不变。</p>
        <p><strong>什么是假设的。</strong>侧倾中心的高度是假设的，车轮那一头有多重、重心多高也是，所以别记这里的大小。能带走的是方向。</p>
        <p><strong>还欠着的。</strong>补上这两样以后，左右搬的载荷在前后轴怎么分，就讲完了：一份顺着摆臂走，一份是车轮自己的，一份经过弹簧和杆，最后都压在轮胎上。小模型和只打开这几件事的完整计算差不到 0.1 个点。例外是车身降到最低、弹簧又很软：过弯时车会压到限位的缓冲块，小模型没有算它。</p>
        <p>不过默认设定下，中速弯里小模型说 <V id="B" />，全部打开的完整计算说 <V id="s55" />。剩下的差别不在弹簧、杆和摆臂怎么分。下一笔账已经露了头：车轮每抬 1 米，自己要倒 {m`1/\vxO`} 弧度；车身又带着它往外歪。两件事合起来，轮子踩在地上是正的还是斜的？斜着的轮胎，抓地还一样吗？<P id="camber" />接着讲。</p>
        <p>另外两笔记在这里：抬升没有放进实验室；刹车和加速时，摆臂在前后方向上也会传走一份，让车头少点一点头，这里和实验室都没有算。</p>
      </Block>
    </>
  );
}
