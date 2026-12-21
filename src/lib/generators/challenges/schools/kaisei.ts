import { bank, series, sum } from './shared';
import { lcm } from '../../entrance-exam-shared';

const cards = bank(
  [
    [17, 28, 11, 32, 23, 21, 35, 16],
    [24, 33, 13, 29, 36, 18, 26, 30],
    [31, 36, 24, 18, 27, 15, 32, 21],
    [19, 28, 23, 35, 14, 27, 29, 17],
    [32, 17, 26, 14, 21, 33, 38, 20],
    [18, 31, 29, 13, 35, 28, 24, 32],
  ],
  (row, low) => {
    const best = low ? Math.min : Math.max;
    const choices = [2, 3, 4, 5].map((i) => [
      best(...row.slice(0, i - 1)),
      row[i],
      best(...row.slice(i + 2)),
    ]);
    const totals = choices.map(sum);
    const answer = best(...totals);
    const example = choices[totals.indexOf(answer)].join(' + ');
    const values = row.join(', ');
    return {
      question: [
        `左から ${values} 点の札が並んでいます。隣り合う札を同時に選ばずに3枚取ります。合計は${low ? '最低' : '最高'}で何点ですか。ほかの選び方と比べて確かめましょう。`,
        `Cards in a row score ${values} points from left to right. Choose three with no two adjacent. What is the ${low ? 'lowest' : 'highest'} possible total? Compare the alternatives.`,
      ],
      answer,
      unit: ['点', 'points'],
      steps: [
        [
          '選んだ3枚の中央は左から3〜6番目。両隣を除くと、左右から独立に1枚ずつ選べる。',
          'The middle pick is in position 3 to 6. Skip its neighbors and choose independently on each side.',
        ],
        [
          `左右でそれぞれ${low ? '最小' : '最大'}の札を取った合計は順に ${totals.join(', ')}。`,
          `The best totals for these middle positions are ${totals.join(', ')}.`,
        ],
        [
          `よって ${example} = ${answer}点。`,
          `The optimum is ${example} = ${answer} points.`,
        ],
      ],
    };
  }
);

// A・B・Cの所要時間、持ち時間、各演目の得点
const stage = bank(
  [
    [4, 6, 9, 57, 6, 11, 16],
    [3, 5, 8, 44, 6, 8, 15],
    [4, 7, 10, 56, 8, 13, 17],
    [5, 7, 9, 56, 7, 13, 16],
    [3, 7, 11, 49, 5, 14, 23],
    [5, 6, 8, 55, 9, 12, 13],
  ],
  ([a, b, c, time, x, y, z], count) => {
    const plans: number[][] = [];
    for (let k = 1; k * c <= time - a - b; k++)
      for (let j = 1; j * b <= time - a - k * c; j++) {
        const i = (time - b * j - c * k) / a;
        if (Number.isInteger(i)) plans.push([i, j, k]);
      }
    const scores = plans.map(([i, j, k]) => i * x + j * y + k * z);
    const answer = count ? plans.length : Math.max(...scores);
    const list = plans.map((p) => '(' + p.join(',') + ')').join(' ');
    return {
      question: [
        `演目A、B、Cの1回の長さは、それぞれ${a}分、${b}分、${c}分かかります。それぞれを1回以上行い、すき間なく${time}分を使い切ります。` +
          (count
            ? '回数の組は何通りですか。順序は区別しません。'
            : `1回の得点が順に${x}点、${y}点、${z}点のとき、最高何点ですか。`),
        `Acts A, B and C last ${a}, ${b} and ${c} min respectively. Perform each at least once to fill exactly ${time} min with no gaps. ` +
          (count
            ? 'How many sets of counts are possible, ignoring order?'
            : `Each performance earns ${x}, ${y} and ${z} points respectively. What is the highest total?`),
      ],
      answer,
      unit: count ? ['通り', 'ways'] : ['点', 'points'],
      steps: [
        [
          `Cは最大${Math.floor((time - a - b) / c)}回。CとBを1回から順に試し、残りが${a}の正の倍数ならAで埋まる。`,
          `Try C from 1 to ${Math.floor((time - a - b) / c)}, then B from 1. Leave a positive multiple of ${a} for A.`,
        ],
        [`回数(A,B,C)は ${list}。`, `Counts (A,B,C) are ${list}.`],
        count
          ? [`全部で${answer}通り。`, `There are ${answer} ways.`]
          : [
              `各組の得点は ${scores.join(', ')}。最高${answer}点。`,
              `Scores are ${scores.join(', ')}. The maximum is ${answer}.`,
            ],
      ],
    };
  }
);
const tunnels = bank(
  [
    [10, 2],
    [12, 4],
    [14, 6],
    [15, 5],
    [18, 8],
    [21, 7],
  ],
  ([side, width], removed) => {
    const hole = side * width ** 2;
    const center = width ** 3;
    const cut = 3 * hole - 2 * center;
    const answer = removed ? cut : side ** 3 - cut;
    return {
      question: [
        `一辺${side}cmの立方体の正面、上面、右面の中央に、辺が面の辺と平行な一辺${width}cmの正方形をかきます。各正方形から向かいの面まで垂直に、同じ太さの穴をあけます。${removed ? '取り除いた' : '残った'}部分の体積は何cm³ですか。`,
        `A cube has side ${side} cm. Drill straight through from the centers of the front, top and right faces, perpendicular to each face. Each hole has a square section of side ${width} cm aligned with the edges. Find the volume ${removed ? 'removed' : 'left'}.`,
      ],
      answer,
      unit: ['cm³', 'cm³'],
      steps: [
        [
          `穴1本は${width} × ${width} × ${side} = ${hole}cm³。`,
          `Each hole takes ${width} × ${width} × ${side} = ${hole} cm³.`,
        ],
        [
          `どの2本の重なりも中央の一辺${width}cmの立方体。3回数えたので2回分引く。`,
          `Every pair overlaps in the same central cube of side ${width} cm. It was counted three times, so subtract it twice.`,
        ],
        [
          `穴の合計は${hole} × 3 − ${center} × 2 = ${cut}cm³。` +
            (removed ? '' : `残りは${side ** 3} − ${cut} = ${answer}cm³。`),
          `Removed volume is ${hole} × 3 − ${center} × 2 = ${cut} cm³.` +
            (removed
              ? ''
              : ` This leaves ${side ** 3} − ${cut} = ${answer} cm³.`),
        ],
      ],
    };
  }
);

// 紙の幅、窓の幅、共通の高さ、秒速、重なりの幅
const slide = bank(
  [
    [12, 24, 7, 2, 4],
    [18, 30, 6, 3, 6],
    [20, 32, 9, 4, 8],
    [16, 28, 8, 2, 10],
    [15, 33, 5, 3, 9],
    [24, 40, 12, 4, 16],
  ],
  ([card, window, h, v, overlap], inverse) => {
    const area = overlap * h;
    const duration = (card + window - 2 * overlap) / v;
    const answer = inverse ? area : duration;
    const distance = duration * v;
    const calc = inverse
      ? `(${card + window} − ${distance}) ÷ 2 = ${overlap}`
      : `${area} ÷ ${h} = ${overlap}`;
    return {
      question: [
        `横${card}cmの紙が横${window}cmの窓の後ろを左から右へ秒速${v}cmで通り抜けます。どちらも高さ${h}cmの長方形で上端はそろっています。` +
          (inverse
            ? `紙が見え始めてから隠れ終わるまでに、見える面積が同じになる2時点が${duration}秒離れています。その面積は何cm²ですか。`
            : `見える紙の面積が${area}cm²になるのは2回あります。何秒離れていますか。`),
        `A card ${card} cm wide slides completely past a window ${window} cm wide, moving right at ${v} cm/s. Both are rectangles ${h} cm high with level tops. ` +
          (inverse
            ? `During the pass, equal areas are visible at two instants ${duration} seconds apart. What is that area?`
            : `How many seconds separate the two instants when ${area} cm² is visible?`),
      ],
      answer,
      unit: inverse ? ['cm²', 'cm²'] : ['秒', 's'],
      steps: [
        [
          `通過全体で${card} + ${window} = ${card + window}cm進む。初めと終わりから同じ幅ずつ進んだときに面積が等しい。`,
          `The full pass spans ${card + window} cm. Equal areas on entry and exit cut off equal distances at both ends.`,
        ],
        [`見える幅は${calc}cm。`, `Visible width is ${calc} cm.`],
        inverse
          ? [
              `面積は${overlap} × ${h} = ${answer}cm²。`,
              `Area is ${overlap} × ${h} = ${answer} cm².`,
            ]
          : [
              `間の時間は(${card + window} − 2 × ${overlap}) ÷ ${v} = ${answer}秒。`,
              `Time is (${card + window} − 2 × ${overlap}) ÷ ${v} = ${answer} s.`,
            ],
      ],
    };
  }
);

export const kaisei = [cards, stage, tunnels, slide];

const badges = series((a, b, c, d, neither) => {
  const m = a + 3,
    n = b + 7,
    start = 13 + 17 * c,
    end = 184 + 23 * d;
  const count = (k: number): number =>
    Math.floor(end / k) - Math.floor((start - 1) / k);
  const both = count(lcm(m, n)),
    x = count(m),
    y = count(n);
  const answer = neither ? end - start + 1 - x - y + both : x + y - 2 * both;
  return {
    question: [
      `${start}番から${end}番までの名札が1枚ずつあります。${m}の倍数に赤、${n}の倍数に青の印をつけます。${neither ? '印のない' : '印が1色だけの'}名札は何枚ですか。`,
      `Badges are numbered ${start} through ${end}. Mark multiples of ${m} red and multiples of ${n} blue. How many badges have ${neither ? 'no mark' : 'exactly one color'}?`,
    ],
    answer,
    unit: ['枚', 'badges'],
    steps: [
      [
        `${end}までの倍数から${start - 1}までを引く。赤${x}枚、青${y}枚。`,
        `Subtract counts through ${start - 1} from those through ${end}. Red ${x}, blue ${y}.`,
      ],
      [
        `両方は${lcm(m, n)}の倍数で${both}枚。`,
        `Both colors occur on the ${both} multiples of ${lcm(m, n)}.`,
      ],
      neither
        ? [
            `重複を戻すと ${end - start + 1} − (${x} + ${y} − ${both}) = ${answer}枚。`,
            `Subtract the union. ${end - start + 1} − (${x} + ${y} − ${both}) = ${answer}.`,
          ]
        : [
            `両方を2回引き ${x} + ${y} − 2 × ${both} = ${answer}枚。`,
            `Remove both copies. ${x} + ${y} − 2 × ${both} = ${answer}.`,
          ],
    ],
  };
});

const slopingRoof = series((a, b, c, d, lower) => {
  // 上の三角柱の体積に横の長さの4分の1を使う。
  const length = 8 + 4 * a,
    width = 4 + b,
    low = 3 + c,
    delta = 2 + d;
  const volume = length * width * (low + delta);
  const top = ((length / 2) * width * delta) / 2;
  const answer = lower ? volume - top : top;
  return {
    question: [
      `底面が横${length}cm、奥行き${width}cmの直方体の上部を平面で切り落としました。残りは左端の高さが一様に${low}cmで右へ高くなり、体積は${volume}cm³です。斜めの面の中心を通る水平面で切ると、${lower ? '下' : '上'}の体積は何cm³ですか。`,
      `A block has a ${length} cm by ${width} cm base. Its flat roof slopes up from a uniform height of ${low} cm on the left along the ${length} cm side. Volume is ${volume} cm³. Cut horizontally at the roof's midpoint. Find the ${lower ? 'lower' : 'upper'} volume.`,
    ],
    answer,
    unit: ['cm³', 'cm³'],
    steps: [
      [
        `台形の平均の高さは ${volume} ÷ (${length} × ${width}) = ${low + delta}cm。中央もこの高さ。`,
        `Midpoint height equals the mean, ${volume} ÷ (${length} × ${width}) = ${low + delta} cm.`,
      ],
      [
        `右端も中央と${delta}cm差。上は三角柱で ${length / 2} × ${delta} ÷ 2 × ${width} = ${top}cm³。`,
        `The right end rises another ${delta} cm. Top prism volume is ${length / 2} × ${delta} ÷ 2 × ${width} = ${top}.`,
      ],
      lower
        ? [
            `下は ${volume} − ${top} = ${answer}cm³。`,
            `Below the cut, ${volume} − ${top} = ${answer} cm³.`,
          ]
        : [`求める上側は${answer}cm³。`, `The upper piece is ${answer} cm³.`],
    ],
  };
});

export const kaiseiPractice = [badges, slopingRoof] as const;
