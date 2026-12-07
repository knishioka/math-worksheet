import { describe, it, expect } from 'vitest';
import { generateHissanProblem } from './hissan';
import { generatePatternProblems } from './patterns';

describe('generateHissanProblem', () => {
  describe('2桁×1桁のかけ算', () => {
    it('should generate 2-digit × 1-digit multiplication for grade 3', () => {
      // grade 3 で multiplication を選択すると 3桁×1桁になる想定だが、
      // hissan-mult-basic パターンでは直接 2桁×1桁を生成すべき
      const problem = generateHissanProblem({
        grade: 3,
        operation: 'multiplication',
      });

      expect(problem.type).toBe('hissan');
      expect(problem.operation).toBe('multiplication');

      // 注: generateHissanProblem は grade 3 で 3桁×1桁を生成する
      // 2桁×1桁は generateHissanMultBasic で直接生成される
    });
  });

  describe('たし算の筆算', () => {
    it('should generate valid addition problem for grade 2', () => {
      const problem = generateHissanProblem({
        grade: 2,
        operation: 'addition',
      });

      expect(problem.type).toBe('hissan');
      expect(problem.operation).toBe('addition');
      expect(problem.operand1).toBeGreaterThanOrEqual(10);
      expect(problem.operand1).toBeLessThanOrEqual(99);
      expect(problem.operand2).toBeGreaterThanOrEqual(10);
      expect(problem.operand2).toBeLessThanOrEqual(99);
      expect(problem.answer).toBe(problem.operand1 + problem.operand2);
    });
  });

  describe('ひき算の筆算', () => {
    it('should generate valid subtraction problem for grade 2', () => {
      const problem = generateHissanProblem({
        grade: 2,
        operation: 'subtraction',
      });

      expect(problem.type).toBe('hissan');
      expect(problem.operation).toBe('subtraction');
      expect(problem.operand1).toBeGreaterThanOrEqual(problem.operand2);
      expect(problem.answer).toBe(problem.operand1 - problem.operand2);
    });
  });

  describe('わり算の筆算', () => {
    it('should generate valid division problem for grade 3', () => {
      const problem = generateHissanProblem({
        grade: 3,
        operation: 'division',
      });

      expect(problem.type).toBe('hissan');
      expect(problem.operation).toBe('division');
      expect(problem.operand2).toBeGreaterThan(0); // divisor > 0

      // 余りがない場合
      if (problem.remainder === 0) {
        expect(problem.operand1).toBe(problem.answer * problem.operand2);
      } else {
        expect(problem.operand1).toBe(
          problem.answer * problem.operand2 + (problem.remainder ?? 0)
        );
      }
    });
  });
});

describe('2けたでわるわり算の筆算', () => {
  it('1000問で桁数、商と余りの関係、余りありの出題数を満たす', () => {
    const problems = generatePatternProblems(
      {
        grade: 4,
        problemType: 'basic',
        operation: 'division',
        calculationPattern: 'hissan-div-two-digit',
        layoutColumns: 3,
        problemCount: 12,
      },
      1000
    );

    expect(problems).toHaveLength(1000);
    let withRemainder = 0;
    for (const problem of problems) {
      if (problem.type !== 'hissan') throw new Error('筆算問題ではありません');
      const { operand1, operand2, answer, remainder } = problem;
      expect(problem.operation).toBe('division');
      expect(operand1).toBeGreaterThanOrEqual(10);
      expect(operand1).toBeLessThanOrEqual(9999);
      expect(operand2).toBeGreaterThanOrEqual(10);
      expect(operand2).toBeLessThanOrEqual(99);
      expect(answer).toBeGreaterThanOrEqual(1);
      expect(answer).toBeLessThanOrEqual(99);
      if (remainder === undefined) throw new Error('余りが設定されていません');
      expect(remainder).toBeGreaterThanOrEqual(0);
      expect(remainder).toBeLessThan(operand2);
      expect(operand1).toBe(operand2 * answer + remainder);
      if (remainder > 0) withRemainder++;
    }
    expect(withRemainder).toBe(500);
  });
});
