import type { SchoolTopic } from '../../../../config/entrance-challenges';
import { ROUND_LIMITS } from '../../../../config/school-practice';
import type { WorksheetFigure } from '../../../../types';
import { generateId } from '../../../utils/math';
import type { EntranceExamProblem } from '../../entrance-exam';
import { entranceWord, entranceWordEn } from '../../entrance-exam-shared';
import { sum } from './shared';

interface Item {
  prompt: string;
  figure?: WorksheetFigure;
  answer: number;
  unit: string;
  steps: [string, string, string];
}
type Builder = (
  a: number,
  b: number,
  c: number,
  reverse: boolean,
  en: boolean
) => Item;

const notch: Builder = (a, b, c, reverse, en) => {
  const width = 12 + a,
    height = 10 + b,
    top = 5 + c,
    right = 3 + ((a + c) % 5);
  const lost = (width - top) * (height - right);
  const answer = reverse ? lost : width * height - lost;
  return {
    prompt: en
      ? `A rectangle lost its top right corner. Find the area ${reverse ? 'removed' : 'left'} (lengths in cm).`
      : `長方形の右上から小さな長方形を切り取りました。${reverse ? '切り取った' : '残った'}部分の面積を求めましょう。辺の長さの単位はcmです。`,
    figure: { kind: 'notch', width, height, top, right },
    answer,
    unit: 'cm²',
    steps: [
      en
        ? 'Extend the two outer sides to restore the rectangle.'
        : '上と右の辺をのばして長方形に戻す。',
      en
        ? `Missing sides are ${width} − ${top} = ${width - top} and ${height} − ${right} = ${height - right}.`
        : `欠けた部分の横は${width} − ${top} = ${width - top}、縦は${height} − ${right} = ${height - right}。`,
      reverse
        ? `${width - top} × ${height - right} = ${answer} cm²`
        : `${width} × ${height} − ${width - top} × ${height - right} = ${answer} cm²`,
    ],
  };
};

const equation: Builder = (a, b, c, reverse, en) => {
  const x = 11 + 2 * a + c,
    k = 3 + b,
    offset = 5 + c,
    sub = 7 + a;
  const result = (x + offset) * k - sub;
  const answer = reverse ? k : x;
  const expression = reverse
    ? `(${x} + ${offset}) × □ − ${sub} = ${result}`
    : `(□ + ${offset}) × ${k} − ${sub} = ${result}`;
  return {
    prompt:
      expression +
      (en
        ? '   Find □. Show which step you undo first.'
        : '　□に入る数は？ 最初に戻す計算も書きましょう。'),
    answer,
    unit: '',
    steps: [
      en
        ? `Undo the subtraction. ${result} + ${sub} = ${result + sub}.`
        : `最後の引き算を戻す。${result} + ${sub} = ${result + sub}。`,
      reverse
        ? `${x} + ${offset} = ${x + offset}`
        : en
          ? `The sum in brackets is ${result + sub} ÷ ${k} = ${x + offset}.`
          : `かっこの中の和は ${result + sub} ÷ ${k} = ${x + offset}。`,
      reverse
        ? `□ = ${result + sub} ÷ ${x + offset} = ${answer}`
        : `□ = ${x + offset} − ${offset} = ${answer}`,
    ],
  };
};

const weighing: Builder = (a, b, c, reverse, en) => {
  const x = 11 + a,
    y = 19 + b,
    n = 2 + c,
    m = 2 + ((a + b) % 3);
  const total = n * x + y,
    total2 = x + m * y;
  const u = reverse ? 3 : 2,
    v = reverse ? 2 : 3;
  const copies = m * n - 1;
  const difference = reverse ? total2 * n - total : total * m - total2;
  const answer = u * x + v * y;
  return {
    prompt: en
      ? 'Each type has a fixed weight. Find □ in grams. Show how you eliminate one type.'
      : 'A、Bの重さは種類ごとに一定です。一方の種類を消す式を書き、□の重さを求めましょう。',
    figure: {
      kind: 'weighing',
      rows: [
        [n, 1, total],
        [1, m, total2],
        [u, v, null],
      ],
    },
    answer,
    unit: 'g',
    steps: [
      reverse
        ? `${en ? 'Match A counts.' : 'Aの個数をそろえる。'} ${copies} B = ${total2} × ${n} − ${total} = ${difference} g`
        : `${en ? 'Match B counts.' : 'Bの個数をそろえる。'} ${copies} A = ${total} × ${m} − ${total2} = ${difference} g`,
      reverse
        ? `B = ${difference} ÷ ${copies} = ${y} g, A = ${total2} − ${m} × ${y} = ${x} g`
        : `A = ${difference} ÷ ${copies} = ${x} g, B = ${total} − ${n} × ${x} = ${y} g`,
      `${x} × ${u} + ${y} × ${v} = ${answer} g`,
    ],
  };
};

const depth: Builder = (a, b, c, reverse, en) => {
  const firstMinute = 4 + a,
    lastMinute = firstMinute + 6 + b;
  const firstDepth = firstMinute * (2 + c),
    speed = 6 + ((a + b) % 3);
  const lastDepth = firstDepth + speed * (6 + b);
  const early = (a + b + c) % 3 === 0;
  const minute = early
    ? 1 + ((b + c) % (firstMinute - 1))
    : firstMinute + 2 + ((b + c) % 4);
  const level = early
    ? minute * (2 + c)
    : firstDepth + (minute - firstMinute) * speed;
  const answer = reverse ? minute : level;
  return {
    prompt: en
      ? reverse
        ? `At what minute does the water reach ${level} cm? Explain which segment you use.`
        : `Find the water depth at minute ${minute}. Explain which segment you use.`
      : reverse
        ? `水深が${level}cmになるのは開始何分後ですか。使う区間も書きましょう。`
        : `開始${minute}分後の水深は何cmですか。使う区間も書きましょう。`,
    figure: {
      kind: 'depth-graph',
      firstMinute,
      lastMinute,
      firstDepth,
      lastDepth,
    },
    answer,
    unit: reverse ? (en ? 'min' : '分後') : 'cm',
    steps: early
      ? [
          en
            ? `Use the segment from the start to minute ${firstMinute}.`
            : `開始から${firstMinute}分後までの区間を使う。`,
          `${firstDepth} ÷ ${firstMinute} = ${2 + c} cm/${en ? 'min' : '分'}`,
          reverse
            ? `${level} ÷ ${2 + c} = ${answer}${en ? ' min' : '分後'}`
            : `${2 + c} × ${minute} = ${answer} cm`,
        ]
      : [
          en
            ? `Use the segment after the bend at (${firstMinute}, ${firstDepth}).`
            : `折れ曲がる${firstMinute}分後（水深${firstDepth}cm）より後の区間を使う。`,
          `(${lastDepth} − ${firstDepth}) ÷ (${lastMinute} − ${firstMinute}) = ${speed} cm/${en ? 'min' : '分'}`,
          reverse
            ? `${firstMinute} + (${level} − ${firstDepth}) ÷ ${speed} = ${answer}${en ? ' min' : '分後'}`
            : `${firstDepth} + ${speed} × (${minute} − ${firstMinute}) = ${answer} cm`,
        ],
  };
};

const towers: Builder = (a, b, c, reverse, en) => {
  const rows = [
    [1 + a, c + 2, 2 + b],
    [2 + ((b + c) % 4), 1 + ((a + b) % 5), c + 1],
  ];
  const sides = (row: number[]): number =>
    row[0] +
    row[row.length - 1] +
    sum(row.slice(1).map((x, i) => Math.abs(x - row[i])));
  const across = sum(rows.map(sides)),
    along = sum(rows[0].map((x, i) => sides([x, rows[1][i]])));
  const blocks = sum(rows.map(sum));
  const answer = reverse
    ? 6 * Math.max(...rows.flat()) - blocks
    : 6 + across + along;
  return {
    prompt: en
      ? `Top view of solid stacks of unit cubes. Numbers give heights. ${reverse ? 'How many cubes must be added to level all stacks at the tallest height?' : 'How many unit faces are exposed, excluding the bottom?'}`
      : `図は立方体を下から積んだ段数を上から見たものです。${reverse ? '最も高い段にそろえるにはあと何個必要ですか。' : '底を除き、外に出ている小立方体の面は全部でいくつですか。'}`,
    figure: { kind: 'tower-grid', rows },
    answer,
    unit: reverse ? (en ? 'cubes' : '個') : en ? 'faces' : '面',
    steps: reverse
      ? [
          en
            ? 'Add the numbers to count the cubes already there.'
            : '各マスの段数を足すと今の個数になる。',
          `${rows.flat().join(' + ')} = ${blocks}`,
          `${Math.max(...rows.flat())} × 6 − ${blocks} = ${answer}`,
        ]
      : [
          en
            ? 'Top faces total 6. Count side faces by height differences. The outside height is zero.'
            : '上面は6面。側面は外を0段として隣との段差を足す。',
          en
            ? `Left and right by row give ${rows.map(sides).join(' + ')}. Front and back by column give ${rows[0].map((x, i) => sides([x, rows[1][i]])).join(' + ')}.`
            : `左右は行ごとに${rows.map(sides).join(' + ')}面。前後は列ごとに${rows[0].map((x, i) => sides([x, rows[1][i]])).join(' + ')}面。`,
          `6 + ${across} + ${along} = ${answer}`,
        ],
  };
};

function routes(w: number, h: number): number {
  const row = Array<number>(w + 1).fill(1);
  for (let i = 0; i < h; i++) for (let j = 1; j <= w; j++) row[j] += row[j - 1];
  return row[w];
}

const grid: Builder = (a, b, c, _reverse, en) => {
  const width = 4 + (a % 3),
    height = 5 + Math.floor(a / 3),
    x = 1 + (b % 3),
    y = 1 + c;
  const avoid = b >= 3;
  const start = routes(x, y),
    end = routes(width - x, height - y),
    total = routes(width, height);
  const answer = avoid ? total - start * end : start * end;
  return {
    prompt: en
      ? `Move only right or up along the grid. How many routes from S to G ${avoid ? 'avoid' : 'pass through'} P?`
      : `線に沿って右か上に進みます。SからGまで、Pを${avoid ? '通らない' : '通る'}道順は何通りですか。`,
    figure: { kind: 'route-grid', width, height, x, y },
    answer,
    unit: en ? 'routes' : '通り',
    steps: [
      en
        ? 'Start with 1. At each point, add the counts from the left and below.'
        : '出発点に1を書き、各交点に左と下から来る数の和を書く。',
      en
        ? `S to P gives ${start}. Restart at P with 1. P to G gives ${end}.`
        : `SからPは${start}通り。Pを1にして数え直すとGまで${end}通り。`,
      avoid
        ? `${en ? 'All routes minus those through P' : '全体からP経由を引く'}   ${total} − ${start} × ${end} = ${answer}`
        : `${start} × ${end} = ${answer}`,
    ],
  };
};

// 各校で重点の2題型を固定し、残りの4題型は2回で一巡する。
// 学校番号は公開済みの回を教材の並び替えに依存させないために固定する。
const plans: Record<
  SchoolTopic,
  [number, Builder, Builder, Builder, Builder, Builder, Builder]
> = {
  'challenge-kaisei': [0, notch, grid, weighing, depth, equation, towers],
  'challenge-azabu': [1, equation, weighing, grid, depth, towers, notch],
  'challenge-musashi': [2, weighing, notch, grid, equation, towers, depth],
  'challenge-nada': [3, towers, grid, equation, notch, weighing, depth],
  'challenge-oin': [4, depth, weighing, notch, towers, grid, equation],
  'challenge-shibumaku': [5, grid, depth, towers, equation, notch, weighing],
};
const orders = [
  [0, 2, 1, 3],
  [3, 1, 2, 0],
  [1, 2, 3, 0],
  [2, 0, 3, 1],
  [0, 3, 2, 1],
  [1, 3, 0, 2],
];

export function visualCheck(
  topic: SchoolTopic,
  en: boolean,
  round: number,
  count: number
): EntranceExamProblem[] {
  const [school, ...exercises] = plans[topic];
  return Array.from({ length: count }, (_, i) => {
    const r = (round - 1 + Math.floor(i / 4)) % ROUND_LIMITS.visual;
    // 6校×24回の条件を6×6×4に一対一で割り当てる。
    const id = ((24 * school + r) * 43) % 144;
    const c = Math.floor(id / 36);
    const slot = orders[r % orders.length][i % 4];
    const build = exercises[slot < 2 ? slot : slot + (r % 2) * 2];
    const { prompt, figure, answer, unit, steps } = build(
      (id + c) % 6,
      Math.floor(id / 6) % 6,
      c,
      (r + Math.floor(r / 2) + slot) % 2 === 1,
      en
    );
    if (!Number.isSafeInteger(answer) || answer <= 0)
      throw new Error('Invalid visual exercise');
    return {
      ...(en ? entranceWordEn : entranceWord)(prompt, answer, unit, steps),
      figure,
      id: `${generateId()}-${i}`,
    };
  });
}
