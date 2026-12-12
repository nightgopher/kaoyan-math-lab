export const phases = [
  {
    start: 1,
    end: 28,
    name: '查漏补缺',
    goal: '先测七科，再按章闭卷推导。每科至少独立做对八成，未达标的题隔天重算。',
  },
  {
    start: 29,
    end: 56,
    name: '专题强化',
    goal: '第二轮先做后看。把 408 的过程画出来，数学写清定理条件，标记需要提示的步骤。',
  },
  {
    start: 57,
    end: 70,
    name: '限时综合',
    goal: '轮换跨章小测和大题。先计时，结束后找出耗时最长的两题，写出更短的解法。',
  },
  {
    start: 71,
    end: 90,
    name: '套卷冲刺',
    goal: '双科交替限时整练。记录实得分、超时题和失分原因，最后几天只回顾熟题和常错点。',
  },
];
export const admissionUrl = 'https://ss.pku.edu.cn/zsxx/zstz/56b3c3a23adf41d493db0e9f9bb91647.htm';
export const examUrl = 'https://yz.chsi.com.cn/yzwb/';
export const phaseFor = (day: number) => phases.find((p) => day <= p.end)!;

// 只对日历日期做差，避免夏令时让某天少算一日。
export function dateAt(start: string, day: number) {
  return new Date(Date.parse(start) + (day - 1) * 86400000).toISOString().slice(0, 10);
}
export function dayAt(start: string, date: string) {
  return 1 + (Date.parse(date) - Date.parse(start)) / 86400000;
}
export interface Unit {
  id: string;
  title: string;
  quiz: string;
  course: string;
  short: string;
  math: boolean;
}
export interface Block {
  title: string;
  hint: string;
  url: string;
  minutes: number;
}
const math = [
  'cal-limits',
  'cal-limits-2',
  'cal-derivative',
  'cal-mvt',
  'cal-taylor',
  'cal-riemann',
  'cal-int-techniques',
  'cal-vectors',
  'math-partial',
  'math-multiple',
  'math-flux',
  'math-series',
  'math-ode',
  'math-det',
  'la-transform',
  'math-basis',
  'la-systems',
  'la-eigen',
  'la-quadratic',
  'prob-bayes',
  'prob-rv',
  'math-joint',
  'math-moment',
  'prob-lln-clt',
  'math-stats',
];
const cs = [
  'ds-cost',
  'ds-list',
  'ds-stack',
  'ds-string',
  'ds-tree',
  'ds-graph',
  'ds-search',
  'ds-sort',
  'co-performance',
  'co-number',
  'co-memory',
  'co-isa',
  'co-cpu',
  'co-bus',
  'co-io',
  'os-process',
  'os-schedule',
  'os-sync',
  'os-deadlock',
  'os-paging',
  'os-file',
  'net-delay',
  'net-physical',
  'net-link',
  'net-ip',
  'net-tcp',
  'net-app',
];
const sprints = [
  ['cal-limits', 'ds-tree'],
  ['cal-mvt', 'ds-graph'],
  ['math-multiple', 'co-memory'],
  ['la-systems', 'os-sync'],
  ['prob-rv', 'net-tcp'],
  ['la-eigen', 'os-paging'],
  ['math-stats', 'net-ip'],
  ['math-flux', 'co-cpu'],
  ['math-ode', 'os-schedule'],
  ['math-series', 'ds-sort'],
  ['math-partial', 'co-number'],
  ['math-joint', 'net-link'],
  ['la-quadratic', 'ds-search'],
  ['math-moment', 'os-file'],
];
const finalDays = [
  ['cal-taylor', 'ds-tree'],
  ['math-multiple', 'co-memory'],
  ['la-systems', 'os-sync'],
  ['math-joint', 'net-tcp'],
  ['math-stats', 'os-paging'],
  ['cal-mvt', 'net-ip'],
];
const pairs = [
  ['', ''],
  ...cs.map((q, i) => [math[i] ?? '', q]),
  ...cs.map((q, i) => [math[(i * 7 + 2) % math.length], q]),
  ['', ''],
  ...sprints,
  ...sprints.map((_, i) => sprints[(i + 5) % 14]),
  ...finalDays,
];
export function planFor(units: Unit[], day: number, hours: number): Block[] {
  const [mq, cq] = pairs[day - 1];
  const total = hours * 60;
  const mock = day >= 71 && day <= 84;
  const spare = (total - 180) / 4;
  const minutes = mock
    ? day % 2 === 0
      ? [2 * spare, 180, spare, spare]
      : [180, 2 * spare, spare, spare]
    : [24 * hours, 24 * hours, 6 * hours, 6 * hours];
  const blocks: Block[] = [];
  function add(title: string, hint: string, url: string) {
    blocks.push({ title, hint, url, minutes: minutes[blocks.length] });
  }
  const drill = (scope: string) => `practice/?scope=${scope}&round=${day}`;
  [mq, cq].forEach((id, i) => {
    const subject = i ? '408' : '数学一';
    const group = i ? 'cs' : 'math';
    const unit = units.find((u) => u.quiz === id);
    if (!unit) {
      if (id) throw new Error('缺少课时 ' + id);
      const kind = day === 1 ? (i ? '四科诊断' : '三科诊断') : '阶段自测';
      add(
        `${subject} · ${kind}`,
        (i ? '四科各 3 题' : '高数、线代、概率各 4 题') + '，按错题回到对应章节',
        drill(group),
      );
    } else if (mock && day % 2 !== i) {
      const number = Math.ceil((day - 70) / 2);
      const online = number <= 2;
      const label = online
        ? (i ? '408 综合训练' : '数学一模拟') + (number === 1 ? ' A 卷' : ' B 卷')
        : subject + ' · 自备真题 ' + (number - 2);
      add(
        label,
        online
          ? i
            ? '40 道选择与 7 道手写题，按步骤核对'
            : '闭卷完成 22 题，交卷后按步核分并登记'
          : '选一套未做过的历年卷，闭卷计时并登记得分',
        online ? (i ? drill('paper') : 'math1/') : '#offline-paper',
      );
    } else {
      const name = unit.title.split('：')[0];
      const hint =
        day <= 28
          ? '先做随堂题，再补概念和例题'
          : day <= 56
            ? '遮住例题解答，手写过程后核对'
            : day <= 70
              ? '限时重做本课，再完成下方混合训练'
              : mock
                ? '重做一道综合题，写下失分步骤'
                : '复述关键条件，重做一题后停笔';
      add(`${unit.short} · ${name}`, hint, `lesson/${unit.id}/`);
    }
  });
  if (day >= 57 && day <= 70) add('双科限时训练', '混合 10 题，标记最耗时的步骤', drill('mix'));
  else if (day === 1) add('每日五题', '交替练习数学一和 408，逐题核对解析', 'daily/');
  else add('错题回顾', '先做到期题，暂无错题时完成每日五题', 'review/');
  add(
    mock ? '套卷复盘与估分' : '学习复盘',
    day >= 85 ? '默写易忘公式，整理明天要重算的题' : '记下一个失分原因和下次的检查动作',
    '#journal',
  );
  if (mock && hours === 3)
    blocks.forEach((b) => {
      if (!b.minutes) b.hint = '时间充足时选做，计划只计整卷';
    });
  return blocks;
}

export function taskCount(day: number, hours: number, checked: number[] = []) {
  const required = hours === 3 && day >= 71 && day <= 84 ? [day % 2 === 0 ? 1 : 0] : [0, 1, 2, 3];
  const count = required.filter((i) => checked.includes(i)).length;
  return { count, total: required.length, done: count === required.length };
}
