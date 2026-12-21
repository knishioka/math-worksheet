import { describe, expect, it } from 'vitest';
import type { SchoolTopic } from '../../../../config/entrance-challenges';
import {
  advancePractice,
  schoolTopic,
  ROUND_LIMITS,
} from '../../../../config/school-practice';
import {
  defaultSettings,
  useProblemStore,
} from '../../../../stores/problemStore';
import {
  parseUrlSettings,
  settingsToUrlParams,
} from '../../../utils/url-state';
import { buildWorksheet } from '../../worksheet';
import { generateSchoolPractice } from '..';
import { generateEntranceExamProblems } from '../../entrance-exam';

// 文面の条件を読み、生成器と独立に別解・全探索で採点する。
type Solver = (s: string, en: boolean) => number;
const numbers = (s: string): number[] => (s.match(/\d+/g) ?? []).map(Number);
function only(candidates: number[]): number {
  if (candidates.length !== 1)
    throw new Error('Expected one solution. Found ' + candidates.join(','));
  return candidates[0];
}
const solvers: Record<SchoolTopic, [Solver, Solver]> = {
  'challenge-kaisei': [
    (s, en): number => {
      const [lo, hi, m, n] = numbers(en ? s : s.replace('1枚', ''));
      let count = 0;
      for (let i = lo; i <= hi; i++)
        if (
          Number(i % m === 0) + Number(i % n === 0) ===
          (/印のない|no mark/.test(s) ? 0 : 1)
        )
          count++;
      return count;
    },
    (s): number => {
      const [length, width, left] = numbers(s);
      const total = numbers(s).slice(-1)[0];
      const right = (2 * total) / (length * width) - left;
      const mid = (left + right) / 2;
      let below = 0;
      for (let i = 0; i < length; i++)
        below +=
          width * Math.min(mid, left + ((i + 0.5) * (right - left)) / length);
      return (
        Math.round((/下の|lower/.test(s) ? below : total - below) * 100) / 100
      );
    },
  ],
  'challenge-azabu': [
    (s, en): number => {
      const [k, ...rest] = numbers(
        en ? s.replace('one item', '') : s.replace('3回', '').replace('1個', '')
      );
      if (rest.length === 1) {
        let n = rest[0],
          lost = 0;
        for (let i = 0; i < 3; i++) {
          lost += n % k;
          n = Math.floor(n / k);
        }
        return lost;
      }
      const solutions = [];
      for (let n = 1; n < (rest[3] + 1) * k ** 3; n++) {
        let groups = n;
        if (
          rest.slice(0, 3).every((r) => {
            const match = groups % k === r;
            groups = Math.floor(groups / k);
            return match;
          }) &&
          groups === rest[3]
        )
          solutions.push(n);
      }
      return only(solutions);
    },
    (s, en): number => {
      const ns = numbers(s);
      const [x, p] = en ? ns : [ns[1], ns[0]];
      const reverse = /もともと|original salt/.test(s);
      const [y, q] = en || reverse ? ns.slice(2) : [ns[3], ns[2]];
      const solutions = [];
      for (let i = 0; i <= (reverse ? 100 : x + y); i++) {
        const concentration = reverse ? i : q,
          loss = reverse ? q : i;
        if (x * p + y * concentration === 10 * (x + y - loss))
          solutions.push(i);
      }
      return only(solutions);
    },
  ],
  'challenge-musashi': [
    (s): number => {
      const [ab, bc, cd, side] = numbers(s);
      const height = /距離|How far/.test(s);
      const solutions = [];
      for (let other = 1; other <= 60; other++) {
        const w = height ? other : side,
          h = height ? side : other;
        const y = (2 * ab) / w,
          x = w - (2 * bc) / h;
        if (
          x > 0 &&
          x < w &&
          y > 0 &&
          y < h &&
          Math.abs((h - y) * w - 2 * cd) < 1e-9
        )
          solutions.push(height ? x : (h * x) / 2);
      }
      return only(solutions);
    },
    (s, en): number => {
      const [one, two, t, given] = numbers(en ? s : s.replace(/[12]台/g, ''));
      const inverse = /何分|How many minutes/.test(s);
      const solutions = [];
      for (let a = 1; a < one; a++)
        for (let b = 1; b < one; b++)
          if (a + b === one && 2 * a + b === two) {
            for (let time = 1; time < 100; time++) {
              const total = t * a + time * 2 * b;
              if (inverse ? total === given : time === given)
                solutions.push(inverse ? time : total);
            }
          }
      return only(solutions);
    },
  ],
  'challenge-nada': [
    (s): number => {
      const [gap, total, max] = numbers(s).slice(-3);
      const matches = [];
      for (let i = 100; i < 1000; i++) {
        const [x, y, z] = [...String(i)].map(Number);
        if (
          z !== 0 &&
          y <= max &&
          x + y + z === total &&
          i - Number([...String(i)].reverse().join('')) === gap
        )
          matches.push(i);
      }
      return /最大|largest/.test(s) ? Math.max(...matches) : matches.length;
    },
    (s): number => {
      const dims = numbers(s);
      const crossings = new Set<number>();
      for (const length of dims)
        for (let i = 1; i < length; i++) crossings.add(i / length);
      return /通らない小|miss/.test(s)
        ? dims.reduce((p, x) => p * x) - 1 - crossings.size
        : 1 + crossings.size;
    },
  ],
  'challenge-oin': [
    (s, en): number => {
      const parts = numbers(s.replace(/1本/g, ''));
      const [price, n, extra, flat] = en
        ? parts
        : [parts[1], parts[0], parts[2], parts[3]];
      const first = /A店の方|smallest/.test(s);
      const options = [];
      for (let i = 1; i <= 100; i++) {
        const cost = Math.min(n, i) * price + Math.max(0, i - n) * extra;
        if (first ? cost < flat * i : cost > flat * i) options.push(i);
      }
      return first ? Math.min(...options) : Math.max(...options);
    },
    (s): number => {
      const [input, fill, out, drain, given] = numbers(s);
      let amount = 0;
      const when = /初めて|first holds/.test(s);
      for (let t = 1; t < 100; t++) {
        amount += (t - 1) % (fill + drain) < fill ? input : -out;
        if (when ? amount === given : t === given) return when ? t : amount;
      }
      throw new Error(s);
    },
  ],
  'challenge-shibumaku': [
    (s, en): number => {
      const [rate, x, y, slow] = numbers(s);
      const [depth, fast] = en ? [y, x] : [x, y];
      const solutions = [];
      for (let area = 1; area <= rate; area++)
        if ((rate / slow - area) * fast === rate)
          solutions.push(/底面積|base area/.test(s) ? area : area * depth);
      return only(solutions);
    },
    (s, en): number => {
      const [, max, arg] = numbers(en ? s : s.replace('3桁', ''));
      const options = [];
      for (let i = 100; i <= 998; i += 2) {
        const ds = [...String(i)].map(Number);
        if (Math.max(...ds) <= max && new Set(ds).size === 3) options.push(i);
      }
      return /は何番目|What is the position/.test(s)
        ? options.indexOf(arg) + 1
        : options[arg - 1];
    },
  ],
};

describe('学校別の反復演習', () => {
  for (const topic of Object.keys(solvers) as SchoolTopic[]) {
    for (const en of [false, true]) {
      it(`${topic} ${en ? 'en' : 'ja'} 追加1024問を独立検算し、全回の配分を確認する`, () => {
        const all = new Set<string>();
        const first = new Set<string>();
        for (const [index, mode] of (['first', 'second'] as const).entries()) {
          for (let round = 1; round <= 128; round++) {
            for (const p of generateSchoolPractice(
              topic,
              en,
              { mode, round },
              4
            )) {
              const s = p.problemText;
              expect(solvers[topic][index](s, en), s).toBe(p.answer);
              expect(p.solutionSteps).toHaveLength(3);
              expect(p.solutionSteps?.[2]).toContain(String(p.answer));
              expect(p.solutionSteps?.join(' ')).not.toMatch(
                /NaN|undefined|Infinity/
              );
              all.add(s);
              if (index === 0) first.add(s);
            }
          }
        }
        expect(all.size).toBe(1024);
        for (const mode of ['pair', 'check'] as const) {
          const seen = new Set<string>();
          const original = new Set(
            generateEntranceExamProblems(
              `entrance-${topic}-${en ? 'en' : 'jap'}`,
              48
            ).map((p) => p.problemText)
          );
          for (let round = 1; round <= ROUND_LIMITS[mode]; round++) {
            const sheet = generateSchoolPractice(topic, en, { mode, round }, 4);
            const fresh = sheet.filter((p) => all.has(p.problemText)).length;
            expect(fresh).toBe(mode === 'check' ? 2 : 4);
            expect(sheet.filter((p) => first.has(p.problemText))).toHaveLength(
              fresh / 2
            );
            const short = generateSchoolPractice(topic, en, { mode, round }, 2);
            expect(short.map((p) => p.problemText)).toEqual(
              sheet.slice(0, 2).map((p) => p.problemText)
            );
            expect(
              short.filter((p) =>
                (mode === 'pair' ? first : all).has(p.problemText)
              )
            ).toHaveLength(1);
            for (const p of sheet) {
              if (!all.has(p.problemText))
                expect(original.has(p.problemText)).toBe(true);
              seen.add(p.problemText);
            }
          }
          expect(seen.size).toBe(4 * ROUND_LIMITS[mode]);
        }
      });
    }
  }
  it.each(['check', 'visual'] as const)(
    '%sの共有した回を再現し、レイアウト変更では維持、20枚印刷では順送りにする',
    (mode) => {
      const settings = {
        ...defaultSettings,
        grade: 6,
        calculationPattern: 'entrance-challenge-oin-jap',
        schoolPractice: { mode, round: 23 },
        problemCount: 4,
        layoutColumns: 1,
      } as const;
      const base = buildWorksheet(settings);
      const next = buildWorksheet(
        {
          ...settings,
          schoolPractice: advancePractice(settings.schoolPractice),
        },
        base
      );
      expect(next.problems).not.toEqual(base.problems);
      const layout = buildWorksheet({ ...settings, layoutColumns: 2 }, base);
      expect(layout.problems).toBe(base.problems);
      const batch = useProblemStore.getState().buildWorksheetBatch(20, base);
      expect(
        batch.slice(0, 3).map((w) => w.settings.schoolPractice?.round)
      ).toEqual([23, 24, 1]);
      const seen = new Set<string>();
      for (const w of batch) {
        const parsed = parseUrlSettings(
          settingsToUrlParams(w.settings),
          defaultSettings
        );
        const restored = buildWorksheet({ ...defaultSettings, ...parsed });
        expect(restored.problems).toEqual(
          w.problems.map((p) => ({ ...p, id: expect.any(String) }))
        );
        for (const p of w.problems)
          if (p.type === 'word' || p.type === 'word-en')
            seen.add(JSON.stringify([p.problemText, p.figure]));
      }
      expect(seen.size).toBe(80);
    }
  );
  it('無効な回と学校別以外の教材に演習設定を適用しない', () => {
    expect(schoolTopic('entrance-challenge-oin-en')).toBe('challenge-oin');
    for (const query of [
      'pattern=entrance-challenge-mixed-jap&practice=first',
      'pattern=entrance-challenge-oin-jap&practice=first&round=129',
      'pattern=entrance-challenge-oin-jap&practice=check&round=-1',
      'pattern=entrance-challenge-oin-jap&practice=visual&round=25',
      'pattern=entrance-challenge-oin-jap&practice=other',
    ])
      expect(
        parseUrlSettings('grade=6&type=basic&' + query, defaultSettings)
          .schoolPractice
      ).toBeUndefined();
  });
});
