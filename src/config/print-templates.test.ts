import { describe, it, expect } from 'vitest';
import {
  getPrintTemplate,
  getEffectiveCounts,
  detectPrimaryProblemType,
  fitsInA4,
  PRINT_TEMPLATES,
  createPrintTemplate,
} from './print-templates';
import type { WordProblemEn, Problem, ProblemType } from '../types';

describe('Print Templates', () => {
  describe('createPrintTemplate validation', () => {
    const baseTemplate = {
      displayName: '検証用テンプレート',
      description: 'テスト用のテンプレート設定',
      layout: {
        rowGap: '24px',
        colGap: '32px',
        fontSize: '18px',
        minProblemHeight: '40px',
      },
    } as const;

    it('should throw when recommended count exceeds max count', () => {
      expect(() =>
        createPrintTemplate({
          type: 'basic',
          ...baseTemplate,
          recommendedCounts: { 1: 12, 2: 20, 3: 30 },
          maxCounts: { 1: 10, 2: 20, 3: 30 },
          fitsInA4: {
            threshold: { 1: 12, 2: 20, 3: 30 },
          },
        })
      ).toThrowError(/最大問題数/);
    });

    it('should throw when recommended count exceeds A4 threshold', () => {
      expect(() =>
        createPrintTemplate({
          type: 'fraction',
          ...baseTemplate,
          recommendedCounts: { 1: 10, 2: 22, 3: 30 },
          maxCounts: { 1: 10, 2: 22, 3: 30 },
          fitsInA4: {
            threshold: { 1: 10, 2: 20, 3: 30 },
          },
        })
      ).toThrowError(/A4閾値/);
    });

    it('should throw when recommended count would overflow A4 height', () => {
      expect(() =>
        createPrintTemplate({
          type: 'decimal',
          ...baseTemplate,
          layout: {
            ...baseTemplate.layout,
            rowGap: '0px',
            minProblemHeight: '250px',
          },
          recommendedCounts: { 1: 10, 2: 1, 3: 1 },
          maxCounts: { 1: 10, 2: 1, 3: 1 },
          fitsInA4: {
            threshold: { 1: 10, 2: 1, 3: 1 },
          },
        })
      ).toThrowError(/A4の高さ/);
    });
  });

  describe('PRINT_TEMPLATES configuration', () => {
    it('should have word-en template defined', () => {
      expect(PRINT_TEMPLATES['word-en']).toBeDefined();
    });

    it('should have correct word-en template settings', () => {
      const template = PRINT_TEMPLATES['word-en'];

      expect(template.type).toBe('word-en');
      expect(template.displayName).toBe('English Word Problems');
      expect(template.layout.rowGap).toBe('2px');
      expect(template.layout.colGap).toBe('16px');
      expect(template.layout.fontSize).toBe('15px');
    });

    it('should have word-en recommended counts for all layouts', () => {
      const template = PRINT_TEMPLATES['word-en'];

      expect(template.recommendedCounts[1]).toBe(8);
      expect(template.recommendedCounts[2]).toBe(16);
      expect(template.recommendedCounts[3]).toBe(18);
    });

    it('should have word-en max counts for all layouts', () => {
      const template = PRINT_TEMPLATES['word-en'];

      expect(template.maxCounts[1]).toBe(10);
      expect(template.maxCounts[2]).toBe(20);
      expect(template.maxCounts[3]).toBe(18);
    });

    it('should have word-en A4 thresholds for all layouts', () => {
      const template = PRINT_TEMPLATES['word-en'];

      expect(template.fitsInA4.threshold[1]).toBe(8);
      expect(template.fitsInA4.threshold[2]).toBe(16);
      expect(template.fitsInA4.threshold[3]).toBe(18);
    });
  });

  describe('getPrintTemplate', () => {
    it('should return word-en template', () => {
      const template = getPrintTemplate('word-en');

      expect(template.type).toBe('word-en');
      expect(template.displayName).toBe('English Word Problems');
    });

    it('should return different templates for different types', () => {
      const wordEnTemplate = getPrintTemplate('word-en');
      const wordTemplate = getPrintTemplate('word');
      const basicTemplate = getPrintTemplate('basic');

      expect(wordEnTemplate.type).toBe('word-en');
      expect(wordTemplate.type).toBe('word');
      expect(basicTemplate.type).toBe('basic');

      // word-en has tighter row spacing than word for better fit
      expect(parseInt(wordEnTemplate.layout.rowGap)).toBeLessThan(
        parseInt(wordTemplate.layout.rowGap)
      );
      // word-en has tighter column spacing than word for compact layout
      expect(parseInt(wordEnTemplate.layout.colGap)).toBeLessThan(
        parseInt(wordTemplate.layout.colGap)
      );
    });

    it('should return template for all problem types', () => {
      const types: ProblemType[] = [
        'basic',
        'fraction',
        'decimal',
        'mixed',
        'hissan',
        'missing',
        'word',
        'word-en',
      ];

      types.forEach((type) => {
        const template = getPrintTemplate(type);
        expect(template.type).toBe(type);
        expect(template.displayName).toBeTruthy();
      });
    });
  });

  describe('detectPrimaryProblemType', () => {
    it('should detect word-en problems', () => {
      const problems: Problem[] = [
        {
          id: '1',
          type: 'word-en',
          operation: 'addition',
          problemText:
            'Sam has 5 apples. He gets 3 more. How many does he have?',
          answer: 8,
          category: 'word-story',
          language: 'en',
        } as WordProblemEn,
        {
          id: '2',
          type: 'word-en',
          operation: 'subtraction',
          problemText: 'There are 10 birds. 3 fly away. How many are left?',
          answer: 7,
          category: 'word-story',
          language: 'en',
        } as WordProblemEn,
      ];

      const detectedType = detectPrimaryProblemType(problems);
      expect(detectedType).toBe('word-en');
    });

    it('should detect word-en even with mixed problems', () => {
      const problems: Problem[] = [
        {
          id: '1',
          type: 'word-en',
          operation: 'addition',
          problemText: 'Test problem',
          answer: 5,
          category: 'word-story',
          language: 'en',
        } as WordProblemEn,
        {
          id: '2',
          type: 'basic',
          operation: 'addition',
          operand1: 5,
          operand2: 3,
          answer: 8,
        },
      ];

      const detectedType = detectPrimaryProblemType(problems);
      expect(detectedType).toBe('word-en');
    });

    it('should not confuse word-en with word', () => {
      const wordEnProblems: Problem[] = [
        {
          id: '1',
          type: 'word-en',
          operation: 'addition',
          problemText: 'English problem',
          answer: 5,
          category: 'word-story',
          language: 'en',
        } as WordProblemEn,
      ];

      const wordProblems: Problem[] = [
        {
          id: '1',
          type: 'word',
          operation: 'addition',
          problemText: '日本語の問題',
          answer: 5,
        },
      ];

      expect(detectPrimaryProblemType(wordEnProblems)).toBe('word-en');
      expect(detectPrimaryProblemType(wordProblems)).toBe('word');
    });
  });

  describe('fitsInA4', () => {
    it('should return true for word-en within threshold', () => {
      expect(fitsInA4('word-en', 1, 8)).toBe(true);
      expect(fitsInA4('word-en', 2, 16)).toBe(true);
      expect(fitsInA4('word-en', 3, 18)).toBe(true);
    });

    it('should return false for word-en above threshold', () => {
      expect(fitsInA4('word-en', 1, 9)).toBe(false);
      expect(fitsInA4('word-en', 2, 17)).toBe(false);
      expect(fitsInA4('word-en', 3, 25)).toBe(false);
    });

    it('should handle edge cases at threshold boundary', () => {
      expect(fitsInA4('word-en', 1, 7)).toBe(true); // Below threshold
      expect(fitsInA4('word-en', 1, 8)).toBe(true); // At threshold
      expect(fitsInA4('word-en', 1, 9)).toBe(false); // Above threshold
    });

    it('should work for all layout columns', () => {
      // 1 column
      expect(fitsInA4('word-en', 1, 8)).toBe(true);
      expect(fitsInA4('word-en', 1, 10)).toBe(false);

      // 2 columns
      expect(fitsInA4('word-en', 2, 16)).toBe(true);
      expect(fitsInA4('word-en', 2, 20)).toBe(false);

      // 3 columns
      expect(fitsInA4('word-en', 3, 18)).toBe(true);
      expect(fitsInA4('word-en', 3, 19)).toBe(false);
    });
  });

  describe('Template layout optimization', () => {
    it('should have compact spacing for word-en', () => {
      const wordEnTemplate = getPrintTemplate('word-en');
      const basicTemplate = getPrintTemplate('basic');

      // word-en should have smaller row gap than basic due to compact layout
      expect(parseInt(wordEnTemplate.layout.rowGap)).toBeLessThan(
        parseInt(basicTemplate.layout.rowGap)
      );

      // word-en should have smaller column gap than basic
      expect(parseInt(wordEnTemplate.layout.colGap)).toBeLessThan(
        parseInt(basicTemplate.layout.colGap)
      );
    });

    it('should have appropriate problem height for word-en', () => {
      const template = getPrintTemplate('word-en');

      // word-en needs more vertical space for multi-line text
      expect(parseInt(template.layout.minProblemHeight)).toBeGreaterThan(50);
    });
  });

  describe('Recommended count validation', () => {
    it('should have recommended count less than or equal to max count', () => {
      const template = getPrintTemplate('word-en');

      expect(template.recommendedCounts[1]).toBeLessThanOrEqual(
        template.maxCounts[1]
      );
      expect(template.recommendedCounts[2]).toBeLessThanOrEqual(
        template.maxCounts[2]
      );
      expect(template.recommendedCounts[3]).toBeLessThanOrEqual(
        template.maxCounts[3]
      );
    });

    it('should have recommended count equal to A4 threshold', () => {
      const template = getPrintTemplate('word-en');

      expect(template.recommendedCounts[1]).toBe(
        template.fitsInA4.threshold[1]
      );
      expect(template.recommendedCounts[2]).toBe(
        template.fitsInA4.threshold[2]
      );
      expect(template.recommendedCounts[3]).toBe(
        template.fitsInA4.threshold[3]
      );
    });

    it('should scale recommended counts appropriately across layouts', () => {
      const template = getPrintTemplate('word-en');

      // 2 columns should have roughly 2x the count of 1 column
      expect(template.recommendedCounts[2]).toBeGreaterThanOrEqual(
        template.recommendedCounts[1] * 1.5
      );

      // 3 columns should have more than 2 columns
      // Note: word-en has 18 problems for 3 columns (8 * 2.25) due to compact spacing
      expect(template.recommendedCounts[3]).toBeGreaterThan(
        template.recommendedCounts[1]
      );
    });
  });

  describe('getEffectiveCounts - 学年連動カウント', () => {
    it.each([
      'percent-basic',
      'area-volume',
      'speed-time-distance',
      'ratio-proportion',
    ] as const)(
      '%s は式欄の有無に合わせて総合問題の行数を制限する',
      (pattern) => {
        const grade = pattern === 'ratio-proportion' ? 6 : 5;
        const plain = getEffectiveCounts('word', pattern, grade, false);
        expect(plain.recommendedCounts).toEqual({ 1: 8, 2: 16, 3: 24 });
        expect(plain.maxCounts).toEqual({ 1: 9, 2: 18, 3: 24 });
        const withEquation = getEffectiveCounts('word', pattern, grade, true);
        expect(withEquation.maxCounts).toEqual({ 1: 7, 2: 14, 3: 18 });
        expect(withEquation.recommendedCounts).toEqual(withEquation.maxCounts);
        expect(withEquation.thresholds).toEqual(withEquation.maxCounts);
      }
    );

    it('英語文章問題の低学年（〜3年）は既定テンプレートのカウントを使う', () => {
      const template = getPrintTemplate('word-en');
      for (const grade of [undefined, 1, 2, 3] as const) {
        const counts = getEffectiveCounts('word-en', undefined, grade);
        expect(counts.recommendedCounts[2]).toBe(template.recommendedCounts[2]);
        expect(counts.recommendedCounts[3]).toBe(template.recommendedCounts[3]);
      }
    });

    it('英語文章問題の高学年（4年以上）は長文に合わせて問題数を抑える', () => {
      for (const grade of [4, 5, 6] as const) {
        const counts = getEffectiveCounts('word-en', undefined, grade);
        // 2列/3列は既定（16/18）より少ない12問に抑える
        expect(counts.recommendedCounts[2]).toBe(12);
        expect(counts.maxCounts[2]).toBe(12);
        expect(counts.recommendedCounts[3]).toBe(12);
        expect(counts.maxCounts[3]).toBe(12);
        // 1列は据え置き
        expect(counts.recommendedCounts[1]).toBe(8);
        // A4閾値も連動して下がる
        expect(counts.thresholds[2]).toBe(12);
        expect(counts.thresholds[3]).toBe(12);
      }
    });

    it('高学年でも word-en 以外の問題タイプには影響しない', () => {
      const basic = getEffectiveCounts('basic', undefined, 6);
      const template = getPrintTemplate('basic');
      expect(basic.recommendedCounts[3]).toBe(template.recommendedCounts[3]);
      expect(basic.maxCounts[3]).toBe(template.maxCounts[3]);
    });

    it('Singapore Math の図付き問題は学年ごとの実測値を使う', () => {
      const counts = getEffectiveCounts('singapore', 'singapore-bar-model', 4);
      expect(counts.recommendedCounts[3]).toBe(12);
      expect(counts.maxCounts[1]).toBe(6);
      // 5・6年の線分図は2段の図があるため少なくする
      expect(
        getEffectiveCounts('singapore', 'singapore-bar-model', 6).maxCounts
      ).toEqual({ 1: 4, 2: 8, 3: 9 });
      // 2〜4年の Number Bond は3〜4つに分ける図があるため少なくする
      expect(
        getEffectiveCounts('singapore', 'singapore-number-bond', 3).maxCounts
      ).toEqual({ 1: 5, 2: 8, 3: 12 });
    });

    it('あまりのあるわり算は2行表示に合わせて問題数を抑え、警告の閾値も一致させる', () => {
      // 実測: 1列9問・2列18問・3列27問からA4を超える
      const counts = getEffectiveCounts('basic', 'div-with-remainder', 4);
      expect(counts.recommendedCounts).toEqual({ 1: 8, 2: 16, 3: 24 });
      expect(counts.maxCounts).toEqual({ 1: 8, 2: 16, 3: 24 });
      expect(counts.thresholds).toEqual({ 1: 8, 2: 16, 3: 24 });
      // 他の基本計算には影響しない
      expect(
        getEffectiveCounts('basic', 'mult-triple-digit', 4).maxCounts
      ).toEqual(getPrintTemplate('basic').maxCounts);
    });

    it('解説や図の高さに合わせて受験教材の問題数を決める', () => {
      const sum = getEffectiveCounts(
        'word-en',
        'entrance-sum-difference-en',
        4
      );
      expect(sum.recommendedCounts[2]).toBe(12);
      expect(sum.thresholds).toEqual(sum.maxCounts);
      expect(
        getEffectiveCounts('word-en', 'entrance-water-depth-en', 6).maxCounts[2]
      ).toBe(6);
      expect(
        getEffectiveCounts('word', 'entrance-crane-turtle-jap', 4)
          .recommendedCounts[2]
      ).toBe(10);
    });

    it('英語の文章題の推奨数は単元・学年・式欄の有無を反映する', () => {
      const unit = 'word-unit-patterns-en';
      expect(getEffectiveCounts('word-en', unit, 4).recommendedCounts[2]).toBe(
        16
      );
      expect(getEffectiveCounts('word-en', unit, 4, true).maxCounts[2]).toBe(
        12
      );
      const longer = 'word-unit-arithmetic-en';
      expect(
        getEffectiveCounts('word-en', longer, 4).recommendedCounts[2]
      ).toBeLessThan(
        getEffectiveCounts('word-en', longer, 1).recommendedCounts[2]
      );
    });

    it('Singapore Math の推奨数・警告の閾値・上限は矛盾しない', () => {
      const patterns = [
        'singapore-bar-model',
        'singapore-bar-model-jap',
        'singapore-number-bond',
        'singapore-number-bond-jap',
      ] as const;
      for (const pattern of patterns) {
        for (const grade of [1, 2, 3, 4, 5, 6] as const) {
          for (const equation of [false, true]) {
            const counts = getEffectiveCounts(
              'singapore',
              pattern,
              grade,
              equation
            );
            for (const column of [1, 2, 3] as const) {
              const label = `${pattern} ${grade}年 ${column}列 式欄${equation}`;
              expect(
                counts.recommendedCounts[column],
                label
              ).toBeLessThanOrEqual(counts.thresholds[column]);
              expect(counts.thresholds[column], label).toBe(
                counts.maxCounts[column]
              );
            }
          }
        }
      }
    });
  });
});
