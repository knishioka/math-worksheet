import type { CareMistake, CareProblem } from '../../types';
import { generateId, randomInt } from '../utils/math';
import { getCareMistakes, writtenOperands } from './calculation-care';

type CheckDigits = 3 | 4;
type CheckKind = NonNullable<CareProblem['checking']>;
type Method = NonNullable<CareProblem['checkMethod']>;
type Operation = CareProblem['operation'];
type Draft = Pick<CareProblem, 'step' | 'operation'> & {
  operands: [number, number];
  mistake?: CareMistake;
  checkMethod?: Method;
};

/** 見本は固定。だいたい・一の位では見つからず、もどすと見つかる誤答にする。 */
const EXAMPLES: Record<CheckDigits, [number, number]> = {
  3: [792, 417],
  4: [6952, 2917],
};

export const calculate = (
  a: number,
  b: number,
  operation: Operation
): number => (operation === 'addition' ? a + b : a - b);

/** 用紙に示す答え。誤答を示す問題では、その誤答を返す。 */
export const givenAnswer = (p: CareProblem): number =>
  p.shownMistake?.answer ?? p.answer;

/** いちばん上の位だけを残した、およその数 */
export function roundToLeading(n: number): number {
  const unit = 10 ** (String(n).length - 1);
  return Math.round(n / unit) * unit;
}

/** たし算の形「x＋y＝z」にそろえる。ひき算は「答え＋ひいた数＝もとの数」。 */
export function asAddition(
  { operation, operand1, operand2 }: CareProblem,
  answer: number
): [number, number, number] {
  return operation === 'addition'
    ? [operand1, operand2, answer]
    : [answer, operand2, operand1];
}

export function onesAgree(problem: CareProblem, answer: number): boolean {
  const [x, y, z] = asAddition(problem, answer);
  return (x + y) % 10 === z % 10;
}

/** 1桁になるまで各位の数をたす途中の数。例: 6952 → [6952, 22, 4] */
export function digitSums(n: number): number[] {
  const sums = [n];
  while (sums[sums.length - 1] > 9)
    sums.push(
      String(sums[sums.length - 1])
        .split('')
        .reduce((sum, digit) => sum + Number(digit), 0)
    );
  return sums;
}

export const digitRoot = (n: number): number => digitSums(n).slice(-1)[0];

export function ninesAgree(problem: CareProblem, answer: number): boolean {
  const [x, y, z] = asAddition(problem, answer);
  return digitRoot(digitRoot(x) + digitRoot(y)) === digitRoot(z);
}

/** 位ごとに分けたたし算。上の位から順に返す。 */
export function splitAddition(
  a: number,
  b: number
): [number, number, number][] {
  const places = Math.max(String(a).length, String(b).length);
  return Array.from({ length: places }, (_, i) => {
    const unit = 10 ** (places - 1 - i);
    const x = (Math.floor(a / unit) % 10) * unit;
    const y = (Math.floor(b / unit) % 10) * unit;
    return [x, y, x + y];
  });
}

function onesMistake(answer: number): CareMistake {
  return {
    answer: answer % 10 === 9 ? answer - 1 : answer + 1,
    reason: '一のくらいの計算が 1ちがう',
  };
}

/** くり上がり忘れ・1へらし忘れ。一の位は正しいまま残る。 */
function carryMistake(
  digits: CheckDigits,
  [a, b]: [number, number],
  operation: Operation
): CareMistake {
  return {
    answer: getCareMistakes(digits, a, b, operation).slice(-1)[0].answer,
    reason:
      operation === 'addition' ? 'くり上がりの1を忘れた' : '1へらし忘れた',
  };
}

/** 位をそろえず、左にそろえてたした誤答（389＋45 を 389＋450 とする）。 */
function misaligned(digits: CheckDigits): Draft {
  const unit = 10 ** (digits - 1);
  const a = randomInt(2, 4) * unit + randomInt(11, unit - 1);
  const b = (randomInt(2, 4) * unit) / 10 + randomInt(1, unit / 10 - 1);
  return {
    step: 'guided',
    operation: 'addition',
    operands: [a, b],
    checkMethod: 'estimate',
    mistake: { answer: a + b * 10, reason: '位を そろえずに たした' },
  };
}

function shuffle<T>(items: T[]): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = randomInt(0, i);
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

/** ○✕の4問。数で当てられないよう、まちがいは1〜3問にする。 */
export function judgedErrors<T extends string>(
  first: T,
  second: T
): (T | 'none')[] {
  const wrong = shuffle([first, second, randomInt(0, 1) ? first : second]);
  const count = randomInt(1, 3);
  return shuffle<T | 'none'>(
    Array.from({ length: 4 }, (_, i) => (i < count ? wrong[i] : 'none'))
  );
}

/** 見本1 → 方法を1つずつ3 → ○✕を見分ける4 → 計算して検算2 */
function buildSheet(digits: CheckDigits, kind: CheckKind): Draft[] {
  const used = new Set<string>();
  const operands = (
    operation: Operation,
    difficulty: 'single' | 'chain' | 'hard'
  ): [number, number] => {
    let pair: [number, number];
    let attempts = 0;
    do pair = writtenOperands(digits, operation, difficulty);
    while (used.has(pair.join()) && ++attempts < 30);
    used.add(pair.join());
    return pair;
  };
  const draft = (
    step: CareProblem['step'],
    operation: Operation,
    error: 'none' | 'ones' | 'carry',
    checkMethod?: Method
  ): Draft => {
    const pair = operands(operation, step === 'solo' ? 'hard' : 'chain');
    return {
      step,
      operation,
      operands: pair,
      checkMethod,
      ...(error !== 'none' && {
        mistake:
          error === 'ones'
            ? onesMistake(calculate(...pair, operation))
            : carryMistake(digits, pair, operation),
      }),
    };
  };

  const example: Draft = {
    step: 'example',
    operation: 'subtraction',
    operands: EXAMPLES[digits],
    mistake: carryMistake(digits, EXAMPLES[digits], 'subtraction'),
  };
  const guided: Draft[] =
    kind === 'nines'
      ? [
          draft('guided', 'addition', 'none', 'nines'),
          draft('guided', 'addition', 'carry', 'nines'),
          draft('guided', 'subtraction', 'carry', 'nines'),
        ]
      : [
          misaligned(digits),
          draft('guided', 'subtraction', 'ones', 'ones'),
          draft('guided', 'addition', 'carry', 'another'),
        ];
  const errors = judgedErrors<'ones' | 'carry'>('ones', 'carry');
  return [
    example,
    ...guided,
    ...errors.map((error, i) =>
      draft('correct', i % 2 ? 'subtraction' : 'addition', error)
    ),
    draft('solo', 'addition', 'none'),
    draft('solo', 'subtraction', 'none'),
  ];
}

export function generateCheckingProblems(
  digits: CheckDigits,
  kind: CheckKind,
  count: number
): CareProblem[] {
  const drafts: Draft[] = [];
  while (drafts.length < count) drafts.push(...buildSheet(digits, kind));
  return drafts
    .slice(0, count)
    .map(({ operands: [operand1, operand2], mistake, ...rest }) => ({
      ...rest,
      id: generateId(),
      type: 'care',
      grade: digits,
      checking: kind,
      operand1,
      operand2,
      answer: calculate(operand1, operand2, rest.operation),
      mistakes: [],
      shownMistake: mistake,
    }));
}
