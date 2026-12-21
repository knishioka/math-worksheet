import type { CalculationCheckPattern } from '../../../config/level-checks';
import type { BasicProblem, FractionProblem, Operation } from '../../../types';
import {
  balancedVariants,
  generateId,
  mixBy,
  randomInt,
} from '../../utils/math';
import { gcd } from '../care-decimal-fraction';
import { generatePlaceValueMix } from './add-sub-mix';

const operations: Operation[] = [
  'addition',
  'subtraction',
  'multiplication',
  'division',
];

function fraction(operation: Operation): FractionProblem {
  let d1 = randomInt(2, 12);
  let d2 = randomInt(2, 11);
  if (d2 >= d1) d2++;
  let n1 = randomInt(1, d1 - 1);
  let n2 = randomInt(1, d2 - 1);
  if (operation === 'subtraction' && n1 * d2 < n2 * d1) {
    [n1, n2] = [n2, n1];
    [d1, d2] = [d2, d1];
  }
  const [numerator, denominator] = {
    addition: [n1 * d2 + n2 * d1, d1 * d2],
    subtraction: [n1 * d2 - n2 * d1, d1 * d2],
    multiplication: [n1 * n2, d1 * d2],
    division: [n1 * d2, d1 * n2],
  }[operation];
  const factor = gcd(numerator, denominator);
  return {
    id: generateId(),
    type: 'fraction',
    operation,
    numerator1: n1,
    denominator1: d1,
    numerator2: n2,
    denominator2: d2,
    answerNumerator: numerator / factor,
    answerDenominator: denominator / factor,
    simplified: true,
  };
}

export function mixedFractions(
  count: number,
  fourOperations: boolean
): FractionProblem[] {
  const order = fourOperations
    ? balancedVariants(count, 4)
    : mixBy(
        Array.from({ length: count }, (_, i) => i % 2),
        (i) => i
      );
  const seen = new Set<string>();
  return order.map((i) => {
    const build = (): FractionProblem => fraction(operations[i]);
    let item = build();
    for (let attempt = 0; attempt < 30; attempt++) {
      const key = `${i}:${item.numerator1}/${item.denominator1},${item.numerator2}/${item.denominator2}`;
      if (!seen.has(key)) {
        seen.add(key);
        break;
      }
      item = build();
    }
    return item;
  });
}

function single(grade: 2 | 3 | 5, operation: Operation): BasicProblem {
  const scale = grade === 5 ? 10 : 1;
  const decimal = (): number => randomInt(0, 4) * 10 + randomInt(1, 9);
  const a = grade === 5 ? decimal() : randomInt(2, grade === 3 ? 39 : 9);
  const b = grade === 5 ? decimal() : randomInt(2, 9);
  function item(
    operand1: number,
    operand2: number,
    answer: number
  ): BasicProblem {
    return {
      id: generateId(),
      type: 'basic',
      operation,
      operand1,
      operand2,
      answer,
    };
  }
  if (operation === 'multiplication')
    return item(a / scale, b / scale, (a * b) / (scale * scale));
  if (operation === 'division') {
    const quotient = grade === 3 ? randomInt(2, 9) : a;
    return item((quotient * b) / (scale * scale), b / scale, quotient / scale);
  }
  const limit = grade === 3 ? 999 : 99;
  const x = grade === 5 ? a : randomInt(2, limit - 10);
  const y =
    grade === 5
      ? b
      : randomInt(2, Math.min(limit - x, randomInt(0, 1) ? 9 : limit));
  return operation === 'addition'
    ? item(x / scale, y / scale, (x + y) / scale)
    : item((x + y) / scale, y / scale, x / scale);
}

// 同じ2数で記号だけを変える。割り切れ、引いても負にならない組を選ぶ。
function sameOperands(grade: 2 | 3 | 5): BasicProblem[] {
  const scale = grade === 5 ? 10 : 1;
  const b =
    grade === 2
      ? randomInt(2, 8)
      : grade === 3
        ? randomInt(4, 9)
        : 2 * randomInt(1, 4);
  const a =
    grade === 2
      ? randomInt(b + 1, 9)
      : grade === 3
        ? b * randomInt(3, 6)
        : (b / 2) * (2 * randomInt(1, 5) + 1);
  const answers = [
    (a + b) / scale,
    (a - b) / scale,
    (a * b) / (scale * scale),
    a / b,
  ];
  return operations.slice(0, grade === 2 ? 3 : 4).map((operation, index) => ({
    id: generateId(),
    type: 'basic',
    operation,
    operand1: a / scale,
    operand2: b / scale,
    answer: answers[index],
  }));
}

function combined(grade: 1 | 4, kind: number): BasicProblem {
  const add = kind % 2 === 0;
  const op: Operation = add ? 'addition' : 'subtraction';
  function item(
    operands: number[],
    operators: Operation[],
    answer: number
  ): BasicProblem {
    return {
      id: generateId(),
      type: 'basic',
      operation: operators[0],
      operand1: operands[0],
      operand2: operands[1],
      operands,
      operators,
      answer,
    };
  }
  if (grade === 1) {
    // 途中の数から逆算し、どの順でも途中と答えが0〜20になるようにする。
    const middle = randomInt(2, 18);
    const firstAdd = kind < 2;
    const b = randomInt(1, Math.min(9, firstAdd ? middle - 1 : 20 - middle));
    const c = randomInt(1, Math.min(9, add ? 20 - middle : middle));
    return item(
      [firstAdd ? middle - b : middle + b, b, c],
      [firstAdd ? 'addition' : 'subtraction', op],
      add ? middle + c : middle - c
    );
  }
  const multiply = kind % 4 < 2;
  const priority: Operation = multiply ? 'multiplication' : 'division';
  const a = randomInt(2, 9),
    b = randomInt(2, 9);
  const term = multiply ? a * b : a;
  const pair = [multiply ? a : a * b, b];
  if (kind < 4) {
    const c = randomInt(1, add ? 18 : term - 1);
    return item([...pair, c], [priority, op], add ? term + c : term - c);
  }
  const c = randomInt(add ? 1 : term + 1, add ? 18 : term + 18);
  return item([c, ...pair], [op, priority], add ? c + term : c - term);
}

export function generateCalculationCheck(
  pattern: CalculationCheckPattern,
  count: number
): BasicProblem[] | FractionProblem[] {
  switch (pattern) {
    case 'add-sub-dec-tenth':
      return generatePlaceValueMix(count, 2, 10);
    case 'add-sub-dec-hundredth':
      return generatePlaceValueMix(count, 3, 100);
    case 'frac-check-grade6':
      return mixedFractions(count, true);
  }
  const grade = {
    'add-sub-three-mixed': 1,
    'calc-check-grade2': 2,
    'calc-check-grade3': 3,
    'calc-check-grade4': 4,
    'calc-dec-check-grade5': 5,
  } as const;
  const g = grade[pattern];
  const kinds = g === 2 ? 3 : g === 4 ? 8 : 4;
  const shared =
    g !== 1 && g !== 4 && count >= kinds * 2 ? sameOperands(g) : [];
  const key = (p: BasicProblem): string =>
    `${p.operators ?? p.operation}:${p.operands ?? [p.operand1, p.operand2]}`;
  const seen = new Set(shared.map(key));
  const rest = balancedVariants(count - shared.length, kinds).map((kind) => {
    const build = (): BasicProblem =>
      g === 1 || g === 4 ? combined(g, kind) : single(g, operations[kind]);
    let item = build();
    for (let attempt = 0; attempt < 30 && seen.has(key(item)); attempt++)
      item = build();
    seen.add(key(item));
    return item;
  });
  return shared.length ? mixBy([...shared, ...rest], (p) => p.operation) : rest;
}
