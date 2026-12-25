/** 讲解至少要有这么高才值得自动展开 px，大约放得下“怎么调”和“会怎样” */
const WORTH = 130;
/** 已经展开的，要挤到这么矮才收起 px。点预设会多出一句话，讲解让出一点地方就行，不跟着开开关关 */
const CRAMPED = 70;
/**
 * 玩家没有动过讲解时，展不展开。滑块和按钮先占地方，讲解用剩下的。
 * rest 是讲解的标题以下还剩多高；was 是同一项里刚才展没展开，刚换到这一项时没有
 */
export const roomForAdvice = (rest: number, was = false) => rest >= (was ? CRAMPED : WORTH);
