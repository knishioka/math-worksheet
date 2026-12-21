import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  CHECK_REVIEW,
  LEVEL_CHECKS,
  WORD_CHECKS,
  type WordCheckPattern,
} from '../../../config/level-checks';
import { getLearningStages } from '../../../config/learning-paths';
import {
  PATTERNS_BY_GRADE,
  type CalculationPattern,
  type Grade,
  type WorksheetSettings,
} from '../../../types';
import { hasBorrow, hasCarryOver } from '../../utils/math';
import { buildWorksheet } from '../worksheet';
import { generateWordCheck } from './word-check';
import { generateCalculationCheck } from './mixed-calculation';

afterEach(() => vi.restoreAllMocks());

function settings(
  grade: Grade,
  calculationPattern: CalculationPattern,
  problemCount: number
): WorksheetSettings {
  return {
    grade,
    calculationPattern,
    problemCount,
    operation: 'addition',
    problemType: 'basic',
    layoutColumns: 2,
  };
}

describe('レベルチェック', () => {
  it.each([1, 2, 3, 4, 5, 6] as const)(
    '%i年でチェックと復習の両方を開け、学習順を保つ',
    (grade) => {
      const checks = LEVEL_CHECKS[grade];
      const route = getLearningStages(grade).flatMap((s) => s.patterns);
      expect(route.filter((p) => checks.includes(p))).toEqual(checks);
      expect(getLearningStages(grade, 'check')[0].patterns).toEqual(checks);
      for (const pattern of checks) {
        expect(CHECK_REVIEW[pattern]?.length).toBeGreaterThan(0);
        for (const review of CHECK_REVIEW[pattern]!) {
          expect(PATTERNS_BY_GRADE[grade], review).toContain(review);
        }
      }
      expect(checks).toContain(`word-check-grade${grade}-jap`);
    }
  );

  it.each([
    ['calc-check-grade2', 3],
    ['calc-check-grade3', 4],
    ['calc-dec-check-grade5', 4],
  ] as const)('%s は同じ2数のまま記号を変える組を含む', (pattern, kinds) => {
    const pairs = new Map<string, Set<string>>();
    for (const item of generateCalculationCheck(pattern, kinds * 2)) {
      if (item.type !== 'basic') throw Error(pattern);
      const key = `${item.operand1},${item.operand2}`;
      if (!pairs.has(key)) pairs.set(key, new Set());
      pairs.get(key)!.add(item.operation);
    }
    expect([...pairs.values()].some((ops) => ops.size === kinds)).toBe(true);
  });

  it.each([
    [1, 'add-sub-mixed-basic'],
    [1, 'add-sub-mixed-carry'],
    [1, 'add-sub-double-single-mixed'],
    [2, 'add-sub-double-mixed'],
    [3, 'add-sub-triple-mixed'],
    [4, 'add-sub-large-mixed'],
    [3, 'add-sub-dec-tenth'],
    [4, 'add-sub-dec-hundredth'],
    [3, 'frac-same-denom'],
    [4, 'frac-mixed-number'],
    [5, 'frac-different-denom'],
  ] as const)(
    '%i年 %s は増減後も加減を均等にし、交互や長い連続を避ける',
    (grade, pattern) => {
      for (const random of [undefined, 0, 0.999999]) {
        if (random !== undefined)
          vi.spyOn(Math, 'random').mockReturnValue(random);
        let sheet = buildWorksheet(settings(grade, pattern, 10));
        for (const count of [4, 5, 15, 30, 9, 8]) {
          sheet = buildWorksheet(settings(grade, pattern, count), sheet);
          const keys = sheet.problems
            .map((p) => (p.operation === 'addition' ? '+' : '-'))
            .join('');
          expect(keys.replace(/-/g, '')).toHaveLength(Math.ceil(count / 2));
          expect(keys).not.toMatch(/\+{4}|-{4}/);
          expect(keys.slice(2)).not.toBe(keys.slice(0, -2));
          const same = buildWorksheet(
            { ...sheet.settings, layoutColumns: 3 },
            sheet
          );
          expect(same.problems).toBe(sheet.problems);
        }
      }
    }
  );

  it.each([
    ['add-sub-dec-tenth', 10],
    ['add-sub-dec-hundredth', 100],
  ] as const)(
    '%s は加減と位の繰り上がり・繰り下がりを均等に含む',
    (pattern, scale) => {
      const tally: Record<string, number> = {};
      for (const p of generateCalculationCheck(pattern, 40)) {
        if (p.type !== 'basic') throw Error(pattern);
        const a = Math.round(p.operand1! * scale),
          b = Math.round(p.operand2! * scale);
        expect((a % scale) + (b % scale)).toBeGreaterThan(0);
        const add = p.operation === 'addition';
        expect(p.answer).toBe((add ? a + b : a - b) / scale);
        expect(p.carryOver).toBe(add ? hasCarryOver(a, b) : hasBorrow(a, b));
        const key = `${p.operation}${p.carryOver}`;
        tally[key] = (tally[key] ?? 0) + 1;
      }
      expect(Object.values(tally)).toEqual([10, 10, 10, 10]);
    }
  );

  it.each([
    ['calc-check-grade2', 3],
    ['calc-check-grade3', 4],
    ['calc-dec-check-grade5', 4],
    ['frac-check-grade6', 4],
    ['add-sub-three-mixed', 4],
    ['calc-check-grade4', 8],
  ] as const)('%s の演算の組み合わせに偏りがない', (pattern, kinds) => {
    const tally = new Map<string, number>();
    for (const p of generateCalculationCheck(pattern, 24)) {
      const key =
        p.type === 'basic' && p.operators ? p.operators.join(',') : p.operation;
      tally.set(key, (tally.get(key) ?? 0) + 1);
      if (p.type === 'basic' && p.operators) {
        const [a, b] = p.operands!;
        if (pattern === 'add-sub-three-mixed') {
          const intermediate = p.operators[0] === 'addition' ? a + b : a - b;
          expect(intermediate).toBeGreaterThanOrEqual(0);
          expect(intermediate).toBeLessThanOrEqual(20);
          expect(p.answer).toBeLessThanOrEqual(20);
        } else {
          expect(
            p.operators.filter((op) =>
              ['multiplication', 'division'].includes(op)
            )
          ).toHaveLength(1);
        }
      }
    }
    expect(tally.size).toBe(kinds);
    for (const n of tally.values()) expect(n).toBe(24 / kinds);
  });
});

// 問題文だけから問いの種類と正答を判定する。各場面を2通りずつ出す。
function solve(pattern: WordCheckPattern, q: string): [number, number] {
  const [a, b, c, d] = q.match(/\d+(?:\.\d+)?/g)!.map(Number);
  switch (pattern) {
    case 'word-check-grade1-jap':
      if (q.includes('はじめは'))
        return q.includes('もらって') ? [2, b - a] : [3, b + a];
      if (c)
        return q.indexOf('もら') < q.indexOf('あげ')
          ? [4, a + b - c]
          : [5, a - b + c];
      return q.includes('もら') ? [0, a + b] : [1, a - b];
    case 'word-check-grade2-jap':
      if (q.includes('赤玉'))
        return q.endsWith('青玉は何こ？') ? [0, a + b] : [1, a - b];
      if (q.includes('ふくろ'))
        return q.includes('ずつ') ? [3, a + b] : [2, a * b];
      return q.includes('はじめは') ? [4, a * b + c] : [5, a - b * c];
    case 'word-check-grade3-jap':
      if (q.includes('あと')) return [3, a * b - c];
      if (q.includes('使い')) return [5, (a - b) / c];
      if (q.includes('足して')) return [4, (a + b) / c];
      if (q.includes('何人')) return [2, a / c];
      return q.includes('人分は') ? [0, b * c] : [1, a / b];
    case 'word-check-grade4-jap':
      if (q.includes('長方形'))
        return q.includes('横は何') ? [5, b / a] : [4, a * b];
      if (q.includes('長い')) return [2, b * (a - 1)];
      if (q.includes('計')) return [3, b + b / a];
      return q.endsWith('青は何cm？') ? [0, a * b] : [1, b / a];
    case 'word-check-grade5-jap':
      if (q.includes('冊'))
        return q.includes('全部') ? [1, (a * 100) / b] : [0, (a * b) / 100];
      if (q.includes('時速'))
        return q.includes('休み') ? [3, b / a + c] : [2, a * b + c];
      return q.includes('今日は') ? [5, a * c - d] : [4, (a + b) / 2];
    case 'word-check-grade6-jap':
      if (q.includes('比は'))
        return q.includes('合計') ? [1, (c * a) / (a + b)] : [0, (c * b) / a];
      if (q.includes('長方形'))
        return q.includes('横を変え') ? [2, c * b] : [3, (a * b) / c];
      return q.includes('面積') ? [4, (a / 2) ** 2 * b] : [5, a * b];
  }
}

describe.each(Object.keys(WORD_CHECKS) as WordCheckPattern[])(
  '%s',
  (pattern) => {
    it('3問で各場面、6問で全ての問い方を含み、問題文と解説の答えが合う', () => {
      for (const count of [1, 3, 5, 6, 8, 12, 60]) {
        const tally = Array<number>(6).fill(0);
        for (const p of generateWordCheck(pattern, count)) {
          const [kind, answer] = solve(pattern, p.problemText);
          tally[kind]++;
          expect(p.answer, p.problemText).toBeCloseTo(answer, 8);
          expect(p.answer).toBeGreaterThanOrEqual(0);
          expect(p.solutionSteps?.slice(-1)[0].split('＝').pop()).toBe(
            String(p.answer)
          );
          expect(p.problemText).not.toMatch(/[＋−×÷＝]/);
        }
        const scenes = [0, 2, 4].map((i) => tally[i] + tally[i + 1]);
        for (const totals of [tally, scenes])
          expect(Math.max(...totals) - Math.min(...totals)).toBeLessThanOrEqual(
            1
          );
      }
    });
  }
);
