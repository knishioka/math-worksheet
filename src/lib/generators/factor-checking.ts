import type { FactorCheckProblem } from '../../types';
import { generateId, randomInt } from '../utils/math';
import { digitRoot, judgedErrors, roundToLeading } from './answer-checking';

type Kind = FactorCheckProblem['checking'];
type Result = { answer: number; remainder: number };
type ErrorKind = 'estimate' | 'ones' | 'carry' | 'remainder' | 'slip';

/** 見本は固定。はじめの2つでは見つからず、3つ目で見つかる誤答にする。 */
const EXAMPLES = { mult: [38, 42], div: [877, 4] } as const;

/** 用紙に示す答え。誤答を示す問題では、その誤答を返す。 */
export const givenResult = (p: FactorCheckProblem): Result => p.shown ?? p;

export const formatResult = ({ answer, remainder }: Result): string =>
  remainder ? `${answer} あまり ${remainder}` : String(answer);

/** わる数×商＋あまり */
export const restore = (p: FactorCheckProblem, result: Result): number =>
  p.operand2 * result.answer + result.remainder;

/** かけ算は両方を概数に、わり算はわられる数の百の位だけを使う。 */
export function estimateFactors({
  operation,
  operand1: a,
  operand2: b,
}: FactorCheckProblem): [number, number, number] {
  if (operation === 'division') {
    const top = Math.floor(a / 100) * 100;
    return [top, b, Math.floor(top / b)];
  }
  const [x, y] = [roundToLeading(a), roundToLeading(b)];
  return [x, y, x * y];
}

/** 2桁×2桁を、十の位と一の位に分けた4つのかけ算 */
export function splitMultiplication(
  a: number,
  b: number
): [number, number, number][] {
  const parts = (n: number): number[] => [n - (n % 10), n % 10];
  return parts(a).flatMap((x) =>
    parts(b).map((y): [number, number, number] => [x, y, x * y])
  );
}

export const factorNinesAgree = (
  { operand1, operand2 }: FactorCheckProblem,
  answer: number
): boolean =>
  digitRoot(digitRoot(operand1) * digitRoot(operand2)) === digitRoot(answer);

function solve(a: number, b: number, division: boolean): Result {
  return division
    ? { answer: Math.floor(a / b), remainder: a % b }
    : { answer: a * b, remainder: 0 };
}

/** 2桁×2桁。easy はくり上がりのない計算（23×31）。 */
function multOperands(error?: ErrorKind, easy = false): [number, number] {
  if (easy)
    return [
      randomInt(1, 3) * 10 + randomInt(1, 3),
      randomInt(1, 3) * 10 + randomInt(1, 3),
    ];
  // ずらし忘れは、概算との差がはっきり出る大きさにする。
  if (error === 'estimate')
    return [
      randomInt(3, 9) * 10 + randomInt(4, 9),
      randomInt(3, 9) * 10 + randomInt(4, 9),
    ];
  // くり上がりの誤答には、一の位どうしの積が10以上になる組を使う。
  const x = randomInt(error === 'carry' ? 2 : 1, 9);
  const y = randomInt(error === 'carry' ? Math.ceil(10 / x) : 1, 9);
  return [randomInt(1, 9) * 10 + x, randomInt(1, 9) * 10 + y];
}

/** 十の位までわったときに残りが出て、最後にもあまりが出る3桁÷1桁 */
function divOperands(): [number, number] {
  const b = randomInt(3, 9);
  const tens =
    b * randomInt(Math.ceil(20 / b), Math.floor((99 - b) / b)) +
    randomInt(1, b - 1);
  const a = tens * 10 + randomInt(1, 8);
  return [a % b === 0 ? a + 1 : a, b];
}

/** 商の十の位に0が立つ3桁÷1桁（836÷4＝209） */
function zeroQuotientOperands(): [number, number] {
  const b = randomInt(3, 4);
  return [b * (200 + randomInt(1, 9)) + randomInt(1, b - 1), b];
}

function makeMistake(
  [a, b]: readonly [number, number],
  error: ErrorKind,
  division: boolean
): NonNullable<FactorCheckProblem['shown']> {
  const { answer, remainder } = solve(a, b, division);
  switch (error) {
    case 'estimate':
      return division
        ? {
            answer: Math.floor(answer / 100) * 10 + (answer % 10),
            remainder,
            reason: '商の0を書き忘れた',
          }
        : {
            answer: a * (Math.floor(b / 10) + (b % 10)),
            remainder,
            reason: '十のくらいの かけ算を ずらし忘れた',
          };
    case 'ones':
      return {
        answer: answer % 10 === 9 ? answer - 1 : answer + 1,
        remainder,
        reason: '一のくらいの計算が 1ちがう',
      };
    case 'carry':
      return {
        answer: answer - Math.floor(((a % 10) * (b % 10)) / 10) * 10,
        remainder,
        reason: 'くり上がりを たし忘れた',
      };
    case 'remainder':
      return {
        answer: answer - 1,
        remainder: remainder + b,
        reason: 'あまりが大きい。商が1小さい',
      };
    case 'slip':
      // 十の位までわった残りを1少なくした計算は、a−10 をわるのと同じになる。
      return {
        ...solve(a - 10, b, true),
        reason: 'とちゅうの ひき算が 1ちがう',
      };
  }
}

/** 見本1 → 方法を1つずつ3 → ○✕を見分ける4 → 計算して検算2 */
function buildSheet(kind: Kind): FactorCheckProblem[] {
  const division = kind === 'div';
  const used = new Set<string>(
    Object.values(EXAMPLES).map((pair) => pair.join())
  );
  const create = (
    step: FactorCheckProblem['step'],
    error?: ErrorKind,
    checkMethod?: FactorCheckProblem['checkMethod'],
    fixed?: readonly [number, number],
    easy = false
  ): FactorCheckProblem => {
    let pair = fixed;
    let attempts = 0;
    while (!pair || (!fixed && used.has(pair.join()) && attempts++ < 30))
      pair = !division
        ? multOperands(error, easy)
        : error === 'estimate'
          ? zeroQuotientOperands()
          : divOperands();
    used.add(pair.join());
    return {
      id: generateId(),
      type: 'care',
      grade: division ? 4 : 3,
      step,
      checking: kind,
      operation: division ? 'division' : 'multiplication',
      operand1: pair[0],
      operand2: pair[1],
      ...solve(...(pair as [number, number]), division),
      shown: error && makeMistake(pair, error, division),
      checkMethod,
    };
  };

  const last: ErrorKind = division ? 'slip' : 'carry';
  const second: ErrorKind = division ? 'remainder' : 'ones';
  const judged = judgedErrors(second, last).map((error) =>
    error === 'none' ? undefined : error
  );
  return [
    create('example', last, undefined, EXAMPLES[division ? 'div' : 'mult']),
    ...(kind === 'mult-nines'
      ? [
          create('guided', undefined, 'nines'),
          create('guided', 'carry', 'nines'),
          create('guided', 'ones', 'nines'),
        ]
      : [
          create('guided', 'estimate', 'estimate'),
          create('guided', second, division ? 'remainder' : 'ones'),
          create('guided', last, division ? 'restore' : 'parts'),
        ]),
    ...judged.map((error) => create('correct', error)),
    create('solo', undefined, undefined, undefined, true),
    create('solo'),
  ];
}

export function generateFactorCheckProblems(
  kind: Kind,
  count: number
): FactorCheckProblem[] {
  const problems: FactorCheckProblem[] = [];
  while (problems.length < count) problems.push(...buildSheet(kind));
  return problems.slice(0, count);
}
