import { describe, expect, it, vi } from 'vitest';
import type { WorksheetSettings } from '../../types';
import { buildWorksheet } from './worksheet';

const settings: WorksheetSettings = {
  grade: 2,
  problemType: 'basic',
  operation: 'addition',
  calculationPattern: 'add-double-digit-carry',
  problemCount: 8,
  layoutColumns: 2,
};

describe('worksheet updates', () => {
  it.each([
    [3, 'word-remainder-jap', [/いっぱいになる/, /全部入れる/]],
    [5, 'percent-basic', [/小数で/, /%は/, /何%/]],
    [5, 'area-volume', [/長方形/, /三角形/, /直方体/, /立方体/]],
    [5, 'speed-time-distance', [/時速は/, /時間は/, /距離は/]],
    [6, 'ratio-proportion', [/簡単な整数/, /□/]],
  ] as const)(
    '%s年 %s は増減後も題型の件数差が1以内',
    (grade, calculationPattern, kinds) => {
      const sheet = { ...settings, grade, calculationPattern };
      let previous = buildWorksheet(sheet);
      for (const problemCount of [1, kinds.length, 11, 4, 12]) {
        previous = buildWorksheet({ ...sheet, problemCount }, previous);
        const counts = kinds.map(
          (re) =>
            previous.problems.filter(
              (p) => p.type === 'word' && re.test(p.problemText)
            ).length
        );
        expect(counts.reduce((a, b) => a + b, 0)).toBe(problemCount);
        expect(Math.max(...counts) - Math.min(...counts)).toBeLessThanOrEqual(
          1
        );
        const relaid = buildWorksheet(
          { ...sheet, problemCount, layoutColumns: 3 },
          previous
        );
        expect(relaid.problems).toBe(previous.problems);
      }
    }
  );

  it.each(['frac-to-decimal', 'decimal-to-frac'] as const)(
    'keeps %s unique through growth, shrinkage and layout changes',
    (calculationPattern) => {
      const randomSpy = vi.spyOn(Math, 'random').mockReturnValue(0);
      try {
        const conversionSettings = {
          ...settings,
          grade: 4 as const,
          calculationPattern,
        };
        const previous = buildWorksheet(conversionSettings);
        const more = buildWorksheet(
          { ...conversionSettings, problemCount: 100 },
          previous
        );
        expect(more.problems.slice(0, 8)).toEqual(previous.problems);
        expect(more.problems).toHaveLength(100);
        const less = buildWorksheet(conversionSettings, more);
        const regrown = buildWorksheet(
          { ...conversionSettings, problemCount: 100, layoutColumns: 3 },
          less
        );
        expect(regrown.problems.slice(0, 8)).toEqual(previous.problems);
        const texts = regrown.problems.map((problem) =>
          problem.type === 'word' ? problem.problemText : ''
        );
        expect(new Set(texts).size).toBe(100);
        expect(regrown.generatedAt).toBe(previous.generatedAt);
        expect(previous.problems).toHaveLength(8);
      } finally {
        randomSpy.mockRestore();
      }
    }
  );

  it('preserves problems and generation date when adjusting layout and equation lines', () => {
    const previous = buildWorksheet(settings);
    const next = buildWorksheet(
      {
        ...settings,
        layoutColumns: 1,
        showEquationLine: true,
        problemOrder: 'row',
      },
      previous
    );
    expect(next.problems).toBe(previous.problems);
    expect(next.generatedAt).toBe(previous.generatedAt);
    expect(previous.settings.layoutColumns).toBe(2);
    expect(next.settings.layoutColumns).toBe(1);
  });

  it('adds only the missing problems and removes only the tail', () => {
    const previous = buildWorksheet(settings);
    const more = buildWorksheet({ ...settings, problemCount: 10 }, previous);
    expect(more.problems).toHaveLength(10);
    expect(more.problems.slice(0, 8)).toEqual(previous.problems);
    expect(previous.problems).toHaveLength(8);
    const less = buildWorksheet({ ...settings, problemCount: 3 }, more);
    expect(less.problems).toEqual(previous.problems.slice(0, 3));
  });

  it('re-sequences the ten frame sheet when the problem count changes', () => {
    const tenFrame: WorksheetSettings = {
      ...settings,
      grade: 1,
      calculationPattern: 'singapore-ten-frame-jap',
      problemCount: 18,
    };
    // 題型を表す並び（数える → 10をつくる → … → くり下がり）を取り出す
    const kinds = (data: ReturnType<typeof buildWorksheet>): string[] =>
      data.problems.map((problem) => {
        if (
          problem.type !== 'singapore' ||
          problem.diagram?.diagramType !== 'ten-frame'
        ) {
          throw new Error('expected a ten frame problem');
        }
        const { ask, frames } = problem.diagram;
        return `${ask}:${frames.length}:${problem.operation}`;
      });
    const previous = buildWorksheet(tenFrame);
    for (const count of [6, 12]) {
      const resized = buildWorksheet(
        { ...tenFrame, problemCount: count },
        previous
      );
      expect(resized.problems).toHaveLength(count);
      // 問題数が変わっても6つの題型がそろい、最後はくり下がりで終わる
      expect(new Set(kinds(resized).map((k) => k.split(':')[0]))).toEqual(
        new Set(['total', 'missing', 'remaining'])
      );
      expect(kinds(resized)[count - 1]).toBe('remaining:2:subtraction');
      expect(kinds(resized)[1]).not.toBe('remaining:2:subtraction');
    }
    const relaid = buildWorksheet({ ...tenFrame, layoutColumns: 3 }, previous);
    expect(relaid.problems).toBe(previous.problems);
  });

  it('regenerates all problems for a different material or an explicit reset', () => {
    const previous = buildWorksheet(settings);
    const next = buildWorksheet(
      { ...settings, calculationPattern: 'sub-double-digit-borrow' },
      previous
    );
    expect(
      next.problems.every((problem) => problem.operation === 'subtraction')
    ).toBe(true);
    expect(
      next.problems.some((problem) => previous.problems.includes(problem))
    ).toBe(false);
    expect(
      buildWorksheet(settings).problems.some((problem) =>
        previous.problems.includes(problem)
      )
    ).toBe(false);
  });

  it('keeps all ten tracing digits when changing the fixed layout', () => {
    const tracing = {
      ...settings,
      grade: 0 as const,
      problemType: 'number-tracing' as const,
    };
    const previous = buildWorksheet(tracing);
    expect(
      buildWorksheet({ ...tracing, problemCount: 5 }, previous).problems
    ).toBe(previous.problems);
  });
});
