import type {
  DecFracAnswer,
  DecFracProblem,
  DecFracTopic,
  Fraction,
} from '../../types';
import { generateId, randomInt } from '../utils/math';

/* ---------- 小数（整数と小数点の下のけた数で持ち、誤差を出さない） ---------- */

interface Scaled {
  int: number;
  places: number;
}

export function parseDecimal(text: string): Scaled {
  const [whole, fraction = ''] = text.split('.');
  return { int: Number(whole + fraction), places: fraction.length };
}

/** 小数点の下の0を消した表記。0.06 や 3.5 のように書く。 */
export function formatDecimal({ int, places }: Scaled): string {
  const digits = String(int).padStart(places + 1, '0');
  const text =
    places === 0
      ? digits
      : `${digits.slice(0, -places)}.${digits.slice(-places)}`;
  return places === 0 ? text : text.replace(/\.?0+$/, '');
}

const decimal = (int: number, places: number): string =>
  formatDecimal({ int, places });

/** 小数点の下のけた数（3.50 なら 2） */
export const decimalPlaces = (text: string): number =>
  parseDecimal(text).places;

/* ---------- 分数 ---------- */

export const gcd = (a: number, b: number): number =>
  b === 0 ? Math.abs(a) : gcd(b, a % b);
const lcm = (a: number, b: number): number => (a / gcd(a, b)) * b;

export const reduce = ({ n, d }: Fraction): Fraction => {
  const g = gcd(n, d);
  return { n: n / g, d: d / g };
};

/** 帯分数は仮分数に直す */
export const improper = ({ n, d, whole = 0 }: Fraction): Fraction => ({
  n: whole * d + n,
  d,
});

export const sameValue = (a: DecFracAnswer, b: DecFracAnswer): boolean =>
  typeof a === 'string' || typeof b === 'string'
    ? a === b
    : improper(a).n * improper(b).d === improper(b).n * improper(a).d;

const pick = <T>(items: readonly T[]): T =>
  items[randomInt(0, items.length - 1)];

function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(0, i);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/* ---------- 出題の種類と、それぞれで起こりやすいまちがい ---------- */

type Draft = Omit<DecFracProblem, 'id' | 'type' | 'grade' | 'step' | 'topic'>;
type Mistake = NonNullable<DecFracProblem['shownMistake']>;

interface TopicPlan {
  grade: 5 | 6;
  /** 穴うめで1つずつ練習する種類 */
  variants: readonly string[];
  example: Draft;
  make: (variant: string) => Draft;
  /** まちがい直しに使う誤答。その種類で起こらないまちがいは undefined */
  mistakes: Record<string, (p: Draft) => Mistake | undefined>;
}

/**
 * 乱数がかたよって条件に合う数が見つからないときに使う問題。
 * まちがい直しでも、その種類で起こるまちがいを必ず作れる数にする。
 */
const FALLBACKS: Record<DecFracTopic, Record<string, Draft>> = {
  'dec-mult': {
    basic: {
      operation: 'multiplication',
      variant: 'basic',
      left: '3.6',
      right: '2.7',
      answer: '9.72',
    },
    'two-places': {
      operation: 'multiplication',
      variant: 'two-places',
      left: '1.25',
      right: '3.3',
      answer: '4.125',
    },
    'trailing-zero': {
      operation: 'multiplication',
      variant: 'trailing-zero',
      left: '2.5',
      right: '1.4',
      answer: '3.5',
    },
    small: {
      operation: 'multiplication',
      variant: 'small',
      left: '0.3',
      right: '0.2',
      answer: '0.06',
    },
  },
  'dec-div': {
    'integer-quotient': {
      operation: 'division',
      variant: 'integer-quotient',
      left: '8.4',
      right: '1.2',
      answer: '7',
    },
    'decimal-quotient': {
      operation: 'division',
      variant: 'decimal-quotient',
      left: '7.56',
      right: '2.8',
      answer: '2.7',
    },
    remainder: {
      operation: 'division',
      variant: 'remainder',
      left: '7.3',
      right: '0.4',
      answer: '18',
      remainder: '0.1',
    },
  },
  'frac-add-sub': {
    coprime: {
      operation: 'addition',
      variant: 'coprime',
      left: { n: 1, d: 3 },
      right: { n: 1, d: 4 },
      answer: { n: 7, d: 12 },
    },
    shared: {
      operation: 'addition',
      variant: 'shared',
      left: { n: 1, d: 4 },
      right: { n: 1, d: 6 },
      answer: { n: 5, d: 12 },
    },
    reduce: {
      operation: 'addition',
      variant: 'reduce',
      left: { n: 1, d: 6 },
      right: { n: 3, d: 10 },
      answer: { n: 7, d: 15 },
    },
  },
  'frac-mult-div': {
    cancel: {
      operation: 'multiplication',
      variant: 'cancel',
      left: { n: 3, d: 4 },
      right: { n: 2, d: 9 },
      answer: { n: 1, d: 6 },
    },
    divide: {
      operation: 'division',
      variant: 'divide',
      left: { n: 2, d: 5 },
      right: { n: 3, d: 4 },
      answer: { n: 8, d: 15 },
    },
    mixed: {
      operation: 'multiplication',
      variant: 'mixed',
      left: { n: 1, d: 2, whole: 1 },
      right: { n: 2, d: 3 },
      answer: { n: 1, d: 1 },
    },
  },
};

/* 小数のかけ算 */
function decMult(variant: string): Draft {
  const oneDecimal = (min: number, max: number): number => {
    let n = randomInt(min, max);
    while (n % 10 === 0) n = randomInt(min, max);
    return n;
  };
  let a: number;
  let aPlaces: number;
  let b: number;
  switch (variant) {
    case 'two-places':
      // 0.35×2.6 のように、小数点の下が2けたの数をかける
      [a, aPlaces, b] = [oneDecimal(12, 348), 2, oneDecimal(12, 49)];
      while ((a * b) % 10 === 0) b = oneDecimal(12, 49);
      break;
    case 'trailing-zero':
      // 2.5×1.4＝3.50 のように、積の最後が0になる
      [a, aPlaces, b] = [
        randomInt(1, 9) * 10 + 5,
        1,
        pick([12, 14, 16, 18, 22, 24, 26, 28, 32, 34]),
      ];
      break;
    case 'small':
      // 0.3×0.2＝0.06 のように、0を書き足す
      [a, aPlaces] = [pick([2, 3, 4]), 1];
      b = pick([2, 3, 4].filter((y) => a * y < 10));
      break;
    default:
      // 2.4×1.3 のように、1けたずつ
      [a, aPlaces, b] = [oneDecimal(12, 98), 1, oneDecimal(11, 49)];
      while ((a * b) % 10 === 0) b = oneDecimal(11, 49);
  }
  return {
    operation: 'multiplication',
    variant,
    left: decimal(a, aPlaces),
    right: decimal(b, 1),
    answer: decimal(a * b, aPlaces + 1),
  };
}

/* 小数のわり算（わる数は小数点の下1けた） */
function decDiv(variant: string): Draft {
  if (variant === 'remainder') {
    // 7.3÷0.4＝18 あまり 0.1
    const divisor = randomInt(3, 9);
    const quotient = randomInt(11, 29);
    let rest = randomInt(1, divisor - 1);
    // わられる数が整数にならないようにする（7.0 を出さない）。
    while ((divisor * quotient + rest) % 10 === 0)
      rest = randomInt(1, divisor - 1);
    return {
      operation: 'division',
      variant,
      left: decimal(divisor * quotient + rest, 1),
      right: decimal(divisor, 1),
      answer: String(quotient),
      remainder: decimal(rest, 1),
    };
  }
  let divisor = randomInt(12, 48);
  while (divisor % 10 === 0) divisor = randomInt(12, 48);
  if (variant === 'decimal-quotient') {
    // 9.12÷2.4＝3.8
    let quotient = randomInt(12, 49);
    while (quotient % 10 === 0) quotient = randomInt(12, 49);
    return {
      operation: 'division',
      variant,
      left: decimal(divisor * quotient, 2),
      right: decimal(divisor, 1),
      answer: decimal(quotient, 1),
    };
  }
  // 8.4÷1.2＝7。わられる数も小数にする。
  let quotient = randomInt(2, 9);
  while ((divisor * quotient) % 10 === 0) quotient = randomInt(2, 9);
  return {
    operation: 'division',
    variant,
    left: decimal(divisor * quotient, 1),
    right: decimal(divisor, 1),
    answer: String(quotient),
  };
}

/* 分数のたし算・ひき算（5年。分母のちがう真分数） */
const COPRIME: readonly (readonly [number, number])[] = [
  [2, 3],
  [2, 5],
  [3, 4],
  [3, 5],
  [2, 7],
  [4, 5],
  [3, 7],
];
const SHARED: readonly (readonly [number, number])[] = [
  [4, 6],
  [6, 8],
  [4, 10],
  [6, 9],
  [6, 10],
  [8, 12],
];

function fracAddSub(variant: string): Draft {
  for (let attempt = 0; attempt < 300; attempt++) {
    const [d1, d2] = shuffle(pick(variant === 'coprime' ? COPRIME : SHARED));
    const n1 = randomInt(1, d1 - 1);
    const n2 = randomInt(1, d2 - 1);
    const common = lcm(d1, d2);
    const subtraction = variant === 'reduce' ? randomInt(0, 1) === 1 : false;
    const top = subtraction
      ? (n1 * common) / d1 - (n2 * common) / d2
      : (n1 * common) / d1 + (n2 * common) / d2;
    if (top <= 0 || top >= common) continue;
    // 約分の練習では約分できる答え、ほかでは約分できない答えにする
    if (gcd(top, common) > 1 !== (variant === 'reduce')) continue;
    if (gcd(n1, d1) > 1 || gcd(n2, d2) > 1) continue;
    return {
      operation: subtraction ? 'subtraction' : 'addition',
      variant,
      left: { n: n1, d: d1 },
      right: { n: n2, d: d2 },
      answer: reduce({ n: top, d: common }),
    };
  }
  return FALLBACKS['frac-add-sub'][variant];
}

/* 分数のかけ算・わり算（6年） */
function fracMultDiv(variant: string): Draft {
  const proper = (): Fraction => {
    for (let attempt = 0; attempt < 50; attempt++) {
      const d = randomInt(2, 9);
      const n = randomInt(1, d - 1);
      if (gcd(n, d) === 1) return { n, d };
    }
    return { n: 1, d: 2 };
  };
  for (let attempt = 0; attempt < 300; attempt++) {
    const left = proper();
    const right = proper();
    if (variant === 'mixed') {
      // 1と1/2×2/3 のように、帯分数をかける
      const mixed = { ...left, whole: randomInt(1, 2) };
      const value = improper(mixed);
      const product = { n: value.n * right.n, d: value.d * right.d };
      if (gcd(product.n, product.d) === 1) continue;
      return {
        operation: 'multiplication',
        variant,
        left: mixed,
        right,
        answer: reduce(product),
      };
    }
    if (variant === 'divide') {
      if (left.n === right.n && left.d === right.d) continue;
      const quotient = { n: left.n * right.d, d: left.d * right.n };
      return {
        operation: 'division',
        variant,
        left,
        right,
        answer: reduce(quotient),
      };
    }
    // 3/4×2/9 のように、とちゅうで約分できる
    const product = { n: left.n * right.n, d: left.d * right.d };
    if (gcd(product.n, product.d) === 1) continue;
    return {
      operation: 'multiplication',
      variant,
      left,
      right,
      answer: reduce(product),
    };
  }
  return FALLBACKS['frac-mult-div'][variant];
}

const unreduced = (p: Draft): Fraction | undefined => {
  if (typeof p.left === 'string' || typeof p.right === 'string') return;
  const [a, b] = [improper(p.left), improper(p.right)];
  switch (p.operation) {
    case 'multiplication':
      return { n: a.n * b.n, d: a.d * b.d };
    case 'division':
      return { n: a.n * b.d, d: a.d * b.n };
    default: {
      const common = lcm(a.d, b.d);
      const sign = p.operation === 'addition' ? 1 : -1;
      return {
        n: (a.n * common) / a.d + (sign * b.n * common) / b.d,
        d: common,
      };
    }
  }
};

export const PLANS: Record<DecFracTopic, TopicPlan> = {
  'dec-mult': {
    grade: 5,
    variants: ['basic', 'two-places', 'trailing-zero', 'small'],
    example: {
      operation: 'multiplication',
      variant: 'basic',
      left: '2.4',
      right: '1.3',
      answer: '3.12',
    },
    make: decMult,
    mistakes: {
      // 小数点を、たし算のように多いほうのけた数だけで うつ
      align: (p) => {
        if (p.variant !== 'basic' && p.variant !== 'two-places') return;
        const [a, b] = [p.left, p.right].map((x) => parseDecimal(x as string));
        return {
          answer: decimal(a.int * b.int, Math.max(a.places, b.places)),
          reason: '小数点を、たし算のように そろえて うった',
        };
      },
      // 0.3×0.2 を 0.6 とする
      zero: (p) => {
        if (p.variant !== 'small') return;
        const [a, b] = [p.left, p.right].map((x) => parseDecimal(x as string));
        const int = a.int * b.int;
        return {
          answer: decimal(int, String(int).length),
          reason: 'けた数が たりないのに、0を 書き足していない',
        };
      },
      // 2.5×1.4 の 350 から0を消して 35 にしてから、2けた うつ
      trailing: (p) => {
        if (p.variant !== 'trailing-zero') return;
        const [a, b] = [p.left, p.right].map((x) => parseDecimal(x as string));
        let int = a.int * b.int;
        while (int % 10 === 0) int /= 10;
        return {
          answer: decimal(int, a.places + b.places),
          reason: '0を 先に 消してから 小数点を うった',
        };
      },
    },
  },
  'dec-div': {
    grade: 5,
    variants: ['integer-quotient', 'decimal-quotient', 'remainder'],
    example: {
      operation: 'division',
      variant: 'decimal-quotient',
      left: '9.12',
      right: '2.4',
      answer: '3.8',
    },
    make: decDiv,
    mistakes: {
      // わる数だけ10倍する（8.4÷12＝0.7）
      'divisor-only': (p) => {
        if (p.variant === 'remainder') return;
        const answer = parseDecimal(p.answer as string);
        return {
          answer: decimal(answer.int, answer.places + 1),
          reason: 'わる数だけ 10倍して、わられる数を 10倍していない',
        };
      },
      // あまりを、うつした後の小数点で書く（あまり 1）
      'remainder-point': (p) => {
        if (p.variant !== 'remainder') return;
        return {
          answer: p.answer,
          remainder: String(parseDecimal(p.remainder!).int),
          reason: 'あまりの 小数点を、もとの 位置に うっていない',
        };
      },
      // 商の小数点を うたない（3.8 を 38）
      'quotient-point': (p) => {
        if (p.variant !== 'decimal-quotient') return;
        return {
          answer: String(parseDecimal(p.answer as string).int),
          reason: '商の 小数点を うっていない',
        };
      },
    },
  },
  'frac-add-sub': {
    grade: 5,
    variants: ['coprime', 'shared', 'reduce'],
    example: {
      operation: 'addition',
      variant: 'coprime',
      left: { n: 1, d: 2 },
      right: { n: 1, d: 3 },
      answer: { n: 5, d: 6 },
    },
    make: fracAddSub,
    mistakes: {
      // 1/2＋1/3 を 2/5 とする
      across: (p) => {
        if (p.operation !== 'addition' || p.variant === 'reduce') return;
        const [a, b] = [p.left as Fraction, p.right as Fraction];
        return {
          answer: { n: a.n + b.n, d: a.d + b.d },
          reason: '分子どうし、分母どうしを たした',
        };
      },
      // 通分で分母だけかえる（1/2＋1/3 を 2/6）
      numerator: (p) => {
        if (p.variant === 'reduce') return;
        const [a, b] = [p.left as Fraction, p.right as Fraction];
        const top = p.operation === 'addition' ? a.n + b.n : a.n - b.n;
        if (top <= 0) return;
        const wrong = { n: top, d: lcm(a.d, b.d) };
        if (sameValue(wrong, p.answer)) return;
        return {
          answer: wrong,
          reason: '通分で 分母だけ かえて、分子に かけていない',
        };
      },
      // 約分しない
      unreduced: (p) => {
        if (p.variant !== 'reduce') return;
        return { answer: unreduced(p)!, reason: '約分していない' };
      },
    },
  },
  'frac-mult-div': {
    grade: 6,
    variants: ['cancel', 'divide', 'mixed'],
    example: {
      operation: 'division',
      variant: 'divide',
      left: { n: 2, d: 3 },
      right: { n: 4, d: 5 },
      answer: { n: 5, d: 6 },
    },
    make: fracMultDiv,
    mistakes: {
      // わる数を逆数にしない
      'no-invert': (p) => {
        if (p.variant !== 'divide') return;
        const [a, b] = [p.left as Fraction, p.right as Fraction];
        return {
          answer: reduce({ n: a.n * b.n, d: a.d * b.d }),
          reason: 'わる数を 逆数に しないで かけた',
        };
      },
      // わられる数を逆数にする
      'wrong-invert': (p) => {
        if (p.variant !== 'divide') return;
        const [a, b] = [p.left as Fraction, p.right as Fraction];
        const wrong = reduce({ n: a.d * b.d, d: a.n * b.n });
        if (sameValue(wrong, p.answer)) return;
        return { answer: wrong, reason: 'わられる数を 逆数に した' };
      },
      // 帯分数の整数を残して、分数の部分だけかける
      mixed: (p) => {
        if (p.variant !== 'mixed') return;
        const [a, b] = [p.left as Fraction, p.right as Fraction];
        return {
          answer: { ...reduce({ n: a.n * b.n, d: a.d * b.d }), whole: a.whole },
          reason: '帯分数を 仮分数に しないで、分数の 部分だけ かけた',
        };
      },
      unreduced: (p) => {
        if (p.variant !== 'cancel') return;
        return { answer: unreduced(p)!, reason: '約分していない' };
      },
    },
  },
};

/** 見本1 → 穴うめ（種類ごと） → まちがい直し2 → 自力。合わせて10問。 */
function buildSheet(topic: DecFracTopic): DecFracProblem[] {
  const plan = PLANS[topic];
  const used = new Set<string>();
  // 1/6＋1/10 と 1/6−1/10 のように、同じ数の組は1枚に1回だけにする。
  const key = (p: Draft): string => JSON.stringify([p.left, p.right]);
  used.add(key(plan.example));
  const create = (
    step: DecFracProblem['step'],
    draft: Draft
  ): DecFracProblem => ({
    id: generateId(),
    type: 'care',
    grade: plan.grade,
    step,
    topic,
    ...draft,
  });
  const fresh = (variant: string): Draft => {
    let draft = plan.make(variant);
    for (let i = 0; used.has(key(draft)) && i < 200; i++)
      draft = plan.make(variant);
    used.add(key(draft));
    return draft;
  };

  // 穴うめは3問。小数のかけ算は4種類あるので、0を書き足す問題を自力にまわす。
  const guidedVariants = plan.variants.slice(0, 3);
  const corrections = shuffle(Object.entries(plan.mistakes))
    .slice(0, 2)
    .map(([, mistake]) => {
      const variants = shuffle(plan.variants);
      for (const variant of variants)
        for (let i = 0; i < 20; i++) {
          const draft = plan.make(variant);
          const wrong = mistake(draft);
          if (!wrong || used.has(key(draft))) continue;
          used.add(key(draft));
          return create('correct', { ...draft, shownMistake: wrong });
        }
      // 乱数がかたよったときは、決まった数で作る。
      for (const variant of plan.variants) {
        const draft = FALLBACKS[topic][variant];
        const wrong = mistake(draft);
        if (wrong) return create('correct', { ...draft, shownMistake: wrong });
      }
      throw new Error(`no correction for ${topic}`);
    });
  const soloVariants = shuffle([
    ...plan.variants,
    ...shuffle(plan.variants).slice(0, 4 - plan.variants.length),
  ]);
  return [
    create('example', plan.example),
    ...guidedVariants.map((variant) => create('guided', fresh(variant))),
    ...corrections,
    ...soloVariants.map((variant) => create('solo', fresh(variant))),
  ];
}

export function generateDecFracProblems(
  topic: DecFracTopic,
  count: number
): DecFracProblem[] {
  const problems: DecFracProblem[] = [];
  while (problems.length < count) problems.push(...buildSheet(topic));
  return problems.slice(0, count);
}
