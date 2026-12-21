import { describe, it, expect } from 'vitest';
import { renderHook } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { gradeLink, relatedLinks, schools, worksheetLink } from './discovery';
import { guidePages } from '../guides/content';
import { GRADES } from './grades';
import { defaultSettings } from '../stores/problemStore';
import { parseUrlSettings } from '../lib/utils/url-state';
import { buildWorksheetCatalog } from './worksheet-catalog';
import { useLastMaterial } from '../hooks/useLastMaterial';

function parse(href: string): ReturnType<typeof parseUrlSettings> {
  const url = new URL(href, 'https://example.test');
  const settings = parseUrlSettings(url.search, defaultSettings);
  expect(String(settings.grade)).toBe(url.searchParams.get('grade'));
  expect(settings.calculationPattern ?? null).toBe(
    url.searchParams.get('pattern')
  );
  expect(settings.schoolPractice?.mode ?? null).toBe(
    url.searchParams.get('practice')
  );
  expect(settings.problemCount).toBe(Number(url.searchParams.get('count')));
  return settings;
}

describe('学年・目的別の入口', () => {
  it('学年、学校、演習回を一つのリンクで開ける', () => {
    for (const grade of GRADES)
      expect(parse(gradeLink(grade)).grade).toBe(grade);
    expect(schools).toHaveLength(6);
    for (const { pattern } of schools) {
      expect(parse(worksheetLink(6, pattern))).toMatchObject({
        calculationPattern: pattern,
        schoolPractice: { mode: 'visual', round: 1 },
        problemCount: 4,
      });
    }
    expect(
      relatedLinks(5, 'word-percent-whole-jap').map(
        (l) => parse(l.href).calculationPattern
      )
    ).toEqual([
      'word-check-grade5-jap',
      'entrance-salt-water-jap',
      'entrance-challenge-azabu-jap',
    ]);
  });
  it('どの教材でも関連先の学年で開ける教材だけを案内する', () => {
    for (const material of buildWorksheetCatalog())
      for (const v of material.versions)
        for (const grade of v.grades) {
          for (const link of relatedLinks(grade, v.pattern)) {
            if (!link.href.includes('?')) continue;
            expect(parse(link.href).calculationPattern).not.toBe(v.pattern);
          }
        }
  });
  it('ガイド内のプリントへのリンクを全件復元できる', () => {
    const links = new Set<string>();
    for (const guide of guidePages()) {
      const node = document.createElement('div');
      node.innerHTML = renderToStaticMarkup(guide.content);
      for (const link of node.querySelectorAll<HTMLAnchorElement>(
        'a[href*="?grade="]'
      )) {
        if (!link.hash.startsWith('#catalog')) links.add(link.href);
      }
    }
    expect(links.size).toBeGreaterThan(300);
    for (const href of links) parse(href);
  });
  it('前回の学校と演習回を保持し、初期表示で上書きしない', () => {
    localStorage.clear();
    const first = {
      ...defaultSettings,
      calculationPattern: 'add-counting' as const,
    };
    const chosen = {
      ...defaultSettings,
      ...parse(
        worksheetLink(6, schools[0].pattern, { mode: 'second', round: 12 })
      ),
    };
    const save = renderHook(() => useLastMaterial(chosen));
    save.unmount();
    const start = renderHook(() => useLastMaterial(first));
    expect(start.result.current?.label).toContain('第12回');
    start.unmount();
    const again = renderHook(() => useLastMaterial(first));
    expect(parse(again.result.current!.href)).toMatchObject({
      schoolPractice: { mode: 'second', round: 12 },
    });
    again.unmount();
    localStorage.clear();
  });
});
