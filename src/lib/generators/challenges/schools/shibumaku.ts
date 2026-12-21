import { bank, series, sum } from './shared';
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
// 最初に入れる側の水深記録から、両側に水が広がった後の増え方を読み取る。
const divider = bank(
  [
    [5, 12, 18, 9],
    [6, 15, 20, 8],
    [9, 21, 14, 6],
    [4, 14, 21, 12],
    [8, 18, 24, 16],
    [7, 16, 28, 14],
  ],
  ([t1, t2, h, extra], inverse) => {
    const finish = t2 + (t2 * extra) / h;
    const depth = h + extra;
    const answer = inverse ? finish : depth;
    const calc = inverse
      ? `${t2} + ${t2} × ${extra} ÷ ${h} = ${finish}`
      : `${h} + ${h} × ${finish - t2} ÷ ${t2} = ${depth}`;
    return {
      question: [
        `空の直方体の水そうを底から垂直な仕切りで左右に分け、左に一定の割合で水を入れます。左の水深の記録は、開始${t1}分後に初めて${h}cm、${t2}分後まで一定、その後また上昇しました。水は仕切りの上だけを通ります。` +
          (inverse
            ? `水深が${depth}cmになるのは開始何分後ですか。`
            : `開始${finish}分後の水深は何cmですか。`),
        `A vertical divider splits an empty rectangular tank. Water enters the left side at a constant rate and can only spill over the divider. Left depth first reaches ${h} cm after ${t1} min, stays there until minute ${t2}, then rises again. ` +
          (inverse
            ? `When does depth reach ${depth} cm in minutes from the start?`
            : `Find the depth at minute ${finish}.`),
      ],
      answer,
      unit: inverse ? ['分', 'min'] : ['cm', 'cm'],
      steps: [
        [
          `左が仕切りの高さに達した後、右が同じ高さになるまで${t2} − ${t1} = ${t2 - t1}分かかる。`,
          `After the left reaches the divider, the right takes ${t2} − ${t1} = ${t2 - t1} min to catch up.`,
        ],
        [
          `水そう全体に深さ${h}cm分の水を入れる時間は${t2}分。以後は毎分${h}/${t2}cm上がる。`,
          `The full width takes ${t2} min per ${h} cm, so the rise is ${h}/${t2} cm/min.`,
        ],
        [
          `よって${calc}${inverse ? '分' : 'cm'}。`,
          `This gives ${calc} ${inverse ? 'min' : 'cm'}.`,
        ],
      ],
    };
  }
);

const ring = bank(
  [
    [6, 3, 3],
    [7, 4, 3],
    [8, 4, 4],
    [8, 5, 3],
    [9, 5, 4],
    [10, 6, 3],
  ],
  ([size, pos, colors], red) => {
    const left = pos - 1;
    const right = size - left;
    // 先頭を赤に固定。青は赤以外の特定の1色とし、色の対称性を使う。
    const same = [1],
      blue = [0];
    for (let i = 1; i <= Math.max(left, right); i++) {
      same.push((colors - 1) * blue[i - 1]);
      blue.push(same[i - 1] + (colors - 2) * blue[i - 1]);
    }
    const ways = red ? same : blue;
    const answer = ways[left] * ways[right];
    const calc = `${ways[left]} × ${ways[right]} = ${answer}`;
    const pairs = same
      .slice(1)
      .map((r, i) => `(${r},${blue[i + 1]})`)
      .join(' ');
    return {
      question: [
        `円周に時計回りに1から${size}まで番号を付けたマスがあります。赤と青を含む${colors}色から各マスに1色を選び、隣どうしは異なる色にします。1番が赤、${pos}番が${red ? '赤' : '青'}なら何通りですか。使わない色があってもかまいません。`,
        `Number ${size} spaces clockwise from 1 around a circle. Give each one of ${colors} colors including red and blue. Neighbors must differ. Space 1 is red and space ${pos} is ${red ? 'red' : 'blue'}. How many colorings are possible? Colors may be unused.`,
      ],
      answer,
      unit: ['通り', 'ways'],
      steps: [
        [
          `赤から進み、最後が赤、青のときの通り数をR、Bとする。青以外の赤でない色も各B通り。次は(${colors - 1}×B, R+${colors - 2}×B)。`,
          `From red, let R and B count paths ending red and blue. Each other non-red color also has B ways. Next pair is (${colors - 1}×B, R+${colors - 2}×B).`,
        ],
        [
          `(1,0)から1歩ずつ進むと ${pairs}。`,
          `From (1,0), successive pairs are ${pairs}.`,
        ],
        [
          `左右に${left}歩と${right}歩。両端の色が決まるので独立に選んで${calc}通り。`,
          `The two arcs have ${left} and ${right} steps. Fixed endpoints give ${calc} ways.`,
        ],
      ],
    };
  }
);

export const shibumaku = [pyramid, stacks, divider, ring];

const submerged = series((a, b, c, d, area) => {
  const depth = 8 + a,
    slow = 2 + b,
    fast = 6 + c;
  const rate = (2 + d) * fast * slow;
  const full = rate / slow,
    base = rate / fast,
    foot = full - base;
  const answer = area ? foot : foot * depth;
  return {
    question: [
      `直方体の水そうの底に、水のしみこまない直方体の石を平らに置きます。空から毎秒${rate}cm³で注ぐと、水深${depth}cmまでは毎秒${fast}cm、その後は毎秒${slow}cmずつ水位が上がります。石の${area ? '底面積は何cm²' : '体積は何cm³'}ですか。`,
      `A solid rectangular brick lies flat on the bottom of an empty rectangular tank. Water enters at ${rate} cm³/s. The level rises at ${fast} cm/s up to ${depth} cm deep, then at ${slow} cm/s. Find the brick's ${area ? 'base area' : 'volume'}.`,
    ],
    answer,
    unit: area ? ['cm²', 'cm²'] : ['cm³', 'cm³'],
    steps: [
      [
        `石が水にかくれる高さは${depth}cm。水面の面積は毎秒の水量を上昇分で割る。`,
        `The brick is submerged at ${depth} cm. Divide the inflow by each rate of rise.`,
      ],
      [
        `水面は ${rate} ÷ ${fast} = ${base}cm² から ${rate} ÷ ${slow} = ${full}cm² に広がる。`,
        `Water surface grows from ${rate} ÷ ${fast} = ${base} to ${rate} ÷ ${slow} = ${full} cm².`,
      ],
      area
        ? [
            `差が底面積で ${full} − ${base} = ${answer}cm²。`,
            `Footprint is ${full} − ${base} = ${answer} cm².`,
          ]
        : [
            `差に高さをかけて (${full} − ${base}) × ${depth} = ${answer}cm³。`,
            `Multiply the difference by height. (${full} − ${base}) × ${depth} = ${answer} cm³.`,
          ],
    ],
  };
});

const ranking = series((a, b, c, d, inverse) => {
  const max = 6 + a;
  const digits = Array.from({ length: max + 1 }, (_, i) => i);
  const evens = digits.filter((i) => i % 2 === 0);
  const sizes = digits
    .slice(1)
    .map((i) => (evens.length - Number(i % 2 === 0)) * (max - 1));
  const count = sum(sizes);
  const rank = 1 + Math.floor(((b + 4 * c + 16 * d) * (count - 1)) / 63);
  let skip = 0,
    h = 1;
  while (skip + sizes[h - 1] < rank) {
    skip += sizes[h - 1];
    h++;
  }
  const tails = digits
    .filter((t) => t !== h)
    .flatMap((t) =>
      evens.filter((u) => u !== t && u !== h).map((u) => 10 * t + u)
    );
  const tail = tails[rank - skip - 1],
    value = h * 100 + tail;
  const prior = tails.filter(
    (i) => Math.floor(i / 10) < Math.floor(tail / 10)
  ).length;
  const pos = rank - skip - prior;
  return {
    question: [
      `0から${max}までの数字を重複なく使ってできる3桁の偶数を、小さい順に並べます。` +
        (inverse
          ? `${value}は何番目ですか。`
          : `${rank}番目の数はいくつですか。`),
      `List all three-digit even numbers made from digits 0 through ${max} without repetition, in increasing order. ` +
        (inverse
          ? `What is the position of ${value}, counting from 1?`
          : `Which number is at position ${rank}, counting from 1?`),
    ],
    answer: inverse ? rank : value,
    unit: inverse ? ['番目', ''] : ['', ''],
    steps: [
      [
        `百の位を1から順に固定。一の位に使える偶数の個数を${max - 1}倍すると、順に${sizes.join('、')}個。`,
        `For leading digits from 1 up, multiply available even endings by ${max - 1}. Group sizes are ${sizes.join(', ')}.`,
      ],
      [
        `百の位が${h}未満は${skip}個。${h}の組で十の位が${Math.floor(tail / 10)}未満は${prior}個。`,
        `${skip} numbers start below ${h}. In group ${h}, ${prior} have tens below ${Math.floor(tail / 10)}.`,
      ],
      inverse
        ? [
            `残った偶数の${pos}番目なので ${skip} + ${prior} + ${pos} = ${rank}番目。`,
            `The ending ranks ${pos} among unused evens. ${skip} + ${prior} + ${pos} = ${rank}.`,
          ]
        : [
            `残った偶数の ${rank} − ${skip} − ${prior} = ${pos}番目は${tail % 10}。答えは${value}。`,
            `Unused even number ${rank} − ${skip} − ${prior} = ${pos} is ${tail % 10}. The answer is ${value}.`,
          ],
    ],
  };
});

export const shibumakuPractice = [submerged, ranking] as const;
