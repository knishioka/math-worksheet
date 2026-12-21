import { CASES_PER_SKILL } from '../../../../config/school-practice';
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

// 4つの変数を各4段階で動かす。各組はどの言語でも同じ問題番号に対応する。
export function series(
  solve: (
    a: number,
    b: number,
    c: number,
    d: number,
    alternate: boolean
  ) => Problem
): Bank {
  return bank(
    Array.from({ length: CASES_PER_SKILL }, (_, i) => i),
    (i, alternate) =>
      solve(
        i % 4,
        Math.floor(i / 4) % 4,
        Math.floor(i / 16) % 4,
        Math.floor(i / 64),
        alternate
      )
  );
}
