import type {
  CareMistake,
  CareProblem,
  CareStep,
  Grade,
  Operation,
} from '../../types';
import { generateId, randomInt } from '../utils/math';

type CareOperation = CareProblem['operation'];
type Difficulty = 'plain' | 'single' | 'chain' | 'hard';

/** 1枚の流れ。見本から自力へ進み、最後にくり上がり等の有無を見分ける。 */
const SHEET: readonly { step: CareStep; difficulty: Difficulty }[] = [
  { step: 'example', difficulty: 'hard' },
  { step: 'guided', difficulty: 'chain' },
  { step: 'guided', difficulty: 'hard' },
  { step: 'correct', difficulty: 'chain' },
  { step: 'solo', difficulty: 'single' },
  { step: 'solo', difficulty: 'chain' },
  { step: 'solo', difficulty: 'hard' },
  { step: 'solo', difficulty: 'hard' },
  { step: 'check', difficulty: 'plain' },
  { step: 'check', difficulty: 'chain' },
];

export const PLACE_NAMES = ['一', '十', '百', '千'] as const;

/** 一の位から順に並べた、1つの位の計算 */
export interface CareColumn {
  top: number;
  bottom: number;
  /** 下の位から来たくり上がり、または下の位へわたしたくり下がり */
  incoming: 0 | 1;
  /** 上の位へ送るくり上がり、または上の位からもらうくり下がり */
  outgoing: 0 | 1;
  /** くり上がり・くり下がりを反映した、この位で扱う数 */
  value: number;
  digit: number;
}

const digitsOf = (n: number): number[] =>
  String(n).split('').reverse().map(Number);
const fromDigits = (digits: number[]): number =>
  digits.reduce((sum, digit, place) => sum + digit * 10 ** place, 0);

export function getCareColumns(
  operand1: number,
  operand2: number,
  operation: Operation
): CareColumn[] {
  const bottoms = digitsOf(operand2);
  let incoming: 0 | 1 = 0;
  return digitsOf(operand1).map((top, place) => {
    const bottom = bottoms[place] ?? 0;
    const add = operation === 'addition';
    const outgoing: 0 | 1 = (
      add ? top + bottom + incoming >= 10 : top - incoming < bottom
    )
      ? 1
      : 0;
    const value = add
      ? top + bottom + incoming
      : top - incoming + outgoing * 10;
    const column = {
      top,
      bottom,
      incoming,
      outgoing,
      value,
      digit: add ? value % 10 : value - bottom,
    };
    incoming = outgoing;
    return column;
  });
}

const REVERSED = '大きい方からひいた';

/** よくあるミスの手順を、そのまま計算して誤答を作る。 */
export function getCareMistakes(
  grade: Grade,
  operand1: number,
  operand2: number,
  operation: CareOperation
): CareMistake[] {
  const columns = getCareColumns(operand1, operand2, operation);
  if (!columns.some((column) => column.outgoing)) return [];

  if (operation === 'addition') {
    if (grade === 1)
      return [
        {
          answer: operand1 + operand2 - 1,
          reason: `${operand1}を1つめに数えた`,
        },
      ];
    return [
      {
        answer: fromDigits(
          columns.map(({ top, bottom }, place) =>
            place === columns.length - 1 ? top + bottom : (top + bottom) % 10
          )
        ),
        reason: 'くり上がりの1を忘れた',
      },
    ];
  }

  const reversed = {
    answer: fromDigits(
      columns.map(({ top, bottom }) => Math.abs(top - bottom))
    ),
    reason: REVERSED,
  };
  if (grade === 1)
    return [
      {
        answer: 10 + operand2 - (operand1 % 10),
        reason: '一の位を逆にひいた',
      },
    ];
  const notReduced = {
    answer: fromDigits(
      columns.map(({ top, bottom }) => (top - bottom + 10) % 10)
    ),
    reason: '1へらし忘れた',
  };
  return reversed.answer === notReduced.answer
    ? [
        {
          answer: reversed.answer,
          reason: `${reversed.reason}／${notReduced.reason}`,
        },
      ]
    : [reversed, notReduced];
}

/** 誤答が最初に正答と食いちがう位（0 = 一の位） */
export function firstWrongPlace(answer: number, wrong: number): number {
  let place = 0;
  while (
    Math.floor(answer / 10 ** place) % 10 ===
      Math.floor(wrong / 10 ** place) % 10 &&
    answer !== wrong
  )
    place++;
  return place;
}

/** いちばん上の位までの、およその数と答え（2〜4桁用） */
export function getCareEstimate({
  grade,
  operation,
  operand1,
  operand2,
}: Pick<CareProblem, 'grade' | 'operation' | 'operand1' | 'operand2'>): [
  number,
  number,
  number,
] {
  const unit = 10 ** (grade - 1);
  const a = Math.round(operand1 / unit) * unit;
  const b = Math.round(operand2 / unit) * unit;
  return [a, b, operation === 'addition' ? a + b : a - b];
}

/** およその答えが0になったり、正答から離れすぎたりしない組か */
function hasUsefulEstimate(
  grade: Grade,
  operation: CareOperation,
  operand1: number,
  operand2: number
): boolean {
  const total = getCareEstimate({ grade, operation, operand1, operand2 })[2];
  const answer =
    operation === 'addition' ? operand1 + operand2 : operand1 - operand2;
  return total > 0 && Math.abs(total - answer) <= 10 ** (grade - 1) / 2;
}

/** 見本に添える、一の位からの考え方 */
export function explainCareColumns(problem: CareProblem): string[] {
  const columns = getCareColumns(
    problem.operand1,
    problem.operand2,
    problem.operation
  );
  const [a, b, total] = getCareEstimate(problem);
  const steps: string[] = [
    `だいたい（何${PLACE_NAMES[problem.grade - 1]}）${a}${problem.operation === 'addition' ? '＋' : '−'}${b}＝${total}。さいごに 答えと くらべよう`,
  ];
  // 0からはもらえないので、0でない位までさかのぼる。
  if (
    problem.operation === 'subtraction' &&
    columns[0].outgoing &&
    columns[1].top === 0
  ) {
    const source = columns.findIndex(({ top }, place) => place > 0 && top > 0);
    steps.push(
      `十のくらいは0。${PLACE_NAMES[source]}のくらいから じゅんに くずす`
    );
  }
  const columnSteps = columns.map((column, place) => {
    const { top, bottom, incoming, outgoing, value, digit } = column;
    const label = `${PLACE_NAMES[place]}のくらい：`;
    if (problem.operation === 'addition') {
      const formula = `${incoming ? '1＋' : ''}${top}＋${bottom}＝${value}`;
      return (
        label +
        formula +
        (outgoing && place < columns.length - 1
          ? `。${digit}を書いて、${PLACE_NAMES[place + 1]}のくらいに1くり上げる`
          : '')
      );
    }
    const reduced =
      incoming && top > 0
        ? `${PLACE_NAMES[place - 1]}に1わたして ${top}→${top - 1}。`
        : '';
    const borrowed = outgoing
      ? incoming && top === 0
        ? `${PLACE_NAMES[place + 1]}のくらいから10もらい、${PLACE_NAMES[place - 1]}に1わたして 9。`
        : `${PLACE_NAMES[place + 1]}のくらいから10もらって ${value}。`
      : '';
    return `${label}${reduced}${borrowed}${value}−${bottom}＝${digit}`;
  });
  return [...steps, ...columnSteps];
}

function borrowPlaces(places: number, difficulty: Difficulty): boolean[] {
  const flags = Array<boolean>(places).fill(false);
  if (difficulty === 'hard') return flags.fill(true);
  if (difficulty === 'plain') return flags;
  if (difficulty === 'single' || places < 2) {
    flags[randomInt(0, places - 1)] = true;
    return flags;
  }
  const start = randomInt(0, places - 2);
  flags[start] = flags[start + 1] = true;
  return flags;
}

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

/** 条件を満たす数字の組から等確率で選ぶ。片方を先に決めると9に偏るため。 */
function pickDigits(
  valid: (a: number, b: number) => boolean
): [number, number] {
  const pairs = DIGITS.flatMap((a) =>
    DIGITS.filter((b) => b > 0 && valid(a, b)).map((b): [number, number] => [
      a,
      b,
    ])
  );
  return pairs[randomInt(0, pairs.length - 1)];
}

/**
 * 位ごとに条件を満たす数字を選ぶ。再試行しないので乱数が偏っても終わる。
 * zeroOnes は、ひかれる数の一の位を0にする（500−178）。
 */
export function writtenOperands(
  grade: Grade,
  operation: CareOperation,
  difficulty: Difficulty,
  zeroOnes = false
): [number, number] {
  const topPlace = grade - 1;
  const carries = borrowPlaces(topPlace, difficulty);
  const top: number[] = [];
  const bottom: number[] = [];
  for (let place = 0; place <= topPlace; place++) {
    const incoming = place > 0 && carries[place - 1] ? 1 : 0;
    const outgoing = place < topPlace && carries[place];
    // 「hard」は、くずす先の位が0になる引き算（402−178、5003−1678）。
    const zero =
      place === 0
        ? zeroOnes
        : difficulty === 'hard' && (place === 1 || randomInt(0, 1) === 1);
    const [a, b] = pickDigits((a, b) => {
      if (operation === 'addition')
        return a > 0 && a + b + incoming >= 10 === outgoing;
      // 上の位の答えを1以上にして、桁数をそろえる。
      if (!outgoing) return a - incoming > b;
      if (zero) return a === 0;
      return (a > 0 || place === 0) && a - incoming < b;
    });
    top.push(a);
    bottom.push(b);
  }
  return [fromDigits(top), fromDigits(bottom)];
}

function grade1Operands(
  operation: CareOperation,
  difficulty: Difficulty
): [number, number] {
  const plain = difficulty === 'plain';
  if (operation === 'addition')
    return pickDigits((a, b) =>
      plain ? a > 1 && a + b < 10 : a >= b && a + b > 10
    );
  const [ones, b] = pickDigits((a, b) => (plain ? a > b : a > 0 && a < b));
  return [10 + ones, b];
}

/** まちがい直しに使う誤答。ミスをした位と、数字がちがう位がずれるものは除く。 */
function showableMistakes(
  grade: Grade,
  a: number,
  b: number,
  operation: CareOperation,
  mistakes: CareMistake[]
): CareMistake[] {
  if (grade === 1 || operation === 'addition') return mistakes;
  const firstBorrow = getCareColumns(a, b, operation).findIndex(
    (column) => column.outgoing
  );
  // 差が5の位は、逆にひいても同じ数字になる（12−7 と 7−2）。
  return mistakes.filter(
    (mistake) =>
      mistake.reason !== REVERSED ||
      firstWrongPlace(a - b, mistake.answer) === firstBorrow
  );
}

export function generateCareProblems(
  grade: Grade,
  operation: CareOperation,
  count: number
): CareProblem[] {
  const used = new Set<string>();
  let plainFirst = true;
  return Array.from({ length: count }, (_, index) => {
    const slot = index % SHEET.length;
    if (slot === 0) {
      used.clear();
      plainFirst = randomInt(0, 1) === 0;
    }
    const { step } = SHEET[slot];
    // くり上がりのない問題の位置を固定せず、自分で見分けられるようにする。
    const difficulty =
      step === 'check' && !plainFirst
        ? SHEET[slot === 8 ? 9 : 8].difficulty
        : SHEET[slot].difficulty;
    let operands: [number, number];
    let attempts = 0;
    do {
      operands =
        grade === 1
          ? grade1Operands(operation, difficulty)
          : writtenOperands(grade, operation, difficulty, slot === 7);
    } while (
      (used.has(operands.join()) ||
        (grade > 1 &&
          (step === 'example' || step === 'check') &&
          !hasUsefulEstimate(grade, operation, ...operands))) &&
      ++attempts < 100
    );
    used.add(operands.join());
    const [operand1, operand2] = operands;
    const mistakes = getCareMistakes(grade, operand1, operand2, operation);
    const showable = showableMistakes(
      grade,
      operand1,
      operand2,
      operation,
      mistakes
    );
    return {
      id: generateId(),
      type: 'care',
      grade,
      step,
      operation,
      operand1,
      operand2,
      answer:
        operation === 'addition' ? operand1 + operand2 : operand1 - operand2,
      mistakes,
      ...(step === 'correct' && {
        shownMistake: showable[randomInt(0, showable.length - 1)],
      }),
    };
  });
}
