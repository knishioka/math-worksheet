import { describe, expect, it } from 'vitest';
import type {
  AreaModelDiagram,
  Grade,
  NumberLineDiagram,
  PlaceValueDiagram,
  SingaporeProblem,
} from '../../types';
import { LEARNING_PATHS } from '../../config/learning-paths';
import { PATTERNS_BY_GRADE } from '../../types/calculation-patterns';
import { getSingaporeDiagramErrors } from '../utils/singapore-diagram';
import {
  generateSingaporeAreaModel,
  generateSingaporeAreaModelJa,
} from './singapore-area-model';
import {
  generateSingaporeNumberLine,
  generateSingaporeNumberLineJa,
} from './singapore-number-line';
import {
  generateSingaporePlaceValue,
  generateSingaporePlaceValueJa,
} from './singapore-place-value';

type Generate = (grade: Grade, count: number) => SingaporeProblem[];

const MATERIALS: {
  id: string;
  grades: Grade[];
  en: Generate;
  ja: Generate;
}[] = [
  {
    id: 'singapore-place-value',
    grades: [2, 3, 4],
    en: generateSingaporePlaceValue,
    ja: generateSingaporePlaceValueJa,
  },
  {
    id: 'singapore-area-model',
    grades: [3, 4, 5],
    en: generateSingaporeAreaModel,
    ja: generateSingaporeAreaModelJa,
  },
  {
    id: 'singapore-number-line',
    grades: [1, 2, 3],
    en: generateSingaporeNumberLine,
    ja: generateSingaporeNumberLineJa,
  },
];

/** 「45 + 27」「36×4」のように問題文の先頭にある式を計算する */
function evaluate(problemText: string): number | undefined {
  const match = /^([\d.]+) ?([+−×]) ?([\d.]+)/.exec(problemText);
  if (!match) return undefined;
  const [, a, sign, b] = match;
  const x = Number(a);
  const y = Number(b);
  const value = sign === '+' ? x + y : sign === '−' ? x - y : x * y;
  return Number(value.toFixed(4));
}

describe.each(MATERIALS)('$id', ({ id, grades, en, ja }) => {
  it('対象学年の教材一覧だけに日英の両方がある', () => {
    for (const grade of [1, 2, 3, 4, 5, 6] as const) {
      const listed = PATTERNS_BY_GRADE[grade].filter((p) => p.startsWith(id));
      expect(listed).toEqual(grades.includes(grade) ? [id, `${id}-jap`] : []);
    }
  });

  it.each(grades)('%i年: 図と正答が一致し、問題文の式の答えになる', (grade) => {
    for (const problem of [...en(grade, 300), ...ja(grade, 300)]) {
      expect(
        getSingaporeDiagramErrors(problem.diagram!, problem.answer)
      ).toEqual([]);
      const asksPart =
        problem.diagram?.diagramType === 'area-model' &&
        problem.diagram.ask !== 'total';
      const value = evaluate(problem.problemText);
      if (value !== undefined && !asksPart) expect(problem.answer).toBe(value);
    }
  });

  it.each(grades)('%i年: 1枚の中で同じ問題をくり返さない', (grade) => {
    for (let run = 0; run < 20; run++) {
      const sheet = ja(grade, 10).map((p) => JSON.stringify(p.diagram));
      expect(new Set(sheet).size).toBe(sheet.length);
    }
  });

  it('日本語版に英単語が混ざらず、1・2年は漢字を使わない', () => {
    for (const grade of grades) {
      for (const { language, problemText } of ja(grade, 100)) {
        expect(language).toBe('ja');
        expect(problemText).not.toMatch(/[A-Za-z]/);
        if (grade <= 2) expect(problemText).not.toMatch(/[\u4e00-\u9fff]/);
      }
    }
  });
});

describe('学習の道すじ', () => {
  it('先頭の教材は学年を選んだときの初期値になるため、図の教材にしない', () => {
    for (const stages of Object.values(LEARNING_PATHS)) {
      expect(stages[0].patterns[0]).not.toMatch(/^singapore-/);
    }
  });
});

describe('位取りの円ばんの題型', () => {
  const diagrams = (grade: Grade, index: number): PlaceValueDiagram[] =>
    Array.from(
      { length: 100 },
      () =>
        generateSingaporePlaceValueJa(grade, 5)[index]
          .diagram as PlaceValueDiagram
    );

  it('くり上がりは1つの位だけが10こ以上になる', () => {
    for (const { columns } of [...diagrams(2, 3), ...diagrams(4, 3)]) {
      const sums = columns.map((c) => c.filled + (c.added ?? 0));
      expect(sums.filter((n) => n >= 10)).toHaveLength(1);
      // くり上がりを足しても、上の位は9を超えない
      const index = sums.findIndex((n) => n >= 10);
      expect(sums[index - 1] + 1).toBeLessThanOrEqual(9);
    }
  });

  it('くり下がりは上の位を1つくずし、下の位に10こ増やして引く', () => {
    for (const { columns } of [...diagrams(3, 2), ...diagrams(4, 4)]) {
      const index = columns.findIndex((c) => c.traded);
      expect(columns.filter((c) => c.traded)).toHaveLength(1);
      const lower = columns[index + 1];
      expect(lower.filled).toBeGreaterThanOrEqual(10);
      // くずす前の数では足りない
      expect(lower.crossed).toBeGreaterThan(lower.filled - 10);
    }
  });

  it('4年は小数を誤差なく表す', () => {
    for (const { answer } of generateSingaporePlaceValue(4, 300)) {
      expect(String(answer)).toMatch(/^\d+(\.\d{1,2})?$/);
    }
  });
});

describe('面積図の題型', () => {
  it('5年の小数どうしの積は小数第2位までになる', () => {
    const problems = generateSingaporeAreaModel(5, 400).slice(200);
    for (const { diagram, answer } of problems) {
      expect((diagram as AreaModelDiagram).rows[1]).toBeLessThan(1);
      expect(String(answer)).toMatch(/^\d+(\.\d{1,2})?$/);
    }
  });
});

describe('数直線の題型', () => {
  const diagramsOf = (grade: Grade): NumberLineDiagram[] =>
    generateSingaporeNumberLineJa(grade, 400).map(
      (p) => p.diagram as NumberLineDiagram
    );

  it('1年のくり上がり・くり下がりは10で区切る', () => {
    const jumps = diagramsOf(1)
      .slice(240)
      .map((d) => d.jumps ?? []);
    for (const [first, second] of jumps) {
      expect(first.to).toBe(10);
      expect(second.from).toBe(10);
      // とぶ数の文字が重ならないだけの長さがある
      expect(Math.abs(second.to - first.from)).toBeGreaterThanOrEqual(4);
    }
  });

  it('2年は100、3年は1000を超えず、0にもならない', () => {
    for (const [grade, limit] of [
      [2, 100],
      [3, 1000],
    ] as const) {
      for (const { scale, marks } of diagramsOf(grade)) {
        if (scale) continue;
        for (const { value } of marks) {
          expect(value).toBeGreaterThan(0);
          expect(value).toBeLessThan(limit);
        }
      }
    }
  });

  it('分数は約分できないものだけを出し、文字列で答える', () => {
    const fractions = generateSingaporeNumberLine(3, 400)
      .filter((p) => (p.diagram as NumberLineDiagram).fraction)
      .map((p) => p.answer);
    expect(fractions.length).toBeGreaterThan(50);
    for (const answer of fractions) {
      expect(answer).toMatch(/^\d\/\d$/);
      expect(['2/4', '2/6', '3/6', '4/6', '2/8', '4/8', '6/8']).not.toContain(
        answer
      );
    }
  });
});
