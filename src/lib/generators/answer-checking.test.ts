import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  calculate,
  digitSums,
  generateCheckingProblems,
  givenAnswer,
  ninesAgree,
  onesAgree,
  roundToLeading,
  splitAddition,
} from './answer-checking';

afterEach(() => vi.restoreAllMocks());

describe('検算マスター', () => {
  for (const [digits, kind] of [
    [3, 'basic'],
    [4, 'basic'],
    [4, 'nines'],
  ] as const) {
    it(`${digits}桁 ${kind}: 正答と誤答を、示した方法で見分けられる`, () => {
      const wrongCounts = new Set<number>();
      for (const random of [undefined, 0, 0.5, 0.999999]) {
        if (random !== undefined)
          vi.spyOn(Math, 'random').mockReturnValue(random);
        const problems = generateCheckingProblems(digits, kind, 1000);
        expect(problems).toHaveLength(1000);
        problems.forEach((p, i) => {
          const { operand1: a, operand2: b, answer, operation } = p;
          const given = givenAnswer(p);
          expect(answer).toBe(calculate(a, b, operation));
          expect(String(answer)).toHaveLength(digits);
          expect(String(given)).toHaveLength(digits);
          expect(given !== answer).toBe(!!p.shownMistake);
          // 正しい答えは、どの方法でも合う。
          expect(onesAgree(p, answer)).toBe(true);
          expect(ninesAgree(p, answer)).toBe(true);
          if (kind === 'nines')
            expect(ninesAgree(p, given)).toBe(given === answer);
          if (p.checkMethod === 'estimate') {
            const estimate = roundToLeading(a) + roundToLeading(b);
            expect(Math.abs(given - estimate)).toBeGreaterThan(
              2 * Math.abs(answer - estimate)
            );
          }
          if (p.checkMethod === 'ones') expect(onesAgree(p, given)).toBe(false);
          if (p.checkMethod === 'another')
            expect(
              splitAddition(a, b).reduce((sum, [, , part]) => sum + part, 0)
            ).toBe(answer);
          if (i % 10 === 4) {
            const wrong = problems
              .slice(i, i + 4)
              .filter((q) => q.shownMistake).length;
            expect(wrong).toBeGreaterThanOrEqual(1);
            expect(wrong).toBeLessThanOrEqual(3);
            wrongCounts.add(wrong);
          }
        });
        vi.restoreAllMocks();
      }
      expect([...wrongCounts].sort()).toEqual([1, 2, 3]);
    });
  }

  it('見本の誤答は、だいたいと一の位では見つからず、もどすと見つかる', () => {
    for (const digits of [3, 4] as const) {
      const [p] = generateCheckingProblems(digits, 'basic', 10);
      const given = givenAnswer(p);
      const estimate = roundToLeading(p.operand1) - roundToLeading(p.operand2);
      expect(Math.abs(given - estimate)).toBeLessThan(10 ** (digits - 1) / 2);
      expect(onesAgree(p, given)).toBe(true);
      expect(given + p.operand2).not.toBe(p.operand1);
      expect(given - p.answer).toBe(10);
    }
  });

  it('各位の数を、1桁になるまでたす', () => {
    expect(digitSums(6952)).toEqual([6952, 22, 4]);
    expect(digitSums(9)).toEqual([9]);
  });
});
