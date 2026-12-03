import { describe, expect, it } from 'vitest';
import type { BasicProblem } from '../../../types';
import { getLearningStages } from '../../../config/learning-paths';
import { isAddSubMixedPattern } from '../../../config/problem-patterns';
import { PATTERNS_BY_GRADE } from '../../../types';
import { generateTo100Problems, type To100Pattern } from './grade1-to-100';

const carries = (p: BasicProblem): boolean =>
  p.operation === 'addition'
    ? (p.operand1! % 10) + (p.operand2! % 10) >= 10
    : p.operand1! % 10 < p.operand2! % 10;

// 全組み合わせ（最大360通り）を一巡する件数で、範囲の端まで確かめる。
const ALL = 360;

describe('1年生の100までの計算', () => {
  it.each([
    ['add-tens', 'addition'],
    ['sub-tens', 'subtraction'],
  ] as const)('%s: 何十どうしで、100を超えない', (pattern, operation) => {
    for (const p of generateTo100Problems(pattern, ALL)) {
      expect(p.operation).toBe(operation);
      expect(p.operand1! % 10).toBe(0);
      expect(p.operand2! % 10).toBe(0);
      expect(p.operand2).toBeGreaterThanOrEqual(10);
      expect(p.operand1).toBeLessThanOrEqual(100);
      expect(p.answer).toBe(
        p.operand1! + (operation === 'addition' ? 1 : -1) * p.operand2!
      );
      expect(p.answer).toBeGreaterThanOrEqual(10);
      expect(p.answer).toBeLessThanOrEqual(100);
    }
  });

  it.each([
    ['add-double-single', 'addition', false],
    ['sub-double-single', 'subtraction', false],
    ['add-double-single-carry', 'addition', true],
    ['sub-double-single-borrow', 'subtraction', true],
  ] as const)(
    '%s: 20より大きい2桁と1桁で、繰り上がり・繰り下がりの条件を守る',
    (pattern, operation, carry) => {
      for (const p of generateTo100Problems(pattern, ALL)) {
        expect(p.operation).toBe(operation);
        expect(p.operand1).toBeGreaterThan(20);
        expect(p.operand1).toBeLessThanOrEqual(99);
        expect(p.operand2).toBeGreaterThanOrEqual(1);
        expect(p.operand2).toBeLessThanOrEqual(9);
        expect(p.answer).toBe(
          p.operand1! + (operation === 'addition' ? 1 : -1) * p.operand2!
        );
        expect(p.answer).toBeLessThanOrEqual(100);
        expect(carries(p)).toBe(carry);
        expect(p.carryOver).toBe(carry);
      }
    }
  );

  it.each([
    'add-tens',
    'sub-tens',
    'add-double-single',
    'sub-double-single',
    'add-double-single-carry',
    'sub-double-single-borrow',
  ] as const)('%s: 45問まで同じ式が重複しない', (pattern) => {
    const problems = generateTo100Problems(pattern, 45);
    expect(
      new Set(problems.map((p) => `${p.operand1},${p.operand2}`)).size
    ).toBe(45);
  });

  it('ミックスは4種類を均等に出題する', () => {
    const problems = generateTo100Problems('add-sub-double-single-mixed', 20);
    for (const operation of ['addition', 'subtraction'])
      for (const carry of [true, false])
        expect(
          problems.filter(
            (p) => p.operation === operation && carries(p) === carry
          )
        ).toHaveLength(5);
    expect(isAddSubMixedPattern('add-sub-double-single-mixed')).toBe(true);
  });

  it('1年生の教材と学習の道すじに登録されている', () => {
    const route = getLearningStages(1).flatMap((stage) => stage.patterns);
    const patterns: To100Pattern[] = [
      'add-tens',
      'sub-tens',
      'add-double-single',
      'sub-double-single',
      'add-double-single-carry',
      'sub-double-single-borrow',
      'add-sub-double-single-mixed',
    ];
    for (const pattern of patterns) {
      expect(PATTERNS_BY_GRADE[1]).toContain(pattern);
      expect(route).toContain(pattern);
    }
  });
});
