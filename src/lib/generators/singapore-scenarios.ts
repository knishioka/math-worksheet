/**
 * Singapore Math の線分図問題で、数の選び方と図を日英の版で共有する。
 * 文章だけを各言語のジェネレーターで書き分ける。
 */
import type {
  NumberBondDiagram,
  TenFrameDiagram,
  UnitBarDiagram,
  UnitBarPart,
} from '../../types';
import { randomInt } from '../utils/math';
import { gcd } from './entrance-exam-shared';

/** 図の中に書く言葉（使った・あげた など） */
export interface UnitBarWords {
  used: string;
  given: string;
}

/** 文章に使う数と、正答・図 */
export type Scenario<T, D = UnitBarDiagram> = T & {
  answer: number;
  diagram: D;
};

/** Number Bond の問題の数と図 */
export type BondScenario<T> = Scenario<T, NumberBondDiagram>;

/** 10のわくの問題の数と図 */
export type TenFrameScenario<T> = Scenario<T, TenFrameDiagram>;

function units(count: number, value: number): UnitBarPart[] {
  return Array.from({ length: count }, () => ({ value }));
}

function num(value: number, hidden = false): { text: string; hidden?: true } {
  return hidden
    ? { text: String(value), hidden: true }
    : { text: String(value) };
}

/** AはBのm倍で、合わせてT。Bを求める（3・4年） */
export function multipleTotalScenario(
  nameA: string,
  nameB: string
): Scenario<{ multiplier: number; total: number }> {
  const multiplier = randomInt(2, 4);
  const unitValue = randomInt(50, 500);
  const total = unitValue * (multiplier + 1);
  const diagram: UnitBarDiagram = {
    diagramType: 'unit-bar',
    rows: [
      { name: nameA, parts: units(multiplier, unitValue) },
      {
        name: nameB,
        parts: [{ value: unitValue, label: num(unitValue, true) }],
      },
    ],
    sideBraces: [{ fromRow: 0, toRow: 1, label: num(total) }],
  };
  return { multiplier, total, answer: unitValue, diagram };
}

/** 全体を3つに分け、2つが分かっているときの残り（3・4年） */
export function threePiecesScenario(): Scenario<{
  a: number;
  b: number;
  total: number;
}> {
  // 1区間が細くなりすぎないように、最大と最小の差を3倍までにする
  const a = randomInt(200, 600);
  const b = randomInt(200, 600);
  const c = randomInt(200, 600);
  const total = a + b + c;
  const diagram: UnitBarDiagram = {
    diagramType: 'unit-bar',
    rows: [
      {
        parts: [
          { value: a, label: num(a) },
          { value: b, label: num(b) },
          { value: c, label: num(c, true) },
        ],
      },
    ],
    brackets: [
      { row: 0, side: 'above', from: 0, to: total, label: num(total) },
    ],
  };
  return { a, b, total, answer: c, diagram };
}

/** 全体の 1/d をあげた残り（3・4年） */
export function fractionGivenScenario(
  words: UnitBarWords
): Scenario<{ denom: number; total: number }> {
  const denominators = [2, 3, 4, 5, 10];
  const denom = denominators[randomInt(0, denominators.length - 1)];
  const unitValue = randomInt(10, 100);
  const total = denom * unitValue;
  const remaining = total - unitValue;
  const diagram: UnitBarDiagram = {
    diagramType: 'unit-bar',
    rows: [
      {
        parts: [
          { value: unitValue, style: 'shaded' },
          ...units(denom - 1, unitValue),
        ],
      },
    ],
    brackets: [
      { row: 0, side: 'above', from: 0, to: total, label: num(total) },
      {
        row: 0,
        side: 'below',
        from: 0,
        to: unitValue,
        label: { text: words.given },
      },
      {
        row: 0,
        side: 'below',
        from: unitValue,
        to: total,
        label: num(remaining, true),
      },
    ],
  };
  return { denom, total, answer: remaining, diagram };
}

/** 比が r1 : r2 で差が分かっているときの A（5・6年） */
export function ratioDifferenceScenario(
  nameA: string,
  nameB: string
): Scenario<{ r1: number; r2: number; diff: number }> {
  // 3 : 6 のような約分できる比は出さない
  let r1 = randomInt(2, 5);
  let r2 = randomInt(r1 + 1, r1 + 4);
  while (gcd(r1, r2) !== 1) {
    r1 = randomInt(2, 5);
    r2 = randomInt(r1 + 1, r1 + 4);
  }
  const unitValue = randomInt(50, 400);
  const aValue = r1 * unitValue;
  const diff = (r2 - r1) * unitValue;
  const diagram: UnitBarDiagram = {
    diagramType: 'unit-bar',
    rows: [
      { name: nameA, parts: units(r1, unitValue) },
      { name: nameB, parts: units(r2, unitValue) },
    ],
    brackets: [
      { row: 0, side: 'above', from: 0, to: aValue, label: num(aValue, true) },
      {
        row: 1,
        side: 'below',
        from: aValue,
        to: r2 * unitValue,
        label: num(diff),
      },
    ],
  };
  return { r1, r2, diff, answer: aValue, diagram };
}

/** AがBにいくつかあげて同じ数になる（5・6年） */
export function transferScenario(
  nameA: string,
  nameB: string
): Scenario<{ aOriginal: number; bOriginal: number; transfer: number }> {
  const equalValue = randomInt(100, 500);
  // 動かす部分が細くなりすぎず、Bの棒も短くなりすぎない範囲にする
  const transfer = randomInt(
    Math.max(20, Math.ceil(equalValue / 5)),
    Math.floor(equalValue / 2)
  );
  const aOriginal = equalValue + transfer;
  const bOriginal = equalValue - transfer;
  const diagram: UnitBarDiagram = {
    diagramType: 'unit-bar',
    rows: [
      {
        name: nameA,
        parts: [
          { value: bOriginal },
          { value: transfer },
          { value: transfer, style: 'shaded' },
        ],
      },
      {
        name: nameB,
        parts: [{ value: bOriginal }, { value: transfer, style: 'dashed' }],
      },
    ],
    brackets: [
      { row: 0, side: 'above', from: 0, to: aOriginal, label: num(aOriginal) },
      { row: 1, side: 'above', from: 0, to: bOriginal, label: num(bOriginal) },
      {
        row: 1,
        side: 'below',
        from: 0,
        to: equalValue,
        label: num(equalValue, true),
      },
    ],
  };
  return { aOriginal, bOriginal, transfer, answer: equalValue, diagram };
}

/** 1/d1 を使い、残りの 1/d2 をあげた残り（5・6年） */
export function twoStepFractionScenario(
  words: UnitBarWords
): Scenario<{ denom1: number; denom2: number; total: number }> {
  const denom1 = randomInt(2, 5);
  const denom2 = randomInt(2, 4);
  const multiplier = randomInt(5, 30);
  const total = denom1 * denom2 * multiplier;
  const usedFirst = total / denom1;
  const afterFirst = total - usedFirst;
  const usedSecond = afterFirst / denom2;
  const remaining = afterFirst - usedSecond;
  const diagram: UnitBarDiagram = {
    diagramType: 'unit-bar',
    rows: [
      {
        parts: [
          { value: usedFirst, style: 'shaded' },
          ...units(denom1 - 1, usedFirst),
        ],
      },
      {
        // 2段目は1段目の残りの真下にそろえる
        offset: usedFirst,
        parts: [
          { value: usedSecond, style: 'shaded' },
          ...units(denom2 - 1, usedSecond),
        ],
      },
    ],
    brackets: [
      { row: 0, side: 'above', from: 0, to: total, label: num(total) },
      {
        row: 0,
        side: 'below',
        from: 0,
        to: usedFirst,
        label: { text: words.used },
      },
      {
        row: 1,
        side: 'below',
        from: usedFirst,
        to: usedFirst + usedSecond,
        label: { text: words.given },
      },
      {
        row: 1,
        side: 'below',
        from: usedFirst + usedSecond,
        to: total,
        label: num(remaining, true),
      },
    ],
  };
  return { denom1, denom2, total, answer: remaining, diagram };
}

/** 2つの部分と全体（1・2年）。全体か、ラベル付きでない方の部分を伏せる */
export function partWholeScenario(
  askWhole: boolean,
  partWord?: string
): Scenario<{ total: number; part: number }> {
  const total = randomInt(12, 40);
  const part = randomInt(5, Math.max(6, total - 4));
  const remaining = total - part;
  const diagram: UnitBarDiagram = {
    diagramType: 'unit-bar',
    rows: [
      {
        parts: [
          { value: part, label: num(part) },
          { value: remaining, label: num(remaining, !askWhole) },
        ],
      },
    ],
    brackets: [
      {
        row: 0,
        side: 'above',
        from: 0,
        to: total,
        label: num(total, askWhole),
      },
      ...(partWord
        ? [
            {
              row: 0,
              side: 'below' as const,
              from: 0,
              to: part,
              label: { text: partWord },
            },
          ]
        : []),
    ],
  };
  return { total, part, answer: askWhole ? total : remaining, diagram };
}

/** 2人の数のちがい（1・2年）。多い方か、ちがいを伏せる */
export function differenceScenario(
  nameA: string,
  nameB: string,
  askBigger: boolean
): Scenario<{ smaller: number; difference: number; bigger: number }> {
  const smaller = randomInt(8, 25);
  const difference = randomInt(3, Math.max(4, Math.floor(smaller * 0.7)));
  const bigger = smaller + difference;
  const diagram: UnitBarDiagram = {
    diagramType: 'unit-bar',
    rows: [
      {
        name: nameA,
        parts: [{ value: bigger, label: num(bigger, askBigger) }],
      },
      { name: nameB, parts: [{ value: smaller, label: num(smaller) }] },
    ],
    // 短い棒の先から長い棒の端までが「ちがい」
    brackets: [
      {
        row: 1,
        side: 'below',
        from: smaller,
        to: bigger,
        label: num(difference, !askBigger),
      },
    ],
  };
  return {
    smaller,
    difference,
    bigger,
    answer: askBigger ? bigger : difference,
    diagram,
  };
}

// ── Number Bond ─────────────────────────────────────────────────────

/** 全体を2つに分けて、片方を伏せる（1年: 10〜20、2年: 20〜100） */
export function twoPartBondScenario(
  grade: 1 | 2
): BondScenario<{ whole: number; part: number }> {
  const whole = grade === 1 ? randomInt(10, 20) : randomInt(20, 100);
  const margin = grade === 1 ? 2 : 5;
  const part = randomInt(margin, Math.max(margin + 1, whole - margin));
  const answer = whole - part;
  return {
    whole,
    part,
    answer,
    diagram: {
      diagramType: 'number-bond',
      whole,
      parts: [part, answer],
      hidden: 1,
    },
  };
}

/** 何十といくつに分ける（1年: 11〜19、2年: 2けた） */
export function tensOnesBondScenario(
  grade: 1 | 2
): BondScenario<{ whole: number; tens: number }> {
  let whole = grade === 1 ? randomInt(11, 19) : randomInt(11, 99);
  while (whole % 10 === 0) whole = randomInt(11, 99);
  const tens = Math.floor(whole / 10) * 10;
  const answer = whole % 10;
  return {
    whole,
    tens,
    answer,
    diagram: {
      diagramType: 'number-bond',
      whole,
      parts: [tens, answer],
      hidden: 1,
    },
  };
}

/** 4けたの数を位ごとに分け、千の位以外の1つを伏せる（3・4年） */
export function placeValueBondScenario(): BondScenario<{
  whole: number;
  parts: number[];
  hiddenIndex: number;
}> {
  let whole = randomInt(1111, 9999);
  // どの位も0にしない（0の位は図にしても意味がない）
  while (
    whole % 10 === 0 ||
    Math.floor((whole % 100) / 10) === 0 ||
    Math.floor((whole % 1000) / 100) === 0
  ) {
    whole = randomInt(1111, 9999);
  }
  const parts = [
    Math.floor(whole / 1000) * 1000,
    Math.floor((whole % 1000) / 100) * 100,
    Math.floor((whole % 100) / 10) * 10,
    whole % 10,
  ];
  const hiddenIndex = randomInt(1, 3);
  return {
    whole,
    parts,
    hiddenIndex,
    answer: parts[hiddenIndex],
    diagram: { diagramType: 'number-bond', whole, parts, hidden: hiddenIndex },
  };
}

/** 2つの数の和と片方から、もう片方を求める（3・4年） */
export function sumPartBondScenario(): BondScenario<{
  whole: number;
  part: number;
}> {
  const half = randomInt(20, 200);
  const offset = randomInt(5, Math.max(6, half - 5));
  const part = half + offset;
  const answer = half - offset;
  const whole = part + answer;
  return {
    whole,
    part,
    answer,
    diagram: {
      diagramType: 'number-bond',
      whole,
      parts: [part, answer],
      hidden: 1,
    },
  };
}

/** 全体を3つに分け、最後の1つを伏せる（3・4年） */
export function threePartBondScenario(): BondScenario<{
  whole: number;
  partA: number;
  partB: number;
}> {
  const whole = randomInt(200, 2000);
  const partA = randomInt(50, Math.floor(whole * 0.5));
  const partB = randomInt(50, Math.max(51, whole - partA - 50));
  const answer = whole - partA - partB;
  return {
    whole,
    partA,
    partB,
    answer,
    diagram: {
      diagramType: 'number-bond',
      whole,
      parts: [partA, partB, answer],
      hidden: 2,
    },
  };
}

/** 5・6年の数の分解。この段階では図を使わず、文章と式で考える */
export function fractionSplitNumbers(): {
  whole: number;
  numerator: number;
  denominator: number;
  answer: number;
} {
  const denominator = [4, 5, 8, 10][randomInt(0, 3)];
  const numerator = randomInt(1, denominator - 1);
  const multiplier = randomInt(2, 20);
  const whole = denominator * multiplier;
  return {
    whole,
    numerator,
    denominator,
    answer: whole - numerator * multiplier,
  };
}

export function largeSplitNumbers(): {
  whole: number;
  part: number;
  answer: number;
} {
  const whole = randomInt(200, 2000);
  const part = randomInt(50, whole - 50);
  return { whole, part, answer: whole - part };
}

export function complementNumbers(): {
  target: number;
  part: number;
  answer: number;
} {
  const targets = [100, 1000, 10000];
  const target = targets[randomInt(0, targets.length - 1)];
  const part = randomInt(Math.floor(target * 0.1), Math.floor(target * 0.9));
  return { target, part, answer: target - part };
}

/** ●の数を数える。11以上は10のまとまりと残りの2枠で見せる（1年） */
export function countFrameScenario(): TenFrameScenario<{ count: number }> {
  const count = randomInt(4, 19);
  const frames =
    count > 10 ? [{ filled: 10 }, { filled: count - 10 }] : [{ filled: count }];
  return {
    count,
    answer: count,
    diagram: { diagramType: 'ten-frame', frames, ask: 'total' },
  };
}

/** あといくつで10になるか（1年） */
export function makeTenFrameScenario(): TenFrameScenario<{ filled: number }> {
  const filled = randomInt(1, 9);
  return {
    filled,
    answer: 10 - filled,
    diagram: { diagramType: 'ten-frame', frames: [{ filled }], ask: 'missing' },
  };
}

/** 10までのたし算。●に○を足す（1年） */
export function addWithinTenScenario(): TenFrameScenario<{
  first: number;
  second: number;
}> {
  const first = randomInt(2, 8);
  const second = randomInt(1, 10 - first);
  return {
    first,
    second,
    answer: first + second,
    diagram: {
      diagramType: 'ten-frame',
      frames: [{ filled: first, added: second }],
      ask: 'total',
    },
  };
}

/** くり上がりのあるたし算。○で1枠目を10にしてから残りを2枠目に置く（1年） */
export function makeTenAddScenario(): TenFrameScenario<{
  first: number;
  second: number;
}> {
  const first = randomInt(6, 9);
  const second = randomInt(11 - first, 9);
  const toTen = 10 - first;
  return {
    first,
    second,
    answer: first + second,
    diagram: {
      diagramType: 'ten-frame',
      frames: [
        { filled: first, added: toTen },
        { filled: 0, added: second - toTen },
      ],
      ask: 'total',
    },
  };
}

/** 10までのひき算。●の後ろから×で消す（1年） */
export function takeAwayFrameScenario(): TenFrameScenario<{
  whole: number;
  taken: number;
}> {
  const whole = randomInt(5, 10);
  const taken = randomInt(1, whole - 1);
  return {
    whole,
    taken,
    answer: whole - taken,
    diagram: {
      diagramType: 'ten-frame',
      frames: [{ filled: whole, crossed: taken }],
      ask: 'remaining',
    },
  };
}

/** くり下がりのあるひき算。10のまとまりから引く（1年） */
export function subtractFromTenScenario(): TenFrameScenario<{
  whole: number;
  taken: number;
}> {
  const ones = randomInt(1, 8);
  const taken = randomInt(ones + 1, 9);
  const whole = 10 + ones;
  return {
    whole,
    taken,
    answer: whole - taken,
    diagram: {
      diagramType: 'ten-frame',
      frames: [{ filled: 10, crossed: taken }, { filled: ones }],
      ask: 'remaining',
    },
  };
}
