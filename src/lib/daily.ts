import type { BankPayload } from './bank';
import { base, completeTask, currentTask, unitsOnPage } from './plan';
import { mountQuiz } from './quiz-engine';
import { readDraft, saveDraft } from './quiz-session';
import { dailyQuestions } from './select';
import { loadProgress, recordDaily, todayISO } from './progress';

const key = 'yanyuan-daily-v1';
const bank: BankPayload = JSON.parse(document.querySelector('[data-bank]')!.textContent!);
const root = document.querySelector<HTMLElement>('[data-quiz-root]')!;
const note = document.querySelector<HTMLElement>('[data-daily-note]')!;
const warning = document.querySelector<HTMLElement>('[data-daily-warning]')!;
const date = todayISO();
const done = loadProgress().daily[date];

const prior = readDraft(key, bank.questions);
const draft = prior?.questions.length === 5 && (prior.index < 5 || done) ? prior : undefined;
const task = currentTask() ?? (draft?.index === 5 ? undefined : draft?.task);
// 旧版已完成的当天仍用旧题序，次日自动切换到新轮换规则。
const questions =
  draft?.questions ?? dailyQuestions(bank.questions, unitsOnPage(), Date.parse(date) / 86400000, !!done);
let inProgress = false;
document.querySelector<HTMLElement>('[data-daily-date]')!.textContent = date;
if (done) note.textContent = `今日已完成 ${done.score} / ${done.total}。重练不会重复加分。`;

function progress(index: number, choices: number[]) {
  inProgress = choices.length > 0 && index < questions.length;
  if (index < questions.length)
    note.textContent = `已答 ${choices.length} / ${questions.length} 题。当天回来可以接着做。`;
}

if (draft) progress(draft.index, draft.choices);

function save(index: number, choices: number[]) {
  progress(index, choices);
  if (todayISO() !== date) return;
  if (!saveDraft(key, date, { questions, index, choices, task }))
    warning.textContent = '本机无法保存答题进度，请在离开前完成本组。';
}

mountQuiz(
  root,
  { id: `daily-${date}`, title: `每日五题 ${date}`, questions },
  (score, total, results) => {
    completeTask(task);
    const p = recordDaily(date, score, total, results);
    const wrong = results.filter((r) => !r.correct && r.ref).length;
    note.textContent = `本次答对 ${score} / ${total} 题，累计得分 ${p.xp}。${wrong ? `${wrong} 道错题已进错题本。` : '全对，明天见。'}`;
  },
  { index: draft?.index ?? 0, choices: draft?.choices ?? [], save },
);

// 跨夜时保留正在看的解析，不把昨天的任务参数带进今天。
function checkDate() {
  if (document.hidden || todayISO() === date) return;
  const url = base + 'daily/';
  if (!inProgress) {
    location.replace(url);
    return;
  }
  const link = document.createElement('a');
  link.href = url;
  link.textContent = '打开今天的五题';
  warning.replaceChildren('本组仍计入 ' + date + '，离开后无法续答。', link);
}

window.setInterval(checkDate, 60000);
document.addEventListener('visibilitychange', checkDate);
window.addEventListener('pageshow', (event) => {
  if (event.persisted && todayISO() === date) location.reload();
  else checkDate();
});
window.addEventListener('storage', (event) => {
  if (event.key === key && todayISO() === date) location.reload();
});
