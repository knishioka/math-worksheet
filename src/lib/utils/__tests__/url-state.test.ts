import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  parseUrlSettings,
  settingsToUrlParams,
  syncUrlFromSettings,
} from '../url-state';
import type { WorksheetSettings } from '../../../types';

const defaults: WorksheetSettings = {
  grade: 1,
  problemType: 'basic',
  operation: 'addition',
  problemCount: 30,
  layoutColumns: 3,
};

describe('parseUrlSettings', () => {
  it('restores mixed worksheets and reserves writing space when equation lines are requested', () => {
    const mixed = '?type=basic&grade=6&pattern=word-en&cols=2&count=12';
    expect(parseUrlSettings(mixed, defaults)).toMatchObject({
      calculationPattern: 'word-en',
      problemCount: 12,
    });
    expect(parseUrlSettings(mixed + '&eq=1', defaults)).toMatchObject({
      showEquationLine: true,
      problemCount: 8,
    });
    const topic = '?type=basic&pattern=word-unit-percent-en&cols=2&count=12';
    expect(parseUrlSettings(topic + '&grade=5', defaults)).toMatchObject({
      calculationPattern: 'word-unit-percent-en',
      problemCount: 12,
    });
    expect(
      parseUrlSettings(topic + '&grade=1', defaults).calculationPattern
    ).toBeUndefined();
  });
  it.each(['frac-to-decimal', 'decimal-to-frac'] as const)(
    'round-trips %s with the conversion layout counts',
    (calculationPattern) => {
      for (const grade of [4, 5] as const) {
        for (const layoutColumns of [1, 2, 3] as const) {
          const settings: WorksheetSettings = {
            ...defaults,
            grade,
            calculationPattern,
            layoutColumns,
            problemCount: 6,
          };
          const restored = parseUrlSettings(
            `?${settingsToUrlParams(settings)}`,
            defaults
          );
          expect(restored).toMatchObject({
            grade,
            calculationPattern,
            layoutColumns,
            problemCount: 6,
          });
        }
      }
    }
  );

  it('restores the problem order and ignores unknown orders', () => {
    expect(parseUrlSettings('?order=row', defaults).problemOrder).toBe('row');
    expect(parseUrlSettings('?order=column', defaults).problemOrder).toBe(
      'column'
    );
    expect(
      parseUrlSettings('?order=random', defaults).problemOrder
    ).toBeUndefined();
    const query = settingsToUrlParams({ ...defaults, problemOrder: 'row' });
    expect(parseUrlSettings(`?${query}`, defaults).problemOrder).toBe('row');
  });
  it('returns empty object when no URL params', () => {
    expect(parseUrlSettings('', defaults)).toEqual({});
  });

  it('parses valid grade', () => {
    const result = parseUrlSettings('?grade=4', defaults);
    expect(result.grade).toBe(4);
  });

  it('falls back to default for invalid grade', () => {
    const result = parseUrlSettings('?grade=99', defaults);
    expect(result.grade).toBe(1);
  });

  it('falls back to default for non-numeric grade', () => {
    const result = parseUrlSettings('?grade=abc', defaults);
    expect(result.grade).toBe(1);
  });

  it('parses valid problemType', () => {
    const result = parseUrlSettings('?type=fraction', defaults);
    expect(result.problemType).toBe('fraction');
  });

  it('falls back to default for invalid problemType', () => {
    const result = parseUrlSettings('?type=invalid', defaults);
    expect(result.problemType).toBe('basic');
  });

  it('parses valid calculationPattern', () => {
    const result = parseUrlSettings('?pattern=add-single-digit', defaults);
    expect(result.calculationPattern).toBe('add-single-digit');
    expect(result.operation).toBe('addition');
  });

  it('derives operation from pattern', () => {
    const result = parseUrlSettings('?pattern=sub-single-digit', defaults);
    expect(result.operation).toBe('subtraction');
  });

  it('ignores invalid calculationPattern', () => {
    const result = parseUrlSettings('?pattern=does-not-exist', defaults);
    expect(result.calculationPattern).toBeUndefined();
    expect(result.operation).toBeUndefined();
  });

  it('parses valid layoutColumns', () => {
    const result = parseUrlSettings('?cols=2', defaults);
    expect(result.layoutColumns).toBe(2);
  });

  it('falls back to default for invalid layoutColumns', () => {
    const result = parseUrlSettings('?cols=5', defaults);
    expect(result.layoutColumns).toBe(3);
  });

  it('parses valid problemCount', () => {
    const result = parseUrlSettings('?count=15', defaults);
    expect(result.problemCount).toBe(15);
  });

  it('clamps problemCount to max for problem type', () => {
    // hissan with 1 column has maxCounts[1] = 4
    const result = parseUrlSettings('?type=hissan&cols=1&count=99', defaults);
    expect(result.problemCount).toBe(4);
  });

  it('ignores non-positive count', () => {
    const result = parseUrlSettings('?count=0', defaults);
    expect(result.problemCount).toBeUndefined();
  });

  it('ignores non-numeric count', () => {
    const result = parseUrlSettings('?count=abc', defaults);
    expect(result.problemCount).toBeUndefined();
  });

  it('parses all params together', () => {
    const result = parseUrlSettings(
      '?grade=1&type=basic&pattern=add-single-digit&cols=2&count=10',
      defaults
    );
    expect(result.grade).toBe(1);
    expect(result.problemType).toBe('basic');
    expect(result.calculationPattern).toBe('add-single-digit');
    expect(result.operation).toBe('addition');
    expect(result.layoutColumns).toBe(2);
    expect(result.problemCount).toBe(10);
  });

  it('ignores a pattern that the grade does not offer', () => {
    // 10のわくは1年生だけの教材
    expect(
      parseUrlSettings('?grade=2&pattern=singapore-ten-frame', defaults)
        .calculationPattern
    ).toBeUndefined();
    expect(
      parseUrlSettings('?grade=1&pattern=singapore-ten-frame-jap', defaults)
        .calculationPattern
    ).toBe('singapore-ten-frame-jap');
  });

  it('parses equation line flag for word problem settings', () => {
    const result = parseUrlSettings('?type=word&eq=1', defaults);
    expect(result.showEquationLine).toBe(true);
  });

  it('ignores equation line flag for non-word problem settings', () => {
    const result = parseUrlSettings('?type=basic&eq=1', defaults);
    expect(result.showEquationLine).toBeUndefined();
  });
});

describe('settingsToUrlParams', () => {
  it('serializes settings to URL params', () => {
    const params = settingsToUrlParams(defaults);
    expect(params).toContain('grade=1');
    expect(params).toContain('type=basic');
    expect(params).toContain('cols=3');
    expect(params).toContain('count=30');
    expect(params).not.toContain('pattern=');
  });

  it('includes calculationPattern when present', () => {
    const settings: WorksheetSettings = {
      ...defaults,
      calculationPattern: 'add-single-digit',
    };
    const params = settingsToUrlParams(settings);
    expect(params).toContain('pattern=add-single-digit');
  });

  it('does not include operation in URL', () => {
    const params = settingsToUrlParams(defaults);
    expect(params).not.toContain('operation=');
  });

  it('serializes equation line flag only for word problem settings', () => {
    const wordParams = settingsToUrlParams({
      ...defaults,
      problemType: 'word',
      showEquationLine: true,
    });
    expect(wordParams).toContain('eq=1');

    const basicParams = settingsToUrlParams({
      ...defaults,
      showEquationLine: true,
    });
    expect(basicParams).not.toContain('eq=');
  });
});

describe('syncUrlFromSettings', () => {
  const originalReplaceState = window.history.replaceState;

  beforeEach(() => {
    window.history.replaceState = vi.fn();
  });

  afterEach(() => {
    window.history.replaceState = originalReplaceState;
  });

  it('calls history.replaceState with correct URL', () => {
    syncUrlFromSettings(defaults);
    expect(window.history.replaceState).toHaveBeenCalledWith(
      null,
      '',
      expect.stringContaining('?grade=1')
    );
  });
});
