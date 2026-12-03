import type { BasicProblem } from '../../../types';
import { generateId, randomInt } from '../../utils/math';
import { generateAddSubMix, type OperandPairFactory } from './add-sub-mix';

type Pair = readonly [number, number];
type SingleOperationPattern =
  | 'add-tens'
  | 'sub-tens'
  | 'add-double-single'
  | 'sub-double-single'
  | 'add-double-single-carry'
  | 'sub-double-single-borrow';
export type To100Pattern =
  | SingleOperationPattern
  | 'add-sub-double-single-mixed';

const range = (min: number, max: number): number[] =>
  Array.from({ length: max - min + 1 }, (_, i) => min + i);

const pairs = (
  firsts: number[],
  seconds: number[],
  accepts: (a: number, b: number) => boolean
): Pair[] =>
  firsts.flatMap((a) =>
    seconds.filter((b) => accepts(a, b)).map((b): Pair => [a, b])
  );

const TENS = range(1, 10).map((n) => n * 10);
const DOUBLE_DIGITS = range(21, 99);
const SINGLE_DIGITS = range(1, 9);

// 条件に合う式をすべて列挙し、1枚の中で同じ式が重ならないようにする。
const PAIRS: Record<SingleOperationPattern, Pair[]> = {
  'add-tens': pairs(TENS, TENS, (a, b) => a + b <= 100),
  'sub-tens': pairs(TENS, TENS, (a, b) => a > b),
  'add-double-single': pairs(
    DOUBLE_DIGITS,
    SINGLE_DIGITS,
    (a, b) => (a % 10) + b < 10
  ),
  'sub-double-single': pairs(
    DOUBLE_DIGITS,
    SINGLE_DIGITS,
    (a, b) => a % 10 >= b
  ),
  'add-double-single-carry': pairs(
    DOUBLE_DIGITS,
    SINGLE_DIGITS,
    (a, b) => (a % 10) + b >= 10 && a + b <= 100
  ),
  'sub-double-single-borrow': pairs(
    DOUBLE_DIGITS,
    SINGLE_DIGITS,
    (a, b) => a % 10 < b
  ),
};

const pick =
  (pattern: SingleOperationPattern): OperandPairFactory =>
  () =>
    PAIRS[pattern][randomInt(0, PAIRS[pattern].length - 1)];

function shuffled(source: Pair[]): Pair[] {
  const result = [...source];
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(0, i);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** 1年生: 20より大きい数を使う、100までのたし算・ひき算 */
export function generateTo100Problems(
  pattern: To100Pattern,
  count: number
): BasicProblem[] {
  if (pattern === 'add-sub-double-single-mixed')
    return generateAddSubMix(count, {
      addPlain: pick('add-double-single'),
      addCarry: pick('add-double-single-carry'),
      subPlain: pick('sub-double-single'),
      subBorrow: pick('sub-double-single-borrow'),
    });

  const isAddition = pattern.startsWith('add-');
  const pool = shuffled(PAIRS[pattern]);
  return Array.from({ length: count }, (_, i): BasicProblem => {
    const [operand1, operand2] = pool[i % pool.length];
    return {
      id: generateId(),
      type: 'basic',
      operation: isAddition ? 'addition' : 'subtraction',
      operand1,
      operand2,
      answer: isAddition ? operand1 + operand2 : operand1 - operand2,
      carryOver: pattern.endsWith('-carry') || pattern.endsWith('-borrow'),
    };
  });
}
