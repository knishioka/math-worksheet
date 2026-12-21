import { bank, sum } from './shared';

import { gcd } from '../../entrance-exam-shared';
const multiples = bank(
  [
    [5, 2],
    [6, 3],
    [7, 1],
    [6, 4],
    [7, 5],
    [8, 6],
  ],
  ([max, mark], exclude) => {
    const groups = new Map<number, string[]>();
    const digits = Array.from({ length: max + 1 }, (_, i) => i);
    for (let n = 4; n < 100; n += 4) {
      const a = Math.floor(n / 10),
        b = n % 10;
      if (a > max || b > max || a === b) continue;
      const choices = digits.filter(
        (c) =>
          c !== 0 && c !== a && c !== b && [a, b, c].includes(mark) !== exclude
      ).length;
      if (!choices) continue;
      const pairs = groups.get(choices) ?? [];
      pairs.push(`${a}${b}`);
      groups.set(choices, pairs);
    }
    const table = [...groups]
      .map(([k, ends]) => `${ends.join(',')}→${k}`)
      .join(' / ');
    const answer = sum([...groups].map(([k, ends]) => k * ends.length));
    const calc = [...groups]
      .map(([k, ends]) => `${ends.length} × ${k}`)
      .join(' + ');
    return {
      question: [
        `0から${max}までの数字から異なる3個を選んで並べ、3桁の整数を作ります。数字の${mark}を${exclude ? '使わない' : '必ず使う'}とき、4の倍数は何個できますか。`,
        `Form three-digit numbers using distinct digits from 0 through ${max}. How many multiples of 4 can you make ${exclude ? 'without' : 'using'} the digit ${mark}?`,
      ],
      answer,
      unit: ['個', 'numbers'],
      steps: [
        [
          '下2桁が4の倍数ならよい。十の位は0でもよいが、百の位は0にできない。',
          'Test divisibility by 4 on the last two digits. Only the hundreds place must be nonzero.',
        ],
        [
          `条件に合う下2桁→百の位の選び方の数は ${table}。`,
          `Valid endings → number of hundreds choices are ${table}.`,
        ],
        [`${calc} = ${answer}個。`, `${calc} = ${answer} numbers.`],
      ],
    };
  }
);

// 0のほかに奇数2個と偶数1個を使い、どちらの問いにも一の位の候補を2個残す。
const placeValues = bank(
  [
    [1, 4, 7],
    [3, 6, 9],
    [1, 5, 8],
    [2, 5, 7],
    [3, 4, 5],
    [2, 7, 9],
  ],
  (nonzero, odd) => {
    const digits = [0, ...nonzero];
    const last = digits.filter((n) => n % 2 === Number(odd));
    const subtotals = last.map((u) => {
      const s = sum(nonzero) - u;
      return u === 0 ? s * 2 * 1110 : s * 2110 + 4 * u;
    });
    const answer = sum(subtotals);
    const rule = last.includes(0);
    const values = digits.join(', ');
    return {
      question: [
        `数字 ${values} を1回ずつ使ってできる4桁の${odd ? '奇数' : '偶数'}をすべて足すといくつですか。千の位に0は置けません。`,
        `Using each of ${values} once, find the sum of all four-digit ${odd ? 'odd' : 'even'} numbers you can form. No leading zero is allowed.`,
      ],
      answer,
      unit: ['', ''],
      steps: [
        [
          `一の位を決め、残り3個の和をSとする。` +
            (rule
              ? '一の位が0なら6通りで、各数字が各位に2回ずつ現れ、和は2220×S。'
              : ''),
          'Fix the units digit and call the sum of the others S.' +
            (rule
              ? ' For units 0, six orders give each digit twice per place, totaling 2220 × S.'
              : ''),
        ],
        [
          '一の位が0以外なら4通り。残った0以外の各数字は千に2回、百と十に1回ずつ。和は2110×S＋一の位×4。',
          'Otherwise four orders put each remaining nonzero digit twice in thousands and once in hundreds and tens. Use 2110 × S plus four times the units digit.',
        ],
        [
          `一の位が${last.join('、')}の順に、${subtotals.join(' + ')} = ${answer}。`,
          `For units ${last.join(' and ')}, add ${subtotals.join(' + ')} = ${answer}.`,
        ],
      ],
    };
  }
);
// 8個の三角すいが重ならない範囲に限定する。
const corners = bank(
  [
    [10, 3],
    [16, 6],
    [21, 9],
    [26, 12],
    [32, 15],
    [40, 18],
  ],
  ([side, leg], inverse) => {
    if (2 * leg >= side) throw new Error('Overlapping corner cuts');
    const whole = side ** 3;
    const one = leg ** 3 / 6;
    const removed = 8 * one;
    const left = whole - removed;
    const answer = inverse ? leg : left;
    return {
      question: [
        `一辺${side}cmの立方体の各頂点から、その頂点に集まる3辺上に同じ距離${inverse ? '（一辺の半分未満）' : leg + 'cm'}の印をつけます。各頂点を3つの印を通る平面で同じように切り落とします。三角すいの体積は底面積×高さ÷3です。` +
          (inverse
            ? `残りの体積が${left}cm³なら、頂点から印までは何cmですか。`
            : '残りの体積は何cm³ですか。'),
        `At every vertex of a cube of side ${side} cm, mark the three incident edges ${inverse ? 'at the same distance (less than half a side)' : leg + ' cm'} from the vertex. Cut off each corner through its three marks. Pyramid volume is base area × height ÷ 3. ` +
          (inverse
            ? `If ${left} cm³ remains, find the marked distance.`
            : 'What volume remains?'),
      ],
      answer,
      unit: inverse ? ['cm', 'cm'] : ['cm³', 'cm³'],
      steps: [
        [
          `元は${whole}cm³。切り落とす8個は同じ形と大きさで重ならない。`,
          `The cube holds ${whole} cm³. The eight identical corner pieces do not overlap.`,
        ],
        [
          `印までを□cmとすると、1個は直角三角形を底面とするので□ × □ × □ ÷ 6。`,
          `For distance d, the right triangle base gives d × d × d ÷ 6 per corner.`,
        ],
        inverse
          ? [
              `□ × □ × □ = (${whole} − ${left}) ÷ 8 × 6 = ${leg ** 3}。よって${leg}cm。`,
              `d × d × d = (${whole} − ${left}) ÷ 8 × 6 = ${leg ** 3}, so d = ${leg} cm.`,
            ]
          : [
              `全部で${leg} × ${leg} × ${leg} × 8 ÷ 6 = ${removed}cm³。残りは${whole} − ${removed} = ${answer}cm³。`,
              `All cuts remove ${removed} cm³. This leaves ${whole} − ${removed} = ${answer} cm³.`,
            ],
      ],
    };
  }
);

const track = bank(
  [
    [360, 63, 75, 93],
    [420, 74, 95, 109],
    [480, 65, 81, 105],
    [600, 86, 116, 136],
    [540, 78, 105, 123],
    [720, 91, 127, 175],
  ],
  ([length, a, b, c], where) => {
    const factor = gcd(b - a, c - a);
    const time = length / factor;
    const offset = (a * time) % length;
    const answer = where ? offset : time;
    return {
      question: [
        `1周${length}mのコースをA、B、Cが同じ地点から同時に同じ向きに走ります。分速は順に${a}m、${b}m、${c}mです。` +
          (where
            ? '初めて全員がまたそろう地点は、出発点から進行方向に何m先ですか。1周未満で答えましょう。'
            : '初めて全員がまた同じ地点にそろうのは何分後ですか。'),
        `A, B and C start together at one point on a ${length} m track in the same direction at ${a}, ${b} and ${c} m/min. ` +
          (where
            ? 'At their first reunion, how far along the track are they from the start? Give less than a lap.'
            : 'How many minutes until all three first meet again?'),
      ],
      answer,
      unit: where ? ['m', 'm'] : ['分', 'min'],
      steps: [
        [
          `Aに対してBは毎分${b - a}m、Cは毎分${c - a}mずつ先に進む。`,
          `Relative to A, B gains ${b - a} and C gains ${c - a} meters per minute.`,
        ],
        [
          `差が両方とも周の整数倍になる最初の周回差は、速さの差の比を簡単にした${(b - a) / factor}:${(c - a) / factor}。`,
          `The first pair of whole lap gains has the reduced ratio ${(b - a) / factor}:${(c - a) / factor}.`,
        ],
        [
          `${length} × ${(b - a) / factor} ÷ ${b - a} = ${time}分後。` +
            (where
              ? `${a} × ${time}を${length}で割った余りは${offset}m。`
              : ''),
          `They meet after ${length} × ${(b - a) / factor} ÷ ${b - a} = ${time} min.` +
            (where
              ? ` Divide ${a} × ${time} by ${length}. Remainder ${offset} m.`
              : ''),
        ],
      ],
    };
  }
);

export const nada = [multiples, placeValues, corners, track];
