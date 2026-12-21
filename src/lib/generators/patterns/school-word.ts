import type { SchoolWordPattern } from '../../../config/school-word-patterns';
import type { Operation, WordProblem } from '../../../types';
import {
  balancedVariants,
  generateId,
  randomInt,
  shuffle,
} from '../../utils/math';

export type Exercise = Pick<
  WordProblem,
  'operation' | 'problemText' | 'answer' | 'unit' | 'solutionSteps'
>;

export function exercise(
  problemText: string,
  operation: Operation,
  answer: number | string,
  unit: string,
  ...solutionSteps: string[]
): Exercise {
  return { problemText, operation, answer, unit, solutionSteps };
}

function percentAmounts(): { whole: number; percent: number; part: number } {
  const whole = randomInt(2, 9) * 10;
  const percent = randomInt(1, 9) * 10;
  return { whole, percent, part: (whole * percent) / 100 };
}

function simpleRatio(index: number): [number, number] {
  // 最大公約数が後からかける倍率と一致するよう、互いに素な組を使う。
  const pairs = [
    [1, 2],
    [1, 3],
    [2, 3],
    [2, 5],
    [3, 4],
    [3, 5],
    [3, 7],
    [4, 5],
    [5, 8],
  ];
  const [a, b] = pairs[randomInt(0, pairs.length - 1)];
  return index % 2 === 0 ? [a, b] : [b, a];
}

function drive(): { speed: number; hours: number; distance: number } {
  const speed = randomInt(4, 9) * 10;
  const hours = randomInt(2, 6);
  return { speed, hours, distance: speed * hours };
}

const exercises: Record<SchoolWordPattern, (index: number) => Exercise> = {
  'word-add-ten-jap': () => {
    const a = randomInt(1, 9);
    const b = randomInt(1, 10 - a);
    return exercise(
      `あかい はなが ${a}ほん、しろい はなが ${b}ほん。あわせて なんぼん？`,
      'addition',
      a + b,
      'ほん',
      `${a}＋${b}＝${a + b}`
    );
  },
  'word-sub-ten-jap': () => {
    const a = randomInt(2, 10);
    const b = randomInt(1, a);
    return exercise(
      `あめが ${a}こ あります。${b}こ たべました。のこりは なんこ？`,
      'subtraction',
      a - b,
      'こ',
      `${a}−${b}＝${a - b}`
    );
  },
  'word-difference-jap': (i) => {
    const a = randomInt(2, 10);
    const b = randomInt(1, a - 1);
    const red = i % 2 === 0;
    return exercise(
      `あかい たまが ${red ? a : b}こ、あおい たまが ${red ? b : a}こ。${red ? 'あか' : 'あお'}は なんこ おおい？`,
      'subtraction',
      a - b,
      'こ',
      `おおい ほうから ひく。${a}−${b}＝${a - b}`
    );
  },
  'word-two-changes-jap': (i) => {
    const start = randomInt(5, 9);
    const gain = randomInt(2, 9);
    const loss = randomInt(1, start - 1);
    const end = start + gain - loss;
    const up = `${gain}こ もらい`;
    const down = `${loss}こ あげ`;
    const first = `あめが ${start}こ。`;
    return i % 2 === 0
      ? exercise(
          `${first}${up}、${down}ました。いま なんこ？`,
          'subtraction',
          end,
          'こ',
          `${start}＋${gain}＝${start + gain}`,
          `${start + gain}−${loss}＝${end}`
        )
      : exercise(
          `${first}${down}、${up}ました。いま なんこ？`,
          'addition',
          end,
          'こ',
          `${start}−${loss}＝${start - loss}`,
          `${start - loss}＋${gain}＝${end}`
        );
  },

  'word-equal-groups-jap': (i) => {
    const each = randomInt(2, 5);
    const groups = randomInt(2, 4);
    return exercise(
      i % 2 === 0
        ? `おさらに いちごが ${each}こずつ。${groups}さらで 何こ？`
        : `はこに みかんが ${each}こずつ。${groups}はこで 何こ？`,
      'addition',
      each * groups,
      'こ',
      `${Array(groups).fill(each).join('＋')}＝${each * groups}`
    );
  },
  'word-product-jap': (i) => {
    const each = randomInt(2, 9);
    const groups = randomInt(2, 9);
    const text =
      i % 2 === 0
        ? `1ふくろに あめが ${each}こ。${groups}ふくろで 何こ？`
        : `${groups}人に あめを ${each}こずつ くばります。ぜんぶで 何こ？`;
    return exercise(
      text,
      'multiplication',
      each * groups,
      'こ',
      `${each}こが${groups}つ分。${each}×${groups}＝${each * groups}`
    );
  },
  'word-product-change-jap': (i) => {
    const each = randomInt(2, 9);
    const groups = randomInt(2, 9);
    const product = each * groups;
    const change = randomInt(1, each - 1);
    const add = i % 2 === 0;
    const end = add ? product + change : product - change;
    const text = add
      ? `ほかに ${change}こ。ぜんぶで`
      : `${change}こ 食べると のこりは`;
    return exercise(
      `あめが ${each}こずつ ${groups}ふくろ。${text} 何こ？`,
      add ? 'addition' : 'subtraction',
      end,
      'こ',
      `${each}×${groups}＝${product}`,
      `${product}${add ? '＋' : '−'}${change}＝${end}`
    );
  },

  'word-share-jap': () => {
    const people = randomInt(2, 9);
    const each = randomInt(2, 9);
    const total = each * people;
    return exercise(
      `あめ${total}こを${people}人で同じ数ずつ分けます。1人分は何こ？`,
      'division',
      each,
      'こ',
      `${total}÷${people}＝${each}`
    );
  },
  'word-group-count-jap': () => {
    const each = randomInt(2, 9);
    const bags = randomInt(2, 9);
    const total = each * bags;
    return exercise(
      `あめ${total}こを1袋に${each}こずつ入れます。何袋できますか。`,
      'division',
      bags,
      '袋',
      `${total}÷${each}＝${bags}`
    );
  },
  'word-remainder-jap': (i) => {
    const size = randomInt(2, 9);
    const full = randomInt(1, 9);
    const rest = randomInt(1, size - 1);
    const total = full * size + rest;
    const all = i % 2 === 1;
    return exercise(
      `みかん${total}こを1箱に${size}こまで入れます。${all ? '全部入れるには少なくとも何箱いる？' : 'いっぱいになる箱は多くて何箱？'}`,
      'division',
      all ? full + 1 : full,
      '箱',
      `${total}÷${size}＝${full} あまり${rest}`,
      all
        ? `残り${rest}こにも箱がいる。${full}＋1＝${full + 1}`
        : `残り${rest}こではいっぱいにならない。`
    );
  },

  'word-times-jap': () => {
    const base = randomInt(3, 20);
    const factor = randomInt(2, 9);
    return exercise(
      `赤いテープは${base}cm。青は赤の${factor}倍です。青は何cm？`,
      'multiplication',
      base * factor,
      'cm',
      `${base}×${factor}＝${base * factor}`
    );
  },
  'word-times-factor-jap': () => {
    const base = randomInt(3, 20);
    const factor = randomInt(2, 9);
    return exercise(
      `赤いテープは${base}cm、青は${base * factor}cm。青は赤の何倍？`,
      'division',
      factor,
      '倍',
      `赤をもとにする。${base * factor}÷${base}＝${factor}`
    );
  },
  'word-times-original-jap': () => {
    const base = randomInt(3, 20);
    const factor = randomInt(2, 9);
    const blue = base * factor;
    return exercise(
      `青いテープは${blue}cmで、赤の${factor}倍です。青は赤より何cm長い？`,
      'subtraction',
      blue - base,
      'cm',
      `赤は${blue}÷${factor}＝${base}（cm）`,
      `差は${blue}−${base}＝${blue - base}（cm）`
    );
  },

  'word-decimal-scale-jap': (i) => {
    const tenths = randomInt(1, 9) * 10 + randomInt(1, 9);
    const length = tenths / 10;
    return i % 2 === 0
      ? exercise(
          `${length}mのひもの10倍の長さは何m？`,
          'multiplication',
          tenths,
          'm',
          `${length}×10＝${tenths}`
        )
      : exercise(
          `${length}mのひもを10等分します。1本の長さは何m？`,
          'division',
          tenths / 100,
          'm',
          `${length}÷10＝${tenths / 100}`
        );
  },
  'word-equal-fractions-jap': () => {
    const d = randomInt(2, 9);
    const n = randomInt(1, d - 1);
    const factor = randomInt(2, 5);
    return exercise(
      `${n}/${d} Lは、1/${d * factor} Lの何個分ですか。`,
      'multiplication',
      n * factor,
      '個分',
      `分母が${factor}倍なので分子も${factor}倍。${n}×${factor}＝${n * factor}`
    );
  },
  'word-percent-hundred-jap': () => {
    const red = randomInt(1, 99);
    return exercise(
      `ボール100個のうち赤は${red}個。赤は全体の何％？`,
      'division',
      red,
      '％',
      `${red}÷100＝${red / 100}。百分率で${red}％。`
    );
  },
  'word-percent-part-jap': () => {
    const { whole, percent, part } = percentAmounts();
    return exercise(
      `ボール${whole}個のうち${percent}％が赤です。赤は何個？`,
      'multiplication',
      part,
      '個',
      `${percent}％＝${percent / 100}`,
      `${whole}×${percent / 100}＝${part}`
    );
  },
  'word-percent-rate-jap': () => {
    const { whole, percent, part } = percentAmounts();
    return exercise(
      `ボール${whole}個のうち赤は${part}個。赤は全体の何％？`,
      'division',
      percent,
      '％',
      `${part}÷${whole}＝${percent / 100}`,
      `${percent / 100}×100＝${percent}`
    );
  },
  'word-percent-whole-jap': () => {
    const { whole, percent, part } = percentAmounts();
    return exercise(
      `赤いボール${part}個が全体の${percent}％です。ボールは全部で何個？`,
      'division',
      whole,
      '個',
      `全体×${percent / 100}＝${part}`,
      `${part}÷${percent / 100}＝${whole}`
    );
  },
  'word-hourly-speed-jap': () => {
    const { speed, hours, distance } = drive();
    return exercise(
      `車が一定の速さで${distance}kmを${hours}時間で走りました。時速は？`,
      'division',
      speed,
      'km/時',
      `1時間分は${distance}÷${hours}＝${speed}`
    );
  },
  'word-hourly-distance-jap': () => {
    const { speed, hours, distance } = drive();
    return exercise(
      `車が時速${speed}kmで${hours}時間走りました。道のりは何km？`,
      'multiplication',
      distance,
      'km',
      `${speed}×${hours}＝${distance}`
    );
  },
  'word-duration-jap': () => {
    const { speed, hours, distance } = drive();
    return exercise(
      `車が時速${speed}kmで${distance}km走りました。何時間かかりましたか。`,
      'division',
      hours,
      '時間',
      `${distance}÷${speed}＝${hours}`
    );
  },
  'word-box-volume-jap': () => {
    const perRow = randomInt(2, 9);
    const rows = randomInt(2, 9);
    const layers = randomInt(2, 6);
    const base = perRow * rows;
    return exercise(
      `1cm³の立方体をたて${rows}個、横${perRow}個に並べ、${layers}段積みます。体積は何cm³？`,
      'multiplication',
      base * layers,
      'cm³',
      `1段は${rows}×${perRow}＝${base}（個）`,
      `${base}×${layers}＝${base * layers}`
    );
  },
  'word-triangle-area-jap': () => {
    const base = randomInt(2, 10) * 2;
    const height = randomInt(2, 15);
    const area = (base * height) / 2;
    return exercise(
      `底辺が${base}cm、高さが${height}cmの三角形の面積は何cm²？`,
      'division',
      area,
      'cm²',
      `${base}×${height}÷2＝${area}`
    );
  },

  'word-simple-ratio-jap': (i) => {
    const [a, b] = simpleRatio(i);
    const scale = randomInt(2, 9);
    return exercise(
      `赤玉と白玉の個数の比${a * scale}：${b * scale}を最も簡単な整数の比にしましょう。`,
      'division',
      `${a}：${b}`,
      '',
      `両方を最大公約数の${scale}で割る。`
    );
  },
  'word-equal-ratio-jap': (i) => {
    const [a, b] = simpleRatio(i);
    const scale = randomInt(2, 9);
    return exercise(
      `赤玉と白玉の個数の比は${a}：${b}。赤玉が${a * scale}個なら白玉は何個？`,
      'multiplication',
      b * scale,
      '個',
      `赤は${a * scale}÷${a}＝${scale}倍。`,
      `白も${b}×${scale}＝${b * scale}（個）`
    );
  },
  'word-ratio-share-jap': (i) => {
    const [a, b] = simpleRatio(randomInt(0, 1));
    const scale = randomInt(2, 9);
    const total = (a + b) * scale;
    const red = i % 2 === 0;
    const parts = red ? a : b;
    return exercise(
      `赤玉と白玉が計${total}個。赤と白の個数の比が${a}：${b}なら、${red ? '赤' : '白'}玉は何個？`,
      'multiplication',
      parts * scale,
      '個',
      `1つ分は${total}÷（${a}＋${b}）＝${scale}`,
      `${scale}×${parts}＝${scale * parts}`
    );
  },
  'word-proportion-intro-jap': () => {
    const sheets = randomInt(2, 9);
    const weight = sheets * randomInt(2, 8);
    const factor = randomInt(2, 5);
    return exercise(
      `同じ重さの紙が${sheets}枚で${weight}gです。枚数を${factor}倍にすると何g？`,
      'multiplication',
      weight * factor,
      'g',
      `重さも${factor}倍。${weight}×${factor}＝${weight * factor}`
    );
  },
  'word-proportional-jap': () => {
    const sheets = randomInt(2, 9);
    const grams = randomInt(2, 8);
    const target = sheets + randomInt(1, sheets - 1);
    return exercise(
      `同じ重さの紙が${sheets}枚で${sheets * grams}gです。${target}枚では何g？`,
      'multiplication',
      target * grams,
      'g',
      `1枚は${sheets * grams}÷${sheets}＝${grams}（g）`,
      `${grams}×${target}＝${grams * target}（g）`
    );
  },
  'word-inverse-jap': (i) => {
    const factor = randomInt(2, 4);
    const a = randomInt(2, 9);
    const b = randomInt(2, 9);
    const height = i % 2 === 0 ? a : a * factor;
    const width = i % 2 === 0 ? b * factor : b;
    const target = i % 2 === 0 ? a * factor : a;
    const area = height * width;
    return exercise(
      `たて${height}cm、横${width}cmの長方形。面積を変えずにたてを${target}cmにすると横は何cm？`,
      'division',
      area / target,
      'cm',
      `面積は${height}×${width}＝${area}（cm²）`,
      `${area}÷${target}＝${area / target}（cm）`
    );
  },
  'word-radius-jap': () => {
    const radius = randomInt(1, 20);
    return exercise(
      `直径が${radius * 2}cmの円の半径は何cm？`,
      'division',
      radius,
      'cm',
      `半径は直径の半分。${radius * 2}÷2＝${radius}`
    );
  },
  'word-range-jap': () => {
    const values = Array.from({ length: 5 }, () => randomInt(5, 30));
    const max = Math.max(...values);
    const min = Math.min(...values);
    return exercise(
      `読書時間は${values.join('、')}分です。最大値と最小値の差は何分？`,
      'subtraction',
      max - min,
      '分',
      `${max}−${min}＝${max - min}`
    );
  },
  'word-mode-jap': () => {
    const start = randomInt(2, 16);
    const step = randomInt(1, 4);
    const values = Array.from({ length: 4 }, (_, i) => start + step * i);
    const mode = values[randomInt(0, 3)];
    values.push(mode);
    shuffle(values);
    return exercise(
      `読書時間は${values.join('、')}分です。最頻値は何分？`,
      'addition',
      mode,
      '分',
      `${mode}分が2人で、ほかは1人ずつ。`
    );
  },
};

export function generateSchoolWordProblems(
  pattern: SchoolWordPattern,
  count: number
): WordProblem[] {
  return makeWordSheet(balancedVariants(count, 2), exercises[pattern]);
}

export function makeWordSheet(
  variants: number[],
  build: (i: number) => Exercise
): WordProblem[] {
  const seen = new Set<string>();
  return variants.map((i) => {
    let item = build(i);
    for (let retry = 0; retry < 30 && seen.has(item.problemText); retry++)
      item = build(i);
    seen.add(item.problemText);
    return { id: generateId(), type: 'word', showCalculation: true, ...item };
  });
}
