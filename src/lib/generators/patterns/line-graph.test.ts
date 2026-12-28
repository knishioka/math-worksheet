import { expect, it } from 'vitest';
import { generateLineGraphs } from './line-graph';
import { buildWorksheet } from '../worksheet';
import { parseUrlSettings, settingsToUrlParams } from '../../utils/url-state';

it.each([4, 6, 8, 10])('折れ線の点と問題文から%d問を解き直す', (count) => {
  const steps = new Set<number>();
  for (let seed = 0; seed < 60; seed++) {
    const problems = generateLineGraphs(count, seed);
    const sheetSteps = new Set<number>();
    const counts = [0, 0, 0, 0];
    for (const {
      problemText: text,
      dataDisplay: data,
      answer,
      unit,
      solutionSteps,
    } of problems) {
      if (data?.kind !== 'line') throw new Error('折れ線がありません');
      const { entries, step } = data;
      steps.add(step);
      sheetSteps.add(step);
      expect(entries).toHaveLength(5);
      for (const e of entries)
        expect([1, 2, 3, 4, 5].includes(e.value / step)).toBe(true);
      const changes = entries
        .slice(1)
        .map((e, i) => e.value - entries[i].value);
      expect(changes).not.toContain(0);
      const max = Math.max(...changes.map(Math.abs));
      const biggest = changes.map((d) => Math.abs(d) === max);
      expect(biggest.filter(Boolean)).toHaveLength(1);
      const times = text.match(/\d+時/g) ?? [];
      let points = times.map((t) => entries.find((e) => e.label === t)!);
      if (text.endsWith('水の深さは？')) {
        counts[0]++;
        expect(points).toHaveLength(1);
        expect(answer).toBe(points[0].value);
        expect(unit).toBe('cm');
      } else if (text.endsWith('深さの差は？')) {
        counts[1]++;
        expect(points).toHaveLength(2);
        expect(answer).toBe(Math.abs(points[0].value - points[1].value));
        expect(unit).toBe('cm');
      } else {
        const largest = text === '深さの変化が一番大きい1時間は？';
        if (!largest) expect(text).toMatch(/^水が(増えた|減った)1時間は？$/);
        counts[largest ? 2 : 3]++;
        const matches = largest
          ? biggest
          : changes.map((d) => (text.includes('増えた') ? d > 0 : d < 0));
        expect(matches.filter(Boolean)).toHaveLength(1);
        const i = matches.indexOf(true);
        points = entries.slice(i, i + 2);
        expect(answer).toBe(points.map((p) => p.label).join('〜'));
        expect(unit).toBeUndefined();
      }
      expect(solutionSteps).toEqual([
        points.map((p) => p.label + ' ' + p.value + 'cm').join(' → '),
      ]);
    }
    expect(sheetSteps.size).toBe(1);
    expect(Math.max(...counts) - Math.min(...counts)).toBeLessThanOrEqual(1);
  }
  expect(steps).toEqual(new Set([1, 2, 5]));
});

it('共有URLと問題数の変更で用紙を再現する', () => {
  const sheet = buildWorksheet({
    grade: 4,
    problemType: 'basic',
    operation: 'addition',
    calculationPattern: 'data-line-graph-jap',
    layoutColumns: 3,
    problemCount: 6,
  });
  const saved = parseUrlSettings(
    settingsToUrlParams(sheet.settings),
    sheet.settings
  );
  expect(saved.graphSeed).toBeDefined();
  expect(
    buildWorksheet({ ...sheet.settings, graphSeed: undefined, ...saved })
      .problems
  ).toEqual(sheet.problems);
  const changed = buildWorksheet({ ...sheet.settings, problemCount: 8 }, sheet);
  expect(changed.problems).toEqual(generateLineGraphs(8, saved.graphSeed));
});
