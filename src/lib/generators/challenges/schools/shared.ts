import {
  entranceWord,
  entranceWordEn,
  type BilingualEntranceContent,
} from '../../entrance-exam-shared';

type Text = [ja: string, en: string];
type Problem = {
  question: Text;
  answer: number;
  unit: Text;
  steps: Text[];
};
export type Bank = ((
  en: boolean,
  alternate: boolean
) => BilingualEntranceContent)[];

// 1条件から2種類の問いを組み立てる。答えと途中の計算は日英で共有する。
export function bank<const T>(
  cases: readonly T[],
  solve: (data: T, alternate: boolean) => Problem
): Bank {
  return cases.map((data) => (en, alternate) => {
    const { question, answer, unit, steps } = solve(data, alternate);
    if (!Number.isSafeInteger(answer) || answer <= 0)
      throw new Error('Invalid school exercise');
    const i = en ? 1 : 0;
    return (en ? entranceWordEn : entranceWord)(
      question[i],
      answer,
      unit[i],
      steps.map((step) => step[i])
    );
  });
}

export function sum(values: readonly number[]): number {
  return values.reduce((a, b) => a + b, 0);
}
