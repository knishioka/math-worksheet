import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  CHALLENGE_EN_PATTERNS,
  CHALLENGE_JA_PATTERNS,
  type ChallengePattern,
} from '../../../config/entrance-challenges';
import { getLearningStages } from '../../../config/learning-paths';
import { isSequencedSheetPattern } from '../../../config/problem-patterns';
import { generateEntranceExamProblems } from '../entrance-exam';
import { uniqueInterior } from './cubes';

afterEach(() => vi.restoreAllMocks());

function numbers(text: string): number[] {
  return (text.replace(/[12]面/g, '').match(/\d+/g) ?? []).map(Number);
}

// 初めの分け方を全列挙し、文中の順に実際にカードを動かす。
function solveTransfers(text: string): number[] {
  const [total, , p, , q, , r, u, v, w] = numbers(text);
  const results = [];
  for (let a = 0; a <= total; a += p) {
    for (let b = 0; b <= total - a; b++) {
      const c = total - a - b;
      const ab = a / p;
      const bc = (b + ab) / q;
      const ca = (c + bc) / r;
      if (!Number.isInteger(bc) || !Number.isInteger(ca)) continue;
      const x = a - ab + ca;
      const y = b + ab - bc;
      const z = c + bc - ca;
      if (x * v === y * u && y * w === z * v)
        results.push(/枚数の差|difference/.test(text) ? Math.abs(a - b) : b);
    }
  }
  return results;
}

// 道の長さを1mずつ試し、初回の出会いから指定時間後の2人の位置を比較する。
function solveJourney(text: string): number[] {
  const [a, b, rest, gap] = numbers(text);
  const results = [];
  for (let length = 1; length <= (a + b) * gap; length++) {
    const time = length / (a + b) + gap;
    const backA = (time - rest) * a - length;
    const backB = time * b - length;
    if (backA <= 0 || backB <= 0 || backA + backB !== length) continue;
    // 早く折り返した人が、もう一人の折り返し前に追いつく場合は除外。
    if (
      b * (length / a + rest) >= 2 * length ||
      a * (length / b - rest) >= 2 * length
    )
      continue;
    results.push(/Qから何|far from Q/.test(text) ? backA : backB);
  }
  return results;
}

// すべての道順を歩いて通過点の数を記録する。
function solveGrid(text: string): number[] {
  const [w, h, a, b, c, d] = numbers(text);
  const target = /一方だけ|exactly one/.test(text) ? 1 : 0;
  function visit(x: number, y: number, hits: number): number {
    if ((x === a && y === b) || (x === c && y === d)) hits++;
    if (x === w && y === h) return Number(hits === target);
    return (
      (x < w ? visit(x + 1, y, hits) : 0) + (y < h ? visit(x, y + 1, hits) : 0)
    );
  }
  return [visit(0, 0, 0)];
}

// 候補の直方体を組み立て、各立方体の外に出ている面を数える。
function solveBlock(text: string): number[] {
  const [inside, two] = numbers(text);
  const results = [];
  for (let a = 3; (a - 2) ** 3 <= inside; a++)
    for (let b = a; (a - 2) * (b - 2) ** 2 <= inside; b++) {
      const c = 2 + inside / ((a - 2) * (b - 2));
      if (!Number.isInteger(c)) continue;
      const counts = [0, 0, 0, 0];
      for (let x = 1; x <= a; x++)
        for (let y = 1; y <= b; y++)
          for (let z = 1; z <= c; z++) {
            const painted =
              Number(x === 1 || x === a) +
              Number(y === 1 || y === b) +
              Number(z === 1 || z === c);
            counts[painted]++;
          }
      if (counts[0] === inside && counts[2] === two)
        results.push(/1面|exactly one/.test(text) ? counts[1] : a * b * c);
    }
  return results;
}

const families = [
  ['transfer', solveTransfers, '枚', 'cards'],
  ['journey', solveJourney, 'm', 'm'],
  ['paths', solveGrid, '通り', 'routes'],
  ['cubes', solveBlock, '個', 'cubes'],
] as const;

describe('難関中学への挑戦', () => {
  it('6年の最後の2段階から日英の全教材を選べる', () => {
    const stages = getLearningStages(6, 'entrance');
    expect(stages.slice(-2).flatMap((stage) => stage.patterns)).toEqual(
      Object.keys(CHALLENGE_JA_PATTERNS)
    );
    expect(Object.keys(CHALLENGE_EN_PATTERNS)).toEqual(
      Object.keys(CHALLENGE_JA_PATTERNS).map((p) => p.replace(/-jap$/, '-en'))
    );
    for (const pattern of Object.keys({
      ...CHALLENGE_EN_PATTERNS,
      ...CHALLENGE_JA_PATTERNS,
    }))
      expect(isSequencedSheetPattern(pattern as ChallengePattern)).toBe(true);
  });

  it('解なし、複数解、整数にならない条件の立体を採用しない', () => {
    expect(uniqueInterior(36, 52)).toBeUndefined(); // 1×6×6 と 2×2×9
    expect(uniqueInterior(35, 12)).toBeUndefined();
    expect(uniqueInterior(36, 41)).toBeUndefined();
  });

  for (const lang of ['jap', 'en'] as const) {
    for (const [key, solve, jaUnit, enUnit] of families) {
      const pattern = `entrance-challenge-${key}-${lang}` as const;
      it(`${pattern} の12条件×2種類の問いをすべて文面から解き直す`, () => {
        const problems = generateEntranceExamProblems(pattern, 24);
        expect(new Set(problems.map((p) => p.problemText)).size).toBe(24);
        for (const problem of problems) {
          expect(problem.type).toBe(lang === 'jap' ? 'word' : 'word-en');
          expect(problem.unit).toBe(lang === 'jap' ? jaUnit : enUnit);
          expect(problem.solutionSteps).toHaveLength(3);
          expect(Number.isInteger(problem.answer)).toBe(true);
          expect(problem.answer).toBeGreaterThan(0);
          expect(solve(problem.problemText), problem.problemText).toEqual([
            problem.answer,
          ]);
          expect(problem.solutionSteps?.[2]).toContain(String(problem.answer));
        }
      });
    }
    it.each([0, 0.999999])(
      `${lang} で乱数が %f に偏っても分野・問いを配分し、同じ条件を繰り返さない`,
      (value) => {
        vi.spyOn(Math, 'random').mockReturnValue(value);
        for (const count of [1, 2, 3, 4, 7, 12]) {
          const mixed = generateEntranceExamProblems(
            `entrance-challenge-mixed-${lang}`,
            count
          );
          expect(new Set(mixed.map((p) => p.id)).size).toBe(count);
          const counts = families.map(([key, , ja, en]) => {
            const unit = lang === 'jap' ? ja : en;
            const single = generateEntranceExamProblems(
              `entrance-challenge-${key}-${lang}`,
              count
            );
            const variants = single.filter((p) =>
              /枚数の差|difference|Qから何|far from Q|一方だけ|exactly one|1面/.test(
                p.problemText
              )
            );
            expect(Math.abs(2 * variants.length - count)).toBeLessThanOrEqual(
              1
            );
            const fingerprints = single.map((p) =>
              numbers(p.problemText).join(',')
            );
            expect(new Set(fingerprints).size).toBe(count);
            return mixed.filter((p) => p.unit === unit).length;
          });
          expect(Math.max(...counts) - Math.min(...counts)).toBeLessThanOrEqual(
            1
          );
        }
      }
    );
  }
});
