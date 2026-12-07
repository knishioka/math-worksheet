import type { HissanProblem, WorksheetSettings } from '../../../types';
import { generateId, randomInt } from '../../utils/math';
import { generateHissanProblem } from '../hissan';

/**
 * 2桁のたし算の筆算
 */
export function generateHissanAddDouble(
  settings: WorksheetSettings,
  count: number
): HissanProblem[] {
  const problems: HissanProblem[] = [];
  for (let i = 0; i < count; i++) {
    problems.push(
      generateHissanProblem({
        grade: settings.grade,
        operation: 'addition',
        showCarry: false,
      })
    );
  }
  return problems;
}

/**
 * 2桁のひき算の筆算
 */
export function generateHissanSubDouble(
  settings: WorksheetSettings,
  count: number
): HissanProblem[] {
  const problems: HissanProblem[] = [];
  for (let i = 0; i < count; i++) {
    problems.push(
      generateHissanProblem({
        grade: settings.grade,
        operation: 'subtraction',
        showCarry: false,
      })
    );
  }
  return problems;
}

/**
 * 3桁のたし算の筆算
 */
export function generateHissanAddTriple(
  settings: WorksheetSettings,
  count: number
): HissanProblem[] {
  const problems: HissanProblem[] = [];
  for (let i = 0; i < count; i++) {
    problems.push(
      generateHissanProblem({
        grade: settings.grade,
        operation: 'addition',
        showCarry: false,
      })
    );
  }
  return problems;
}

/**
 * 3桁のひき算の筆算
 */
export function generateHissanSubTriple(
  settings: WorksheetSettings,
  count: number
): HissanProblem[] {
  const problems: HissanProblem[] = [];
  for (let i = 0; i < count; i++) {
    problems.push(
      generateHissanProblem({
        grade: settings.grade,
        operation: 'subtraction',
        showCarry: false,
      })
    );
  }
  return problems;
}

/**
 * 2桁×1桁のかけ算の筆算
 */
export function generateHissanMultBasic(
  _settings: WorksheetSettings,
  count: number
): HissanProblem[] {
  const problems: HissanProblem[] = [];
  for (let i = 0; i < count; i++) {
    // 2桁×1桁のかけ算の筆算
    const operand1 = randomInt(10, 99);
    const operand2 = randomInt(1, 9);
    const answer = operand1 * operand2;

    problems.push({
      id: generateId(),
      type: 'hissan',
      operation: 'multiplication',
      operand1,
      operand2,
      answer,
      showPartialProducts: false,
    });
  }
  return problems;
}

/**
 * 3桁×2桁のかけ算の筆算
 */
export function generateHissanMultAdvanced(
  settings: WorksheetSettings,
  count: number
): HissanProblem[] {
  const problems: HissanProblem[] = [];
  for (let i = 0; i < count; i++) {
    problems.push(
      generateHissanProblem({
        grade: settings.grade,
        operation: 'multiplication',
        showPartialProducts: true,
      })
    );
  }
  return problems;
}

/**
 * わり算の筆算
 */
export function generateHissanDivBasic(
  settings: WorksheetSettings,
  count: number
): HissanProblem[] {
  const problems: HissanProblem[] = [];
  for (let i = 0; i < count; i++) {
    problems.push(
      generateHissanProblem({
        grade: settings.grade,
        operation: 'division',
      })
    );
  }
  return problems;
}

/**
 * 2けたでわるわり算の筆算
 */
export function generateHissanDivTwoDigit(count: number): HissanProblem[] {
  // 半数を余りありにして、出題順はランダムにする。
  let remainingWithRemainder = Math.floor((count + randomInt(0, 1)) / 2);
  return Array.from({ length: count }, (_, index): HissanProblem => {
    const divisor = randomInt(10, 99);
    const quotient = randomInt(1, 99);
    const hasRemainder = randomInt(1, count - index) <= remainingWithRemainder;
    const remainder = hasRemainder ? randomInt(1, divisor - 1) : 0;
    if (hasRemainder) remainingWithRemainder--;

    return {
      id: generateId(),
      type: 'hissan',
      operation: 'division',
      operand1: divisor * quotient + remainder,
      operand2: divisor,
      answer: quotient,
      remainder,
    };
  });
}
