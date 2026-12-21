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

// 数式で処理した問題を、立方体の全マスや時刻を列挙して検算する。
const tunnelCheck: Solver = (text) => {
  const [side, width] = numbers(text);
  let gone = 0;
  const center = (i: number): boolean => Math.abs(2 * i + 1 - side) < width;
  for (let x = 0; x < side; x++)
    for (let y = 0; y < side; y++)
      for (let z = 0; z < side; z++)
        if ([x, y, z].filter(center).length >= 2) gone++;
  return /取り除いた|removed/.test(text) ? gone : side ** 3 - gone;
};

const slideCheck: Solver = (text) => {
  const [w, win, v, h, given] = numbers(text.replace('2時点', '二時点'));
  const inverse = /同じになる|equal areas/.test(text);
  const times = new Map<number, number[]>();
  for (let x = 1; x < w + win; x++) {
    const area = (Math.min(x, win) - Math.max(0, x - w)) * h;
    const xs = times.get(area) ?? [];
    xs.push(x);
    times.set(area, xs);
  }
  const results = [];
  for (const [area, xs] of times) {
    if (xs.length < 2) continue;
    if (inverse) {
      if (xs.some((x) => xs.includes(x + v * given))) results.push(area);
    } else if (area === given) {
      expect(xs).toHaveLength(2);
      results.push((xs[1] - xs[0]) / v);
    }
  }
  expect(results).toHaveLength(1);
  return results[0];
};

const solutionCheck: Solver = (text, en) => {
  const [a, b, first, second, given] = numbers(text);
  const [p, mass] = en ? [b, a] : [a, b];
  const mix = (q: number): number => {
    const percentAfterWater = (p * (mass - first)) / mass;
    return (percentAfterWater * (mass - second) + q * second) / mass;
  };
  if (!/最後に加えた|last solution added/.test(text)) return mix(given);
  const matches = Array.from({ length: 101 }, (_, n) => n).filter(
    (q) => mix(q) === given
  );
  expect(matches).toHaveLength(1);
  return matches[0];
};

const riverCheck: Solver = (text) => {
  const [speed, up, stop, down] = numbers(text);
  const results = [];
  for (let drift = 1; drift < speed; drift++) {
    const fromDock = up * (speed - drift) - stop * drift;
    if (fromDock === (speed + drift) * down)
      results.push(/再出発|restart/.test(text) ? fromDock : drift);
  }
  expect(results).toHaveLength(1);
  return results[0];
};

// A=(0,1), B=(0,0), C=(1,0) の座標から四角形の面積を計算する。
const partitionCheck: Solver = (text) => {
  const [m, n, p, q, r, s, given] = numbers(text);
  const x = m / (m + n);
  const vertices = [
    [0, 0],
    [x, 0],
    [(x * p) / (p + q), q / (p + q)],
    [0, s / (r + s)],
  ];
  const ratio = vertices.reduce((acc, [u, v], i) => {
    const [a, b] = vertices[(i + 1) % 4];
    return acc + u * b - v * a;
  }, 0);
  const result = /BDEFの面積が|If quadrilateral/.test(text)
    ? given / ratio
    : given * ratio;
  expect(result).toBeCloseTo(Math.round(result), 9);
  return Math.round(result);
};

const pumpsCheck: Solver = (text, en) => {
  const [a, ta, b, tb, x, y, z] = numbers(text);
  const inverse = /何分後に減ら|when did|After how many/.test(text);
  const [first, last, t] = inverse ? [x, y, z] : en ? [x, z, y] : [y, z, x];
  const answers = [];
  for (let flow = 0; flow < a; flow++) {
    const initial = (a - flow) * ta;
    if ((b - flow) * tb !== initial) continue;
    for (let change = 1; change < (inverse ? t : t + 1); change++) {
      if (!inverse && change !== t) continue;
      let remaining = initial;
      for (let minute = 1; minute <= initial; minute++) {
        remaining += flow - (minute <= change ? first : last);
        if (remaining === 0 && (!inverse || minute === t))
          answers.push(inverse ? change : minute);
        if (remaining <= 0) break;
      }
    }
  }
  expect(answers).toHaveLength(1);
  return answers[0];
};

const cornerCheck: Solver = (text, en) => {
  const ns = numbers(text);
  const side = ns[0];
  const inverse = /残りの体積が|remains, find/.test(text);
  const results = [];
  for (let distance = 1; 2 * distance < side; distance++) {
    const volume = side ** 3 - (8 * distance ** 3) / 6;
    if (inverse ? volume === ns[ns.length - 1] : distance === ns[en ? 1 : 2])
      results.push(inverse ? distance : volume);
  }
  expect(results).toHaveLength(1);
  return results[0];
};

const trackCheck: Solver = (text, en) => {
  const [length, a, b, c] = numbers(text).slice(en ? 0 : 1);
  for (let laps = 1; laps <= b - a; laps++) {
    const time = (length * laps) / (b - a);
    if (Number.isInteger(((c - a) * time) / length))
      return /何m先|how far/.test(text) ? (a * time) % length : time;
  }
  throw new Error(text);
};

const rentCheck: Solver = (text, en) => {
  const [base, rate, x, y, , max] = numbers(text);
  const [block, price] = en ? [y, x] : [x, y];
  let count = 0;
  for (let t = 1; t <= max; t++) {
    const a = base + t * rate,
      b = Math.ceil(t / block) * price;
    if (/Bの方|is B cheaper/.test(text) ? a > b : a < b) count++;
  }
  return count;
};

const frameCheck: Solver = (text, en) => {
  const n = numbers(text)[en ? 0 : 1];
  const cells = new Set<string>();
  let holes = 0;
  for (let x = 0; x < n; x++)
    for (let y = 0; y < n; y++)
      for (let z = 0; z < n; z++) {
        const outer = [x, y, z].filter((v) => v === 0 || v === n - 1).length;
        if (outer > 1) cells.add([x, y, z].join(','));
        if (outer === 1) holes++;
      }
  if (/あと何個|How many more/.test(text)) return holes;
  let faces = 0;
  for (const key of cells)
    for (let i = 0; i < 3; i++)
      for (const sign of [-1, 1]) {
        const v = key.split(',').map(Number);
        v[i] += sign;
        if (!cells.has(v.join(','))) faces++;
      }
  return faces;
};

const dividerCheck: Solver = (text, en) => {
  const [a, b, t2, n] = numbers(text);
  const [t1, h] = en ? [b, a] : [a, b];
  const inverse = /開始何分後|When does/.test(text);
  // 左の底面積をt1、右をt2-t1とおくと、毎分hだけ水が増える。
  let left = 0,
    right = 0;
  for (let t = 1; t < 200; t++) {
    if (left < h * t1) left += h;
    else if (right < h * (t2 - t1)) right += h;
    else left += (h * t1) / t2;
    if (inverse ? Math.abs(left / t1 - n) < 1e-8 : t === n)
      return inverse ? t : Math.round(left / t1);
  }
  throw new Error(text);
};

const ringCheck: Solver = (text, en) => {
  const ns = numbers(text);
  const size = ns[en ? 0 : 1],
    colors = ns[2],
    pos = ns[ns.length - 1];
  const mark = /番が青|is blue/.test(text) ? 1 : 0;
  function enumerate(i: number, last: number): number {
    if (i > size) return Number(last !== 0);
    let ways = 0;
    for (let c = 0; c < colors; c++) {
      if (c !== last && (i !== pos || c === mark)) ways += enumerate(i + 1, c);
    }
    return ways;
  }
  return enumerate(2, 0);
};

type ExerciseCheck = [match: RegExp, solve: Solver, alternate: RegExp];
const extra: Record<SchoolTopic, [ExerciseCheck, ExerciseCheck]> = {
  'challenge-kaisei': [
    [/穴をあけ|Drill straight/, tunnelCheck, /取り除いた|removed/],
    [/窓の後ろ|slides completely/, slideCheck, /同じになる|equal areas/],
  ],
  'challenge-azabu': [
    [/食塩水|salt solution/, solutionCheck, /最後に加えた|last solution added/],
    [/船着き場|boat travels/, riverCheck, /再出発|restart/],
  ],
  'challenge-musashi': [
    [/三角形ABC|triangle ABC/, partitionCheck, /BDEFの面積が|If quadrilateral/],
    [/ポンプ|pond has/, pumpsCheck, /何分後に減ら|After how many/],
  ],
  'challenge-nada': [
    [/切り落とし|Cut off each/, cornerCheck, /残りの体積が|remains, find/],
    [/コースを|m track/, trackCheck, /何m先|how far/],
  ],
  'challenge-oin': [
    [/貸し工房|Workshop A/, rentCheck, /Bの方|is B cheaper/],
    [/枠を作り|as a frame/, frameCheck, /あと何個|How many more/],
  ],
  'challenge-shibumaku': [
    [/仕切り|divider/, dividerCheck, /開始何分後|When does/],
    [/円周に時計回り|spaces clockwise/, ringCheck, /番が赤なら|is red\. How/],
  ],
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
    const family = (text: string): number => {
      const i = extra[topic].findIndex(([match]) => match.test(text));
      return i >= 0 ? i + 2 : first.test(text) ? 0 : 1;
    };
    for (const lang of ['jap', 'en'] as const) {
      const pattern = `entrance-${topic}-${lang}` as const;
      it(`${pattern} の全48問を文面から解く`, () => {
        const sheet = generateEntranceExamProblems(pattern, 48);
        expect(new Set(sheet.map((p) => p.problemText)).size).toBe(48);
        for (const p of sheet) {
          expect(p.type).toBe(lang === 'jap' ? 'word' : 'word-en');
          const index = family(p.problemText);
          const check = index < 2 ? solve : extra[topic][index - 2][1];
          expect(check(p.problemText, lang === 'en'), p.problemText).toBe(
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
          for (const count of [1, 2, 3, 4, 7, 12, 24, 48]) {
            const sheet = generateEntranceExamProblems(pattern, count);
            const texts = sheet.map((p) => p.problemText);
            expect(new Set(texts).size).toBe(count);
            const groups = [0, 1, 2, 3].map((i) =>
              texts.filter((t) => family(t) === i)
            );
            const sizes = groups.map((g) => g.length);
            expect(Math.max(...sizes) - Math.min(...sizes)).toBeLessThanOrEqual(
              1
            );
            for (const [index, group] of groups.entries()) {
              const isAlternate = (t: string): boolean => {
                if (index >= 2) return extra[topic][index - 2][2].test(t);
                if (topic !== 'challenge-oin' || index !== 1)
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
