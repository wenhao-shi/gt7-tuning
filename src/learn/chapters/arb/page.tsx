import { codeOf } from "../../kit/code.ts" with { type: "macro" };
import { kit } from "../../kit/kit.tsx";
import { Checks, Sec, Step } from "../../kit/Prose.tsx";
import { Bench, Mechanics, Share, Twist, useTarget } from "./figures.tsx";

const { m, d, q, quote, V, Eq, R, P, Figure, Experiment } = kit("arb");

/** 每个实验背后正在跑的代码 */
const BENCH = codeOf("parts/arb/law.ts", "bladeAngle", "polar", "arbCompliance", "arbRate"), SHARE = codeOf("learn/chapters/arb/roll.ts");

const Want = () => m`\vlam = ${useTarget().toFixed(2)}`;

export default function Arb() {
  return (
    <>
      <p className="lead"><P id="whole" />剩下一个问题：过弯时一共要搬多少载荷，车身说了算；可是前后两根轴各搬多少，还没有人管。</p>
      <p>两根轴想同时用满，前轴应当分走 <Want />。这一页先弄清楚这个比例由什么决定，再从钢的变形开始，把决定它的那个零件一步步算出来。</p>

      <Sec title="谁硬，谁多分">
        <p>过弯时车身往弯外歪，这叫<strong>侧倾</strong>，歪的角度记作 {m`\vph`}。先写下两条假设：</p>
        <ul>
          <li>车身是硬的，前后两头歪的角度一样；</li>
          <li>侧向力在地面那么高的地方传给车身。真车的悬挂杆件会把一部分直接传走，这一份<P id="links" />再加。</li>
        </ul>
        <Step kind="approx">车身歪过去，前后两套悬挂都想把它扳正。每一套像一根扭转弹簧，歪 {m`\vph`} 就给出 {m`\vK\vph`} 的力矩，{m`\vK`} 叫<strong>侧倾刚度</strong>。悬挂夹在车身和车轮之间，给车身多大的力矩，就反过来给车轮多大的力矩。车轮不会跟着翻，因为地面顶住了：外侧轮多压 {m`\vD`}，内侧轮少压 {m`\vD`}，相隔 {m`\vT`}。所以对每根轴，</Step>
        <Eq id="moment" />
        <Step kind="derive">两根轴的 {m`\vph`} 是同一个角。用前轴的去除两根轴的和，{m`\vph`} 和 {m`\vT`} 都约掉：</Step>
        <Eq id="share" />
        <p><P id="whole" />的未知数有了着落：<strong>哪根轴抵抗侧倾更硬，载荷转移就更多地落在哪根轴上</strong>。</p>
        <Checks>
          <li>单位：{m`\vK`} 都是 {m`\mathrm{N\cdot m/rad}`}，相除以后没有单位。</li>
          <li>前后一样硬，各分一半；后轴一点不抵抗，全归前轴。</li>
          <li>两头一起硬一倍，{m`\vlam`} 不变，只是车身少歪一半。<strong>决定平衡的是比例，不是软硬。</strong></li>
        </Checks>
      </Sec>

      <Sec title="弹簧已经分好了一次">
        <Step kind="derive">车身歪 {m`\vph`}，左右车轮离中线 {m`\vT/2`}，一侧的弹簧多压 {m`\vT\vph/2`}，另一侧少压同样多。{m`\vkw`} 是弹簧折算到车轮处的刚度，也就是车轮相对车身每抬一米，要多大的力。每侧的力改变 {m`\vkw\vT\vph/2`}，力臂又是 {m`\vT/2`}，两侧加起来是 {m`2\cdot\vkw\frac{\vT\vph}2\cdot\frac{\vT}2`}：</Step>
        <Eq id="springRoll" />
        <p>这辆车前面 {m`\vkw = ${q("kwF")}`}，后面 <V id="kwR" />，算出来侧倾刚度前 <V id="KsF" />、后 <V id="KsR" /> kN·m/rad。只靠弹簧，{m`\vlam = ${q("springOnly")}`}，比想要的大不少。</p>
        <p>那就换弹簧，前面软一点，后面硬一点？可以，但弹簧还管着别的事：过颠簸时车轮能不能贴住路面，刹车时车头沉多少，高速时下压力把车压低多少。为了过弯去改它，这些全跟着变。</p>
        <p>所以想要一个只管侧倾的零件：<strong>车身平着上下动的时候不出力，歪的时候才出力。</strong>这就是防倾杆。</p>
      </Sec>

      <Sec title="它怎么做到只管侧倾">
        <Mechanics>{{
          rest: <p>一根钢管横穿车身，用两个橡胶衬套托住，可以在里面自由转动。管子两端各伸出一条胳膊，胳膊尖端用一根竖着的连杆接到左右车轮的摆臂上。红色的是防倾杆，灰色的弹簧和它并排干活。</p>,
          heave: <p>两个车轮一起抬起来，比如压过一道横着的坎。两条胳膊抬得一样高，整根管子在衬套里转过一个角度。没有哪里被拧，也没有哪里被扳弯，所以<strong>一点力都不出</strong>。弹簧照样被压缩。</p>,
          roll: <p>过弯时车身歪了，外侧车轮相对车身抬起，内侧落下。两条胳膊往相反的方向转，管子被拧，胳膊被扳弯。钢想弹回去，就把抬起的一侧往下压、把落下的一侧往上拉（白色箭头），正好是把车身扳正的方向。</p>,
          blade: <p>这辆车的胳膊是一片扁钢，可以绕自己的长轴转。平着放，力作用在薄的方向，容易弯；立起来，力作用在宽的方向，几乎不弯，变形就都压到管子上去了。<strong>调防倾杆的档位，转的就是这两片胳膊。</strong>前杆有六档，后杆有七档。</p>,
        }}</Mechanics>
        <p>动作清楚了，剩下的是数：档位转一格，杆硬多少？钢管和扁钢都只是金属，它们有多硬应当能算出来。</p>
      </Sec>

      <Sec title="拧一根管子要多大力">
        <Step kind="derive">先看形状。管子两端相对转过 {m`\vpsi`}，在离轴线 {m`\vrho`} 的地方，一条原来平行于轴线的直线被拉斜：它的一端比另一端多走了 {m`\vrho\vpsi`}，摊在整根管长 {m`\vLt`} 上。歪的角度叫剪应变：</Step>
        <Eq id="strain" />
        <Step kind="fit">再看材料。钢被剪歪多少，就在单位面积上用多大的力往回扳。变形不大时，两者成正比，这是测出来的，比例 {m`\vGs`} 叫剪切模量，各种钢都差不多：</Step>
        <Eq id="hooke" />
        <Step kind="derive">最后加起来。横截面上离轴线 {m`\vrho`} 的一圈，面积是 {m`2\pi\vrho\,\mathrm d\vrho`}，每单位面积出力 {m`\vtau`}，力臂是 {m`\vrho`}：</Step>
        {d`\vM = \int \vrho\cdot\vtau\cdot 2\pi\vrho\,\mathrm d\vrho = \frac{\vGs\vpsi}{\vLt}\int_{\vDin/2}^{\vDout/2}\! 2\pi\vrho^3\,\mathrm d\vrho`}
        <Eq id="torsion" />
        <Checks>
          <li>单位：{m`\mathrm{(N/m^2)\cdot m^4/m = N\cdot m}`}。</li>
          <li>管子长一倍，软一半；内径等于外径，什么也不剩。</li>
          <li>外径的四次方：外径加一成，硬 <V id="fourth" />。所以换防倾杆时，直径差几毫米就很明显。</li>
        </Checks>
      </Sec>

      <Sec title="扳弯一条胳膊要多大力">
        <p>同样三步：形状、材料、加起来。假设胳膊一头夹死在管子上，从头到尾一样宽一样厚，弯得不多。（真的胳膊两头略窄，实验室也没有算这一点。）</p>
        <Step kind="derive">把胳膊切成许多薄片。弯的时候每一片仍是平的，只是相邻两片之间转了一点角度。设每米转过 {m`\kappa`}，离中间层 {m`y`} 的地方，每米就被拉长 {m`\kappa y`}。</Step>
        <Step kind="fit">钢被拉长时，单位面积往回拉的力和拉长的比例成正比，比例 {m`\vE`} 叫弹性模量，也是测出来的。</Step>
        <Step kind="derive">于是离中间层 {m`y`} 的地方，单位面积的力是 {m`\vE\kappa y`}，对中间层的力臂是 {m`y`}，整个截面加起来：{m`\int \vE\kappa y\cdot y\,\mathrm dA = \vE\vI\kappa`}，其中 {m`\vI = \int y^2\,\mathrm dA`}。宽 {m`\vwb`}、厚 {m`\vtb`} 的矩形，{m`\vI = \vwb\vtb^3/12`}。</Step>
        <Step kind="derive">尖端的力 {m`\vFb`} 对离根部 {m`x`} 的那一片，力臂是 {m`\vc-x`}，所以 {m`\kappa = \vFb(\vc-x)/(\vE\vI)`}。这一小段转过 {m`\kappa\,\mathrm dx`}，带着外面长 {m`\vc-x`} 的一截一起转，尖端就移动 {m`\kappa(\vc-x)\,\mathrm dx`}。全部加起来：</Step>
        {d`\vdel = \int_0^{\vc}\frac{\vFb(\vc-x)^2}{\vE\vI}\,\mathrm dx`}
        <Eq id="bending" />
        <Step kind="derive">现在把胳膊转过 {m`\vth`}。力分成两份：{m`\vFb\cos\vth`} 沿着薄的方向，{m`\vFb\sin\vth`} 沿着宽的方向，各弯各的。再把两份位移投影回力的方向，又各乘一次 {m`\cos\vth`} 和 {m`\sin\vth`}：</Step>
        <Eq id="blade" />
        <p>{m`\vIa = \vwb\vtb^3/12`} 是平放时的，{m`\vIb = \vtb\vwb^3/12`} 是立起来的，两者差 {m`(\vwb/\vtb)^2`} 倍，前杆是 <V id="upright" /> 倍。</p>
        <Checks>
          <li>单位：{m`\mathrm{N\cdot m^3/(N/m^2\cdot m^4) = m}`}。</li>
          <li>{m`\vth = 0`} 只剩第一项，{m`\vth = 90^\circ`} 只剩第二项，中间平滑地过渡。</li>
        </Checks>
        <Figure id="twist" note="蓝色虚线是没受力时，红色是受力以后。拧管子、弯胳膊：形变有多大，由几何决定。转胳膊：转过 θ 以后，力分到薄、宽两个方向。"><Twist /></Figure>
      </Sec>

      <Sec title="合成一根杆">
        <Step kind="derive">连杆推胳膊的力 {m`\vFb`} 一路传到管子，大小不变，所以管子和胳膊是<strong>串联</strong>的：受同样的力，变形相加。管子受的扭矩是 {m`\vFb\vc`}，由 <R eq="torsion" />，两端相对转过 {m`\vFb\vc\vLt/(\vGs\vJ)`}。左右各分一半，再乘胳膊长 {m`\vc`}，胳膊尖端（以后叫<strong>杆端</strong>）因此退 {m`\vFb\vc^2\vLt/(2\vGs\vJ)`}。加上 <R eq="blade" />，除以 {m`\vFb`}：</Step>
        <Eq id="barRate" />
        <p>{m`\vkb`} 是<strong>杆端刚度</strong>：两端朝相反方向各走一米要多大的力。式子左边是它的倒数，叫柔度，就是每加一牛退多少。串联时相加的是柔度。</p>
        <p>前杆只算管子是 <V id="tubeOnly" />，只算平放的胳膊是 <V id="bladeFlat" />。合起来比哪一个都软。</p>
        <Checks>
          <li>单位：第一项 {m`\mathrm{m^2\cdot m/(N\cdot m^2) = m/N}`}，第二项一样。</li>
          <li>胳膊无限硬，只剩管子，所以再怎么转胳膊，前杆也不会超过 <V id="tubeOnly" />。</li>
        </Checks>
        <Experiment id="bench" code={BENCH} ask={<>胳膊从平放转到立起，自己硬了 <V id="upright" /> 倍。整根前杆硬了几倍？</>} options={[`${quote("upright")} 倍`, "5 倍左右", "2.4 倍左右"]} right={2}
          task={<>拖动档位，看两根杆哪里在变形。然后用两段各退多少，算出 D6 的杆端刚度是 D1 的几倍。</>}
          why={<><p>D1 是 <V id="soft" />，D6 是 <V id="hard" />，差 <V id="times" /> 倍。胳膊立起来以后几乎不退了，可管子那一段一点没变，杆能有多硬就由它封了顶。</p><p>柱子上的数是每一档的杆端刚度。每格转的角度一样，刚度却是中间几格变得多、两头变得少：胳膊的柔度大致跟着 {m`\cos^2\vth`} 走，它在 0° 和 90° 附近都很平。</p></>}>
          <Bench />
        </Experiment>
      </Sec>

      <Sec title="为什么做成这个尺寸">
        <p><strong>为什么是空心的。</strong>由上面的积分，离轴线越远的钢出的力越多（{m`\vrho^3`}），中间的钢几乎白带着。前杆换成一样硬的实心杆，直径要 <V id="solid" />，重 <V id="heavier" /> 倍。</p>
        <p><strong>为什么胳膊和管子软硬差不多。</strong>胳膊如果比管子硬得多，转它就没有用；软得多，管子就白做了。两段相当，转胳膊才能把整根杆调出两倍多的范围。</p>
        <p><strong>会不会拧断。</strong>这辆车过弯到极限时，前杆的管子表面剪应力是 <V id="shear" />。做弹簧的钢要到几百兆帕才会永久变形，还差得远，所以尺寸由“要多硬”决定，不由“够不够结实”决定。</p>
        <p>这辆车是虚构的，管子和胳膊的尺寸都是按同类赛车假设的，GT7 没有公布自己的数。换一套尺寸，上面每一步照样成立。</p>
      </Sec>

      <Sec title="从杆端到整车">
        <p>杆端不在车轮上。连杆接在摆臂中间，比车轮靠里，所以车身歪过去时，杆端走得比车轮少。具体少多少要看每根杆件装在哪里，这个数取自实验室的三维几何：车身每歪 1 弧度，杆端走 {m`\ve = ${q("e")}`}，而车轮处是半个轮距，<V id="half" />。</p>
        <Step kind="derive">车身歪 {m`\vph`}，两端反向各走 {m`\ve\vph`}，每端的力是 {m`\vkb\ve\vph`}。力乘它走过的距离就是功，所以这个力对车身转动的力臂也是 {m`\ve`}。两端加起来，力矩是 {m`2\cdot\vkb\ve\vph\cdot\ve`}：</Step>
        <Eq id="barRoll" />
        <p>{m`\ve`} 出现两次：一次是走得少，一次是力臂短。折算到车轮处，刚度要乘 {m`(\ve/\tfrac{\vT}2)^2 = ${q("squared")}`}。前杆 D3 在杆端是 <V id="endF" />，到车轮只剩 <V id="atWheel" />。</p>
        <Checks>
          <li>单位：{m`\mathrm{N/m\cdot m^2 = N\cdot m}`}，每弧度。</li>
          <li>如果杆端就在车轮上，{m`\ve = \vT/2`}，得到 {m`\tfrac12\vkb\vT^2`}，和弹簧的 <R eq="springRoll" /> 一模一样。</li>
        </Checks>
        <Step kind="derive">弹簧和防倾杆并排抵抗同一个侧倾角，力矩相加，所以每根轴 {m`\vK = \vKs+\vKb`}。代进 <R eq="share" />：</Step>
        <Eq id="answer" />
        <p><P id="whole" />的未知数，现在是一串从钢的性质一路算下来的数。前杆 D3 给 <V id="KbF" />，后杆 D4 给 <V id="KbR" /> kN·m/rad，加上弹簧的 <V id="KsF" /> 和 <V id="KsR" />，这辆车 {m`\vlam = ${q("lam")}`}。</p>
        <Experiment id="share" code={SHARE} ask={<>只调两根防倾杆，能不能把 {m`\vlam`} 降到你想要的那个数？</>} options={["能，很轻松", "刚好够", "够不着"]} right={2}
          task={<>两根杆怎么调，{m`\vlam`} 最小？把滑块拖过去，用图里的四个数算出这个最小值（保留三位小数）。</>}
          why={<><p>前杆最软、后杆最硬，{m`\vlam = ${q("lamMin")}`}；反过来是 <V id="lamMax" />。整车抵抗侧倾的能力里，两根杆一共只占 <V id="barPart" />，剩下的都在弹簧手里，而弹簧自己就要 <V id="springOnly" />。</p><p>你留在滑块上的这一对档位，会带到<P id="again" />。</p></>}>
          <Share />
        </Experiment>
      </Sec>

      <Sec title="带走一条规则">
        <p>一辆没见过的车，防倾杆该往哪边拧，从头推一遍只要三句：<strong>哪头调硬，哪头就多分载荷；多分载荷，就多亏抓地；多亏了抓地，那头就比原来早滑。</strong>前提是内侧轮都还踩着地；有一个离了地，再调就没有用了。</p>
        <ul>
          <li><strong>车头往外推</strong>（转向不足）：让前轴少分一点。前杆调软，或者后杆调硬。</li>
          <li><strong>车尾往外甩</strong>（转向过度）：反过来，前杆调硬，或者后杆调软。</li>
          <li><strong>平衡已经对了，只嫌车身歪</strong>：两根一起调硬。从都最软到都最硬，{m`\vlam`} 只从 {m`${q("lamSoft")}`} 到 {m`${q("lamHard")}`}，抵抗侧倾的本事却多了 <V id="stiffer" />。</li>
        </ul>
        <p>前两条各有两种做法，先挑调软的那一种。只有一侧车轮压上路肩时，杆也会被拧，把另一侧车轮一起往上拉；杆越硬，拉得越狠。</p>
        <p>GT7 只给档位，没有公布每一档多硬。方向可以带走，一档值多少不能。</p>
      </Sec>

      <Sec title="把它放回去之前">
        <p>把 {m`\vlam = ${q("lam")}`} 放进<P id="whole" />的模型，{m`\vB = ${q("B")}`}：前轴先用满，转向不足。而且两根杆不管怎么调，{m`\vlam`} 都到不了平衡点，这辆车应该永远推头。</p>
        <p>这是一个很硬的结论，也就很容易检验。实验室里有同一辆车，用同样的零件，算得比我们细得多。它同意吗？</p>
      </Sec>
    </>
  );
}
