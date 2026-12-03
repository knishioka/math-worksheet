import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  estimateFactors,
  factorNinesAgree,
  generateFactorCheckProblems,
  givenResult,
  restore,
  splitMultiplication,
} from './factor-checking';

afterEach(() => vi.restoreAllMocks());

describe('かけ算・わり算の検算', () => {
  for (const kind of ['mult', 'mult-nines', 'div'] as const) {
    it(`${kind}: 正答と誤答を、示した方法で見分けられる`, () => {
      const wrongCounts = new Set<number>();
      for (const random of [undefined, 0, 0.5, 0.999999]) {
        if (random !== undefined)
          vi.spyOn(Math, 'random').mockReturnValue(random);
        const problems = generateFactorCheckProblems(kind, 1000);
        expect(problems).toHaveLength(1000);
        problems.forEach((p, i) => {
          const { operand1: a, operand2: b, answer, remainder } = p;
          const given = givenResult(p);
          const same = given.answer === answer && given.remainder === remainder;
          expect(same).toBe(!p.shown);
          if (kind === 'div') {
            expect(String(a)).toHaveLength(3);
            expect(restore(p, p)).toBe(a);
            expect(remainder).toBeGreaterThan(0);
            expect(remainder).toBeLessThan(b);
            // あまりの誤答だけは、もどすと元の数になる。
            if (p.shown && given.remainder < b)
              expect(restore(p, given)).not.toBe(a);
          } else {
            expect(answer).toBe(a * b);
            expect(factorNinesAgree(p, answer)).toBe(true);
            expect(
              splitMultiplication(a, b).reduce((sum, [, , n]) => sum + n, 0)
            ).toBe(answer);
          }
          // 自力の1問目は、くり上がりのない計算。
          if (kind !== 'div' && i % 10 === 8)
            for (const digit of `${a}${b}`)
              expect(Number(digit)).toBeLessThan(4);
          if (kind === 'mult-nines')
            expect(factorNinesAgree(p, given.answer)).toBe(same);
          if (p.checkMethod === 'estimate') {
            const estimate = estimateFactors(p)[2];
            expect(Math.abs(given.answer - estimate)).toBeGreaterThan(
              2 * Math.abs(answer - estimate)
            );
          }
          if (p.checkMethod === 'ones')
            expect((a * b) % 10).not.toBe(given.answer % 10);
          if (p.checkMethod === 'remainder')
            expect(given.remainder).toBeGreaterThanOrEqual(b);
          if (p.checkMethod === 'restore') {
            expect(given.remainder).toBeLessThan(b);
            expect(restore(p, given)).toBe(a - 10);
          }
          if (i % 10 === 4) {
            const wrong = problems
              .slice(i, i + 4)
              .filter((q) => q.shown).length;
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

  it('見本の誤答は、はじめの2つの方法をすり抜ける', () => {
    const [mult] = generateFactorCheckProblems('mult', 1);
    expect(givenResult(mult).answer).toBe(1586);
    expect(mult.answer).toBe(1596);
    const [div] = generateFactorCheckProblems('div', 1);
    expect(givenResult(div)).toMatchObject({ answer: 216, remainder: 3 });
    expect([div.answer, div.remainder]).toEqual([219, 1]);
    expect(restore(div, givenResult(div))).toBe(867);
  });

  it('九去法では、段のずらし忘れを見つけられない', () => {
    const p = generateFactorCheckProblems('mult', 10)[1];
    expect(p.checkMethod).toBe('estimate');
    expect(factorNinesAgree(p, givenResult(p).answer)).toBe(true);
  });
});
