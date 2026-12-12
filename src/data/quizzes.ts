/**
 * 练习题库。stem / options / explain 中的 LaTeX 用 $...$ 包裹，
 * 构建时经 KaTeX 渲染为 HTML（见 Quiz.astro）。
 * answer 是正确选项的下标（从 0 开始）；difficulty 省略为 basic。
 */
export interface Question {
  stem: string;
  options: string[];
  answer: number;
  explain: string;
  difficulty?: 'basic' | 'advanced';
}

export interface QuizSet {
  id: string;
  title: string;
  questions: Question[];
}

export const quizzes: Record<string, QuizSet> = {
  'cal-limits': {
    id: 'cal-limits',
    title: '极限热身 5 题',
    questions: [
      {
        stem: '$\\lim_{x\\to 0}\\dfrac{\\sin 3x}{x} = ?$',
        options: ['$0$', '$1$', '$3$', '不存在'],
        answer: 2,
        explain: '$\\dfrac{\\sin 3x}{x} = 3\\cdot\\dfrac{\\sin 3x}{3x}$，由重要极限 $\\lim_{t\\to0}\\dfrac{\\sin t}{t}=1$，原极限为 $3$。',
      },
      {
        stem: '$\\lim_{x\\to 0}\\dfrac{e^{2x}-1}{\\ln(1+x)} = ?$',
        options: ['$0$', '$1$', '$2$', '$\\dfrac{1}{2}$'],
        answer: 2,
        explain: '等价无穷小：$e^{2x}-1\\sim 2x$，$\\ln(1+x)\\sim x$，故比值为 $2$。',
      },
      {
        stem: '$\\lim_{x\\to 0}\\dfrac{1-\\cos x}{x^{2}} = ?$',
        options: ['$0$', '$\\dfrac{1}{2}$', '$1$', '$\\infty$'],
        answer: 1,
        explain: '$1-\\cos x \\sim \\dfrac{x^{2}}{2}$，所以极限为 $\\dfrac{1}{2}$。也可以用洛必达验证两次。',
      },
      {
        stem: '设 $f(x)=\\dfrac{x^{2}-1}{x-1}$，则 $x=1$ 是 $f(x)$ 的哪类间断点？',
        options: ['可去间断点', '跳跃间断点', '无穷间断点', '振荡间断点'],
        answer: 0,
        explain: '$f$ 在 $x=1$ 无定义，但 $\\lim_{x\\to1}f(x)=\\lim_{x\\to1}(x+1)=2$ 存在。左右极限相等的间断点是可去间断点，补充定义 $f(1)=2$ 即连续。',
      },
      {
        stem: '判断：若数列 $\\{x_n\\}$ 收敛于 $a$，则它的任何子列也收敛于 $a$。',
        options: ['正确', '错误'],
        answer: 0,
        explain: '这是归并（子列）定理，常用来证明数列发散：只要找到两个收敛到不同极限的子列（或一个发散子列），原数列必不收敛。',
      },
    ],
  },
  'cal-derivative': {
    id: 'cal-derivative',
    title: '导数练习 5 题',
    questions: [
      {
        stem: '设 $f(x)=x\\ln x$，则 $f\'(x) = ?$',
        options: ['$\\ln x + 1$', '$\\dfrac{1}{x}$', '$\\ln x$', '$1+\\dfrac{1}{x}$'],
        answer: 0,
        explain: '乘积法则：$(uv)\'=u\'v+uv\'$，得 $f\'=1\\cdot\\ln x+x\\cdot\\dfrac1x=\\ln x+1$。',
      },
      {
        stem: '$\\dfrac{d}{dx}\\left(e^{-x^{2}}\\right) = ?$',
        options: ['$-2x\\,e^{-x^{2}}$', '$e^{-x^{2}}$', '$-x\\,e^{-x^{2}}$', '$2x\\,e^{-x^{2}}$'],
        answer: 0,
        explain: '链式法则：外层 $e^u$ 的导数是 $e^u$，内层 $u=-x^2$ 的导数是 $-2x$，相乘即可。',
      },
      {
        stem: '函数 $f(x)=|x|$ 在 $x=0$ 处',
        options: ['连续且可导', '连续但不可导', '不连续但可导', '既不连续也不可导'],
        answer: 1,
        explain: '$|x|$ 在 $0$ 处连续；但左导数为 $-1$、右导数为 $1$，左右导数不相等，故不可导。"连续不可导"是考研高频反例。',
      },
      {
        stem: '曲线 $y=x^{2}$ 在点 $(2,4)$ 处的切线方程是',
        options: ['$y=4x-4$', '$y=4x+4$', '$y=4x$', '$y=x+2$'],
        answer: 0,
        explain: '$y\'=2x$，在 $x=2$ 处斜率为 $4$。由点斜式 $y-4=4(x-2)$，即 $y=4x-4$。',
      },
      {
        stem: '若 $f$ 在 $[0,1]$ 连续、$(0,1)$ 可导且 $f(0)=f(1)$，则下列结论一定成立的是',
        options: ['存在 $\\xi\\in(0,1)$ 使 $f\'(\\xi)=0$', '$f$ 在 $(0,1)$ 内单调', '$f\'(x)$ 在 $(0,1)$ 内恒为 $0$', '存在 $\\xi\\in(0,1)$ 使 $f(\\xi)=0$'],
        answer: 0,
        explain: '这正是罗尔定理的结论。注意另外三个选项都只是"可能成立"，不是必然；$f(\\xi)=0$ 需要端点异号（零点定理），本题条件不足。',
      },
    ],
  },
  'cal-riemann': {
    id: 'cal-riemann',
    title: '定积分练习 5 题',
    questions: [
      {
        stem: '$\\displaystyle\\int_0^1 x^{2}\\,dx = ?$',
        options: ['$\\dfrac{1}{2}$', '$\\dfrac{1}{3}$', '$1$', '$\\dfrac{2}{3}$'],
        answer: 1,
        explain: '牛顿–莱布尼茨：$\\left.\\dfrac{x^{3}}{3}\\right|_0^1=\\dfrac{1}{3}$。',
      },
      {
        stem: '$\\displaystyle\\int_0^{\\pi}\\sin x\\,dx = ?$',
        options: ['$0$', '$1$', '$2$', '$\\pi$'],
        answer: 2,
        explain: '$\\left.-\\cos x\\right|_0^{\\pi}=-(-1)+1=2$。正弦曲线一个拱的面积恰好是 $2$。',
      },
      {
        stem: '$\\displaystyle\\int_{-1}^{1} x^{3}\\,dx = ?$',
        options: ['$0$', '$\\dfrac{1}{2}$', '$1$', '$2$'],
        answer: 0,
        explain: '$x^{3}$ 是奇函数，积分区间关于原点对称，定积分为 $0$。对称区间先查奇偶性是基本习惯。',
      },
      {
        stem: '$\\displaystyle\\int_1^{e}\\dfrac{1}{x}\\,dx = ?$',
        options: ['$0$', '$1$', '$e$', '$e-1$'],
        answer: 1,
        explain: '$\\left.\\ln x\\right|_1^{e}=\\ln e-\\ln 1=1$。这就是"自然对数"名字的由来：$e$ 让对数的积分为 $1$。',
      },
      {
        stem: '判断：若 $f$ 在 $[a,b]$ 连续，则变上限积分 $F(x)=\\displaystyle\\int_a^x f(t)\\,dt$ 在 $[a,b]$ 可导，且 $F\'(x)=f(x)$。',
        options: ['正确', '错误'],
        answer: 0,
        explain: '这是变限积分求导定理（原函数存在定理）：连续函数必有原函数，变上限积分就是它的一个原函数。它是证明牛顿–莱布尼茨公式与许多考研题的桥梁。',
      },
    ],
  },
  'cal-taylor': {
    id: 'cal-taylor',
    title: '泰勒公式练习 5 题',
    questions: [
      {
        stem: '$e^{x}$ 的麦克劳林公式中，$x^{3}$ 项的系数是',
        options: ['$\\dfrac{1}{3}$', '$\\dfrac{1}{6}$', '$1$', '$3$'],
        answer: 1,
        explain: '$e^{x}=\\sum_{n=0}^{\\infty}\\dfrac{x^{n}}{n!}$，$x^{3}$ 项系数为 $\\dfrac{1}{3!}=\\dfrac16$。',
      },
      {
        stem: '$\\sin x$ 的麦克劳林公式中，$x^{5}$ 项的系数是',
        options: ['$\\dfrac{1}{60}$', '$\\dfrac{1}{120}$', '$-\\dfrac{1}{120}$', '$\\dfrac{1}{24}$'],
        answer: 1,
        explain: '$\\sin x=x-\\dfrac{x^{3}}{3!}+\\dfrac{x^{5}}{5!}-\\cdots$，$x^{5}$ 项系数为 $+\\dfrac{1}{5!}=\\dfrac{1}{120}$。注意符号一正一负交替。',
      },
      {
        stem: '$\\ln(1+x)$ 的麦克劳林展开式中，$x^{3}$ 项的系数是',
        options: ['$\\dfrac{1}{3}$', '$-\\dfrac{1}{3}$', '$\\dfrac{1}{2}$', '$-\\dfrac{1}{2}$'],
        answer: 0,
        explain: '$\\ln(1+x)=x-\\dfrac{x^{2}}{2}+\\dfrac{x^{3}}{3}-\\cdots$，系数为 $+\\dfrac13$（通项 $(-1)^{n-1}\\dfrac{x^{n}}{n}$）。',
      },
      {
        stem: '利用泰勒公式求极限：$\\lim_{x\\to 0}\\dfrac{e^{x}-1-x}{x^{2}} = ?$',
        options: ['$0$', '$\\dfrac{1}{2}$', '$1$', '$\\infty$'],
        answer: 1,
        explain: '$e^{x}=1+x+\\dfrac{x^{2}}{2}+o(x^{2})$，代入后分子为 $\\dfrac{x^{2}}{2}+o(x^{2})$，故极限为 $\\dfrac12$。泰勒公式处理这类"消去主导项"的极限比洛必达更快。',
        difficulty: 'advanced',
      },
      {
        stem: '几何级数 $\\displaystyle\\sum_{n=0}^{\\infty}x^{n}=\\dfrac{1}{1-x}$ 的收敛域是',
        options: ['$[-1,1]$', '$(-1,1)$', '$(-1,1]$', '$[0,1)$'],
        answer: 1,
        explain: '收敛半径 $R=1$；$x=\\pm1$ 时通项不趋于 $0$，都发散，故收敛域为开区间 $(-1,1)$。实验室里可以亲眼看它在 $x=1$ 附近"崩掉"。',
      },
    ],
  },
  'la-transform': {
    id: 'la-transform',
    title: '矩阵与变换练习 5 题',
    questions: [
      {
        stem: '矩阵 $A=\\begin{pmatrix}0&-1\\\\1&0\\end{pmatrix}$ 表示的平面变换是',
        options: ['顺时针旋转 $90°$', '逆时针旋转 $90°$', '关于 $x$ 轴反射', '投影到 $y$ 轴'],
        answer: 1,
        explain: '$A\\begin{pmatrix}1\\\\0\\end{pmatrix}=\\begin{pmatrix}0\\\\1\\end{pmatrix}$：单位向量 $\\vec i$ 被转到 $\\vec j$，即逆时针旋转 $90°$。看基向量的去向是识别变换最快的办法。',
      },
      {
        stem: '矩阵 $A$ 的行列式 $\\det A=0$，意味着',
        options: ['$A$ 是旋转矩阵', '$A$ 不可逆', '$A$ 的特征值之和为 $0$', '$A$ 是反射矩阵'],
        answer: 1,
        explain: '$\\det A=0$ 说明变换把平面"压扁"（面积伸缩倍数为 $0$），信息丢失，故 $A$ 不可逆。旋转与反射的行列式分别为 $1$ 与 $-1$，都不为 $0$。',
      },
      {
        stem: '矩阵 $\\begin{pmatrix}1&1\\\\0&1\\end{pmatrix}$ 表示的变换是',
        options: ['旋转', '剪切', '缩放', '反射'],
        answer: 1,
        explain: '它把 $(x,y)$ 变为 $(x+y,\\,y)$：$y$ 不动，$x$ 随 $y$ 平移，平面像一副扑克牌被推歪，这是剪切（shear）。$\\det=1$，面积不变。',
      },
      {
        stem: '矩阵 $\\begin{pmatrix}-1&0\\\\0&1\\end{pmatrix}$ 表示的变换是',
        options: ['关于 $x$ 轴反射', '关于 $y$ 轴反射', '关于原点中心对称', '恒等变换'],
        answer: 1,
        explain: '$\\vec i=(1,0)$ 变为 $(-1,0)$，$\\vec j=(0,1)$ 不变：水平方向翻转、竖直方向不动，即关于 $y$ 轴反射。行列式 $-1$ 也提示定向被翻转。',
      },
      {
        stem: '判断：对任意同阶方阵 $A,B$，都有 $\\det(AB)=\\det(A)\\det(B)$。',
        options: ['正确', '错误'],
        answer: 0,
        explain: '行列式乘法法则。几何语言：先做 $B$ 变换再做 $A$ 变换，面积伸缩倍数相乘。这是许多行列式计算技巧（如 $|A^{-1}|=1/|A|$、$|A^{*}|=|A|^{n-1}$）的源头。',
      },
    ],
  },
  'prob-lln-clt': {
    id: 'prob-lln-clt',
    title: '大数定律与中心极限定理练习 5 题',
    questions: [
      {
        stem: '大量重复抛硬币，正面出现的频率稳定在 $0.5$ 附近。这一现象背后是',
        options: ['中心极限定理', '大数定律', '贝叶斯公式', '二项分布的正态近似'],
        answer: 1,
        explain: '"频率稳定于概率"正是伯努利大数定律的数学表述。中心极限定理回答的是另一个问题：误差近似服从什么分布。',
      },
      {
        stem: '设 $X_1,\\dots,X_n$ 独立同分布且 $E(X_i)=\\mu$，则样本均值 $\\bar X_n$ 依概率收敛于',
        options: ['$\\mu$', '$\\sigma^{2}$', '$0$', '$\\dfrac{\\sigma}{\\sqrt n}$'],
        answer: 0,
        explain: '这是辛钦大数定律：独立同分布、期望存在时，$\\bar X_n\\xrightarrow{P}\\mu$。它为"用样本均值估计总体均值"（矩估计）提供了理论依据。',
      },
      {
        stem: '设 $X\\sim B(100,\\,0.5)$，用正态分布近似时，$X$ 近似服从',
        options: ['$N(50,\\,25)$', '$N(50,\\,5)$', '$N(25,\\,50)$', '$N(0,\\,1)$'],
        answer: 0,
        explain: '棣莫弗–拉普拉斯定理：$\\mu=np=50$，$\\sigma^{2}=np(1-p)=25$（注意是方差 $25$，标准差才是 $5$）。',
      },
      {
        stem: '列维–林德伯格中心极限定理对 $X_1,\\dots,X_n$ 的要求是',
        options: ['独立同分布且期望、方差存在', '服从同一个正态分布', '只需相互独立', '必须是连续型随机变量'],
        answer: 0,
        explain: '标准条件：独立、同分布、$E(X_i)=\\mu$ 与 $\\operatorname{Var}(X_i)=\\sigma^{2}$ 存在（方差有限），则 $\\dfrac{\\sum X_i-n\\mu}{\\sqrt n\\,\\sigma}$ 近似 $N(0,1)$。不要求原分布是正态或连续型。',
      },
      {
        stem: '设 $X_1,\\dots,X_{100}$ 独立同分布且 $\\operatorname{Var}(X_i)=4$，则样本均值 $\\bar X$ 的标准差为',
        options: ['$0.2$', '$0.04$', '$2$', '$4$'],
        answer: 0,
        explain: '$\\operatorname{Var}(\\bar X)=\\dfrac{\\sigma^{2}}{n}=\\dfrac{4}{100}$，故标准差为 $2/10=0.2$。样本量翻四倍，精度才翻一倍——这解释了为什么模拟要"够多"。',
      },
    ],
  },
  'cal-limits-2': {
    id: 'cal-limits-2',
    title: '极限存在性练习 5 题',
    questions: [
      {
        stem: '$\\lim_{x\\to 0}\\sin\\dfrac{1}{x}$ 的存在情况是',
        options: ['等于 $0$', '等于 $1$', '不存在（振荡）', '等于 $\\infty$'],
        answer: 2,
        explain: '$x\\to 0^+$ 时 $\\dfrac1x\\to+\\infty$，$\\sin\\dfrac1x$ 在 $[-1,1]$ 间无限振荡，不趋于任何值，极限不存在。实验室里放大 $x=0$ 附近可以亲眼看这个振荡。',
      },
      {
        stem: '$\\lim_{x\\to 0}x\\sin\\dfrac{1}{x} = ?$',
        options: ['不存在', '$0$', '$1$', '$\\infty$'],
        answer: 1,
        explain: '"有界 × 无穷小 = 无穷小"：$\\left|\\sin\\frac1x\\right|\\le 1$ 有界，$x\\to0$ 是无穷小，夹在 $\\pm|x|$ 之间被压到 $0$。关键在于乘上一个趋于零的因子，振荡的振幅也随之趋于零。',
        difficulty: 'advanced',
      },
      {
        stem: '关于夹逼准则，下列说法正确的是',
        options: [
          '只要 $g(x)\\le f(x)\\le h(x)$，$f$ 的极限就存在',
          '需要 $g\\le f\\le h$ 且 $\\lim g=\\lim h=A$，则 $\\lim f=A$',
          '夹逼准则只适用于数列',
          '夹逼准则要求 $f$ 单调',
        ],
        answer: 1,
        explain: '夹逼的前提是两侧函数极限相等（且同为 $A$ 或同为 $\\infty$），此时中间的 $f$ 被迫趋于 $A$。两侧极限不相等时夹不出任何结论。',
      },
      {
        stem: '函数 $f(x)=\\dfrac{|x|}{x}$ 在 $x=0$ 处的间断类型是',
        options: ['可去间断点', '跳跃间断点', '无穷间断点', '振荡间断点'],
        answer: 1,
        explain: '左极限 $-1$、右极限 $+1$，都存在但不相等——典型的跳跃间断点。实验室把函数切到 $|x|/x$ 放大即可看到"悬崖"。',
      },
      {
        stem: '判断：单调递增且有上界的数列必收敛。',
        options: ['正确', '错误'],
        answer: 0,
        explain: '单调有界定理（实数完备性的等价刻画之一）。它是证明"一切实数都有唯一确定值"类问题的关键工具，例如证明数列 $\\left(1+\\frac1n\\right)^n$ 收敛到 $e$。',
      },
    ],
  },
  'cal-mvt': {
    id: 'cal-mvt',
    title: '中值定理练习 5 题',
    questions: [
      {
        stem: '拉格朗日中值公式的正确形式是',
        options: [
          '$f(b)-f(a)=f\'(\\xi)(b-a)$，$\\xi\\in(a,b)$',
          '$f(b)-f(a)=f\'(\\xi)(a-b)$，$\\xi\\in(a,b)$',
          '$f(b)+f(a)=f\'(\\xi)(b-a)$，$\\xi\\in[a,b]$',
          '$f(b)-f(a)=f\'(b)(b-a)$',
        ],
        answer: 0,
        explain: '几何意义：曲线上存在一点，其切线平行于连接两端点的弦。实验室里拖动 $\\xi$ 能找到这个点。',
      },
      {
        stem: '柯西中值定理中，除"$f,g$ 在 $[a,b]$ 连续、$(a,b)$ 可导"外还需要',
        options: ['$g(b)=g(a)$', '$g\'(x)\\ne 0$（$x\\in(a,b)$）且 $g(b)\\ne g(a)$', '$g(x)=x$', '$f\'(x)\\ne 0$'],
        answer: 1,
        explain: '柯西定理把拉格朗日中的"水平弦"推广为参数曲线 $(g(t),f(t))$ 的任意弦；$g\'\\ne0$ 保证分母有意义，$g(b)\\ne g(a)$ 由其推出。取 $g(x)=x$ 即退化为拉格朗日中值定理。',
      },
      {
        stem: '$f(x)=|x|$ 在 $[-1,1]$ 上不满足罗尔定理，原因是',
        options: ['端点函数值不相等', '在 $[-1,1]$ 上不连续', '在 $(-1,1)$ 内不可导（$x=0$ 处）', '它是偶函数'],
        answer: 2,
        explain: '三个条件里前两个都满足（连续、$f(-1)=f(1)=1$），坏在 $x=0$ 处不可导。检查中值定理条件时按"连续 → 可导 → 端点值"顺序逐条核对。',
      },
      {
        stem: '用中值定理证明 $\\ln(1+x)<x$（$x>0$），最直接的构造是',
        options: [
          '对 $f(t)=\\ln(1+t)$ 在 $[0,x]$ 用拉格朗日中值定理',
          '对 $f(t)=t-\\ln(1+t)$ 在 $[0,1]$ 用罗尔定理',
          '用柯西中值定理取 $g(t)=e^t$',
          '用夹逼准则',
        ],
        answer: 0,
        explain: '$\\ln(1+x)-\\ln 1=\\dfrac{x}{1+\\xi}<x$（$0<\\xi<x$）。拉格朗日公式的标准用法：把"函数值之差"翻译成"中间点的导数"再放缩。',
        difficulty: 'advanced',
      },
      {
        stem: '判断：拉格朗日中值定理要求 $f\'$ 在 $(a,b)$ 内连续。',
        options: ['正确', '错误'],
        answer: 1,
        explain: '只要求 $(a,b)$ 内可导（连续性是对 $f$ 本身在闭区间的要求）。$f\'$ 甚至可以处处不连续——例如 $f(x)=\\begin{cases}x^2\\sin\\frac1x,&x\\ne0\\\\0,&x=0\\end{cases}$ 相关的函数。分清"对谁连续"是证明题的送分/送命分界线。',
      },
    ],
  },
  'cal-int-techniques': {
    id: 'cal-int-techniques',
    title: '积分技巧练习 5 题',
    questions: [
      {
        stem: '$\\displaystyle\\int x e^{x}\\,dx = ?$',
        options: ['$(x-1)e^{x}+C$', '$xe^{x}+C$', '$\\dfrac{x^{2}}{2}e^{x}+C$', '$(x+1)e^{x}+C$'],
        answer: 0,
        explain: '分部积分取 $u=x$、$dv=e^x dx$：$\\int xe^x dx = xe^x-\\int e^x dx = (x-1)e^x+C$。幂函数与指数相乘，让幂函数降次。',
      },
      {
        stem: '$\\displaystyle\\int \\dfrac{\\ln x}{x}\\,dx = ?$',
        options: ['$\\dfrac{(\\ln x)^{2}}{2}+C$', '$\\dfrac{\\ln x^{2}}{2}+C$', '$\\ln\\ln x + C$', '$-\\dfrac{1}{x\\ln x}+C$'],
        answer: 0,
        explain: '凑微分：$\\dfrac{dx}{x}=d(\\ln x)$，原式 $=\\int \\ln x\\, d(\\ln x)=\\dfrac{(\\ln x)^2}{2}+C$。看到 $\\frac{1}{x}$ 就想 $d(\\ln x)$。',
      },
      {
        stem: '$\\displaystyle\\int_0^{\\pi/2} \\sin x\\,dx = ?$',
        options: ['$0$', '$1$', '$\\dfrac{\\pi}{2}$', '$2$'],
        answer: 1,
        explain: '$\\left.-\\cos x\\right|_0^{\\pi/2}=-(0)+1=1$。',
      },
      {
        stem: '$\\displaystyle\\int_0^{1}\\dfrac{dx}{1+x^{2}} = ?$',
        options: ['$\\dfrac{\\pi}{4}$', '$\\dfrac{\\pi}{2}$', '$\\ln 2$', '$\\arctan 1 - \\arctan 0$ 的平方'],
        answer: 0,
        explain: '$\\left.\\arctan x\\right|_0^1=\\dfrac{\\pi}{4}$。$\\arctan 1=\\dfrac{\\pi}{4}$ 是必背值。',
      },
      {
        stem: '$\\displaystyle\\int_0^{4}\\dfrac{dx}{1+\\sqrt{x}} = ?$',
        options: ['$4-2\\ln 3$', '$2\\ln 3$', '$4$', '$2-2\\ln 3$'],
        answer: 0,
        explain: '令 $t=\\sqrt x$（$dx=2t\\,dt$，$x:0\\to4$ 即 $t:0\\to2$）：$\\int_0^2\\dfrac{2t}{1+t}dt=2\\int_0^2\\left(1-\\dfrac{1}{1+t}\\right)dt=2\\left[t-\\ln(1+t)\\right]_0^2=4-2\\ln 3$。换元必须连上下限一起换。',
        difficulty: 'advanced',
      },
    ],
  },
  'la-systems': {
    id: 'la-systems',
    title: '线性方程组练习 5 题',
    questions: [
      {
        stem: '齐次方程组 $Ax=0$（$n$ 个未知量，$r(A)=r$）的基础解系含向量的个数是',
        options: ['$r$', '$n-r$', '$n$', '$n+r$'],
        answer: 1,
        explain: '解空间的维数 = 自由未知量个数 = $n-r$。"维数定个数"是解结构问题的第一句话。',
      },
      {
        stem: '非齐次方程组 $Ax=b$ 有解的充分必要条件是',
        options: ['$r(A)=n$', '$r(A)=r(A\\,|\\,b)$', '$b\\ne 0$', '$\\det A\\ne 0$'],
        answer: 1,
        explain: '增广矩阵与系数矩阵秩相等 ⟺ $b$ 能由 $A$ 的列向量线性表出 ⟺ 有解。$\\det A\\ne0$ 只是"唯一解"的充分条件（方阵情形）。',
      },
      {
        stem: '若 $r(A)=n$（未知量个数），则齐次方程组 $Ax=0$',
        options: ['有无穷多解', '只有零解', '有非零解', '可能无解'],
        answer: 1,
        explain: '$n-r=n-n=0$，基础解系为空，解空间只有零向量。齐次方程组永远有零解，所以对它只问"有没有非零解"。',
      },
      {
        stem: '设 $\\xi_1,\\xi_2$ 是 $Ax=b$ 的两个不同解，则下列一定是 $Ax=0$ 的解的是',
        options: ['$\\xi_1+\\xi_2$', '$\\xi_1-\\xi_2$', '$\\xi_1$', '$2\\xi_1-\\xi_2$'],
        answer: 1,
        explain: '$A(\\xi_1-\\xi_2)=b-b=0$。非齐次两解之差落入齐次解——这正是通解结构 $x=\\xi^*+k_1\\eta_1+\\cdots$ 的来源。',
      },
      {
        stem: '判断：方程个数多于未知量个数的线性方程组一定无解。',
        options: ['正确', '错误'],
        answer: 1,
        explain: '方程多只说明约束多，可能恰有解也可能矛盾，要用秩判定。反例：$\\begin{cases}x=1\\\\2x=2\\end{cases}$ 有解 $x=1$。',
      },
    ],
  },
  'la-eigen': {
    id: 'la-eigen',
    title: '特征值练习 5 题',
    questions: [
      {
        stem: '$\\lambda$ 是 $A$ 的特征值，$\\vec v$ 是对应特征向量，则',
        options: ['$A\\vec v=\\lambda \\vec v$，$\\vec v\\ne\\vec 0$', '$A\\vec v=\\vec 0$', '$\\vec v=\\lambda A\\vec v$', '$A\\vec v=\\lambda \\vec v$ 对任意 $\\vec v$ 成立'],
        answer: 0,
        explain: '定义本身就是判别式：特征向量必须非零，且"变换后仍在原方向上"。零向量永远满足等式，所以必须排除。',
      },
      {
        stem: '设 $A=\\begin{pmatrix}1&2\\\\3&4\\end{pmatrix}$，则 $A$ 的特征值之和为',
        options: ['$5$', '$-2$', '$4$', '$7$'],
        answer: 0,
        explain: '特征值之和 $=\\operatorname{tr}(A)=1+4=5$，之积 $=\\det A=4-6=-2$。这两条关系是特征值填空题的抢分神器。',
      },
      {
        stem: '$n$ 阶矩阵 $A$ 可相似对角化的充分必要条件是',
        options: [
          '$A$ 有 $n$ 个不同的特征值',
          '$A$ 是实对称矩阵',
          '对每个 $k$ 重特征值，$r(A-\\lambda E)=n-k$',
          '$\\det A\\ne 0$',
        ],
        answer: 2,
        explain: '本质是"每个特征值提供的线性无关特征向量个数等于重数"。$A$ 有 $n$ 个互异特征值只是充分条件；实对称是重要的充分条件而非必要条件。',
        difficulty: 'advanced',
      },
      {
        stem: '关于实对称矩阵的特征值与特征向量，下列说法错误的是',
        options: ['特征值都是实数', '不同特征值的特征向量相互正交', '必可正交对角化', '特征值一定互不相同'],
        answer: 3,
        explain: '实对称矩阵可以有重根（如单位矩阵），A、B、C 都是实对称矩阵的标准定理。错误项就是考点：重根完全允许。',
      },
      {
        stem: '判断：两个矩阵有相同的特征值，则它们一定相似。',
        options: ['正确', '错误'],
        answer: 1,
        explain: '相似 ⟹ 特征值相同，但反过来不成立：$\\begin{pmatrix}1&1\\\\0&1\\end{pmatrix}$ 与 $E$ 特征值相同（都是 $1$），却不对角化、不相似于 $E$。特征值只是相似的必要条件。',
      },
    ],
  },
  'la-quadratic': {
    id: 'la-quadratic',
    title: '二次型练习 5 题',
    questions: [
      {
        stem: '二次型 $f(x_1,x_2)=2x_1^{2}+4x_1x_2+3x_2^{2}$ 的矩阵 $A$ 是',
        options: [
          '$\\begin{pmatrix}2&2\\\\2&3\\end{pmatrix}$',
          '$\\begin{pmatrix}2&4\\\\0&3\\end{pmatrix}$',
          '$\\begin{pmatrix}2&4\\\\4&3\\end{pmatrix}$',
          '$\\begin{pmatrix}2&1\\\\1&3\\end{pmatrix}$',
        ],
        answer: 0,
        explain: '二次型的矩阵必须对称：对角放平方项系数，非对角放交叉项系数的一半（$4x_1x_2 \\to a_{12}=a_{21}=2$）。写完检查 $A^T=A$。',
      },
      {
        stem: '用正交变换 $x=Qy$ 化二次型为标准形，标准形的系数是',
        options: ['$A$ 的主对角线元素', '$A$ 的特征值', '$A$ 的各行元素之和', '任意实数'],
        answer: 1,
        explain: '$Q^TAQ=\\Lambda=\\mathrm{diag}(\\lambda_1,\\dots,\\lambda_n)$，所以标准形 $f=\\sum\\lambda_i y_i^2$。几何上：转到特征向量方向看，椭圆的主轴方向就是特征方向。',
      },
      {
        stem: '$n$ 元二次型正定的充分必要条件是',
        options: ['顺序主子式全大于零', '特征值全小于零', '$\\det A>0$', '各阶主对角线元素大于零'],
        answer: 0,
        explain: '顺序主子式全正 ⟺ 正定，是最常用的充要判别法。$\\det A>0$ 只是必要条件（$n$ 阶顺序主子式之一）；特征值全正也充要但计算更重。',
      },
      {
        stem: '二次型 $f(x,y)=x^{2}+4xy+2y^{2}$ 的正定性是',
        options: ['正定', '负定', '不定', '半正定'],
        answer: 2,
        explain: '矩阵 $\\begin{pmatrix}1&2\\\\2&2\\end{pmatrix}$：一阶顺序主子式 $1>0$，二阶 $\\det=2-4=-2<0$，不满足全正 ⇒ 不定。几何上 $f=c$ 的等高线是双曲线型。',
        difficulty: 'advanced',
      },
      {
        stem: '判断：可逆线性变换不改变二次型的正定性。',
        options: ['正确', '错误'],
        answer: 0,
        explain: '正定性在合同变换下不变（惯性定理：正、负惯性指数是合同不变量）。这就是为什么可以用配方法或正交变换把一般二次型化成标准形后再判正定。',
      },
    ],
  },
  'prob-bayes': {
    id: 'prob-bayes',
    title: '条件概率与贝叶斯练习 5 题',
    questions: [
      {
        stem: '设 $P(A)=0.5$，$P(B)=0.4$，$P(AB)=0.3$，则 $P(A\\mid B) = ?$',
        options: ['$0.6$', '$0.75$', '$0.15$', '$0.2$'],
        answer: 1,
        explain: '$P(A|B)=\\dfrac{P(AB)}{P(B)}=\\dfrac{0.3}{0.4}=0.75$。条件概率就是"把样本空间换成 $B$ 再算占比"。',
      },
      {
        stem: '甲、乙两台机床产量分别占 $60\\%$ 与 $40\\%$，次品率分别为 $1\\%$ 与 $2\\%$。任取一件是次品的概率是',
        options: ['$0.014$', '$0.015$', '$0.02$', '$0.006$'],
        answer: 0,
        explain: '记次品事件为 $D$。全概率公式给出 $P(D)=0.6\\times0.01+0.4\\times0.02=0.006+0.008=0.014$。按"来源"分块加权。',
      },
      {
        stem: '甲、乙机床产量占比分别为 60% 和 40%，次品率分别为 1% 和 2%。随机抽到一件次品，它来自乙机床的概率是',
        options: ['$\\dfrac{4}{7}$', '$\\dfrac{2}{5}$', '$\\dfrac{1}{2}$', '$\\dfrac{4}{13}$'],
        answer: 0,
        explain: '记乙机床生产为 $B$，次品为 $D$。先算 $P(D)=0.6\\times0.01+0.4\\times0.02=0.014$。由贝叶斯公式，$P(B\\mid D)=\\dfrac{0.4\\times0.02}{0.014}=\\dfrac{0.008}{0.014}=\\dfrac47\\approx0.571$。乙生产的次品占全部产品的 0.8%，超过次品总量的一半。',
        difficulty: 'advanced',
      },
      {
        stem: '设 $P(A)=0.5$，$P(B)=0.4$，则 $A$ 与 $B$ 相互独立的条件是',
        options: ['$P(AB)=0.2$', '$P(AB)=0.3$', '$P(A)+P(B)=0.9$', '$A\\cap B=\\varnothing$'],
        answer: 0,
        explain: '独立的定义是 $P(AB)=P(A)P(B)=0.2$。注意"互不相容"（$P(AB)=0$）与"独立"是两回事：两个概率都正的事件不可能既互斥又独立。',
      },
      {
        stem: '判断：若 $A$ 与 $B$ 相互独立，则 $A$ 与 $\\bar B$ 也相互独立。',
        options: ['正确', '错误'],
        answer: 0,
        explain: '独立性的四件套：$A,B$、$A,\\bar B$、$\\bar A,B$、$\\bar A,\\bar B$ 同时独立或同时不独立。证明只需 $P(A\\bar B)=P(A)-P(AB)=P(A)(1-P(B))=P(A)P(\\bar B)$。',
      },
    ],
  },
  'prob-rv': {
    id: 'prob-rv',
    title: '一维随机变量练习 5 题',
    questions: [
      {
        stem: '设 $P(X=k)=c\\left(\\dfrac{1}{2}\\right)^{k}$（$k=1,2,\\dots$），则 $c = ?$',
        options: ['$\\dfrac{1}{2}$', '$1$', '$2$', '$\\dfrac{1}{4}$'],
        answer: 1,
        explain: '分布律必须归一化：$\\sum_{k=1}^{\\infty}c\\left(\\tfrac12\\right)^k=c\\cdot\\dfrac{1/2}{1-1/2}=c=1$。见到"求参数"先写 $\\sum p_k=1$。',
      },
      {
        stem: '设 $X\\sim P(\\lambda)$ 且 $P(X=1)=P(X=2)$，则 $\\lambda = ?$',
        options: ['$1$', '$2$', '$4$', '$\\dfrac{1}{2}$'],
        answer: 1,
        explain: '$\\lambda e^{-\\lambda}=\\dfrac{\\lambda^{2}e^{-\\lambda}}{2}$，两边约去 $\\lambda e^{-\\lambda}$ 得 $\\lambda=2$。泊松求参几乎都走"概率相等或成比"这条路。',
      },
      {
        stem: '关于分布函数 $F(x)$，下列说法**错误**的是',
        options: ['$F(x)$ 单调不减', '$F(x)$ 右连续', '$F(-\\infty)=0,\\ F(+\\infty)=1$', '$F(x)$ 处处连续'],
        answer: 3,
        explain: '分布函数只保证右连续，离散型的 $F$ 是阶梯函数、有跳跃。前三条是标准性质，"处处连续"只有连续型才具有。',
      },
      {
        stem: '设 $X\\sim U(0,2)$，则 $P(0.5<X<1.5) = ?$',
        options: ['$0.25$', '$0.5$', '$0.75$', '$1$'],
        answer: 1,
        explain: '均匀分布的概率就是长度比：$\\dfrac{1.5-0.5}{2-0}=0.5$。画数轴量长度，密度都懒得写。',
      },
      {
        stem: '$X\\sim E(\\lambda)$（指数分布），已知设备已无故障运行了 $s$ 小时，则它再运行至少 $t$ 小时的概率是',
        options: ['$P(X>t)$', '$P(X>s+t)$', '$1-P(X>t)$', '$P(X>t\\mid X<s)$'],
        answer: 0,
        explain: '指数分布的无记忆性：$P(X>s+t\\mid X>s)=P(X>t)$，与已运行多久无关。这正是"指数分布无老化"的概率含义，也是它与正态、均匀并列高频的原因。',
      },
    ],
  },
  'cal-vectors': {
    id: 'cal-vectors',
    title: '向量与空间解析几何练习 5 题',
    questions: [
      {
        stem: '向量 $\\vec a=(1,2,-2)$ 与 $\\vec b=(2,x,1)$ 垂直，则 $x = ?$',
        options: ['$0$', '$2$', '$-2$', '$1$'],
        answer: 0,
        explain: '垂直 $\\iff$ 点积为零：$1\\cdot2+2x+(-2)\\cdot1=2x=0$，得 $x=0$。',
      },
      {
        stem: '$\\vec a=(1,0,0)$，$\\vec b=(0,2,0)$，则以 $\\vec a,\\vec b$ 为邻边的平行四边形面积是',
        options: ['$1$', '$2$', '$4$', '$\\sqrt5$'],
        answer: 1,
        explain: '$\\vec a\\times\\vec b=(0,0,2)$，模长 $2$ 即面积。叉积的几何意义就是"有向面积"。',
      },
      {
        stem: '向量 $\\vec a=(1,0,0)$，$\\vec b=(0,1,0)$，$\\vec c=(1,1,z)$ 共面，则 $z = ?$',
        options: ['$0$', '$1$', '$2$', '$-1$'],
        answer: 0,
        explain: '共面 $\\iff$ 混合积为零：$\\vec a\\cdot(\\vec b\\times\\vec c)$ 按第一行展开恰为 $z$，令其为 $0$ 得 $z=0$。',
      },
      {
        stem: '过点 $(1,1,1)$、以 $\\vec n=(2,1,-1)$ 为法向量的平面方程是',
        options: ['$2x+y-z=2$', '$2x+y-z=0$', '$2x+y+z=3$', '$x+y-z=1$'],
        answer: 0,
        explain: '点法式 $2(x-1)+(y-1)-(z-1)=0$，整理得 $2x+y-z=2$。验算：把 $(1,1,1)$ 代回成立。',
      },
      {
        stem: '直线 $\\dfrac{x}{1}=\\dfrac{y}{1}=\\dfrac{z}{1}$ 与平面 $x+y+z=1$ 的位置关系是',
        options: ['直线垂直于平面', '直线平行于平面', '直线在平面内', '斜交'],
        answer: 0,
        explain: '直线方向向量 $\\vec s=(1,1,1)$ 与平面法向量 $\\vec n=(1,1,1)$ 平行，故直线垂直于平面（点 $(0,0,0)$ 不在平面上，是垂直相交而非含于平面）。位置关系题第一步永远是"找出 $\\vec s$ 与 $\\vec n$"。',
      },
    ],
  },
  'ds-cost': {
    id: 'ds-cost', title: '算法复杂度与递推',
    questions: [
      {"stem":"从 1 开始每次乘 2，直到超过 32，共执行几轮？","options":["16","32","5","6"],"answer":3,"explain":"依次访问 1、2、4、8、16、32，边界也算一次。"},
      {"stem":"顺序查找互异的 n 个元素，等概率成功的平均比较次数？","options":["$n/2$","1","n","$(n+1)/2$"],"answer":3,"explain":"第 i 个元素需比较 i 次，对 1 到 n 求平均即可。"},
      {"stem":"递归每次将规模减 1，每层常数辅助空间，不优化尾递归。栈空间的紧确阶？","options":["常数","对数","线性","平方"],"answer":2,"explain":"最深处同时保留约 n 个尚未返回的常量大小栈帧。"},
      {"stem":"外层 n 次，第 i 次内层执行 i 次，i 从 1 开始。总次数为？","options":["$n^2$","$2n$","$n!$","$n(n+1)/2$"],"answer":3,"explain":"各轮不能都按 n 次计算，等差数列首尾相加得到总数。","difficulty":"advanced"},
    ],
  },
  'ds-list': {
    id: 'ds-list', title: '线性表与双指针',
    questions: [
      {"stem":"长度 9 的顺序表在第 3 个元素前插入，移动几个？","options":["6","7","8","3"],"answer":1,"explain":"原来的第 3 至第 9 个均后移一位，包含两个端点。"},
      {"stem":"已知单链表中非尾结点 p，删除其直接后继的时间阶？","options":["平方","常数","对数","线性"],"answer":1,"explain":"前驱已经给出，保存后继后绕过该结点即可，无须查找。"},
      {"stem":"两个有序表长度为 4 和 6，按表头比较合并，最多比较几次？","options":["6","10","9","4"],"answer":2,"explain":"每次比较放入一个数，最后一个数直接复制即可达到上界。"},
      {"stem":"有序顺序表原地删除全部重复值且保序，最坏时间可做到？","options":["指数","常数","线性","平方"],"answer":2,"explain":"相同值连续排列，读写两个位置同向走一遍就能压缩。","difficulty":"advanced"},
    ],
  },
  'ds-stack': {
    id: 'ds-stack', title: '栈、队列与数组',
    questions: [
      {"stem":"依次入栈 1、2、3，允许穿插出栈，哪个序列不可能？","options":["213","312","321","123"],"answer":1,"explain":"若先弹出 3，栈顶只能是 2，无法越过它先取 1。"},
      {"stem":"长 10 的循环队列留一空位，最多放多少项？","options":["8","9","10","11"],"answer":1,"explain":"留一个位置专门用于区分队空和队满，故比数组长少一。"},
      {"stem":"后缀表达式 5 2 3 * + 的值？","options":["10","11","21","16"],"answer":1,"explain":"先弹出 3 和 2 相乘，再把结果 6 与下面的 5 相加。"},
      {"stem":"6 阶对称矩阵只存含主对角线的下三角，需要多少项？","options":["36","21","15","18"],"answer":1,"explain":"每行分别存一至六个元素，求和为六乘七再除二。","difficulty":"advanced"},
    ],
  },
  'ds-string': {
    id: 'ds-string', title: '串匹配与前缀函数',
    questions: [
      {"stem":"ababa 的最长相同真前后缀长度？","options":["1","2","3","5"],"answer":2,"explain":"aba 同时出现在两端，长度 4 的两段不相同，整个串不算真前缀。"},
      {"stem":"aaaa 的前缀函数最后一项？","options":["0","1","2","3"],"answer":3,"explain":"重复字符允许两段重叠，最长真前缀只比原串少一位。"},
      {"stem":"标准 KMP 含预处理，主串长 n、模式长 m，最坏时间上界最紧的是？","options":["$O(n+m)$","$O(nm)$","$O(n^2m)$","$O(2^n)$"],"answer":0,"explain":"前缀表构造与主串扫描各自线性，回退总量受前进总量限制。"},
      {"stem":"从下标 0 开始，abcab 中 cab 首次匹配的位置？","options":["1","2","3","4"],"answer":1,"explain":"先跳过 a、b，第三个字符 c 是匹配起点，零基下标为 2。","difficulty":"advanced"},
    ],
  },
  'ds-tree': {
    id: 'ds-tree', title: '二叉树与哈夫曼树',
    questions: [
      {"stem":"非空二叉树中有 12 个度为 2 的结点，有多少个叶结点？","options":["11","12","13","24"],"answer":2,"explain":"按每个结点贡献的孩子数统计边数，可得叶子比双分支结点多一。"},
      {"stem":"100 个结点的完全二叉树，非叶结点数？","options":["50","51","99","49"],"answer":0,"explain":"编号从 1 开始，左孩子编号不超过 100 的最后一个父结点是 50。"},
      {"stem":"先序 ABC，中序 BAC，后序是？","options":["CBA","ABC","BCA","ACB"],"answer":2,"explain":"根为 A，中序拆出左 B 和右 C，后序必须最后访问根。"},
      {"stem":"二叉哈夫曼树有 8 片叶子，总结点数？","options":["15","8","14","16"],"answer":0,"explain":"合并 8 个权值需要 7 次，每次生成一个内部结点，共 15 个。","difficulty":"advanced"},
    ],
  },
  'ds-graph': {
    id: 'ds-graph', title: '图的遍历与最短路',
    questions: [
      {"stem":"无权图求单源最少边数，直接适用？","options":["快排","DFS","BFS","Prim"],"answer":2,"explain":"队列让顶点按到源点的距离分层访问，首次发现就确定最短距离。"},
      {"stem":"12 个顶点的连通无向图，其生成树有多少条边？","options":["12","11","66","10"],"answer":1,"explain":"树每增加一个新顶点恰接入一条边，因此边数比顶点数少一。"},
      {"stem":"拓扑排序时尚有顶点，但所有剩余顶点入度都大于零，说明？","options":["图必连通","存在有向环","没有边","只有一条路径"],"answer":1,"explain":"沿前驱不断回溯，有限顶点中必有重复，从而形成有向环。"},
      {"stem":"Dijkstra 保证正确的常用边权条件是什么？","options":["互不相同","全是整数","均非负","全为负权"],"answer":2,"explain":"非负边保证绕行未确定顶点无法使已确定的最短距离再变小。","difficulty":"advanced"},
    ],
  },
  'ds-search': {
    id: 'ds-search', title: '折半查找、平衡树与散列',
    questions: [
      {"stem":"在有序表中折半查找，15 个元素成功时最多比较几次？","options":["8","3","4","5"],"answer":2,"explain":"满判定树四层可容纳 15 个结点，最深处需比较四次。"},
      {"stem":"依次插入 30、20、10，AVL 首次失衡的修正？","options":["右旋","右左旋","左旋","左右旋"],"answer":0,"explain":"新增结点在根的左孩子左侧，单次右旋就能恢复平衡。"},
      {"stem":"5 阶 B 树每个结点最多有几个关键字？","options":["5","6","10","4"],"answer":3,"explain":"一个结点用关键字分隔子树，五个孩子对应四个分隔关键字。"},
      {"stem":"散列表有 20 个槽位、15 条记录，装填因子为？","options":["0.25","1.33","1.5","0.75"],"answer":3,"explain":"装填因子定义为现有记录数除以表长，这里是十五除以二十。","difficulty":"advanced"},
    ],
  },
  'ds-sort': {
    id: 'ds-sort', title: '内部排序与外部归并',
    questions: [
      {"stem":"哪种排序通常稳定？","options":["直接插入排序","简单选择排序","堆排序","快速排序"],"answer":0,"explain":"直接插入只移动严格大于待插关键字的元素，等值不会越过。"},
      {"stem":"标准二路归并排序从单元素段开始，长度 17 需要几趟？","options":["8","16","4","5"],"answer":3,"explain":"四趟最长有序段长为 16，还需要一趟才能覆盖第十七项。"},
      {"stem":"快排总取首项作枢轴，互异递增序列的最坏时间阶？","options":["线性对数","平方","线性","对数"],"answer":1,"explain":"每轮只排定最小项，其余几乎全保留，比较次数为等差和。"},
      {"stem":"完全有序数组做直接插入排序，最好时间阶？","options":["线性对数","常数","线性","平方"],"answer":2,"explain":"每个新元素与已排好序的末尾元素比较一次就能结束本轮。","difficulty":"advanced"},
    ],
  },
  'co-performance': {
    id: 'co-performance', title: '性能指标与指令时间',
    questions: [
      {"stem":"主频 2.5 GHz 的时钟周期为多少 ns？","options":["2.5","4","0.25","0.4"],"answer":3,"explain":"周期是频率的倒数，十亿分之一秒恰好是一纳秒。"},
      {"stem":"两类指令执行占比各半，CPI 分别 2、6，平均 CPI 为？","options":["6","2","3","4"],"answer":3,"explain":"按指令实际出现的比例加权，两类等量故取算术平均。"},
      {"stem":"指令数减半，CPI 加倍，主频不变，时间变为原来的？","options":["1倍","2倍","4倍","0.5倍"],"answer":0,"explain":"时间与指令数和平均周期数的乘积成正比，两项变化相互抵消。"},
      {"stem":"总耗时 8 秒，其中 4 秒缩至 1 秒，整体加速比？","options":["2","1.25","1.6","4"],"answer":2,"explain":"新时间为未改部分四秒加一秒，用原时间八秒除以五秒。","difficulty":"advanced"},
    ],
  },
  'co-number': {
    id: 'co-number', title: '补码与浮点表示',
    questions: [
      {"stem":"8 位补码最小值？","options":["-128","-255","0","-127"],"answer":0,"explain":"最高位为一、其余全零时，只有最高位的负权起作用。"},
      {"stem":"8 位补码计算哪组和会溢出？","options":["-64-64","60+60","-30+50","100+40"],"answer":3,"explain":"一百四十超过表示上限一百二十七，而负一百二十八可以表示。"},
      {"stem":"单精度规格化浮点数阶码字段值为 130，实际指数为？","options":["2","130","4","3"],"answer":3,"explain":"规格化单精度的阶码采用偏置一百二十七，减掉偏置得到三。"},
      {"stem":"4 位补码 1011 符号扩展为 8 位后为？","options":["11111011","00001011","10001011","11111010"],"answer":0,"explain":"为了保持负数的数值，向高位复制原符号位，低四位保持不变。","difficulty":"advanced"},
    ],
  },
  'co-memory': {
    id: 'co-memory', title: '主存、Cache 与地址划分',
    questions: [
      {"stem":"按字节编址，64 B 的块需要几位偏移？","options":["5","6","8","4"],"answer":1,"explain":"块内要区分六十四个字节位置，即二的六次方种情况。"},
      {"stem":"16 KiB 数据区，块长 32 B，2 路组相联，组数？","options":["128","256","512","1024"],"answer":1,"explain":"容量除块长得到五百一十二行，每组两行再除以二。"},
      {"stem":"用 8K×8 位芯片构造 32K×16 位存储器，需要几片？","options":["16","8","4","6"],"answer":1,"explain":"深度扩大四倍，字长扩两倍，两种扩展所需片数相乘。"},
      {"stem":"直接映射共 16 行，行号从 0 开始，主存块 35 应放哪行？","options":["4","3","1","2"],"answer":1,"explain":"主存块号对总行数取模，三十五除十六的余数是三。","difficulty":"advanced"},
    ],
  },
  'co-isa': {
    id: 'co-isa', title: '指令格式与寻址',
    questions: [
      {"stem":"64 个通用寄存器，指定一个至少要几位？","options":["5","6","7","8"],"answer":1,"explain":"编码位的组合数要覆盖全部编号，六位二进制正好表示六十四种。"},
      {"stem":"基址为 2000 字节，位移 −16 字节，有效地址？","options":["2016","16","1984","2000"],"answer":2,"explain":"把符号扩展后的负位移与基址相加，地址向低处移动十六字节。"},
      {"stem":"不需额外读取数据存储器、操作数直接在指令内的是？","options":["立即寻址","间接寻址","基址寻址","相对访存"],"answer":0,"explain":"指令取回时常数已在字段里，执行时可直接使用该字段。"},
      {"stem":"小端存放 0xABCDEF12，最低地址处的字节是？","options":["AB","CD","EF","12"],"answer":3,"explain":"小端先存数值最低八位，这里最低有效字节为十六进制十二。","difficulty":"advanced"},
    ],
  },
  'co-cpu': {
    id: 'co-cpu', title: '数据通路与流水线',
    questions: [
      {"stem":"4 段理想流水执行 10 条指令需几拍？","options":["10","12","13","40"],"answer":2,"explain":"第一条需要四拍，后面九条每拍完成一条，总计十三拍。"},
      {"stem":"前一指令写 R2，下一指令读 R2，属于？","options":["RAW","WAR","WAW","结构冲突"],"answer":0,"explain":"后面的读依赖前面的写结果，属于写入后读取的真相关，记为 RAW。"},
      {"stem":"忽略寄存器开销，三段分别为 2、4、3 ns，统一周期至少为？","options":["3ns","9ns","4ns","2ns"],"answer":2,"explain":"同步流水线必须允许最慢的阶段在一个时钟周期内完成。"},
      {"stem":"程序计数器 PC 的主要作用？","options":["保存取指地址","存运算结果","存状态字","存当前指令编码"],"answer":0,"explain":"取指时需要知道去哪里取指令，指令内容则由指令寄存器保存。","difficulty":"advanced"},
    ],
  },
  'co-bus': {
    id: 'co-bus', title: '总线带宽与传输',
    questions: [
      {"stem":"32 位总线每次传几个字节？","options":["32","2","4","8"],"answer":2,"explain":"一个字节为八位，数据总线的位宽除以八得到字节数。"},
      {"stem":"8 B 一次，每秒五千万次，峰值为多少 MB/s？","options":["100","400","800","50"],"answer":1,"explain":"每秒四亿字节，按十进制兆字节换算得到四百。"},
      {"stem":"发起一次总线传输的一方通常称为？","options":["缓冲区","主设备","从设备","译码器"],"answer":1,"explain":"能获得总线使用权并主动给出传输请求的一方是主设备。"},
      {"stem":"每次事务共 5 拍，其中 4 拍传有效数据，利用率？","options":["40%","75%","80%","20%"],"answer":2,"explain":"按传送有效数据的时钟数除以一次事务的总时钟数计算。","difficulty":"advanced"},
    ],
  },
  'co-io': {
    id: 'co-io', title: '中断、DMA 与设备传送',
    questions: [
      {"stem":"批量传送时可不由 CPU 逐字搬运的是？","options":["轮询","查询","程序中断","DMA"],"answer":3,"explain":"控制器按照给定的地址和长度完成主存与外设间的数据传输。"},
      {"stem":"磁盘 6000 转/分，平均旋转等待约多少毫秒？","options":["6","12","10","5"],"answer":3,"explain":"每秒一百圈，每圈十毫秒，随机等候平均只需半圈。"},
      {"stem":"每秒 4000 次中断，每次占用 10 微秒，CPU 占比为？","options":["40%","0.4%","1%","4%"],"answer":3,"explain":"一秒内处理四万微秒，除以一百万微秒得到百分之四。"},
      {"stem":"DMA 传输前通常由谁设置内存起始地址与长度？","options":["编译器","键盘","内存条","CPU"],"answer":3,"explain":"设备驱动运行时由处理器配置传送参数，再启动控制器。","difficulty":"advanced"},
    ],
  },
  'os-process': {
    id: 'os-process', title: '进程、线程与状态转换',
    questions: [
      {"stem":"阻塞进程等待的事件到达，通常先进入？","options":["终止","新建","运行","就绪"],"answer":3,"explain":"事件已满足意味着可以竞争处理器，是否真正运行还要经过调度。"},
      {"stem":"同一进程的线程通常各自拥有？","options":["代码段","全局变量","堆","栈"],"answer":3,"explain":"函数调用链和局部执行上下文因线程而异，各自需要独立的栈。"},
      {"stem":"时间片耗尽且另一进程得到 CPU，原进程通常变为？","options":["就绪","阻塞","终止","新建"],"answer":0,"explain":"它仍拥有执行所需的资源，只是在等待下一次分配处理器。"},
      {"stem":"进程被切换时通常在哪里记录其管理信息和现场？","options":["超级块","缓冲区","进程控制块","页目录"],"answer":2,"explain":"进程控制块维护调度、状态和恢复运行所需的上下文信息。","difficulty":"advanced"},
    ],
  },
  'os-schedule': {
    id: 'os-schedule', title: '处理器调度与周转时间',
    questions: [
      {"stem":"作业在 3 到达，7 开始，11 结束，周转时间？","options":["7","8","11","4"],"answer":1,"explain":"从到达直到完成的全部时间都计入周转，包括排队等待。"},
      {"stem":"服务时间为 3，周转时间为 12，带权周转为？","options":["15","3","4","9"],"answer":2,"explain":"用总周转时间除以实际需要的服务时间，这里十二除以三。"},
      {"stem":"同时到达且运行时间已知，忽略开销，哪种使平均等待时间最短？","options":["长作业优先","随机顺序","栈式调度","短作业优先"],"answer":3,"explain":"短任务放在前面，可以减少其后全部作业被迫等待的总时间。"},
      {"stem":"轮转时间片远大于每个作业运行时间，均无阻塞时，接近？","options":["先来先服务","最短剩余","优先级","多级反馈"],"answer":0,"explain":"每个任务第一次得到处理器就执行完，顺序与入队顺序一致。","difficulty":"advanced"},
    ],
  },
  'os-sync': {
    id: 'os-sync', title: '信号量与进程同步',
    questions: [
      {"stem":"保护单一临界区的互斥量通常初始化为？","options":["1","2","-1","0"],"answer":0,"explain":"初始时临界区无人占用，应恰好允许一个执行者进入。"},
      {"stem":"空缓冲区容量 6，表示现有产品数量的 full 初值？","options":["6","1","0","5"],"answer":2,"explain":"尚未放入任何产品，消费者第一次申请时应被阻塞。"},
      {"stem":"必须在 A 完成后再启动 B，信号量 s 初值 0，正确做法？","options":["两者都V","A末V且B初P","A末P且B初V","两者都P"],"answer":1,"explain":"A 完成后发出一个许可，B 只有取得这个许可才可继续。"},
      {"stem":"经典有界缓冲区中，消费者取走一个元素后应增加？","options":["产品数","empty","full","容量"],"answer":1,"explain":"取走一个产品意味着释放一个空位，应通知等待空位的生产者。","difficulty":"advanced"},
    ],
  },
  'os-deadlock': {
    id: 'os-deadlock', title: '死锁与安全序列',
    questions: [
      {"stem":"某进程最大需要 (5,4)，已分配 (2,3)，Need 是？","options":["(2,1)","(3,1)","(7,7)","(1,3)"],"answer":1,"explain":"剩余需求按资源类别分别做减法，不能合计以后再比较。"},
      {"stem":"所有进程按资源编号严格递增申请，破坏哪一条件？","options":["互斥","不可剥夺","循环等待","请求并保持"],"answer":2,"explain":"若等待形成一圈，编号沿圈必须严格递增又回到原值，不可能。"},
      {"stem":"当前找不到安全序列意味着？","options":["处于不安全状态","已必然死锁","必定安全","资源数为零"],"answer":0,"explain":"无法保证所有最大需求都能满足，进程实际需求可能更少，未必已死锁。"},
      {"stem":"安全性算法模拟进程完成后，Work 净增加什么？","options":["最大需求","剩余需求","资源总量","已分配量"],"answer":3,"explain":"临时借给进程的剩余需求也会归还，前后相抵，只净增原分配量。","difficulty":"advanced"},
    ],
  },
  'os-paging': {
    id: 'os-paging', title: '虚拟内存与页面置换',
    questions: [
      {"stem":"按字节编址，页大小 8 KiB，页内偏移几位？","options":["10","12","13","14"],"answer":2,"explain":"八乘一千零二十四为二的十三次方，一个页内需要十三位寻址。"},
      {"stem":"TLB 未命中一定说明？","options":["快表未找到所需映射","非法访问","内存已满","缺页"],"answer":0,"explain":"快表只保存部分地址映射，主存中的页表仍可能给出有效页框。"},
      {"stem":"可能出现页框增多而缺页反而增加的典型算法？","options":["OPT","理想最优","FIFO","LRU"],"answer":2,"explain":"先进先出不具备驻留集合的包含性质，可能出现 Belady 异常。"},
      {"stem":"32 位虚地址、4 KiB 页、单级满页表，按字节编址，共多少项？","options":["$2^{20}$","$2^{12}$","$2^{16}$","$2^{32}$"],"answer":0,"explain":"去掉十二位页内偏移，余下二十位虚页号决定页表总项数。","difficulty":"advanced"},
    ],
  },
  'os-file': {
    id: 'os-file', title: '文件索引与磁盘调度',
    questions: [
      {"stem":"4 KiB 索引块，指针长 4 B，能放几项？","options":["4096","512","1024","2048"],"answer":2,"explain":"四千零九十六字节除以每个地址的四字节，正好一千零二十四项。"},
      {"stem":"仅索引结点在内存，访问二级间接定位的数据块需读盘几次？","options":["2","3","4","1"],"answer":1,"explain":"先取两级索引块，再取一次目标数据块，合计三次读盘。"},
      {"stem":"连续分配文件的典型困难是？","options":["无法得到起点","原地扩展困难","不能随机读","不能顺序读"],"answer":1,"explain":"文件后面的连续空间可能已被占用，扩容可能需要迁移整个文件。"},
      {"stem":"磁头在 40，队列为 5、60、32、90，SSTF 首先访问？","options":["60","90","32","5"],"answer":2,"explain":"四个请求离当前位置的距离分别为三十五、二十、八、五十，选最近。","difficulty":"advanced"},
    ],
  },
  'net-delay': {
    id: 'net-delay', title: '网络分层与时延',
    questions: [
      {"stem":"链路速率 8 Mb/s，发送 1000 B 需多久？","options":["1ms","8ms","10ms","0.125ms"],"answer":0,"explain":"先把一千字节换为八千比特，再除以每秒八百万比特。"},
      {"stem":"距离加倍，传播速率不变，直接翻倍的是？","options":["传播时延","处理时延","排队时延","发送时延"],"answer":0,"explain":"传播时延是路程除以信号传播速度，和分组大小无关。"},
      {"stem":"路由器按目的 IP 地址选择下一跳，主要在哪一层？","options":["传输层","网络层","应用层","物理层"],"answer":1,"explain":"跨网络转发由网络层处理，传输层提供进程之间的通信。"},
      {"stem":"100 Mb/s 链路，单程传播 10 ms，单程时延带宽积是多少 bit？","options":["1000","10000","100000","1000000"],"answer":3,"explain":"速率乘以单程传播时间，十毫秒要先换算为百分之一秒。","difficulty":"advanced"},
    ],
  },
  'net-physical': {
    id: 'net-physical', title: '物理层与信道容量',
    questions: [
      {"stem":"16 种等可能码元每个携带几 bit？","options":["2","3","4","16"],"answer":2,"explain":"四位可以组合成十六种不同的状态，按二为底取对数。"},
      {"stem":"信噪比 20 dB 对应的线性功率比？","options":["200","1000","20","100"],"answer":3,"explain":"分贝值等于功率比常用对数的十倍，因此线性比是十的二次方。"},
      {"stem":"二进制信号 2400 波特，无编码冗余，速率是多少 bit/s？","options":["2400","4800","1200","9600"],"answer":0,"explain":"每个二进制码元携带一位，码元率和比特率在此数值相同。"},
      {"stem":"带宽 1 kHz，线性信噪比 7，香农容量为多少 bit/s？","options":["8000","3000","7000","1000"],"answer":1,"explain":"一加七为八，以二为底对数为三，再乘以一千赫兹。","difficulty":"advanced"},
    ],
  },
  'net-link': {
    id: 'net-link', title: '数据链路层与滑动窗口',
    questions: [
      {"stem":"3 位序号的 GBN 最大发送窗口？","options":["4","7","8","3"],"answer":1,"explain":"序号空间共八个，需要留下至少一个序号来区分前后两轮。"},
      {"stem":"5 位序号且收发窗口等大的 SR，最大窗口？","options":["31","8","15","16"],"answer":3,"explain":"收发窗口之和不能超过三十二，大小相等时各取十六。"},
      {"stem":"以太网交换机根据什么学习 MAC 表？","options":["源IP","目的IP","源MAC与入端口","目的MAC与入端口"],"answer":2,"explain":"收到帧后记录发送方可以通过哪个端口到达，再查目的地址转发。"},
      {"stem":"CRC 生成多项式最高次为 4，校验字段一般占几位？","options":["5","8","4","3"],"answer":2,"explain":"除数最高次数决定余数保留的位数，余数不足时高位补零。","difficulty":"advanced"},
    ],
  },
  'net-ip': {
    id: 'net-ip', title: 'IP 编址与路由转发',
    questions: [
      {"stem":"普通 IPv4 /27 子网最多分配多少个单播主机地址？","options":["28","32","30","62"],"answer":2,"explain":"五个主机位给出三十二个地址，扣除网络地址和广播地址。"},
      {"stem":"目的地址同时匹配 /8、/16、/24 和默认路由，选哪个？","options":["默认","/8","/16","/24"],"answer":3,"explain":"前缀越长限定的地址集合越小，转发时采用最具体的匹配。"},
      {"stem":"IPv4 分片偏移字段以多少字节为单位？","options":["16","8","1","4"],"answer":1,"explain":"偏移记录数据相对原始载荷起点的位置，以八个字节为一组。"},
      {"stem":"192.168.1.70/26 的网络地址最后一段是？","options":["64","0","32","128"],"answer":0,"explain":"每个子网含六十四个地址，七十落在六十四至一百二十七。","difficulty":"advanced"},
    ],
  },
  'net-tcp': {
    id: 'net-tcp', title: 'TCP 序号与拥塞控制',
    questions: [
      {"stem":"首字节序号为 80，顺序收到 20 个字节，应确认多少？","options":["20","99","100","101"],"answer":2,"explain":"这段覆盖八十至九十九，累计确认告诉对方下一次从一百发。"},
      {"stem":"初始 SYN 序号为 200 且不携带数据，首个数据字节序号？","options":["199","200","201","202"],"answer":2,"explain":"建立连接时的同步标志也消耗一个序号，下一序号加一。"},
      {"stem":"rwnd=9 KiB，cwnd=6 KiB，尚无在途数据，最多发送？","options":["9KiB","15KiB","3KiB","6KiB"],"answer":3,"explain":"接收端和网络两种约束应同时满足，取二者中的较小值。"},
      {"stem":"下列哪项直接针对接收方缓冲空间不足？","options":["校验和","流量控制","路由选择","慢开始"],"answer":1,"explain":"接收方用通告窗口限制发送量，防止缓冲区装不下新数据。","difficulty":"advanced"},
    ],
  },
  'net-app': {
    id: 'net-app', title: 'DNS、HTTP 与应用层',
    questions: [
      {"stem":"将域名映射到地址主要依靠？","options":["HTTP","FTP","SMTP","DNS"],"answer":3,"explain":"域名系统通过资源记录给出域名对应的网络地址等信息。"},
      {"stem":"经典 HTTP 串行非持久连接取三个小对象，忽略解析和发送时间，需几 RTT？","options":["3","4","6","8"],"answer":2,"explain":"每个对象独立建连接再发送请求，各占两个往返，共三个对象。"},
      {"stem":"邮件服务器之间传递邮件通常使用？","options":["POP3","DHCP","SMTP","IMAP"],"answer":2,"explain":"简单邮件传送协议负责投递，另两个邮件访问协议主要用于取信。"},
      {"stem":"域名已有有效缓存，直接复用已建立的 HTTP/1.1 连接取一个小对象，理想约需？","options":["4RTT","3RTT","2RTT","1RTT"],"answer":3,"explain":"省去域名查询与建立连接，只剩请求和收到响应的一次往返。","difficulty":"advanced"},
    ],
  },
  'math-partial': {
    id: 'math-partial', title: '偏导、全微分与极值',
    questions: [
      {"stem":"$z=x^2y$ 在 $(1,3)$ 的偏导 $z_x$ 为？","options":["1","3","6","9"],"answer":2,"explain":"把另一个变量暂时视为常数，求导得 $2xy$，代入给定点得六。"},
      {"stem":"梯度 $(3,4)$ 时方向导数的最大值？","options":["5","7","25","3"],"answer":0,"explain":"单位向量与梯度同方向时点积取到梯度模，模长为五。"},
      {"stem":"二阶偏导连续，驻点处判别式 $D<0$，该点为？","options":["极小值点","无法判断","鞍点","极大值点"],"answer":2,"explain":"二阶型不定，沿不同方向函数增量可有不同的正负号。"},
      {"stem":"二元函数在某点可微，一定能推出？","options":["在该点连续","邻域恒为零","有极值","偏导连续"],"answer":0,"explain":"增量由线性主部加高阶无穷小构成，因此增量一定趋于零。","difficulty":"advanced"},
    ],
  },
  'math-multiple': {
    id: 'math-multiple', title: '二重与三重积分换元',
    questions: [
      {"stem":"单位圆盘内 $x^2+y^2$ 的二重积分？","options":["$1/2$","$\\pi$","$\\pi/2$","$2\\pi$"],"answer":2,"explain":"极坐标下被积函数乘面积元产生半径三次方，积分得 $2\\pi/4$。"},
      {"stem":"区域 $0<x<y<1$ 的面积？","options":["2","$1/2$","$1/3$","1"],"answer":1,"explain":"单位正方形被对角线分成两个全等三角形，所取区域为其中之一。"},
      {"stem":"球心在原点的球体内，$x^3$ 的体积分？","options":["无法确定","0","1","$\\pi$"],"answer":1,"explain":"关于坐标平面反射时区域不变，被积函数反号，两边正好抵消。"},
      {"stem":"柱坐标体积元的雅可比因子为？","options":["$r^2$","$\\sin\\theta$","$r$","1"],"answer":2,"explain":"柱坐标只对水平面使用极坐标变换，高度变量保持原样。","difficulty":"advanced"},
    ],
  },
  'math-flux': {
    id: 'math-flux', title: '格林、高斯与斯托克斯公式',
    questions: [
      {"stem":"沿单位圆积分 $\\oint ds$ 等于？","options":["1","0","$2\\pi$","$\\pi$"],"answer":2,"explain":"对常数一做第一类曲线积分得到曲线长度，即单位圆的周长。"},
      {"stem":"把第二类曲线积分的路径方向反过来，值如何变化？","options":["变号","变零","不变","加倍"],"answer":0,"explain":"第二类积分中各坐标微分都随参数方向改变符号，故积分取负。"},
      {"stem":"场 $(x,y,z)$ 的散度为？","options":["0","1","2","3"],"answer":3,"explain":"三个分量分别对各自对应的坐标求偏导，每项为一，求和为三。"},
      {"stem":"光滑场沿空间闭曲线的环量，可转换为哪个量在跨界曲面上的通量？","options":["原场","梯度","散度","旋度"],"answer":3,"explain":"斯托克斯公式用旋度的法向分量积分表示正向边界的环量。","difficulty":"advanced"},
    ],
  },
  'math-series': {
    id: 'math-series', title: '数项级数与幂级数的收敛域',
    questions: [
      {"stem":"调和级数的敛散性为？","options":["条件收敛","振荡有界","绝对收敛","发散"],"answer":3,"explain":"按二的幂分组，每组的和至少为二分之一，部分和没有上界。"},
      {"stem":"$\\sum_{n=1}^{\\infty}x^n/3^n$ 的收敛半径为？","options":["3","9","1","2"],"answer":0,"explain":"几何级数的公比为三分之 x，公比绝对值小于一时收敛。"},
      {"stem":"交错调和级数为？","options":["发散","有限和","条件收敛","绝对收敛"],"answer":2,"explain":"绝对值级数为调和级数而发散，交错形式满足莱布尼茨判别。"},
      {"stem":"分段光滑周期函数跳跃点左右极限为 1、5，傅里叶级数在此收敛到？","options":["6","3","1","5"],"answer":1,"explain":"满足狄利克雷收敛条件时取两侧极限的算术平均，即三。","difficulty":"advanced"},
    ],
  },
  'math-ode': {
    id: 'math-ode', title: '微分方程与初值条件',
    questions: [
      {"stem":"$y'=2y,y(0)=1$ 的解？","options":["$e^x$","$2x$","$x^2$","$e^{2x}$"],"answer":3,"explain":"分离变量或用特征根得到常数乘指数，再由初值确定系数为一。"},
      {"stem":"$y''+4y=0$ 的一个非零解？","options":["$\\cos(x)$","$e^{2x}$","$x$","$\\cos(2x)$"],"answer":3,"explain":"二次求导后应恰好等于原函数的负四倍，因此角频率为二。"},
      {"stem":"$y'+3y=x$ 的一个积分因子？","options":["$e^{3x}$","$e^{-3x}$","$3x$","$x^3$"],"answer":0,"explain":"乘上指数函数后左边可写成乘积的导数，其对数导数应为三。"},
      {"stem":"$y''=6x,y(0)=0,y'(0)=1$ 的解？","options":["$x^2+x$","$3x^2$","$x^3+x$","$x^3$"],"answer":2,"explain":"积分两次并依次代入初始斜率和初始函数值，两个常数为一和零。","difficulty":"advanced"},
    ],
  },
  'math-det': {
    id: 'math-det', title: '行列式展开与消元',
    questions: [
      {"stem":"三阶方阵 A 的行列式为 2，2A 的行列式为？","options":["8","16","32","4"],"answer":1,"explain":"三行各自提出一个二，整体行列式乘八，再乘原来的二。"},
      {"stem":"互换两行后再将一行乘 −1，结果为原值的几倍？","options":["0","−1","1","2"],"answer":2,"explain":"交换行和单行变号都使行列式取相反数，合起来恢复原值。"},
      {"stem":"行列式中两行完全相同，其值一定是？","options":["1","2","−1","0"],"answer":3,"explain":"交换两行后数值既应变号又应不变，只有零满足这个条件。"},
      {"stem":"可逆矩阵 A 的行列式为 5，逆矩阵的行列式是？","options":["0.2","5","−5","1"],"answer":0,"explain":"矩阵与其逆相乘为单位阵，两者的行列式乘积必须等于一。","difficulty":"advanced"},
    ],
  },
  'math-basis': {
    id: 'math-basis', title: '向量组的秩与正交化',
    questions: [
      {"stem":"三维实空间的任意四个向量一定？","options":["相关","无关","平行","正交"],"answer":0,"explain":"可取出的最大线性无关组至多含三个向量，四个必然相关。"},
      {"stem":"非零且两两正交的三个向量的秩？","options":["1","2","3","0"],"answer":2,"explain":"将零组合分别与各向量做内积，可推出每一个系数均为零。"},
      {"stem":"含零向量的向量组必然？","options":["全部为零","线性相关","线性无关","秩为零"],"answer":1,"explain":"只给零向量一个非零系数就构成了系数不全为零的零组合。"},
      {"stem":"$(3,4)$ 单位化后的第二个坐标？","options":["0.6","0.8","3","4"],"answer":1,"explain":"原向量欧氏长度为五，两个分量同时除以五，第二个变为零点八。","difficulty":"advanced"},
    ],
  },
  'math-joint': {
    id: 'math-joint', title: '联合密度与条件分布',
    questions: [
      {"stem":"单位正方形内均匀取点，$P(X+Y<1)$ 为？","options":["1","$1/2$","$1/4$","0"],"answer":1,"explain":"直线将正方形等分为两个三角形，均匀分布下概率等于面积占比。"},
      {"stem":"两个独立事件概率为 0.2 和 0.5，交集概率？","options":["0.7","0.3","0.1","0.4"],"answer":2,"explain":"独立时联合发生的概率为概率之积，用两项相乘即可得到。"},
      {"stem":"二维连续分布的联合密度在全平面积分得？","options":["1","0","2","不一定"],"answer":0,"explain":"概率密度的归一化条件要求覆盖全部可能取值后的总概率为一。"},
      {"stem":"X、Y 独立且均匀于 (0,1)，两者最大值小于 0.5 的概率？","options":["0.5","0.75","1","0.25"],"answer":3,"explain":"最大值小于阈值要求两个变量同时小于阈值，独立时概率相乘。","difficulty":"advanced"},
    ],
  },
  'math-moment': {
    id: 'math-moment', title: '期望、方差与协方差',
    questions: [
      {"stem":"$DX=2$，则 $D(3X+4)$ 为？","options":["6","18","22","10"],"answer":1,"explain":"常数平移不影响方差，放大三倍会让方差乘以九。"},
      {"stem":"$EX=3,EX^2=13$，则 $DX$ 为？","options":["9","4","13","10"],"answer":1,"explain":"用二阶原点矩减去一阶矩的平方，十三减去九得到四。"},
      {"stem":"独立且二阶矩存在的 X、Y，协方差为？","options":["−1","无法确定","0","1"],"answer":2,"explain":"独立时乘积期望等于两个期望的乘积，作差后恰好为零。"},
      {"stem":"独立同分布样本容量为 4，总体方差 12，样本均值的方差为？","options":["3","48","12","6"],"answer":0,"explain":"独立时和的方差为四十八，再除以样本容量的平方十六。","difficulty":"advanced"},
    ],
  },
  'math-stats': {
    id: 'math-stats', title: '抽样分布、估计与检验',
    questions: [
      {"stem":"正态样本容量 10，方差未知，均值 t 统计量自由度？","options":["11","10","9","8"],"answer":2,"explain":"用样本均值估计位置消耗一个自由度，剩下九个自由度。"},
      {"stem":"正态总体中 $(n-1)S^2/\\sigma^2$ 服从？","options":["t分布","卡方分布","均匀分布","正态分布"],"answer":1,"explain":"经总体方差标准化的离差平方和服从自由度为 n 减一的卡方分布。"},
      {"stem":"均匀总体 $[0,\\theta]$ 的一阶矩估计量是？","options":["$2\\bar X$","$\\bar X$","$\\max X_i$","$S^2$"],"answer":0,"explain":"将样本均值与总体均值相等，解出参数，得到两倍样本均值。"},
      {"stem":"第一类错误指？","options":["不拒绝假原假设","拒绝假原假设","拒绝真原假设","不拒绝真原假设"],"answer":2,"explain":"原假设本来成立却被检验拒绝，显著性水平控制的就是这类风险。","difficulty":"advanced"},
    ],
  },
};
