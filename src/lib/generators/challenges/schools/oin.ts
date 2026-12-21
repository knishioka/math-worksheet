import { bank } from './shared';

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
export const oin = [tank, movingPoint];
