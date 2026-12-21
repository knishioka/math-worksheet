import type {
  BasicProblem,
  FractionProblem,
  WordProblem,
  WorksheetSettings,
} from '../../../types';
import { mixedFractions } from './mixed-calculation';
import { balancedVariants, generateId, randomInt } from '../../utils/math';

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

// 5年生: 小数×小数
export function generateMultDecDec(
  _settings: WorksheetSettings,
  count: number
): BasicProblem[] {
  const problems: BasicProblem[] = [];
  const usedCombinations = new Set<string>();

  for (let i = 0; i < count; i++) {
    let operand1: number, operand2: number;
    let key: string;
    let attempts = 0;
    const maxAttempts = 50;

    do {
      operand1 = Math.floor(randomInt(10, 999)) / 10;
      operand2 = Math.floor(randomInt(10, 99)) / 10;

      key = `${operand1}×${operand2}`;
      const reverseKey = `${operand2}×${operand1}`;

      if (!usedCombinations.has(key) && !usedCombinations.has(reverseKey)) {
        usedCombinations.add(key);
        break;
      }

      attempts++;
    } while (attempts < maxAttempts);

    problems.push({
      id: generateId(),
      type: 'basic',
      operation: 'multiplication',
      operand1,
      operand2,
      answer: Math.round(operand1 * operand2 * 100) / 100,
    });
  }

  return problems;
}

// 5年生: 小数÷小数
export function generateDivDecDec(
  _settings: WorksheetSettings,
  count: number
): BasicProblem[] {
  const problems: BasicProblem[] = [];
  const usedCombinations = new Set<string>();

  for (let i = 0; i < count; i++) {
    let operand1: number, operand2: number;
    let key: string;
    let attempts = 0;
    const maxAttempts = 50;

    do {
      // 割り切れるように商を先に決める
      const quotient = Math.floor(randomInt(10, 99)) / 10;
      operand2 = Math.floor(randomInt(10, 99)) / 10;

      // operand1 = operand2 × quotientで割り切れるようにする
      operand1 = Math.round(operand2 * quotient * 100) / 100;

      // 小数点以下の桁数を適切に調整
      if (operand1.toString().split('.')[1]?.length > 2) {
        operand1 = Math.round(operand1 * 100) / 100;
      }

      key = `${operand1}÷${operand2}`;

      if (!usedCombinations.has(key)) {
        usedCombinations.add(key);
        break;
      }

      attempts++;
    } while (attempts < maxAttempts);

    problems.push({
      id: generateId(),
      type: 'basic',
      operation: 'division',
      operand1,
      operand2,
      answer: Math.round((operand1 / operand2) * 100) / 100,
    });
  }

  return problems;
}

// 5年生: 異分母分数の加減算
export function generateFracDifferentDenom(
  _settings: WorksheetSettings,
  count: number
): FractionProblem[] {
  return mixedFractions(count, false);
}

// 5年生: 分数の約分
export function generateFracSimplify(
  _settings: WorksheetSettings,
  count: number
): FractionProblem[] {
  const problems: FractionProblem[] = [];

  for (let i = 0; i < count; i++) {
    // 約分できる分数を生成
    const factor = randomInt(2, 6);
    let simplifiedNum: number;
    let simplifiedDenom: number;
    do {
      simplifiedNum = randomInt(1, 9);
      simplifiedDenom = randomInt(simplifiedNum + 1, 12);
    } while (gcd(simplifiedNum, simplifiedDenom) !== 1);

    const numerator = simplifiedNum * factor;
    const denominator = simplifiedDenom * factor;

    problems.push({
      id: generateId(),
      type: 'fraction',
      operation: 'division', // 約分問題
      numerator1: numerator,
      denominator1: denominator,
      answerNumerator: simplifiedNum,
      answerDenominator: simplifiedDenom,
      simplified: true,
    });
  }

  return problems;
}

// 5年生: 百分率の基本
export function generatePercentBasic(
  _settings: WorksheetSettings,
  count: number
): WordProblem[] {
  const problems: WordProblem[] = [];

  for (const patternType of balancedVariants(count, 3)) {
    if (patternType === 0) {
      // パーセントを小数に変換
      const percent = randomInt(1, 20) * 5; // 5%, 10%, 15%...100%
      problems.push({
        id: generateId(),
        type: 'word',
        operation: 'division',
        problemText: `${percent}%を小数で表すと？`,
        answer: percent / 100,
        showCalculation: true,
      });
    } else if (patternType === 1) {
      // ある数の○%を求める
      const base = randomInt(2, 10) * 10; // 20, 30, 40...100
      const percent = randomInt(1, 10) * 10; // 10%, 20%...100%
      problems.push({
        id: generateId(),
        type: 'word',
        operation: 'multiplication',
        problemText: `${base}の${percent}%は？`,
        answer: (base * percent) / 100,
        showCalculation: true,
      });
    } else {
      // ○は△の何%かを求める
      const whole = randomInt(2, 10) * 20;
      const part = (whole * randomInt(1, 19)) / 20;
      problems.push({
        id: generateId(),
        type: 'word',
        operation: 'division',
        problemText: `${part}は${whole}の何%？`,
        answer: (part * 100) / whole,
        unit: '%',
        showCalculation: true,
      });
    }
  }

  return problems;
}

// 5年生: 面積・体積
export function generateAreaVolume(
  _settings: WorksheetSettings,
  count: number
): WordProblem[] {
  const problems: WordProblem[] = [];

  for (const shapeType of balancedVariants(count, 4)) {
    if (shapeType === 0) {
      // 長方形の面積
      const length = randomInt(2, 20);
      const width = randomInt(2, 20);
      problems.push({
        id: generateId(),
        type: 'word',
        operation: 'multiplication',
        problemText: `たて${length}cm、よこ${width}cmの長方形の面積は？`,
        answer: length * width,
        unit: 'cm²',
        showCalculation: true,
      });
    } else if (shapeType === 1) {
      // 三角形の面積（底辺×高さ÷2）
      const base = randomInt(4, 20);
      const height = randomInt(2, 16);
      problems.push({
        id: generateId(),
        type: 'word',
        operation: 'division',
        problemText: `底辺${base}cm、高さ${height}cmの三角形の面積は？`,
        answer: (base * height) / 2,
        unit: 'cm²',
        showCalculation: true,
      });
    } else if (shapeType === 2) {
      // 直方体の体積
      const length = randomInt(2, 10);
      const width = randomInt(2, 10);
      const height = randomInt(2, 10);
      problems.push({
        id: generateId(),
        type: 'word',
        operation: 'multiplication',
        problemText: `たて${length}cm、よこ${width}cm、高さ${height}cmの直方体の体積は？`,
        answer: length * width * height,
        unit: 'cm³',
        showCalculation: true,
      });
    } else {
      // 立方体の体積
      const side = randomInt(2, 10);
      problems.push({
        id: generateId(),
        type: 'word',
        operation: 'multiplication',
        problemText: `1辺が${side}cmの立方体の体積は？`,
        answer: side * side * side,
        unit: 'cm³',
        showCalculation: true,
      });
    }
  }

  return problems;
}
