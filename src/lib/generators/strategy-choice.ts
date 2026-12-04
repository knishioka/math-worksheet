import type { StrategyProblem, StrategyWay } from '../../types';
import { generateId, randomInt } from '../utils/math';

type Kind = StrategyProblem['strategy'];
type Pair = [number, number];

/** くふうの解き方。くふうできない問題は written（筆算）にする。 */
export const TRICKS: Record<Kind, readonly Exclude<StrategyWay, 'written'>[]> =
  {
    'add-sub': ['round-add', 'round-sub', 'count-up'],
    mult: ['half', 'quarter', 'near-hundred'],
  };

/** 見本は固定。筆算ではくり下がり・くり上がりが続く問題にする。 */
const EXAMPLES: Record<Kind, { way: StrategyWay; fixed: [Pair, Operation] }> = {
  'add-sub': { way: 'count-up', fixed: [[500, 178], 'subtraction'] },
  mult: { way: 'quarter', fixed: [[25, 36], 'multiplication'] },
};

const pick = <T>(items: readonly T[]): T =>
  items[randomInt(0, items.length - 1)];

/** 一の位が2〜8、下2けたが12〜88。切りのいい数から遠く、くふうのしるしがない数。 */
const plain = (minHundreds: number, maxHundreds: number): number =>
  randomInt(minHundreds, maxHundreds) * 100 +
  randomInt(1, 8) * 10 +
  randomInt(2, 8);

export const isPlain = (n: number): boolean =>
  n % 10 >= 2 && n % 10 <= 8 && n % 100 >= 12 && n % 100 <= 88;

/** 近い切りのいい数（100の倍数）と、その差（near − round） */
export function nearestHundred(n: number): { round: number; gap: number } {
  const round = Math.round(n / 100) * 100;
  return { round, gap: n - round };
}

/** 298・503 のように、100の倍数から1〜3だけずれた数 */
function nearRound(minHundreds: number, maxHundreds: number): number {
  const gap = randomInt(1, 3) * (randomInt(0, 2) === 0 ? 1 : -1);
  return randomInt(minHundreds, maxHundreds) * 100 + gap;
}

type Operation = StrategyProblem['operation'];

function written(kind: Kind): [Pair, Operation] {
  if (kind === 'mult') {
    // 一の位を3・4・6・7にして、5や切りのいい数を使うくふうが出ないようにする。
    const factor = (): number => randomInt(2, 8) * 10 + pick([3, 4, 6, 7]);
    let pair: Pair = [factor(), factor()];
    // 32×28＝30×30−2×2 のような、平方の差のくふうが使える組は避ける。
    while ((pair[0] + pair[1]) % 20 === 0 && Math.abs(pair[0] - pair[1]) < 10)
      pair = [factor(), factor()];
    return [pair, 'multiplication'];
  }
  if (randomInt(0, 1)) {
    const a = plain(1, 7);
    return [[a, plain(1, 8 - Math.floor(a / 100))], 'addition'];
  }
  // 百の位を2以上あけて、くり下がりが続いても答えを3桁にする（312−227＝85 を出さない）。
  const a = plain(3, 9);
  return [[a, plain(1, Math.floor(a / 100) - 2)], 'subtraction'];
}

function operandsFor(way: StrategyWay, kind: Kind): [Pair, Operation] {
  const swap = (pair: Pair): Pair =>
    randomInt(0, 1) ? pair : [pair[1], pair[0]];
  switch (way) {
    case 'round-add': {
      const near = nearRound(1, 6);
      return [swap([near, plain(1, 8 - Math.round(near / 100))]), 'addition'];
    }
    case 'round-sub': {
      const near = nearRound(1, 5);
      return [[plain(Math.round(near / 100) + 1, 9), near], 'subtraction'];
    }
    case 'count-up': {
      const top = randomInt(3, 10) * 100;
      return [[top, plain(1, top / 100 - 2)], 'subtraction'];
    }
    case 'half':
      return [
        swap([5, randomInt(1, 8) * 10 + pick([2, 4, 6, 8])]),
        'multiplication',
      ];
    case 'quarter':
      return [
        swap([25, pick([12, 16, 24, 28, 32, 36, 44, 48, 52, 56, 64, 68, 72])]),
        'multiplication',
      ];
    case 'near-hundred':
      return [
        swap([
          pick([98, 99, 101, 102]),
          randomInt(1, 4) * 10 + randomInt(2, 8),
        ]),
        'multiplication',
      ];
    case 'written':
      return written(kind);
  }
}

/** 筆算で、くり上がり・くり下がりが起こる位の数 */
export function carryCount(operation: Operation, [a, b]: Pair): number {
  let count = 0;
  let carry = 0;
  for (; a > 0 || b > 0; a = Math.floor(a / 10), b = Math.floor(b / 10)) {
    const [x, y] = [a % 10, b % 10];
    carry =
      operation === 'addition'
        ? x + y + carry >= 10
          ? 1
          : 0
        : x - carry < y
          ? 1
          : 0;
    count += carry;
  }
  return count;
}

/**
 * くふうを使わなくても楽に解ける問題を出さない。
 * 筆算の問題はくり上がり・くり下がりを2回、くふうの問題は1回以上にする。
 */
function operandsWithCarries(way: StrategyWay, kind: Kind): [Pair, Operation] {
  let result = operandsFor(way, kind);
  const enough = ([pair, operation]: [Pair, Operation]): boolean =>
    operation === 'multiplication' ||
    carryCount(operation, pair) >= (way === 'written' ? 2 : 1);
  for (let i = 0; !enough(result) && i < 200; i++)
    result = operandsFor(way, kind);
  return result;
}

function solve(operation: Operation, [a, b]: Pair): number {
  if (operation === 'addition') return a + b;
  if (operation === 'subtraction') return a - b;
  return a * b;
}

/** 見本1 → くふう3 → 筆算かくふうを選ぶ4 → 自力2 */
function buildSheet(kind: Kind): StrategyProblem[] {
  const example = EXAMPLES[kind];
  const used = new Set<string>([example.fixed[0].join()]);
  const create = (
    step: StrategyProblem['step'],
    way: StrategyWay,
    fixed?: [Pair, Operation]
  ): StrategyProblem => {
    let [pair, operation] = fixed ?? operandsWithCarries(way, kind);
    for (let i = 0; !fixed && used.has(pair.join()) && i < 30; i++)
      [pair, operation] = operandsWithCarries(way, kind);
    used.add(pair.join());
    return {
      id: generateId(),
      type: 'care',
      grade: kind === 'mult' ? 4 : 3,
      step,
      strategy: kind,
      operation,
      operand1: pair[0],
      operand2: pair[1],
      answer: solve(operation, pair),
      way,
    };
  };

  const tricks = TRICKS[kind];
  // 選ぶ4問のうち、筆算が楽な問題は1〜2問。くふうは種類が重ならないよう選ぶ。
  const written = randomInt(1, 2);
  const chosen = shuffle([
    ...shuffle(tricks).slice(0, 4 - written),
    ...Array<StrategyWay>(written).fill('written'),
  ]);
  return [
    create('example', example.way, example.fixed),
    ...tricks.map((way) => create('guided', way)),
    ...chosen.map((way) => create('correct', way)),
    ...shuffle<StrategyWay>([pick(tricks), 'written']).map((way) =>
      create('solo', way)
    ),
  ];
}

function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(0, i);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function generateStrategyProblems(
  kind: Kind,
  count: number
): StrategyProblem[] {
  const problems: StrategyProblem[] = [];
  while (problems.length < count) problems.push(...buildSheet(kind));
  return problems.slice(0, count);
}
