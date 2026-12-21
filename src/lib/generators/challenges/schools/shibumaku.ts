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
