import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  SCHOOL_WORD_PATTERNS,
  type SchoolWordPattern,
} from '../../../config/school-word-patterns';
import { generateSchoolWordProblems } from './school-word';

const patterns = Object.keys(SCHOOL_WORD_PATTERNS) as SchoolWordPattern[];
afterEach(() => vi.restoreAllMocks());

// 式・解説に頼らず、問題用紙に出る数と問い方から解き直す。
function solve(
  pattern: SchoolWordPattern,
  text: string
): [number | string, string] {
  const values = text.match(/\d+(?:\.\d+)?/g)!.map(Number);
  const [a, b, c, d] = values;
  switch (pattern) {
    case 'word-add-ten-jap':
      expect(a + b).toBeLessThanOrEqual(10);
      return [a + b, 'ほん'];
    case 'word-sub-ten-jap':
      expect(a).toBeLessThanOrEqual(10);
      return [a - b, 'こ'];
    case 'word-difference-jap':
      expect(text).toContain(a > b ? 'あかは' : 'あおは');
      return [Math.abs(a - b), 'こ'];
    case 'word-two-changes-jap': {
      const first =
        text.indexOf('もらい') < text.indexOf('あげ') ? a + b : a - b;
      expect(first).toBeGreaterThanOrEqual(0);
      expect(first).toBeLessThanOrEqual(20);
      return [first === a + b ? first - c : first + c, 'こ'];
    }
    case 'word-equal-groups-jap':
      expect(b).toBeLessThanOrEqual(4);
      return [a * b, 'こ'];
    case 'word-product-jap':
      return [text.startsWith('1ふくろ') ? b * c : a * b, 'こ'];
    case 'word-product-change-jap':
      return [text.includes('ほかに') ? a * b + c : a * b - c, 'こ'];
    case 'word-share-jap':
      return [a / b, 'こ'];
    case 'word-group-count-jap':
      return [a / c, '袋'];
    case 'word-remainder-jap':
      expect(a % c).toBeGreaterThan(0);
      return [
        text.includes('全部入れる') ? Math.ceil(a / c) : Math.floor(a / c),
        '箱',
      ];
    case 'word-times-jap':
      return [a * b, 'cm'];
    case 'word-times-factor-jap':
      return [b / a, '倍'];
    case 'word-times-original-jap':
      return [a - a / b, 'cm'];
    case 'word-decimal-scale-jap':
      return [text.includes('倍') ? a * b : a / b, 'm'];
    case 'word-equal-fractions-jap':
      expect(d % b).toBe(0);
      return [a / b / (c / d), '個分'];
    case 'word-percent-hundred-jap':
      expect(a).toBe(100);
      return [b, '％'];
    case 'word-percent-part-jap':
      return [(a * b) / 100, '個'];
    case 'word-percent-rate-jap':
      return [(100 * b) / a, '％'];
    case 'word-percent-whole-jap':
      return [(a * 100) / b, '個'];
    case 'word-hourly-speed-jap':
      return [a / b, 'km/時'];
    case 'word-hourly-distance-jap':
      return [a * b, 'km'];
    case 'word-duration-jap':
      return [b / a, '時間'];
    case 'word-box-volume-jap':
      return [a * b * c * d, 'cm³'];
    case 'word-triangle-area-jap':
      expect((a * b) % 2).toBe(0);
      return [(a * b) / 2, 'cm²'];
    case 'word-simple-ratio-jap': {
      let common = Math.min(a, b);
      while (a % common || b % common) common--;
      expect(common).toBeGreaterThan(1);
      return [String(a / common) + '：' + String(b / common), ''];
    }
    case 'word-equal-ratio-jap':
      return [(b * c) / a, '個'];
    case 'word-ratio-share-jap':
      return [(a * (text.includes('なら、赤玉') ? b : c)) / (b + c), '個'];
    case 'word-proportion-intro-jap':
      return [b * c, 'g'];
    case 'word-proportional-jap':
      expect(c % a).not.toBe(0);
      return [(b * c) / a, 'g'];
    case 'word-inverse-jap':
      expect(a).not.toBe(c);
      return [(a * b) / c, 'cm'];
    case 'word-radius-jap':
      return [a / 2, 'cm'];
    case 'word-range-jap':
      return [Math.max(...values) - Math.min(...values), '分'];
    case 'word-mode-jap': {
      const repeats = values.filter((v, i) => values.indexOf(v) !== i);
      expect(repeats).toHaveLength(1);
      return [repeats[0], '分'];
    }
  }
}

describe('学校算数の段階別プリント', () => {
  it.each(patterns)('%s は問題文から答えと単位が決まる', (pattern) => {
    for (const fixed of [undefined, 0, 0.999999]) {
      if (fixed !== undefined) vi.spyOn(Math, 'random').mockReturnValue(fixed);
      for (const p of generateSchoolWordProblems(
        pattern,
        fixed === undefined ? 24 : 4
      )) {
        const [answer, unit] = solve(pattern, p.problemText);
        if (typeof answer === 'number') {
          expect(p.answer).toBeCloseTo(answer, 10);
          if (pattern !== 'word-decimal-scale-jap')
            expect(Number.isInteger(p.answer)).toBe(true);
        } else expect(p.answer).toBe(answer);
        expect(p.unit).toBe(unit);
        expect(p.solutionSteps?.length).toBeGreaterThan(0);
        expect(p.solutionSteps?.join('')).not.toMatch(/NaN|Infinity|undefined/);
      }
    }
  });

  it.each([
    ['word-two-changes-jap', /もらい、/],
    ['word-product-change-jap', /ほかに/],
    ['word-remainder-jap', /全部入れる/],
    ['word-decimal-scale-jap', /10倍/],
    ['word-ratio-share-jap', /なら、赤玉/],
  ] as const)('%s の2通りの場面を同じくらいずつ出題する', (pattern, first) => {
    for (const count of [1, 5, 12]) {
      const questions = generateSchoolWordProblems(pattern, count);
      const hits = questions.filter((p) => first.test(p.problemText)).length;
      expect(Math.abs(2 * hits - count)).toBeLessThanOrEqual(1);
    }
  });
});
