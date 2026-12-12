import type { BankQuestion } from './bank';
import type { Attempt } from './attempt';
import { savedQuestions } from './select';
import { todayISO } from './progress';

export interface QuizDraft {
  questions: BankQuestion[];
  index: number;
  choices: number[];
  task?: Attempt['task'];
}

export function readDraft(key: string, bank: BankQuestion[]): QuizDraft | undefined {
  try {
    const draft = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (draft?.date !== todayISO()) return;
    const { index, choices, refs, task } = draft;
    if (!Array.isArray(refs) || !refs.length || refs.length > 15) return;
    const questions = savedQuestions(bank, refs, refs.length);
    if (!questions || !Number.isInteger(index) || index < 0 || index > questions.length) return;
    if (
      !Array.isArray(choices) ||
      choices.length < index ||
      choices.length > index + 1 ||
      !choices.every((n, i) => Number.isInteger(n) && n >= 0 && n < questions[i]?.options.length)
    )
      return;
    const result: QuizDraft = { questions, index, choices };
    if (Number.isInteger(task?.day) && task.day >= 1 && task.day <= 90 && task.index === 2)
      result.task = { day: task.day, index: task.index };
    return result;
  } catch {
    return;
  }
}

export function saveDraft(key: string, date: string, draft: QuizDraft) {
  if (todayISO() !== date) return false;
  try {
    const { questions, index, choices, task } = draft;
    const refs = questions.map((q) => q.ref);
    localStorage.setItem(key, JSON.stringify({ date, refs, index, choices, task }));
    return true;
  } catch {
    return false;
  }
}
