import { describe, expect, it } from 'vitest';
import type { StrategyProblem } from '../../types';
import { generateStrategyProblems, isPlain, TRICKS } from './strategy-choice';

const KINDS = ['add-sub', 'mult'] as const;

/** 生成処理を使わず、問題の数から使えるくふうを調べる。 */
function tricksFor({
  operation,
  operand1: a,
  operand2: b,
}: StrategyProblem): string[] {
  const nearHundred = (n: number): boolean =>
    n >= 97 && Math.min(n % 100, 100 - (n % 100)) <= 3 && n % 100 !== 0;
  const found: string[] = [];
  if (operation === 'addition' && (nearHundred(a) || nearHundred(b)))
    found.push('round-add');
  if (operation === 'subtraction' && nearHundred(b)) found.push('round-sub');
  if (operation === 'subtraction' && a % 100 === 0) found.push('count-up');
  if (operation === 'multiplication') {
    if ((a === 5 && b % 2 === 0) || (b === 5 && a % 2 === 0))
      found.push('half');
    if ((a === 25 && b % 4 === 0) || (b === 25 && a % 4 === 0))
      found.push('quarter');
    if ([a, b].some((n) => n >= 98 && n <= 102)) found.push('near-hundred');
  }
  return found;
}

describe('解き方を選ぶ用紙', () => {
  it.each(KINDS)('%s: 答えが正しく、1枚に同じ問題がない', (kind) => {
    for (let i = 0; i < 2000; i++) {
      const sheet = generateStrategyProblems(kind, 10);
      expect(sheet).toHaveLength(10);
      expect(
        new Set(sheet.map((p) => `${p.operand1},${p.operand2}`)).size
      ).toBe(10);
      for (const p of sheet) {
        const { operand1: a, operand2: b } = p;
        const answer =
          p.operation === 'addition'
            ? a + b
            : p.operation === 'subtraction'
              ? a - b
              : a * b;
        expect(p.answer).toBe(answer);
        expect(p.answer).toBeGreaterThan(0);
        // 3桁の計算の用紙なので、答えも3桁にする。
        if (kind === 'add-sub') {
          expect(p.answer, `${a},${b}`).toBeGreaterThanOrEqual(100);
          expect(p.answer).toBeLessThanOrEqual(999);
        }
      }
    }
  });

  it.each(KINDS)(
    '%s: くふうの問題にはそのしるしがあり、筆算の問題にはない',
    (kind) => {
      for (let i = 0; i < 2000; i++)
        for (const p of generateStrategyProblems(kind, 10)) {
          const found = tricksFor(p);
          if (p.way === 'written') {
            expect(found, `${p.operand1},${p.operand2}`).toEqual([]);
            if (kind === 'add-sub') {
              expect(isPlain(p.operand1)).toBe(true);
              expect(isPlain(p.operand2)).toBe(true);
            } else
              for (const n of [p.operand1, p.operand2])
                expect([3, 4, 6, 7]).toContain(n % 10);
          } else expect(found).toEqual([p.way]);
        }
    }
  );

  it.each(KINDS)('%s: 見本→くふう3種→選ぶ4→自力2の順に並ぶ', (kind) => {
    for (let i = 0; i < 500; i++) {
      const sheet = generateStrategyProblems(kind, 10);
      expect(sheet.map((p) => p.step)).toEqual([
        'example',
        'guided',
        'guided',
        'guided',
        'correct',
        'correct',
        'correct',
        'correct',
        'solo',
        'solo',
      ]);
      expect(sheet.slice(1, 4).map((p) => p.way)).toEqual(TRICKS[kind]);
      const chosen = sheet.slice(4, 8).map((p) => p.way);
      const written = chosen.filter((way) => way === 'written').length;
      expect(written).toBeGreaterThanOrEqual(1);
      expect(written).toBeLessThanOrEqual(2);
      expect(new Set(chosen).size).toBe(4 - written + 1);
      expect(
        sheet
          .slice(8)
          .map((p) => p.way === 'written')
          .sort()
      ).toEqual([false, true]);
    }
  });

  it('見本は筆算でくり下がり・くり上がりが続く固定の問題', () => {
    expect(
      generateStrategyProblems('add-sub', 1).map((p) => [
        p.operand1,
        p.operand2,
        p.answer,
      ])
    ).toEqual([[500, 178, 322]]);
    expect(
      generateStrategyProblems('mult', 1).map((p) => [
        p.operand1,
        p.operand2,
        p.answer,
      ])
    ).toEqual([[25, 36, 900]]);
  });

  it('くふうなしでも楽な問題を出さない（筆算は2回、くふうは1回以上くり上がる）', () => {
    // 生成処理を使わず、位ごとの数字から数える。
    const regroupings = ({
      operation,
      operand1,
      operand2,
    }: StrategyProblem): number => {
      const [a, b] = [operand1, operand2].map((n) =>
        String(n).padStart(4, '0').split('').reverse().map(Number)
      );
      let count = 0;
      let carry = 0;
      for (let i = 0; i < 4; i++) {
        carry =
          operation === 'addition'
            ? Number(a[i] + b[i] + carry > 9)
            : Number(a[i] - carry < b[i]);
        count += carry;
      }
      return count;
    };
    for (let i = 0; i < 2000; i++)
      for (const p of generateStrategyProblems('add-sub', 10))
        expect(
          regroupings(p),
          `${p.operand1},${p.operand2}`
        ).toBeGreaterThanOrEqual(p.way === 'written' ? 2 : 1);
  });
});
