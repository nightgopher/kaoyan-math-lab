import type { Unit } from './site';

export const subjectNames = { english: '英语一', math: '数学一', cs: '408', politics: '政治' };
export type Subject = keyof typeof subjectNames;
export const subjects = Object.keys(subjectNames) as Subject[];
export const defaults = {
  start: '2027-01-01',
  end: '2027-12-17',
  weekday: 120,
  weekend: 300,
  intensive: false,
  switchDate: '2027-07-01',
  intensiveMinutes: 360,
};
export type Settings = typeof defaults;
export type Work = { subject: Subject; minutes: number; title: string; hint: string; url: string };
export type Log = {
  done: Subject[];
  minutes?: number;
  note?: string;
  scores?: Partial<Record<Subject, number>>;
};
export type Annual = {
  settings: Settings;
  logs: Record<string, Log>;
  writing: Record<string, string>;
  finished: Record<string, boolean>;
};

export const shift = (iso: string, offset: number) =>
  new Date(Date.parse(iso) + offset * 86400000).toISOString().slice(0, 10);
export const distance = (start: string, end: string) => (Date.parse(end) - Date.parse(start)) / 86400000;
export const isDate = (day: string) =>
  /^\d{4}-\d\d-\d\d$/.test(day) && Number.isFinite(Date.parse(day)) && shift(day, 0) === day;
export const weekday = (date: string) => (new Date(date).getUTCDay() + 6) % 7;
export const intensive = (s: Settings, date: string) => s.intensive && date >= s.switchDate;
export const phase = (s: Settings, date: string) =>
  date < s.start
    ? '开学预热'
    : date > s.end
      ? '周期回顾'
      : distance(date, s.end) < 14
        ? '考前回看'
        : distance(date, s.end) < 63
          ? '限时套卷'
          : date < '2027-04-01'
            ? '基础补漏'
            : date < '2027-07-01'
              ? '专题强化'
              : date < '2027-09-01'
                ? '综合训练'
                : '真题精练';

export const englishSteps = ['词义辨析', '阅读推断', '完形与衔接', '长句翻译', '写作输出'];
export const englishDrill = (day: number) => ((day - 1) % 200) + 1;
export const englishIndex = (day: number) => Math.floor((englishDrill(day) - 1) / 5);
export const englishSkill = (day: number) => (englishDrill(day) - 1) % 5;
export const politicsStages = [
  ['2027-01-01', '1–3 月', '每周日 20 分钟', '先学马原，分清相近概念，画史纲时间线。'],
  [
    '2027-04-01',
    '4–6 月',
    '周六、日各 30 分钟',
    '补齐毛中特、习近平新时代中国特色社会主义思想概论和思法，整理易混项。',
  ],
  ['2027-07-01', '7–8 月', '工作日 20，周末 40 分钟', '每天练选择，圈题干限制词，解释每个干扰项。'],
  ['2027-09-01', '9–10 月', '工作日 30，周末 60 分钟', '自备真题限时做，材料题先列原理、证据和结论。'],
  ['2027-11-01', '11 月至考前', '工作日 40，周末 75 分钟', '练材料题和时政，每周复盘错项，按当年大纲查漏。'],
] as const;
export function politicalMinutes(date: string) {
  const wd = weekday(date);
  if (date < '2027-04-01') return wd === 6 ? 20 : 0;
  if (date < '2027-07-01') return wd >= 5 ? 30 : 0;
  if (date < '2027-09-01') return wd >= 5 ? 40 : 20;
  if (date < '2027-11-01') return wd >= 5 ? 60 : 30;
  return wd >= 5 ? 75 : 40;
}
export function politicsDay(start: string, date: string) {
  let n = 0;
  for (let day = start; day <= date; day = shift(day, 1)) if (politicalMinutes(day)) n++;
  return Math.max(1, n);
}

export function yearDay(s: Settings, date: string, units: Unit[]): Work[] {
  const wd = weekday(date);
  const weekend = wd >= 5;
  const full = intensive(s, date);
  const total = full ? s.intensiveMinutes : weekend ? s.weekend : s.weekday;
  const offset = distance(s.start, date);
  const left = distance(date, s.end);
  const warm = offset < 0;
  const d = warm ? 1 : offset + 1;
  const startMonday = shift(s.start, -weekday(s.start));
  const week = Math.floor(Math.max(0, distance(startMonday, date)) / 7);
  const political = warm ? 0 : politicalMinutes(date);
  const politics = full ? Math.max(60, political) : political;
  const english = full ? 70 : weekend ? (date < '2027-09-01' ? 60 : 45) : date < '2027-11-01' ? 30 : 25;
  const rest = total - english - politics;
  const main: Subject = (wd + week) % 2 === 0 ? 'math' : 'cs';
  const other = main === 'math' ? 'cs' : 'math';
  // 6 月两个周末各留一次同条件计时训练，给 7 月的评估留下可比较的记录。
  const checkpoint =
    date >= '2027-06-05' && date <= '2027-06-20' && weekend && (date <= '2027-06-06' || date >= '2027-06-19');
  const mock = ((left >= 7 && left < 63) || checkpoint) && rest >= 180 && weekend;
  const first = mock ? 180 : weekend || full ? Math.ceil(rest / 10) * 5 : rest;
  const core = (subject: 'math' | 'cs', minutes: number, isMain: boolean): Work => {
    const math = subject === 'math';
    const pool = units.filter((u) => u.math === math);
    // 每两周各九次主科训练。周末安排两科，周一至周五逐日轮换。
    const w = week;
    const hits = (span: number) =>
      Math.floor(span / 14) * 9 +
      Array.from({ length: span % 14 }, (_, i) => i).filter((i) => i % 7 >= 5 || (i % 2 === 0) === math)
        .length;
    const index = full ? distance(startMonday, s.switchDate) : w * 7 + wd;
    const at = warm ? 0 : hits(index) - hits(weekday(s.start)) + (full ? distance(s.switchDate, date) : 0);
    const u = pool[(at + pool.length) % pool.length];
    const lesson = 'lesson/' + u.id + '/';
    const name = u.title.split('：')[0];
    if (warm)
      return {
        subject,
        minutes,
        title: '基础诊断',
        hint: '先做 12 题，记录三个薄弱章节',
        url: 'practice/?scope=' + subject,
      };
    if (mock && isMain) {
      if (checkpoint)
        return {
          subject,
          minutes,
          title: '6 月摸底 · 自备同类真题',
          hint: '闭卷 180 分钟，按同一标准核分并登记',
          url: '#year-log',
        };
      const set = Math.floor((62 - left) / 7);
      if (set < 2)
        return {
          subject,
          minutes,
          title: '限时整卷 · ' + (set === 0 ? 'A' : 'B'),
          hint: '180 分钟闭卷，按步骤核分并登记',
          url: math
            ? 'math1/?view=exam&paper=' + (set === 0 ? 'a' : 'b')
            : 'practice/?scope=paper&round=' + (72 + 2 * set),
        };
      return {
        subject,
        minutes,
        title: '自备真题 · 整卷',
        hint: '用未做过的卷闭卷训练，回首页登记分数',
        url: '#year-log',
      };
    }
    if (left < 14 || minutes < 40)
      return { subject, minutes, title: name, hint: '只看易错点，闭卷复述再核对', url: lesson };
    if (w >= 7 && !weekend && (w + wd) % 3 === 0)
      return {
        subject,
        minutes,
        title: u.short + '专项',
        hint: '限时 20 分钟，订正后回看对应课时',
        url: 'practice/?scope=' + u.course + '&round=' + (w * 7 + wd + 1),
      };
    return {
      subject,
      minutes,
      title: name,
      hint:
        (w < 7
          ? '先做随堂题，再补概念'
          : date < '2027-07-01'
            ? '遮住例题重推，再做自备真题'
            : '限时做自备真题，回看本站例题') + '，最后 10 分钟订正',
      url: lesson,
    };
  };
  const englishTask: Work = {
    subject: 'english',
    minutes: english,
    title: warm
      ? '预习 · 语境词汇'
      : d <= 200
        ? 'D' + d + ' · ' + englishSteps[englishSkill(d)]
        : '真题保持 · ' + englishSteps[englishSkill(d)],
    hint: warm
      ? '预习第一组，正式计划从开始日计数'
      : d <= 200
        ? [
            '先回忆再核对，今天学 5 个词',
            '找出支持答案的原句，排除干扰项',
            '还原衔接，再对照全文',
            '先写译文，逐句核查逻辑',
            '独立写作，再按清单修改',
          ][englishSkill(d)]
        : '先练一段自备真题，再重做对应微课',
    url: 'english/?n=' + englishDrill(d) + (warm ? '&preview=1' : d > 200 ? '&repeat=' + d : ''),
  };
  const tasks = [englishTask, core(main, first, true)];
  if (rest > first) tasks.push(core(other, rest - first, false));
  if (politics) {
    const n = politicsDay(s.start, date);
    tasks.push({
      subject: 'politics',
      minutes: politics,
      title:
        date < '2027-04-01'
          ? '原理与史纲'
          : date < '2027-07-01'
            ? '知识框架'
            : date < '2027-09-01'
              ? '选择题辨析'
              : date < '2027-11-01'
                ? '材料题拆解'
                : '时政与分析题',
      hint: politicsStages.filter(([when]) => date >= when).at(-1)?.[3] ?? '从概念和例题开始',
      url: 'politics/?n=' + n,
    });
  }
  return tasks;
}
