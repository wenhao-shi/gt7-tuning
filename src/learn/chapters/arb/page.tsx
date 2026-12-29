import { codeOf } from "../../kit/code.ts" with { type: "macro" };
import { kit } from "../../kit/kit.tsx";
import { Checks, Step } from "../../kit/Prose.tsx";
import { Arm, Balance, Bench, BenchKnob, BenchReads, Ends, Lever, Mechanics, Roll, Share, ShareKnobs, ShareReads, Sizes, Springs, Tube } from "./figures.tsx";

const { m, d, q, quote, V, Eq, R, P, Again, Beside, Block, Explore } = kit("arb");

/** 每个实验背后正在跑的代码 */
const BENCH = codeOf("parts/arb/law.ts", "bladeAngle", "polar", "arbCompliance", "arbRate"), SHARE = codeOf("learn/chapters/arb/roll.ts");

export default function Arb() {
  return (
    <>
      <p className="lead"><P id="whole" />剩下一个问题：过弯时一共要搬多少载荷，车身说了算；可是前后两根轴各搬多少，还没有人管。</p>
      <p>两根轴想同时用满，前轴应当分走 {m`\vlam = ${q("whole/star")}`}，这叫<strong>平衡点</strong>：比它大，车头先滑；比它小，车尾先滑。这一页先弄清楚这个比例由什么决定，再从钢的变形开始，把决定它的那个零件一步步算出来。</p>

      <Beside id="roll" picture={<Roll />} notes={[
        <>{m`\vph`} 是车身中线和竖直线的夹角，单位 rad（弧度）。停着是 0，往弯外歪是正。图里画大了。</>,
        <>{m`\vK`}：把车身扳歪 {m`\vph`}，量悬挂往回扳的力矩，再除以 {m`\vph`}，单位 {m`\mathrm{N\cdot m/rad}`}。{m`\vD`}：和停着时比，外侧轮多压的 N，内侧轮少压同样多。</>,
        <>两根轴的 {m`\vph`} 是同一个角。{m`\vlam`} 是前轴搬的，占两根轴一共搬的几成，从 0 到 1，没有单位。箭头的长短按这辆车画。</>,
      ]}>
        <Block id="roll" big title="谁硬，谁多分">
          <p>过弯时车身往弯外歪，这叫<strong>侧倾</strong>，歪的角度记作 {m`\vph`}。先写下两条假设：</p>
          <ul>
            <li>车身是硬的，前后两头歪的角度一样；</li>
            <li>侧向力在地面那么高的地方传给车身。真车的悬挂杆件会把一部分直接传走，这一份<P id="links" />再加。</li>
          </ul>
        </Block>
        <Block id="stiffness" title="一根轴像一根扭转弹簧">
          <Step kind="approx">车身歪过去，前后两套悬挂都想把它扳正。每一套像一根扭转弹簧，歪 {m`\vph`} 就给出 {m`\vK\vph`} 的力矩，{m`\vK`} 叫<strong>侧倾刚度</strong>。悬挂夹在车身和车轮之间，给车身多大的力矩，就反过来给车轮多大的力矩。车轮不会跟着翻，因为地面顶住了：外侧轮多压 {m`\vD`}，内侧轮少压 {m`\vD`}，相隔 {m`\vT`}。所以对每根轴，</Step>
          <Eq id="moment" />
        </Block>
        <Block id="ratio" title="两根轴，比的是谁更硬">
          <Step kind="derive">两根轴的 {m`\vph`} 是同一个角。用前轴的去除两根轴的和，{m`\vph`} 和 {m`\vT`} 都约掉：</Step>
          <Eq id="share" />
          <p><P id="whole" />的未知数有了着落：<strong>哪根轴抵抗侧倾更硬，载荷转移就更多地落在哪根轴上</strong>。</p>
          <Checks>
          <li>单位：{m`\vK`} 都是 {m`\mathrm{N\cdot m/rad}`}，相除以后没有单位。</li>
          <li>前后一样硬，各分一半；后轴一点不抵抗，全归前轴。</li>
          <li>两头一起硬一倍，{m`\vlam`} 不变，只是车身少歪一半。<strong>决定平衡的是比例，不是软硬。</strong></li>
          </Checks>
        </Block>
      </Beside>

      <Beside id="spring" picture={<Springs />} notes={[
        <>{m`\vkw`}：车身夹住，只抬一个车轮，量要多大的力，除以抬了多高，单位 N/m。说的是一个车轮，不是一根轴。</>,
        <>{m`\vKs`} 是一整根轴的：左右两个弹簧加在一起，单位 {m`\mathrm{N\cdot m/rad}`}。画的力是和停着时比，多出来和少掉的那部分。</>,
        <>两个车轮一起抬，弹簧同样往上顶。它分不清车身是在歪，还是在平着动。</>,
      ]}>
        <Block id="wheel" big title="弹簧已经分好了一次">
          <p>{m`\vkw`} 是弹簧折算到车轮处的刚度，也就是车轮相对车身每抬一米，要多大的力。</p>
          <p>这辆车前面 {m`\vkw = ${q("kwF")}`}，后面 <V id="kwR" />。</p>
        </Block>
        <Block id="springs" title="歪过去，两边弹簧一压一松">
          <Step kind="derive">车身歪 {m`\vph`}，左右车轮离中线 {m`\vT/2`}，一侧的弹簧多压 {m`\vT\vph/2`}，另一侧少压同样多。每侧的力改变 {m`\vkw\vT\vph/2`}，力臂又是 {m`\vT/2`}，两侧加起来是 {m`2\cdot\vkw\frac{\vT\vph}2\cdot\frac{\vT}2`}：</Step>
          <Eq id="springRoll" />
          <p>算出来侧倾刚度前 <V id="KsF" />、后 <V id="KsR" /> kN·m/rad。只靠弹簧，{m`\vlam = ${q("springOnly")}`}，比想要的大不少。</p>
        </Block>
        <Block id="need" title="还缺一个只管侧倾的零件">
          <p>那就换弹簧，前面软一点，后面硬一点？可以，但弹簧还管着别的事：过颠簸时车轮能不能贴住路面，刹车时车头沉多少，高速时下压力把车压低多少。为了过弯去改它，这些全跟着变。</p>
          <p>所以想要一个只管侧倾的零件：<strong>车身平着上下动的时候不出力，歪的时候才出力。</strong>这就是防倾杆。</p>
        </Block>
      </Beside>

      <Beside id="mechanism" picture={(at) => <Mechanics at={at} />} notes={[<>坐在车身上看，所以车身不动。</>, ...[0, 1].map(() => <>坐在车身上看，所以车身不动。车轮上下的行程画得比真的大几倍。</>), <>凑近看一头。为了看清胳膊，弹簧先拿掉了。</>]}>
        <Block id="rest" big title="它怎么做到只管侧倾">
          <p>一根钢管横穿车身，用两个橡胶衬套托住，可以在里面自由转动。管子两端各伸出一条胳膊，胳膊尖端用一根竖着的连杆接到左右车轮的摆臂上。红色的是防倾杆，灰色的弹簧和它并排干活。</p>
        </Block>
        <Block id="heave" title="两轮一起抬，它不出力">
          <p>两个车轮一起抬起来，比如压过一道横着的坎。两条胳膊抬得一样高，整根管子在衬套里转过一个角度。没有哪里被拧，也没有哪里被扳弯，所以<strong>一点力都不出</strong>。弹簧照样被压缩。</p>
        </Block>
        <Block id="tilt" title="一高一低，它才出力">
          <p>过弯时车身歪了，外侧车轮相对车身抬起，内侧落下。两条胳膊往相反的方向转，管子被拧，胳膊被扳弯。钢想弹回去，就把抬起的一侧往下压、把落下的一侧往上拉（白色箭头），正好是把车身扳正的方向。</p>
        </Block>
        <Block id="turn" title="调档位，转的是胳膊">
          <p>这辆车的胳膊是一片扁钢，可以绕自己的长轴转。平着放，力作用在薄的方向，容易弯；立起来，力作用在宽的方向，几乎不弯，变形就都压到管子上去了。<strong>调防倾杆的档位，转的就是这两片胳膊。</strong>前杆有六档，后杆有七档。</p>
          <p>动作清楚了，剩下的是数：档位转一格，杆硬多少？钢管和扁钢都只是金属，它们有多硬应当能算出来。</p>
        </Block>
      </Beside>

      <Beside id="twist" picture={<Tube />} notes={[
        <>{m`\vpsi`}：右端比左端多转的角度，绕管子的轴线量，没有拧时是 0，单位 rad。{m`\vgam`} 是同一条线歪过去的角度，也是 rad。蓝虚线是没拧时，管长画短了。</>,
        <>{m`\vtau`} 是剪应力：沿着面推的力，除以这个面的面积，单位 Pa。推多大、歪多少，一除就是 {m`\vGs`}。</>,
        <>转过来看右端的断面。{m`\vrho`} 从轴线量起。{m`\vM`} 是作用在这一端的扭矩，另一端有一个大小相同、方向相反的，单位 {m`\mathrm{N\cdot m}`}。</>,
      ]}>
        <Block id="strain" big title="拧一根管子要多大力">
          <Step kind="derive">先看形状。管子两端相对转过 {m`\vpsi`}，在离轴线 {m`\vrho`} 的地方，一条原来平行于轴线的直线被拉斜：它的一端比另一端多走了 {m`\vrho\vpsi`}，摊在整根管长 {m`\vLt`} 上。歪的角度叫剪应变：</Step>
          <Eq id="strain" />
        </Block>
        <Block id="steel" title="钢被剪歪，就往回扳">
          <Step kind="fit">再看材料。钢被剪歪多少，就在单位面积上用多大的力往回扳。变形不大时，两者成正比，这是测出来的，比例 {m`\vGs`} 叫剪切模量，各种钢都差不多：</Step>
          <Eq id="hooke" />
        </Block>
        <Block id="torsion" title="一圈一圈加起来">
          <Again eq="strain" /><Again eq="hooke" />
          <Step kind="derive">最后加起来。横截面上离轴线 {m`\vrho`} 的一圈，面积是 {m`2\pi\vrho\,\mathrm d\vrho`}，每单位面积出力 {m`\vtau`}，力臂是 {m`\vrho`}：</Step>
          {d`\vM = \int \vrho\cdot\vtau\cdot 2\pi\vrho\,\mathrm d\vrho = \frac{\vGs\vpsi}{\vLt}\int_{\vDin/2}^{\vDout/2}\! 2\pi\vrho^3\,\mathrm d\vrho`}
          <Eq id="torsion" />
          <Checks>
          <li>单位：{m`\mathrm{(N/m^2)\cdot m^4/m = N\cdot m}`}。</li>
          <li>管子长一倍，软一半；内径等于外径，什么也不剩。</li>
          <li>外径的四次方减去内径的四次方：两个直径都加一成，硬 <V id="fourth" />；只加外径、壁厚不变，硬 <V id="sameWall" />。所以换防倾杆时，直径差几毫米就很明显。</li>
          </Checks>
        </Block>
      </Beside>

      <Beside id="arm" picture={<Arm />} notes={[
        <>{m`y`} 从中间层量起，往下是正。{m`\vI`} 只看截面的形状，绕中间层算，单位 m⁴。{m`\vE`}：每单位面积的拉力，除以拉长的比例，单位 Pa。</>,
        <>{m`\vdel`}：尖端沿着力的方向走了多远，没受力时是 0，单位 m。{m`\vc`} 沿着没弯的胳膊量。</>,
        <>{m`\vth`} 绕胳膊自己的长轴量：宽面朝着力是 0°，立起来是 90°。{m`\vIa`} 和 {m`\vIb`} 是同一个截面朝两个方向时的 {m`\vI`}。</>,
      ]}>
        <Block id="slices" big title="扳弯一条胳膊要多大力">
          <p>同样三步：形状、材料、加起来。假设胳膊一头夹死在管子上，从头到尾一样宽一样厚，弯得不多。（真的胳膊两头略窄，实验室也没有算这一点。）</p>
          <Step kind="derive">把胳膊切成许多薄片。弯的时候每一片仍是平的，只是相邻两片之间转了一点角度。设每米转过 {m`\kappa`}，离中间层 {m`y`} 的地方，每米就被拉长 {m`\kappa y`}。</Step>
          <Step kind="fit">钢被拉长时，单位面积往回拉的力和拉长的比例成正比，比例 {m`\vE`} 叫弹性模量，也是测出来的。</Step>
          <Step kind="derive">于是离中间层 {m`y`} 的地方，单位面积的力是 {m`\vE\kappa y`}，对中间层的力臂是 {m`y`}，整个截面加起来：{m`\int \vE\kappa y\cdot y\,\mathrm dA = \vE\vI\kappa`}，其中 {m`\vI = \int y^2\,\mathrm dA`}。宽 {m`\vwb`}、厚 {m`\vtb`} 的矩形，{m`\vI = \vwb\vtb^3/12`}。</Step>
        </Block>
        <Block id="bending" title="每一片转一点，尖端走一段">
          <div className="eq again">{m`\text{截面的力矩}=\vE\vI\kappa`}</div>
          <Step kind="derive">尖端的力 {m`\vFb`} 对离根部 {m`x`} 的那一片，力臂是 {m`\vc-x`}，所以 {m`\kappa = \vFb(\vc-x)/(\vE\vI)`}。这一小段转过 {m`\kappa\,\mathrm dx`}，带着外面长 {m`\vc-x`} 的一截一起转，尖端就移动 {m`\kappa(\vc-x)\,\mathrm dx`}。全部加起来：</Step>
          {d`\vdel = \int_0^{\vc}\frac{\vFb(\vc-x)^2}{\vE\vI}\,\mathrm dx`}
          <Eq id="bending" />
        </Block>
        <Block id="blade" title="转过一个角度，力分成两份">
          <Again eq="bending" />
          <Step kind="derive">现在把胳膊转过 {m`\vth`}。力分成两份：{m`\vFb\cos\vth`} 沿着薄的方向，{m`\vFb\sin\vth`} 沿着宽的方向，各弯各的。再把两份位移投影回力的方向，又各乘一次 {m`\cos\vth`} 和 {m`\sin\vth`}：</Step>
          <Eq id="blade" />
          <p>{m`\vIa = \vwb\vtb^3/12`} 是平放时的，{m`\vIb = \vtb\vwb^3/12`} 是立起来的，两者差 {m`(\vwb/\vtb)^2`} 倍，前杆是 <V id="upright" /> 倍。</p>
          <Checks>
          <li>单位：{m`\mathrm{N\cdot m^3/(N/m^2\cdot m^4) = m}`}。</li>
          <li>{m`\vth = 0`} 只剩第一项，{m`\vth = 90^\circ`} 只剩第二项，中间平滑地过渡。</li>
          </Checks>
        </Block>
      </Beside>

      <Beside id="ends" picture={<Ends />} notes={[
        <>两端的力大小一样、方向相反。{m`\vpsi`} 是两端之间的转角，所以每一端各转 {m`\vpsi/2`}。</>,
        <>蓝虚线是没受力时的胳膊。先被管子带着转过去一截，自己再弯一截 {m`\vdel`}。</>,
        <>{m`z`} 是一端走的路，不是两端相差多少；{m`\vFb`} 也是一端的力。{m`\vkb`} 的单位 N/m。</>,
      ]}>
        <Block id="series" big title="合成一根杆">
          <Step kind="derive">连杆推胳膊的力 {m`\vFb`} 一路传到管子，大小不变，所以管子和胳膊是<strong>串联</strong>的：受同样的力，变形相加。</Step>
          <p>先看管子。它受的扭矩是 {m`\vFb\vc`}，由 <R eq="torsion" />，两端相对转过 {m`\vFb\vc\vLt/(\vGs\vJ)`}。左右各分一半，再乘胳膊长 {m`\vc`}，胳膊尖端（以后叫<strong>杆端</strong>）因此退 {m`\vFb\vc^2\vLt/(2\vGs\vJ)`}。</p>
        </Block>
        <Block id="sum" title="再加上胳膊自己弯的">
          <Step kind="derive">管子那一份是 {m`\vFb\vc^2\vLt/(2\vGs\vJ)`}，胳膊那一份是 <R eq="blade" /> 的 {m`\vdel`}。加起来，除以 {m`\vFb`}：</Step>
          <Eq id="barRate" />
        </Block>
        <Block id="rate" title="杆端刚度">
          <p>{m`\vkb`} 是<strong>杆端刚度</strong>：两端朝相反方向各走一米要多大的力。式子左边是它的倒数，叫柔度，就是每加一牛退多少。串联时相加的是柔度。</p>
          <p>前杆只算管子是 <V id="tubeOnly" />，只算平放的胳膊是 <V id="bladeFlat" />。合起来比哪一个都软。</p>
          <Checks>
          <li>单位：第一项 {m`\mathrm{m^2\cdot m/(N\cdot m^2) = m/N}`}，第二项一样。</li>
          <li>胳膊无限硬，只剩管子，所以再怎么转胳膊，前杆也不会超过 <V id="tubeOnly" />。</li>
          </Checks>
        </Block>
      </Beside>
      <Explore id="bench" code={BENCH} controls={<BenchKnob />} reads={<BenchReads />} notes={<>
        <p>从最软的 D1 到最硬的 D6，胳膊自己硬了 <V id="upright" /> 倍，整根杆只从 <V id="soft" /> 到 <V id="hard" />，硬了 <V id="times" /> 倍。两段串联，软的那一段说了算：胳膊立直以后，说了算的就是管子。</p>
          <p>每格转的角度一样，中间几格却变得多，两头变得少。胳膊的柔度大致跟着 {m`\cos^2\vth`} 走，它在 0° 和 90° 附近都很平。</p>
      </>}><Bench /></Explore>

      <Beside id="hollow" picture={<Sizes solid={quote("solid")} times={quote("heavier")} shear={quote("shear")} />} notes={[<>两个断面按同一个比例画。拧同样的角度，要的扭矩一样大。</>, <>箭头是剪应力，从轴线往外按比例变长。钢只有灰色那一圈。</>, <>每一根柱子是一个档位。深灰是管子让的，哪一档都一样；浅灰是胳膊让的，胳膊越立，让得越少。</>]}>
        <Block id="hollow" big title="为什么做成这个尺寸">
          <p><strong>先看管子为什么是空心的。</strong>离轴线越远，钢被拉斜得越多，应力跟着 {m`\vrho`} 走。一圈钢的面积也跟着 {m`\vrho`} 走，所以这一圈出的力跟着 {m`\vrho^2`} 走。再乘力臂，它顶住的扭矩跟着 {m`\vrho^3`} 走，这就是上面积分里的那一项。中间的钢几乎白带着。前杆换成一样硬的实心杆，直径要 <V id="solid" />，重 <V id="heavier" /> 倍。</p>
        </Block>
        <Block id="shear" title="会不会拧断">
          <p>这辆车过弯到极限时，前杆的管子表面剪应力是 <V id="shear" />。做弹簧的钢要到几百兆帕才会永久变形，还差得远，所以尺寸由“要多硬”决定，不由“够不够结实”决定。</p>
        </Block>
        <Block id="match" title="胳膊和管子，为什么软硬差不多">
          <p>胳膊如果比管子硬得多，转它就没有用；软得多，管子就白做了。两段相当，转胳膊才能把整根杆调出两倍多的范围。</p>
          <p>这辆车是虚构的，管子和胳膊的尺寸都是按同类赛车假设的，GT7 没有公布自己的数。换一套尺寸，上面每一步照样成立。</p>
        </Block>
      </Beside>

      <Beside id="lever" picture={<Lever />} notes={[
        <>{m`\ve`}：杆端相对车身走的路，除以 {m`\vph`}，单位 m。它不是连杆装在哪里的尺寸，而是说：杆端走得像直接装在离中线 {m`\ve`} 的地方。</>,
        <>{m`\vKb`} 是一整根杆的，两端都算上了，单位 {m`\mathrm{N\cdot m/rad}`}。{m`\vkb`} 是一端的。</>,
        <>路程和力臂都从车身中线量起。</>,
        <>两根轴歪的是同一个 {m`\vph`}。浅灰是弹簧，深灰是防倾杆，单位 kN·m/rad，长短按这辆车的原始档位画。</>,
      ]}>
        <Block id="travel" big title="从杆端到整车">
          <p>杆端不在车轮上。连杆接在摆臂中间，比车轮靠里，所以车身歪过去时，杆端走得比车轮少。具体少多少要看每根杆件装在哪里，这个数取自实验室的三维几何：车身每歪 1 弧度，杆端走 {m`\ve = ${q("e")}`}，而车轮处是半个轮距，<V id="half" />。</p>
        </Block>
        <Block id="barroll" title="两端的力，对中线的力矩">
          <Step kind="derive">车身歪 {m`\vph`}，两端反向各走 {m`\ve\vph`}，每端的力是 {m`\vkb\ve\vph`}。力乘它走过的距离就是功，所以这个力对车身转动的力臂也是 {m`\ve`}。两端加起来，力矩是 {m`2\cdot\vkb\ve\vph\cdot\ve`}：</Step>
          <Eq id="barRoll" />
        </Block>
        <Block id="twice" title="靠里一点，要乘两次">
          <p>{m`\ve`} 出现两次：一次是走得少，一次是力臂短。折算到车轮处，刚度要乘 {m`(\ve/\tfrac{\vT}2)^2 = ${q("squared")}`}。前杆 D3 在杆端是 <V id="endF" />，到车轮只剩 <V id="atWheel" />。</p>
          <Checks>
          <li>单位：{m`\mathrm{N/m\cdot m^2 = N\cdot m}`}，每弧度。</li>
          <li>如果杆端就在车轮上，{m`\ve = \vT/2`}，得到 {m`\tfrac12\vkb\vT^2`}，和弹簧的 <R eq="springRoll" /> 一模一样。</li>
          </Checks>
        </Block>
        <Block id="answer" title="四份刚度，决定 λ">
          <Again eq="share" />
          <Step kind="derive">弹簧和防倾杆并排抵抗同一个侧倾角，力矩相加，所以每根轴 {m`\vK = \vKs+\vKb`}。代进 <R eq="share" />：</Step>
          <Eq id="answer" />
          <p><P id="whole" />的未知数，现在是一串从钢的性质一路算下来的数。前杆 D3 给 <V id="KbF" />，后杆 D4 给 <V id="KbR" /> kN·m/rad，加上弹簧的 <V id="KsF" /> 和 <V id="KsR" />，这辆车 {m`\vlam = ${q("lam")}`}。</p>
        </Block>
      </Beside>
      <Explore id="share" code={SHARE} controls={<ShareKnobs />} reads={<ShareReads />} notes={<>
        <p>前杆最软、后杆最硬，{m`\vlam`} 最小，是 <V id="lamMin" />；反过来最大，是 <V id="lamMax" />。平衡点 <V id="whole/star" /> 在范围外面，所以按这个小模型，两根杆怎么调都是车头先滑。原始档位下，整车抵抗侧倾的本事里两根杆一共只占 <V id="barPart" />，剩下的都在弹簧手里，而弹簧自己就要 <V id="springOnly" />。</p>
          <p>你留在滑块上的这一对档位，会带到<P id="again" />。</p>
      </>}><Share /></Explore>

      <Block id="rule" big title="带走一条规则">
        <p>一辆没见过的车，防倾杆该往哪边拧，从头推一遍只要三句：<strong>哪头调硬，哪头就多分载荷；多分载荷，就多亏抓地；多亏了抓地，那头就比原来早滑。</strong>前提是内侧轮都还踩着地；有一个离了地，再调就没有用了。</p>
          <ul>
          <li><strong>车头往外推</strong>（转向不足）：让前轴少分一点。前杆调软，或者后杆调硬。</li>
          <li><strong>车尾往外甩</strong>（转向过度）：反过来，前杆调硬，或者后杆调软。</li>
          <li><strong>平衡已经对了，只嫌车身歪</strong>：两根一起调硬。从都最软到都最硬，{m`\vlam`} 只从 {m`${q("lamSoft")}`} 到 {m`${q("lamHard")}`}，抵抗侧倾的本事却多了 <V id="stiffer" />。</li>
          </ul>
        <p>前两条各有两种做法，先挑调软的那一种。只有一侧车轮压上路肩时，杆也会被拧，把另一侧车轮一起往上拉；杆越硬，拉得越狠。</p>
          <p>GT7 只给档位，没有公布每一档多硬。方向可以带走，一档值多少不能。</p>
      </Block>

      <Beside id="back" picture={<Balance />} notes={[<>{m`\vB`}：后轴用满时的横向加速度，比前轴用满时的多几成，写成 %。正是前轴先用满，负是后轴先用满；两根一起用满，就是 0。</>]}>
        <Block id="back" big title="把它放回去之前">
          <p>把 {m`\vlam = ${q("lam")}`} 放进<P id="whole" />的模型，{m`\vB = ${q("B")}`}：前轴先用满，转向不足。而且两根杆不管怎么调，{m`\vlam`} 都到不了平衡点，所以弯中总是车头先滑。</p>
          <p>实验室里有同一辆车，用同样的零件，算得比我们细得多。先滑的是哪一头，它同意：两根杆的每一种搭配，不管哪种弯，弯中都是车头先滑。快弯这一条，只按这辆车的数成立。</p>
          <p>差多少，却对不上。小模型对每个弯都说 <V id="B" />；实验室说慢弯是 <V id="lab20" />，中速弯 <V id="lab55" />，快弯只有 <V id="lab130" />。<strong>弯有多快，这辆车推得就不一样，小模型还看不见。</strong>少算的那些事，后面的零件一件一件补。</p>
        </Block>
      </Beside>
    </>
  );
}
