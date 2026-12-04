import { afterEach, describe, expect, it, vi } from 'vitest';
import type { CareProblem, WorksheetSettings } from '../../types';
import { PATTERNS_BY_GRADE } from '../../types';
import { buildWorksheet } from './worksheet';
import { parseUrlSettings } from '../utils/url-state';
import {
  explainCareColumns,
  firstWrongPlace,
  generateCareProblems,
  getCareColumns,
  getCareEstimate,
  getCareMistakes,
} from './calculation-care';

afterEach(() => vi.restoreAllMocks());

const carries = (p: CareProblem): number =>
  getCareColumns(p.operand1, p.operand2, p.operation).filter((c) => c.outgoing)
    .length;

describe('計算ミス対策', () => {
  for (const grade of [1, 2, 3, 4] as const) {
    for (const operation of ['addition', 'subtraction'] as const) {
      it(`${grade}年 ${operation}: 桁数・正答・誤答・出題の流れが正しい`, () => {
        for (const random of [undefined, 0, 0.5, 0.999999]) {
          if (random !== undefined)
            vi.spyOn(Math, 'random').mockReturnValue(random);
          const problems = generateCareProblems(grade, operation, 1000);
          problems.forEach((p, i) => {
            const { operand1: a, operand2: b, answer } = p;
            expect(answer).toBe(operation === 'addition' ? a + b : a - b);
            expect(p.mistakes.map((m) => m.answer)).not.toContain(answer);
            if (grade > 1) {
              for (const n of [a, b, answer])
                expect(String(n)).toHaveLength(grade);
              const digits = getCareColumns(a, b, operation)
                .map((c) => c.digit)
                .reverse()
                .join('');
              expect(Number(digits)).toBe(answer);
            }
            if (p.step !== 'check') expect(carries(p)).toBeGreaterThan(0);
            if (p.step === 'correct') {
              expect(p.mistakes).toContainEqual(p.shownMistake);
              expect(
                firstWrongPlace(answer, p.shownMistake!.answer)
              ).toBeLessThan(grade === 1 ? 2 : grade);
              // 示す理由と、はじめにちがう位が食いちがわない。
              if (grade > 1 && operation === 'subtraction') {
                const borrow = getCareColumns(a, b, operation).findIndex(
                  (c) => c.outgoing
                );
                expect(firstWrongPlace(answer, p.shownMistake!.answer)).toBe(
                  p.shownMistake!.reason === '大きい方からひいた'
                    ? borrow
                    : borrow + 1
                );
              }
            }
            if (i % 10 === 9)
              expect(
                [problems[i - 1], p].filter((q) => !carries(q))
              ).toHaveLength(1);
            // 500−178 のように、一の位が0のひき算を毎回1問は出す。
            if (grade > 1 && operation === 'subtraction' && i % 10 === 7)
              expect(a % 10).toBe(0);
            // 3・4年のひき算の見本と自力の後半は、必ず0をまたぐ。
            if (
              grade >= 3 &&
              operation === 'subtraction' &&
              [0, 2, 6, 7].includes(i % 10)
            ) {
              expect(Math.floor(a / 10) % 10).toBe(0);
              expect(carries(p)).toBe(grade - 1);
            }
          });
          vi.restoreAllMocks();
        }
        // 4000問を調べるため、CIで他のテストと並ぶと5秒を超えることがある。
      }, 30_000);
    }
  }

  it('ミスの手順どおりの誤答と、最初にまちがえた位を示す', () => {
    const answers = (...args: Parameters<typeof getCareMistakes>): number[] =>
      getCareMistakes(...args).map((m) => m.answer);
    expect(answers(1, 13, 5, 'subtraction')).toEqual([12]);
    expect(answers(2, 52, 27, 'subtraction')).toEqual([35]);
    expect(answers(3, 402, 178, 'subtraction')).toEqual([376, 334]);
    expect(answers(4, 2748, 1685, 'addition')).toEqual([3323]);
    expect(answers(4, 5432, 1211, 'subtraction')).toEqual([]);
    expect(firstWrongPlace(224, 376)).toBe(0);
    expect(firstWrongPlace(224, 334)).toBe(1);
  });

  it('0をまたぐくり下がりを、書き直した数と言葉で説明する', () => {
    const problem: CareProblem = {
      id: 'x',
      type: 'care',
      grade: 4,
      step: 'example',
      operation: 'subtraction',
      operand1: 5003,
      operand2: 1678,
      answer: 3325,
      mistakes: [],
    };
    expect(
      getCareColumns(5003, 1678, 'subtraction').map((c) => c.value)
    ).toEqual([13, 9, 9, 4]);
    expect(explainCareColumns(problem)).toEqual([
      'だいたい（何千）5000−2000＝3000。さいごに 答えと くらべよう',
      '十のくらいは0。千のくらいから じゅんに くずす',
      '一のくらい：十のくらいから10もらって 13。13−8＝5',
      '十のくらい：百のくらいから10もらい、一に1わたして 9。9−7＝2',
      '百のくらい：千のくらいから10もらい、十に1わたして 9。9−6＝3',
      '千のくらい：百に1わたして 5→4。4−1＝3',
    ]);
  });

  it('見本とたしかめでは、およその答えが正答の見当になる', () => {
    for (const grade of [2, 3, 4] as const) {
      for (const operation of ['addition', 'subtraction'] as const) {
        for (const p of generateCareProblems(grade, operation, 1000)) {
          if (p.step !== 'example' && p.step !== 'check') continue;
          const total = getCareEstimate(p)[2];
          expect(total).toBeGreaterThan(0);
          expect(Math.abs(total - p.answer)).toBeLessThanOrEqual(
            10 ** (grade - 1) / 2
          );
        }
      }
    }
  });

  it('4桁は、学習する3年生と復習する4年生の両方で選べる', () => {
    for (const pattern of [
      'care-add-grade4-jap',
      'care-sub-grade4-jap',
    ] as const) {
      expect(PATTERNS_BY_GRADE[3]).toContain(pattern);
      expect(PATTERNS_BY_GRADE[4]).toContain(pattern);
      const sheet = buildWorksheet({
        grade: 3,
        problemType: 'basic',
        operation: 'addition',
        calculationPattern: pattern,
        problemCount: 10,
        layoutColumns: 2,
      });
      for (const p of sheet.problems)
        expect(
          p.type === 'care' && 'operand1' in p && String(p.operand1)
        ).toHaveLength(4);
    }
  });

  it('共有URLや直前の設定が別の問題数でも、1枚10問の流れを保つ', () => {
    const settings: WorksheetSettings = {
      grade: 4,
      problemType: 'basic',
      operation: 'subtraction',
      calculationPattern: 'care-sub-grade4-jap',
      problemCount: 4,
      layoutColumns: 2,
    };
    const sheet = buildWorksheet(settings);
    expect(sheet.problems).toHaveLength(10);
    expect(
      buildWorksheet({ ...settings, problemCount: 30 }, sheet).problems
    ).toEqual(sheet.problems);
    expect(
      parseUrlSettings(
        '?grade=4&type=basic&pattern=care-sub-grade4-jap&cols=2&count=3',
        settings
      ).problemCount
    ).toBe(10);
  });
});
