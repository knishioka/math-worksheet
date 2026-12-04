import { describe, expect, it } from 'vitest';
import type { DecFracAnswer, DecFracProblem, DecFracTopic } from '../../types';
import { generateDecFracProblems, PLANS } from './care-decimal-fraction';

const TOPICS: DecFracTopic[] = [
  'dec-mult',
  'dec-div',
  'frac-add-sub',
  'frac-mult-div',
];

/** 生成処理を使わず、値を「分子/分母」の組（約分なし）で表す。 */
type Ratio = [number, number];

function ratioOf(value: DecFracAnswer): Ratio {
  if (typeof value === 'string') {
    const [whole, fraction = ''] = value.split('.');
    return [Number(whole + fraction), 10 ** fraction.length];
  }
  return [(value.whole ?? 0) * value.d + value.n, value.d];
}

const equal = ([a, b]: Ratio, [c, d]: Ratio): boolean => a * d === b * c;

function expected(p: DecFracProblem): Ratio {
  const [[a, b], [c, d]] = [ratioOf(p.left), ratioOf(p.right)];
  switch (p.operation) {
    case 'addition':
      return [a * d + b * c, b * d];
    case 'subtraction':
      return [a * d - b * c, b * d];
    case 'multiplication':
      return [a * c, b * d];
    case 'division':
      return [a * d, b * c];
  }
}

const isReduced = (value: DecFracAnswer): boolean => {
  if (typeof value === 'string') return true;
  let [x, y] = [value.n, value.d];
  while (y) [x, y] = [y, x % y];
  return x === 1;
};

describe('小数・分数のミス対策', () => {
  it.each(TOPICS)('%s: 答えが正しく、表し方がそろっている', (topic) => {
    for (let i = 0; i < 1000; i++) {
      const sheet = generateDecFracProblems(topic, 10);
      expect(
        new Set(sheet.map((p) => JSON.stringify([p.left, p.right]))).size
      ).toBe(10);
      for (const p of sheet) {
        const text = JSON.stringify(p);
        if (p.remainder !== undefined) {
          // わる数×商＋あまり＝わられる数、あまり＜わる数
          const [[a, b], [c, d], [r, s]] = [
            ratioOf(p.left),
            ratioOf(p.right),
            ratioOf(p.remainder),
          ];
          const q = Number(p.answer);
          expect(Number.isInteger(q), text).toBe(true);
          expect(equal([c * q * s + r * d, d * s], [a, b]), text).toBe(true);
          expect(r * d < c * s, text).toBe(true);
          expect(r, text).toBeGreaterThan(0);
        } else expect(equal(ratioOf(p.answer), expected(p)), text).toBe(true);
        expect(ratioOf(p.answer)[0], text).toBeGreaterThan(0);
        expect(isReduced(p.answer), text).toBe(true);
        for (const value of [p.left, p.right, p.answer, p.remainder])
          if (typeof value === 'string')
            // 3.50 や 0.10 のような、小数点の下の0を残した表記にしない
            expect(value, text).not.toMatch(/\.\d*0$|^\.|^0\d/);
          else if (value) {
            expect(value.n, text).toBeGreaterThan(0);
            if (value !== p.answer) expect(value.n < value.d, text).toBe(true);
          }
        if (topic === 'frac-add-sub')
          expect(ratioOf(p.answer)[0] < ratioOf(p.answer)[1], text).toBe(true);
      }
    }
  });

  it.each(TOPICS)('%s: まちがい直しの誤答は、正しい答えとちがう', (topic) => {
    const reasons = new Set<string>();
    for (let i = 0; i < 1000; i++)
      for (const p of generateDecFracProblems(topic, 10)) {
        if (!p.shownMistake) continue;
        const wrong = p.shownMistake;
        reasons.add(wrong.reason);
        const text = JSON.stringify(p);
        if (wrong.reason === '約分していない') {
          // 値は同じでも、約分していない形
          expect(equal(ratioOf(wrong.answer), ratioOf(p.answer)), text).toBe(
            true
          );
          expect(isReduced(wrong.answer), text).toBe(false);
        } else if (wrong.remainder !== undefined)
          expect(wrong.remainder, text).not.toBe(p.remainder);
        else
          expect(equal(ratioOf(wrong.answer), ratioOf(p.answer)), text).toBe(
            false
          );
      }
    // その単元のまちがいが、どれも出てくる
    expect(reasons.size).toBe(Object.keys(PLANS[topic].mistakes).length);
  });

  it.each(TOPICS)('%s: 見本→穴うめ3→まちがい直し2→自力4の順', (topic) => {
    for (let i = 0; i < 300; i++) {
      const sheet = generateDecFracProblems(topic, 10);
      expect(sheet.map((p) => p.step)).toEqual([
        'example',
        'guided',
        'guided',
        'guided',
        'correct',
        'correct',
        'solo',
        'solo',
        'solo',
        'solo',
      ]);
      const variants = PLANS[topic].variants;
      expect(sheet.slice(1, 4).map((p) => p.variant)).toEqual(
        variants.slice(0, 3)
      );
      // 自力では、すべての種類が出る
      expect(new Set(sheet.slice(6).map((p) => p.variant))).toEqual(
        new Set(variants)
      );
      const [first, second] = sheet.slice(4, 6);
      expect(first.shownMistake!.reason).not.toBe(second.shownMistake!.reason);
    }
  });

  it('見本は固定', () => {
    expect(generateDecFracProblems('dec-mult', 1)[0]).toMatchObject({
      left: '2.4',
      right: '1.3',
      answer: '3.12',
    });
    expect(generateDecFracProblems('frac-mult-div', 1)[0]).toMatchObject({
      operation: 'division',
      answer: { n: 5, d: 6 },
    });
  });
});
