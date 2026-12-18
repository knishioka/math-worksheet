import { describe, expect, it } from 'vitest';
import type { Grade, WorksheetSettings } from '../../types';
import { getPatternLanguage } from '../../config/pattern-categories';
import { getEffectiveCounts } from '../../config/print-templates';
import { buildWorksheetCatalog } from '../../config/worksheet-catalog';
import { getSingaporeDiagramErrors } from '../utils/singapore-diagram';
import { generateProblems } from './index';
import {
  generateSingaporeBarModelJa,
  generateSingaporeNumberBondJa,
} from './singapore-problems';

const GRADES: Grade[] = [1, 2, 3, 4, 5, 6];

describe('Singapore Math 日本語版', () => {
  it.each(GRADES)('%i年の線分図は図と正答が一致する', (grade) => {
    generateSingaporeBarModelJa(grade, 200).forEach((problem) => {
      expect(problem.language).toBe('ja');
      expect(problem.unit).toBeTruthy();
      expect(problem.diagram?.diagramType).toBe('unit-bar');
      expect(
        getSingaporeDiagramErrors(problem.diagram!, problem.answer)
      ).toEqual([]);
      // 英語が混ざっていない
      expect(problem.problemText).not.toMatch(/[A-Za-z]{2,}(?<!cm)/);
    });
  });

  it.each([1, 2, 3, 4] as const)(
    '%i年のナンバーボンドは図と正答が一致する',
    (grade) => {
      generateSingaporeNumberBondJa(grade, 200).forEach((problem) => {
        expect(problem.diagram?.diagramType).toBe('number-bond');
        expect(
          getSingaporeDiagramErrors(problem.diagram!, problem.answer)
        ).toEqual([]);
      });
    }
  );

  it('5・6年のナンバーボンドは図を使わない', () => {
    generateSingaporeNumberBondJa(6, 50).forEach((problem) =>
      expect(problem.diagram).toBeUndefined()
    );
  });

  it('1・2年は漢字を使わず分かち書きにする', () => {
    generateSingaporeBarModelJa(1, 200).forEach((problem) => {
      // 品物の「ビー玉」「本」は数え方として残る
      const text = problem.problemText.replace(/ビー玉|本/g, '');
      expect(text).not.toMatch(/[\u4e00-\u9fff]/);
      expect(text).toContain(' ');
    });
  });

  it('学年ごとにすべての題型を出す', () => {
    const lower = generateSingaporeBarModelJa(2, 300).map((p) => p.problemText);
    expect(lower.some((t) => t.includes('ぜんぶで'))).toBe(true);
    expect(lower.some((t) => t.includes('あかでない'))).toBe(true);
    expect(lower.some((t) => t.includes('おおく もっていますか'))).toBe(true);
    expect(
      lower.some(
        (t) => t.includes('なん') && t.includes('おおく もっています。')
      )
    ).toBe(true);

    const middle = generateSingaporeBarModelJa(4, 300).map(
      (p) => p.problemText
    );
    expect(middle.some((t) => t.includes('倍'))).toBe(true);
    expect(middle.some((t) => t.includes('リボン'))).toBe(true);
    expect(middle.some((t) => t.includes('友だちにあげました'))).toBe(true);

    const upper = generateSingaporeBarModelJa(6, 300).map((p) => p.problemText);
    expect(upper.some((t) => t.includes('比は'))).toBe(true);
    expect(upper.some((t) => t.includes('同じになりました'))).toBe(true);
    expect(upper.some((t) => t.includes('残りの'))).toBe(true);
  });

  it('2人の名前は同じにならない', () => {
    generateSingaporeBarModelJa(5, 300).forEach((problem) => {
      const names = [...problem.problemText.matchAll(/(\S+?)さん/g)].map(
        (m) => m[1]
      );
      if (names.length >= 2) expect(names[0]).not.toBe(names[1]);
    });
  });

  it('日本語の教材として登録され、文章の長さに合わせた問題数の上限を使う', () => {
    expect(getPatternLanguage('singapore-bar-model-jap')).toBe('ja');
    // 3・4年とナンバーボンドは英語版と同じ数で収まる
    expect(
      getEffectiveCounts('singapore', 'singapore-bar-model-jap', 4).maxCounts
    ).toEqual(
      getEffectiveCounts('singapore', 'singapore-bar-model', 4).maxCounts
    );
    expect(
      getEffectiveCounts('singapore', 'singapore-number-bond-jap', 2).maxCounts
    ).toEqual(
      getEffectiveCounts('singapore', 'singapore-number-bond', 2).maxCounts
    );
    // 1・2年は文章に数をすべて書くため少なくする
    expect(
      getEffectiveCounts('singapore', 'singapore-bar-model-jap', 1).maxCounts
    ).toEqual({ 1: 5, 2: 8, 3: 12 });
  });

  it.each(['singapore-bar-model-jap', 'singapore-number-bond-jap'] as const)(
    '%s を generateProblems から作れる',
    (calculationPattern) => {
      const settings: WorksheetSettings = {
        grade: 3,
        problemType: 'basic',
        operation: 'addition',
        problemCount: 6,
        layoutColumns: 2,
        calculationPattern,
      };
      const problems = generateProblems(settings);
      expect(problems).toHaveLength(6);
      expect(problems.every((p) => p.type === 'singapore')).toBe(true);
    }
  );

  it('教材一覧では英語版と日本語版を1つの教材にまとめる', () => {
    const singapore = buildWorksheetCatalog().filter(
      (m) => m.category === 'singapore'
    );
    expect(singapore).toHaveLength(6);
    singapore.forEach((material) => {
      expect(material.versions.map((v) => v.language).sort()).toEqual([
        'en',
        'ja',
      ]);
      // 線分図とナンバーボンドは全学年、ほかの図は使う学年だけ
      const limited = {
        'singapore-ten-frame': [1],
        'singapore-place-value': [2, 3, 4],
        'singapore-area-model': [3, 4, 5],
        'singapore-number-line': [1, 2, 3],
      };
      material.versions.forEach((v) => {
        const id = v.pattern?.replace(/-jap$/, '') as keyof typeof limited;
        expect(v.grades).toEqual(limited[id] ?? [1, 2, 3, 4, 5, 6]);
      });
    });
  });
});
