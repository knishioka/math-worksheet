import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  SCHOOL_DRILLS,
  type SchoolTopic,
} from '../../../../config/entrance-challenges';
import { generateEntranceExamProblems } from '../../entrance-exam';

afterEach(() => vi.restoreAllMocks());

function numbers(text: string): number[] {
  return (text.match(/\d+/g) ?? []).map(Number);
}

// 出題処理の数値・関数を参照せず、紙面の条件を読み、別の手順で解く。
type Solver = (text: string, en: boolean) => number;

const kaisei: Solver = (text) => {
  if (/札|Cards/.test(text)) {
    const scores = numbers(text).slice(0, 8);
    const sums: number[] = [];
    for (let i = 0; i < scores.length; i++)
      for (let j = i + 2; j < scores.length; j++)
        for (let k = j + 2; k < scores.length; k++)
          sums.push(scores[i] + scores[j] + scores[k]);
    return /最低|lowest/.test(text) ? Math.min(...sums) : Math.max(...sums);
  }
  const [a, b, c, t, x, y, z] = numbers(text.replace(/1回/g, ''));
  const totals: number[] = [];
  for (let i = 1; i * a < t; i++)
    for (let j = 1; j * b < t; j++)
      for (let k = 1; k * c < t; k++)
        if (i * a + j * b + k * c === t) totals.push(i * x + j * y + k * z);
  return /何通り|How many/.test(text) ? totals.length : Math.max(...totals);
};

const azabu: Solver = (text, en) => {
  const ns = numbers(text);
  if (/工房|workshop/.test(text)) {
    const [a, b, c] = ns;
    const [inc, target] = ns.slice(-2);
    const inverse = /何日目|first reach/.test(text);
    const made = [a, b, c];
    let total = a + b + c;
    for (let day = 4; day <= 100; day++) {
      const today = made[day - 4] + inc;
      made.push(today);
      total += today;
      if (inverse && total >= target) return day;
      if (!inverse && day === target) return total;
    }
    throw new Error(text);
  }
  const [, max, , a, b] = ns;
  const [moves, mark] = ns.slice(en ? 5 : 6);
  let pos = 0,
    hits = 0;
  for (let i = 0; i < moves; i++) {
    pos = (pos + (i % 2 ? -b : a) + max + 1) % (max + 1);
    if (pos === mark) hits++;
  }
  return mark === undefined ? pos : hits;
};

const musashi: Solver = (text, en) => {
  const ns = numbers(text);
  if (/登山道|trail/.test(text)) {
    const [length, flat, up, t1, t2, down] = ns;
    const [elapsed, rest] = en ? [t1, t2] : [t2, t1];
    const solutions = [];
    for (let x = 1; x < length; x++)
      if ((length - x) * up + x * flat === (elapsed - rest) * flat * up)
        solutions.push(down ? (length - x) / flat + x / down : x);
    expect(solutions).toHaveLength(1);
    return solutions[0];
  }
  const [total, min, gap, limit] = en ? ns : [ns[0], ns[2], ns[4], ns[5]];
  const sets = new Set<string>();
  for (let a = min; a <= total; a++)
    for (let b = min; b <= total - a - min; b++) {
      const c = total - a - b;
      const diffs = [Math.abs(a - b), Math.abs(b - c), Math.abs(a - c)];
      if (diffs.every((d) => d >= gap && d <= limit))
        sets.add([a, b, c].sort((x, y) => x - y).join(','));
    }
  return sets.size;
};

const nada: Solver = (text, en) => {
  const ns = numbers(text);
  if (/倍数|multiples/.test(text)) {
    const max = ns[1],
      digit = en ? ns[3] : ns[4];
    let count = 0;
    for (let n = 100; n < 1000; n += 4) {
      const ds = [...String(n)].map(Number);
      if (
        new Set(ds).size === 3 &&
        Math.max(...ds) <= max &&
        ds.includes(digit) === /必ず|using the digit/.test(text)
      )
        count++;
    }
    return count;
  }
  const digits = ns.slice(0, 4).sort().join('');
  const odd = /奇数|odd/.test(text);
  let total = 0;
  for (let n = 1000 + Number(odd); n < 10000; n += 2)
    if ([...String(n)].sort().join('') === digits) total += n;
  return total;
};

const oin: Solver = (text, en) => {
  const ns = numbers(text);
  if (/水そう|tank/.test(text)) {
    const [first, second, hi, fill, start, drain, given] = ns;
    const [step, lo] = en ? [second, first] : [first, second];
    const byTime = /水深は|What is the depth/.test(text);
    let volume = 0;
    for (let t = 1; t <= 200; t++) {
      volume += fill - (t > start ? drain : 0);
      let cm = 0,
        left = volume;
      while (left >= (cm < step ? lo : hi)) {
        left -= cm < step ? lo : hi;
        cm++;
      }
      if (byTime ? t === given : cm === given) {
        expect(left).toBe(0);
        return byTime ? cm : t;
      }
    }
    throw new Error(text);
  }
  const [w, h, u, v, t] = ns;
  let x = 0,
    y = 0;
  for (let i = 0; i < t; i++) {
    if (y === 0 && x < w) x += u;
    else if (x === w && y < h) y += v;
    else if (y === h && x > 0) x -= u;
    else y -= v;
  }
  if (text.includes('ABP')) return (w * y) / 2;
  if (text.includes('BCP')) return (h * (w - x)) / 2;
  if (text.includes('CDP')) return (w * (h - y)) / 2;
  if (text.includes('DAP')) return (h * x) / 2;
  throw new Error(text);
};

const shibumaku: Solver = (text) => {
  const ns = numbers(text);
  if (/四角すい|pyramid/.test(text)) {
    const [a, b, h, , given] = ns;
    const inverse = /底面から切り口|How high/.test(text);
    const solutions = [];
    for (let z = 1; z < h; z++) {
      const lower = (a * b * h ** 3 - a * b * z ** 3) / (3 * h ** 2);
      if (inverse ? lower === given : z === given)
        solutions.push(inverse ? h - z : lower);
    }
    expect(solutions).toHaveLength(1);
    return solutions[0];
  }
  const front = ns.slice(3, 6),
    side = ns.slice(6);
  const cubes = new Set<string>();
  for (let y = 0; y < 3; y++)
    for (let x = 0; x < 3; x++)
      for (let z = 1; z <= front[x] && z <= side[y]; z++)
        cubes.add([x, y, z].join(','));
  for (let i = 0; i < 3; i++) {
    expect(side.some((_, y) => cubes.has([i, y, front[i]].join(',')))).toBe(
      true
    );
    expect(front.some((_, x) => cubes.has([x, i, side[i]].join(',')))).toBe(
      true
    );
  }
  if (!/表面積|area/.test(text)) return cubes.size;
  let faces = 0;
  for (const cube of cubes) {
    const [x, y, z] = cube.split(',').map(Number);
    for (const p of [
      [x + 1, y, z],
      [x - 1, y, z],
      [x, y + 1, z],
      [x, y - 1, z],
      [x, y, z + 1],
    ])
      if (!cubes.has(p.join(','))) faces++;
  }
  return faces;
};

const checks: Record<SchoolTopic, [Solver, RegExp, RegExp]> = {
  'challenge-kaisei': [kaisei, /札|Cards/, /最低|lowest|何通り|How many/],
  'challenge-azabu': [
    azabu,
    /工房|workshop/,
    /何日目|first reach|何回|How many of/,
  ],
  'challenge-musashi': [
    musashi,
    /登山道|trail/,
    /下り|downhill|差は2人|at least 2 and/,
  ],
  'challenge-nada': [nada, /倍数|multiples/, /使わない|without|奇数|odd/],
  'challenge-oin': [oin, /水そう|tank/, /水深は|What is the depth/],
  'challenge-shibumaku': [
    shibumaku,
    /四角すい|pyramid/,
    /底面から切り口|How high|表面積|exposed area/,
  ],
};

describe('学校別の独自演習', () => {
  it('6校すべてに検算を用意する', () => {
    expect(Object.keys(checks)).toHaveLength(6);
    expect(Object.keys(SCHOOL_DRILLS)).toEqual(
      Object.keys(checks).map((k) => `entrance-${k}-jap`)
    );
  });
  for (const topic of Object.keys(checks) as SchoolTopic[]) {
    const [solve, first, variant] = checks[topic];
    for (const lang of ['jap', 'en'] as const) {
      const pattern = `entrance-${topic}-${lang}` as const;
      it(`${pattern} の全24問を文面から解く`, () => {
        const sheet = generateEntranceExamProblems(pattern, 24);
        expect(new Set(sheet.map((p) => p.problemText)).size).toBe(24);
        for (const p of sheet) {
          expect(p.type).toBe(lang === 'jap' ? 'word' : 'word-en');
          expect(solve(p.problemText, lang === 'en'), p.problemText).toBe(
            p.answer
          );
          expect(p.solutionSteps).toHaveLength(3);
          expect(p.solutionSteps?.join(' ')).not.toMatch(
            /NaN|undefined|Infinity/
          );
          expect(p.solutionSteps?.[2]).toContain(String(p.answer));
        }
      });
      it.each([0, 0.999999])(
        `${pattern} 乱数%fでも題型・問いを配分する`,
        (v) => {
          vi.spyOn(Math, 'random').mockReturnValue(v);
          for (const count of [1, 2, 3, 4, 12]) {
            const sheet = generateEntranceExamProblems(pattern, count);
            const texts = sheet.map((p) => p.problemText);
            expect(new Set(texts).size).toBe(count);
            const a = texts.filter((t) => first.test(t)),
              b = texts.filter((t) => !first.test(t));
            expect(Math.abs(a.length - b.length)).toBeLessThanOrEqual(1);
            for (const group of [a, b]) {
              const isAlternate = (t: string): boolean => {
                if (topic !== 'challenge-oin' || group !== b)
                  return variant.test(t);
                const [w, h, u, v, time] = numbers(t);
                const x = w / u,
                  y = h / v;
                const elapsed = time % (2 * (x + y));
                const nextBase =
                  elapsed < x
                    ? 'BC'
                    : elapsed < x + y
                      ? 'CD'
                      : elapsed < 2 * x + y
                        ? 'DA'
                        : 'AB';
                return t.includes(nextBase + 'P');
              };
              expect(
                Math.abs(group.length - 2 * group.filter(isAlternate).length)
              ).toBeLessThanOrEqual(1);
            }
          }
        }
      );
    }
  }
});
