import { bank, sum } from './shared';
import { gcd } from '../../entrance-exam-shared';

const pyramid = bank(
  [
    [15, 12, 18, 12],
    [16, 12, 20, 15],
    [20, 15, 25, 10],
    [24, 18, 30, 25],
    [30, 20, 15, 9],
    [18, 15, 24, 8],
  ],
  ([a, b, h, top], inverse) => {
    const whole = (a * b * h) / 3;
    const small = (((a * top) / h) * ((b * top) / h) * top) / 3;
    const lower = whole - small;
    const m = top / gcd(top, h);
    const n = h / gcd(top, h);
    const answer = inverse ? h - top : lower;
    const ratio = `${m}:${n}`;
    return {
      question: [
        `底面が${a}cm×${b}cmの長方形、高さ${h}cmの四角すいを底面に平行に切ります。四角すいの体積は底面積×高さ÷3です。` +
          (inverse
            ? `下の立体の体積は${lower}cm³です。底面から切り口までの高さは何cmですか。`
            : `頂点から切り口までの高さが${top}cmなら、下の立体の体積は何cm³ですか。`),
        `A pyramid has a ${a} cm by ${b} cm rectangular base and height ${h} cm. Cut parallel to the base. Pyramid volume is base area × height ÷ 3. ` +
          (inverse
            ? `The lower solid has volume ${lower} cm³. How high above the base is the cut?`
            : `The top pyramid is ${top} cm high. What is the volume below the cut?`),
      ],
      answer,
      unit: inverse ? ['cm', 'cm'] : ['cm³', 'cm³'],
      steps: [
        [
          `全体は${a} × ${b} × ${h} ÷ 3 = ${whole}cm³。` +
            (inverse ? `上は${whole} − ${lower} = ${small}cm³。` : ''),
          `Full volume is ${a} × ${b} × ${h} ÷ 3 = ${whole} cm³.` +
            (inverse
              ? ` Top volume is ${whole} − ${lower} = ${small} cm³.`
              : ''),
        ],
        inverse
          ? [
              `上と全体の体積比は${m ** 3}:${n ** 3}。縦・横・高さが同じ比で縮むので、高さの比は${ratio}。`,
              `The volume ratio is ${m ** 3}:${n ** 3}. Three lengths scale alike, so the height ratio is ${ratio}.`,
            ]
          : [
              `上と全体の高さの比は${ratio}。縦・横も同じ比なので、上の体積は${whole} × ${m ** 3} ÷ ${n ** 3} = ${small}cm³。`,
              `All lengths scale by ${m}/${n}. Top volume is ${whole} × ${m ** 3} ÷ ${n ** 3} = ${small} cm³.`,
            ],
        inverse
          ? [
              `底面から${h} − ${h} × ${m} ÷ ${n} = ${answer}cm。`,
              `From the base, ${h} − ${h} × ${m} ÷ ${n} = ${answer} cm.`,
            ]
          : [
              `下は${whole} − ${small} = ${answer}cm³。`,
              `Lower volume is ${whole} − ${small} = ${answer} cm³.`,
            ],
      ],
    };
  }
);

const stacks = bank(
  [
    [
      [3, 5, 2],
      [4, 2, 5],
    ],
    [
      [4, 1, 3],
      [2, 4, 3],
    ],
    [
      [2, 6, 4],
      [6, 3, 5],
    ],
    [
      [5, 2, 4],
      [3, 5, 1],
    ],
    [
      [3, 2, 5],
      [5, 1, 2],
    ],
    [
      [4, 6, 3],
      [2, 6, 5],
    ],
  ],
  ([front, side], area) => {
    const rows = side.map((r) => front.map((c) => Math.min(r, c)));
    const cols = front.map((_, x) => rows.map((row) => row[x]));
    // 両端に高さ0の列を置くと、隣り合う高さの差の合計が露出した側面の数。
    const exposed = ([x, y, z]: number[]): number =>
      x + Math.abs(y - x) + Math.abs(z - y) + z;
    const across = sum(rows.map(exposed));
    const along = sum(cols.map(exposed));
    const totals = rows.map(sum);
    const answer = area ? 9 + across + along : sum(totals);
    const table = rows.map((row) => row.join(',')).join(' / ');
    return {
      question: [
        `3×3の各マスに一辺1cmの立方体を下から積みます。正面から見た各列の最高の段数は左から${front.join('、')}、横から見た各行の最高の段数は手前から${side.join('、')}です。` +
          (area
            ? 'できるだけ多く積んだとき、底を除く表面積は何cm²ですか。'
            : '最大で何個積めますか。'),
        `Stack unit cubes of side 1 cm on a 3 by 3 grid from the floor up. Column maxima from left to right are ${front.join(', ')}. Row maxima from front to back are ${side.join(', ')}. ` +
          (area
            ? 'With the most cubes possible, find the exposed area excluding the bottom.'
            : 'What is the largest number of cubes possible?'),
      ],
      answer,
      unit: area ? ['cm²', 'cm²'] : ['個', 'cubes'],
      steps: [
        [
          '各マスは行と列の上限の小さい方まで積める。両方向の最大値が同じなので全ての上限を同時に満たせる。',
          'Take the smaller limit in each cell. Equal overall maxima let every row and column reach its limit.',
        ],
        [`手前の行から順に ${table}。`, `Rows from the front are ${table}.`],
        area
          ? [
              `外を0段として隣との段差を足す。上面9、左右${across}、前後${along}で計${answer}cm²。`,
              `Sum adjacent height differences with 0 outside. Top 9 + sides ${across} + front and back ${along} = ${answer} cm².`,
            ]
          : [
              `各行の合計を足すと ${totals.join(' + ')} = ${answer}個。`,
              `Add row totals, ${totals.join(' + ')} = ${answer} cubes.`,
            ],
      ],
    };
  }
);
export const shibumaku = [pyramid, stacks];
