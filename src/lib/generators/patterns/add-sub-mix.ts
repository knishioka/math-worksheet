import type { BasicProblem } from '../../../types';
import { generateId, mixBy, randomInt } from '../../utils/math';

/** 1問分の被演算子ペアを作る関数 */
export type OperandPairFactory = () => readonly [number, number];

export interface AddSubMixGenerators {
  /** 繰り上がりのないたし算 */
  addPlain: OperandPairFactory;
  /** 繰り上がりのあるたし算 */
  addCarry: OperandPairFactory;
  /** 繰り下がりのないひき算 */
  subPlain: OperandPairFactory;
  /** 繰り下がりのあるひき算 */
  subBorrow: OperandPairFactory;
}

type MixKind = keyof AddSubMixGenerators;

const MAX_ATTEMPTS = 50;

/**
 * 「たし算/ひき算」×「繰り上がり・繰り下がりあり/なし」の4種類を
 * バランスよく混ぜた問題セットを作る。
 *
 * - たし算 ceil(count/2) 問、ひき算 floor(count/2) 問
 * - それぞれの半分（端数は繰り上がり・繰り下がり側）を「あり」にする
 * - 出題順はシャッフルし、規則的な並びで答えを予測できないようにする
 */
export function generateAddSubMix(
  count: number,
  generators: AddSubMixGenerators,
  { plainOnly = false, scale = 1 } = {}
): BasicProblem[] {
  const additionCount = Math.ceil(count / 2);
  const subtractionCount = count - additionCount;
  const carryCount = plainOnly ? 0 : Math.ceil(additionCount / 2);
  const borrowCount = plainOnly ? 0 : Math.ceil(subtractionCount / 2);

  const kinds: MixKind[] = [
    ...Array<MixKind>(carryCount).fill('addCarry'),
    ...Array<MixKind>(additionCount - carryCount).fill('addPlain'),
    ...Array<MixKind>(borrowCount).fill('subBorrow'),
    ...Array<MixKind>(subtractionCount - borrowCount).fill('subPlain'),
  ];

  const used = new Set<string>();

  return mixBy(kinds, (kind) => kind.startsWith('add')).map(
    (kind): BasicProblem => {
      const isAddition = kind === 'addPlain' || kind === 'addCarry';
      let pair = generators[kind]();

      for (let attempt = 1; attempt < MAX_ATTEMPTS; attempt++) {
        const key = isAddition
          ? `+${Math.min(...pair)},${Math.max(...pair)}`
          : `-${pair[0]},${pair[1]}`;
        if (!used.has(key)) {
          used.add(key);
          break;
        }
        pair = generators[kind]();
      }

      const [operand1, operand2] = pair;
      return {
        id: generateId(),
        type: 'basic',
        operation: isAddition ? 'addition' : 'subtraction',
        operand1: operand1 / scale,
        operand2: operand2 / scale,
        answer:
          (isAddition ? operand1 + operand2 : operand1 - operand2) / scale,
        carryOver: kind === 'addCarry' || kind === 'subBorrow',
      };
    }
  );
}

/** a＋b と (a＋b)−b を対にして作る。小数は答えを求めてから小数点を戻す。 */
export function generatePlaceValueMix(
  count: number,
  digits: number,
  scale = 1
): BasicProblem[] {
  function pair(carry: boolean, subtract: boolean): [number, number] {
    const column = carry ? randomInt(0, digits - 2) : -1;
    let a = 0,
      b = 0;
    for (let i = 0; i < digits; i++) {
      const leading = i === digits - 1;
      const digit = randomInt(leading || i === column ? 1 : 0, leading ? 7 : 9);
      const other =
        i === column
          ? randomInt(10 - digit, 9)
          : randomInt(leading ? 1 : 0, (leading ? 8 : 9) - digit);
      a += digit * 10 ** i;
      b += other * 10 ** i;
    }
    // 小数の問題には必ず小数を含める。
    if (scale > 1 && a % scale === 0 && b % scale === 0) a++;
    return [subtract ? a + b : a, b];
  }
  return generateAddSubMix(
    count,
    {
      addPlain: () => pair(false, false),
      addCarry: () => pair(true, false),
      subPlain: () => pair(false, true),
      subBorrow: () => pair(true, true),
    },
    { scale }
  );
}
