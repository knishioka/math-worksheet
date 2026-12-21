import { bank, series } from './shared';

// 水面の面積2種類、段の高さ、注水量、排水量、排水開始、段より上の目標の深さ
const tank = bank(
  [
    [120, 180, 9, 120, 60, 3, 5],
    [150, 240, 8, 100, 40, 15, 6],
    [180, 240, 6, 90, 30, 8, 7],
    [200, 300, 12, 150, 50, 18, 8],
    [160, 280, 10, 120, 40, 6, 8],
    [240, 360, 9, 180, 60, 16, 10],
  ],
  ([lower, upper, step, inlet, outlet, start, extra], inverse) => {
    const depth = step + extra;
    const volume = lower * step + upper * extra;
    const before = inlet * start;
    const rate = inlet - outlet;
    const elapsed = start + (volume - before) / rate;
    const answer = inverse ? depth : elapsed;
    const lowerVolume = lower * step;
    const calc = inverse
      ? `(${volume} − ${lowerVolume}) ÷ ${upper} + ${step} = ${depth}`
      : `(${volume} − ${before}) ÷ ${rate} + ${start} = ${elapsed}`;
    return {
      question: [
        `空の水そうの水平な断面積は底から${step}cmまでが${lower}cm²、その上は${upper}cm²です。毎分${inlet}cm³ずつ水を入れ続け、開始${start}分後からは毎分${outlet}cm³ずつ同時に水を抜きます。` +
          (inverse
            ? `開始${elapsed}分後の水深は何cmですか。`
            : `水深が${depth}cmになるのは開始何分後ですか。`),
        `An empty tank has horizontal area ${lower} cm² up to ${step} cm from the bottom and ${upper} cm² above. Water enters at ${inlet} cm³/min throughout. After ${start} min, draining also begins at ${outlet} cm³/min. ` +
          (inverse
            ? `What is the depth in cm after ${elapsed} min from the start?`
            : `How many minutes from the start until the depth is ${depth} cm?`),
      ],
      answer,
      unit: inverse ? ['cm', 'cm'] : ['分', 'min'],
      steps: [
        [
          `排水開始時は${inlet} × ${start} = ${before}cm³。以後は毎分${rate}cm³増える。`,
          `Draining starts at ${inlet} × ${start} = ${before} cm³. Net gain is then ${rate} cm³/min.`,
        ],
        inverse
          ? [
              `水量は${before} + ${rate} × (${elapsed} − ${start}) = ${volume}cm³。段まで${lowerVolume}cm³。`,
              `Volume is ${before} + ${rate} × (${elapsed} − ${start}) = ${volume} cm³. The lower part holds ${lowerVolume} cm³.`,
            ]
          : [
              `必要な水量は${lower} × ${step} + ${upper} × ${extra} = ${volume}cm³。`,
              `The target is ${lower} × ${step} + ${upper} × ${extra} = ${volume} cm³.`,
            ],
        [
          `よって${calc}${inverse ? 'cm' : '分'}。`,
          `This gives ${calc} ${inverse ? 'cm' : 'min'}.`,
        ],
      ],
    };
  }
);

// 長方形の幅、高さ、各方向の速さ、経過秒数。点は辺の途中で止める。
const movingPoint = bank(
  [
    [24, 18, 4, 3, 56],
    [30, 20, 5, 2, 84],
    [28, 24, 4, 3, 94],
    [36, 20, 6, 4, 63],
    [32, 24, 4, 6, 61],
    [40, 30, 5, 3, 113],
  ],
  ([w, h, u, v, t], opposite) => {
    const times = [w / u, h / v, w / u, h / v];
    const lap = 2 * (w / u + h / v);
    const rest = t % lap;
    let seconds = rest;
    let side = 0;
    while (seconds >= times[side]) seconds -= times[side++];
    const horizontal = side % 2 === 0;
    const base = horizontal ? h : w;
    const span = horizontal ? w : h;
    const speed = horizontal ? u : v;
    const along = seconds * speed;
    const height = opposite ? span - along : along;
    const sides = ['AB', 'BC', 'CD', 'DA'];
    const edge = sides[(side + (opposite ? 1 : 3)) % 4];
    const answer = (base * height) / 2;
    return {
      question: [
        `長方形ABCDはAB＝${w}cm、BC＝${h}cmです。点PはAからA→B→C→D→Aの順に周上を回り続けます。ABとCDでは秒速${u}cm、BCとDAでは秒速${v}cmです。${t}秒後の三角形${edge}Pの面積は何cm²ですか。`,
        `Rectangle ABCD has AB = ${w} cm and BC = ${h} cm. P starts at A and repeats A→B→C→D→A along the sides at ${u} cm/s on AB and CD and ${v} cm/s on BC and DA. Find the area of triangle ${edge}P after ${t} seconds.`,
      ],
      answer,
      unit: ['cm²', 'cm²'],
      steps: [
        [
          `各辺は順に${times.join('、')}秒。1周${lap}秒なので残りは${rest}秒。`,
          `Side times are ${times.join(', ')} s. A lap takes ${lap} s, leaving ${rest} s.`,
        ],
        [
          `Pは${sides[side]}上で${sides[side][0]}から${speed} × ${seconds} = ${along}cm進む。`,
          `On ${sides[side]}, P has gone ${speed} × ${seconds} = ${along} cm from ${sides[side][0]}.`,
        ],
        [
          `底辺${edge}への高さは${opposite ? span + ' − ' + along + ' = ' : ''}${height}cm。${base} × ${height} ÷ 2 = ${answer}cm²。`,
          `Height to ${edge} is ${height} cm. ${base} × ${height} ÷ 2 = ${answer} cm².`,
        ],
      ],
    };
  }
);
const rent = bank(
  [
    [100, 12, 15, 200, 5],
    [150, 20, 10, 220, 6],
    [180, 15, 20, 330, 5],
    [130, 10, 30, 320, 6],
    [200, 18, 15, 300, 5],
    [140, 24, 10, 250, 6],
  ],
  ([base, rate, block, price, num], cheaperB) => {
    const limit = block * num;
    const counts = Array.from({ length: num }, (_, k) => {
      const boundary = price * (k + 1) - base;
      const before = cheaperB
        ? Math.floor(boundary / rate)
        : Math.ceil(boundary / rate) - 1;
      const within = Math.max(0, Math.min(block, before - k * block));
      return cheaperB ? block - within : within;
    });
    const answer = counts.reduce((a, b) => a + b, 0);
    const plan = cheaperB ? 'B' : 'A';
    const comparison = cheaperB ? '>' : '<';
    const example = `${base} + ${rate} × □ ${comparison} ${price}`;
    return {
      question: [
        `貸し工房の料金はAが基本料${base}円と毎分${rate}円、Bは${block}分ごとに${price}円で端数は切り上げます。利用時間を1分から${limit}分までの整数とすると、${plan}の方が安い時間は何通りありますか。同額は除きます。`,
        `Workshop A costs ${base} yen plus ${rate} yen per minute. B charges ${price} yen per ${block}-minute block, rounding time up. For how many whole durations from 1 to ${limit} minutes is ${plan} cheaper? Exclude ties.`,
      ],
      answer,
      unit: ['通り', 'durations'],
      steps: [
        [
          `Bの料金が一定の${block}分ずつに分ける。最初は${example}を満たす時間を数え、${counts[0]}通り。`,
          `Group by B's ${block}-minute blocks. In the first, solve ${example} for minutes. There are ${counts[0]} choices.`,
        ],
        [
          `次の区間では右辺に${price}円を足す。左辺は初めからの合計時間で計算する。`,
          `Raise the right side by ${price} per block. Use the total minutes on the left each time.`,
        ],
        [
          `同額を除いて ${counts.join(' + ')} = ${answer}通り。`,
          `Excluding ties, ${counts.join(' + ')} = ${answer} durations.`,
        ],
      ],
    };
  }
);

const frame = bank([[5], [6], [7], [8], [9], [11]], ([side], complete) => {
  const middle = 12 * (side - 2);
  const shell = side ** 3 - (side - 2) ** 3;
  const answer = complete ? shell - middle - 8 : 3 * 8 + middle * 4;
  return {
    question: [
      `一辺1cmの立方体を積んで一辺${side}cmの大きな立方体を作り、12本の辺上の小立方体だけを残して枠を作りました。` +
        (complete
          ? '中を空洞のまま、外側の各面を厚さ1cmの壁でふさぐには、小立方体をあと何個使いますか。'
          : '枠を空中につるして、外からも内側からも、露出した面をすべてぬると面積は何cm²ですか。'),
      `Make a cube of side ${side} cm from 1 cm cubes. Keep only the small cubes along its twelve edges as a frame. ` +
        (complete
          ? 'How many more small cubes make a closed hollow shell with walls 1 cm thick?'
          : 'Suspend the frame. What area is painted if every exposed face, inside and out, is painted?'),
    ],
    answer,
    unit: complete ? ['個', 'cubes'] : ['cm²', 'cm²'],
    steps: [
      [
        `角が8個。辺の両端を除くと${side - 2} × 12 = ${middle}個。`,
        `There are 8 corners and ${side - 2} × 12 = ${middle} cubes between them.`,
      ],
      complete
        ? [
            `厚さ1cmの外側全体は${side ** 3} − ${(side - 2) ** 3} = ${shell}個。`,
            `The full shell uses ${side ** 3} − ${(side - 2) ** 3} = ${shell} cubes.`,
          ]
        : [
            '角は3方向で接するので3面、辺の途中は2方向で接するので4面が露出する。',
            'Each corner touches three neighbors and shows three faces. Each other cube touches two and shows four.',
          ],
      complete
        ? [
            `あと${shell} − ${middle} − 8 = ${answer}個。`,
            `Add ${shell} − ${middle} − 8 = ${answer} cubes.`,
          ]
        : [
            `面積は8 × 3 + ${middle} × 4 = ${answer}cm²。`,
            `Area is 8 × 3 + ${middle} × 4 = ${answer} cm².`,
          ],
    ],
  };
});

export const oin = [tank, movingPoint, rent, frame];

const discounts = series((a, b, c, d, early) => {
  const price = 60 + 10 * a,
    n = 4 + b,
    discount = 7 + c,
    diff = 3 + d;
  const extra = price - discount - diff,
    flat = price - discount;
  const lead = n * discount;
  const k = early ? Math.ceil(lead / diff) - 1 : Math.floor(lead / diff) + 1;
  const answer = n + k;
  return {
    question: [
      `ペンを買います。A店では最初の${n}本まで1本${price}円で、超えた分だけ1本${extra}円。B店では何本でも1本${flat}円です。同じ本数を買い、${early ? 'B店の方が安くなる最大' : 'A店の方が安くなる最小'}の本数は何本ですか。`,
      `Shop A charges ${price} yen each for the first ${n} pens and ${extra} yen per additional pen. B charges ${flat} yen each. For equal quantities, find the ${early ? 'largest number of pens for which B' : 'smallest number of pens for which A'} is strictly cheaper.`,
    ],
    answer,
    unit: ['本', 'pens'],
    steps: [
      [
        `${n}本ではBが (${price} − ${flat}) × ${n} = ${lead}円安い。`,
        `At ${n} pens, B saves (${price} − ${flat}) × ${n} = ${lead} yen.`,
      ],
      [
        `追加1本で差が${diff}円縮む。${diff} × ${k} = ${k * diff} が${lead}${early ? '未満の最後' : 'を超える最初'}。`,
        `Each extra pen closes the gap by ${diff}. ${diff} × ${k} = ${k * diff} is the ${early ? 'last below' : 'first above'} ${lead}.`,
      ],
      [
        `同額を除き ${n} + ${k} = ${answer}本。`,
        `Excluding ties, ${n} + ${k} = ${answer} pens.`,
      ],
    ],
  };
});

const pulses = series((a, b, c, d, when) => {
  const input = 8 + a,
    out = 2 + b,
    net = 3 * input - 2 * out;
  const cycle = 3 + 2 * c + Math.floor(d / 2),
    part = 2 + (d % 2);
  const start = (cycle - 1) * net;
  const target = start + part * input,
    peak = start + 3 * input;
  const time = (cycle - 1) * 5 + part;
  const elapsed = (cycle - 1) * 5 + part + 2,
    level = peak - (part - 1) * out;
  return {
    question: [
      `空の大きな水そうに、毎分${input}Lで3分間水を入れ、次に毎分${out}Lで2分間水を抜きます。これを休まず繰り返します。` +
        (when
          ? `初めて${target}Lになるのは開始から何分後ですか。`
          : `開始から${elapsed}分後の水量は何Lですか。`),
      `In a large empty tank, repeat this cycle without breaks. Fill at ${input} L/min for 3 minutes, then drain at ${out} L/min for 2 minutes. ` +
        (when
          ? `How many minutes until it first holds ${target} L?`
          : `How many liters are in it after ${elapsed} minutes?`),
    ],
    answer: when ? time : level,
    unit: when ? ['分後', 'min'] : ['L', 'L'],
    steps: [
      [
        `5分で ${input} × 3 − ${out} × 2 = ${net}L増える。`,
        `Net gain per 5 minutes is ${input} × 3 − ${out} × 2 = ${net} L.`,
      ],
      when
        ? [
            `山の高さは${input * 3}Lから${net}Lずつ増える。${peak - net} < ${target} ≦ ${peak} より${cycle}回目に届く。`,
            `Peaks start at ${3 * input} L and rise by ${net}. ${peak - net} < ${target} ≤ ${peak}, so use cycle ${cycle}.`,
          ]
        : [
            `${cycle - 1}回で${start}L。残り${part + 2}分は給水3分と排水${part - 1}分。`,
            `After ${cycle - 1} cycles there are ${start} L. Fill for 3 more minutes and drain for ${part - 1}.`,
          ],
      when
        ? [
            `${(cycle - 1) * 5}分後は${start}L。${(cycle - 1) * 5} + (${target} − ${start}) ÷ ${input} = ${time}分後。`,
            `At minute ${(cycle - 1) * 5} there are ${start} L. ${(cycle - 1) * 5} + (${target} − ${start}) ÷ ${input} = ${time} min.`,
          ]
        : [
            `${start} + ${3 * input} − ${out} × ${part - 1} = ${level}L。`,
            `${start} + ${3 * input} − ${out} × ${part - 1} = ${level} L.`,
          ],
    ],
  };
});

export const oinPractice = [discounts, pulses] as const;
