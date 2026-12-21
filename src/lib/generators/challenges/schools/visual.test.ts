import { describe, it, expect } from 'vitest';
import {
  SCHOOL_SKILLS,
  ROUND_LIMITS,
} from '../../../../config/school-practice';
import type { SchoolTopic } from '../../../../config/entrance-challenges';
import type { EntranceExamProblem } from '../../entrance-exam';
import { generateSchoolPractice } from '..';

// 解答・解説に頼らず、印刷される条件で候補を絞る。
function solve({ problemText: s, figure: f }: EntranceExamProblem): number[] {
  if (!f) {
    const match = s.match(/^\((□|\d+) \+ (\d+)\) × (□|\d+) − (\d+) = (\d+)/);
    if (!match) throw new Error(s);
    const [, x, offset, k, sub, result] = match;
    return Array.from(
      { length: Number(result) + Number(sub) },
      (_, i) => i + 1
    ).filter(
      (n) =>
        ((x === '□' ? n : Number(x)) + Number(offset)) *
          (k === '□' ? n : Number(k)) -
          Number(sub) ===
        Number(result)
    );
  }
  switch (f.kind) {
    case 'notch': {
      const removed = /切り取った|removed/.test(s);
      let area = 0;
      for (let x = 0; x < f.width; x++)
        for (let y = 0; y < f.height; y++)
          if ((x >= f.top && y >= f.right) === removed) area++;
      return [area];
    }
    case 'tower-grid': {
      const fill = /そろえる|level all/.test(s);
      const tallest = Math.max(...f.rows.flat());
      let count = 0;
      for (const [i, row] of f.rows.entries())
        for (const [j, h] of row.entries())
          for (let z = 1; z <= tallest; z++) {
            if (fill) {
              if (z > h) count++;
              continue;
            }
            if (z > h) continue;
            if (z === h) count++;
            for (const [a, b] of [
              [i - 1, j],
              [i + 1, j],
              [i, j - 1],
              [i, j + 1],
            ])
              if ((f.rows[a]?.[b] ?? 0) < z) count++;
          }
      return [count];
    }
    case 'weighing': {
      const [[a, b, t], [c, d, u], [m, n, value]] = f.rows;
      expect(value).toBeNull();
      if (!t || !u || a * d === b * c)
        throw new Error('Insufficient weight data');
      const answers = [];
      for (let x = 1; x < t; x++)
        for (let y = 1; y < t; y++)
          if (a * x + b * y === t && c * x + d * y === u)
            answers.push(m * x + n * y);
      return answers;
    }
    case 'route-grid': {
      const avoid = /通らない|avoid/.test(s);
      function walk(x: number, y: number, passed: boolean): number {
        if (x === width && y === height) return Number(passed !== avoid);
        const hit = passed || (x === px && y === py);
        return (
          (x < width ? walk(x + 1, y, hit) : 0) +
          (y < height ? walk(x, y + 1, hit) : 0)
        );
      }
      const { width, height, x: px, y: py } = f;
      return [walk(0, 0, false)];
    }
    case 'depth-graph': {
      const target = Number(s.match(/\d+/)?.[0]);
      const inverse = /水深が|At what minute/.test(s);
      const answers = [];
      for (let t = 0; t <= f.lastMinute; t++) {
        const [start, depth, end, last] =
          t <= f.firstMinute
            ? [0, 0, f.firstMinute, f.firstDepth]
            : [f.firstMinute, f.firstDepth, f.lastMinute, f.lastDepth];
        for (let h = 0; h <= f.lastDepth; h++)
          if (
            (inverse ? h : t) === target &&
            (h - depth) * (end - start) === (last - depth) * (t - start)
          )
            answers.push(inverse ? t : h);
      }
      return answers;
    }
    default:
      throw new Error(f.kind);
  }
}

const kind = (p: EntranceExamProblem): string => p.figure?.kind ?? 'equation';
const signature = (p: EntranceExamProblem): string =>
  JSON.stringify([p.problemText, p.figure]);
describe('学校別の図・表・式', () => {
  it('全576問を日英の出題条件から検算し、重複・配分・短い用紙での出題順を確認する', () => {
    const seen = new Set<string>();
    const translated = new Set<string>();
    for (const topic of Object.keys(SCHOOL_SKILLS) as SchoolTopic[]) {
      const counts = new Map<string, number>();
      const pair = new Set<string>();
      const directions = new Map<string, number>();
      for (let round = 1; round <= ROUND_LIMITS.visual; round++) {
        const setting = { mode: 'visual', round } as const;
        const ja = generateSchoolPractice(topic, false, setting, 4);
        const en = generateSchoolPractice(topic, true, setting, 4);
        expect(new Set(ja.map(kind)).size).toBe(4);
        expect(
          generateSchoolPractice(topic, false, setting, 2).map(signature)
        ).toEqual(ja.slice(0, 2).map(signature));
        for (const [i, p] of ja.entries()) {
          const other = en[i];
          expect(other.figure).toEqual(p.figure);
          expect(other.answer).toBe(p.answer);
          expect(other.problemText).not.toMatch(/[ぁ-んァ-ン一-龠]/);
          for (const q of [p, other]) {
            expect(solve(q), signature(q)).toEqual([q.answer]);
            expect(q.solutionSteps?.slice(-1)[0]).toContain(String(q.answer));
          }
          seen.add(signature(p));
          translated.add(signature(other));
          const k = kind(p);
          pair.add(k);
          counts.set(k, (counts.get(k) ?? 0) + 1);
          const reverse =
            /切り取った|通らない|そろえる|水深が|× □/.test(p.problemText) ||
            (p.figure?.kind === 'weighing' && p.figure.rows[2][0] === 3);
          if (reverse) directions.set(k, (directions.get(k) ?? 0) + 1);
        }
        if (round % 2 === 0) {
          expect(pair.size).toBe(6);
          pair.clear();
        }
      }
      expect([...counts.values()].sort()).toEqual([12, 12, 12, 12, 24, 24]);
      for (const [k, n] of counts) expect(directions.get(k)).toBe(n / 2);
    }
    expect(seen.size).toBe(576);
    expect(translated.size).toBe(576);
  });
});
