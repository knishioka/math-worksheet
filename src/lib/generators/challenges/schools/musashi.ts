import { bank, sum } from './shared';

// 1区間の長さ、平地・上り・下りの毎分の道のり、休けい、全区間数と上りの区間数
const hike = bank(
  [
    [240, 80, 48, 60, 9, 13, 5],
    [300, 75, 50, 100, 8, 14, 8],
    [360, 90, 60, 120, 12, 11, 4],
    [420, 70, 42, 84, 15, 12, 7],
    [180, 60, 36, 90, 7, 17, 8],
    [240, 60, 40, 80, 11, 15, 9],
  ],
  ([step, flat, up, down, pause, all, climb], back) => {
    const length = step * all;
    const elapsed =
      (length - step * climb) / flat + (step * climb) / up + pause;
    const surplus = elapsed - pause - length / flat;
    const delta = step / up - step / flat;
    const ascent = (surplus / delta) * step;
    const answer = back ? (length - ascent) / flat + ascent / down : ascent;
    const calc = `${surplus} ÷ ${delta} × ${step} = ${ascent}`;
    const reverse = `${length - ascent} ÷ ${flat} + ${ascent} ÷ ${down} = ${answer}`;
    return {
      question: [
        `長さ${length}mの登山道には平地と上り坂があります。平地を分速${flat}m、上りを分速${up}mで歩き、途中の休けい${pause}分を含めて${elapsed}分かかりました。` +
          (back
            ? `同じ道を休まず、平地は同じ速さ、下りは分速${down}mで戻ると何分かかりますか。`
            : '上り坂の道のりは何mですか。'),
        `A ${length} m trail has level and uphill parts. Hiking at ${flat} m/min on level ground and ${up} m/min uphill takes ${elapsed} min including a ${pause} min rest. ` +
          (back
            ? `How many minutes does the return take without rest, at the same level speed and ${down} m/min downhill?`
            : 'How many meters are uphill?'),
      ],
      answer,
      unit: back ? ['分', 'min'] : ['m', 'm'],
      steps: [
        [
          `全部平地なら${length / flat}分。歩いた時間との差は${elapsed} − ${pause} − ${length / flat} = ${surplus}分。`,
          `If all level, ${length / flat} min. Extra walking time is ${elapsed} − ${pause} − ${length / flat} = ${surplus} min.`,
        ],
        [
          `上りは${step}mごとに${step / up} − ${step / flat} = ${delta}分余計にかかる。`,
          `Each ${step} m uphill adds ${step / up} − ${step / flat} = ${delta} min.`,
        ],
        [
          `上りは${calc}m。` + (back ? `帰りは${reverse}分。` : ''),
          `Uphill distance is ${calc} m.` +
            (back ? ` Return time is ${reverse} min.` : ''),
        ],
      ],
    };
  }
);

const groups = bank(
  [
    [22, 3, 7],
    [26, 4, 9],
    [29, 5, 8],
    [33, 6, 10],
    [31, 6, 9],
    [24, 4, 8],
  ],
  ([total, min, limit], wide) => {
    const gap = wide ? 2 : 1;
    const ranges: string[] = [];
    const counts: number[] = [];
    // 少ない順にA,B,Cとすると、C≦A+limit かつ C≧B+gap。
    for (let a = min; 3 * (a + gap) <= total; a++) {
      const lo = Math.max(a + gap, total - 2 * a - limit);
      const hi = Math.floor((total - a - gap) / 2);
      if (lo > hi) continue;
      ranges.push(`${a}→${lo}` + (hi === lo ? '' : `–${hi}`));
      counts.push(hi - lo + 1);
    }
    const answer = sum(counts);
    const calc = `${counts.join(' + ')} = ${answer}`;
    return {
      question: [
        `${total}人を3班に分けます。各班は${min}人以上、どの2班も人数の差は${gap}人以上${limit}人以下です。班の順やメンバーを区別せず、人数の組は何通りありますか。調べ方も書きましょう。`,
        `Split ${total} students into three groups of at least ${min} each. Every pair of sizes differs by at least ${gap} and at most ${limit}. How many sets of sizes are possible, ignoring order and identities? Show your method.`,
      ],
      answer,
      unit: ['通り', 'ways'],
      steps: [
        [
          `少ない順にA,B,Cとする。Aを決め、BをA+${gap}から増やし、Cは残りとする。`,
          `Order the sizes A,B,C. Fix A, try B from A+${gap} up and use the rest for C.`,
        ],
        [
          `B+${gap}≦C≦A+${limit}を満たすA→Bの範囲は ${ranges.join('、')}。`,
          `Keep B+${gap} ≤ C ≤ A+${limit}. Possible A→B ranges are ${ranges.join(', ')}.`,
        ],
        [
          `各範囲を数えて${calc}通り。`,
          `Count each range to get ${calc} sets.`,
        ],
      ],
    };
  }
);
// DはBC上、EはAD上、FはAB上。BDEFはABDからAEFを除いた領域。
const partition = bank(
  [
    [2, 3, 1, 2, 2, 1, 225],
    [3, 1, 2, 3, 1, 2, 180],
    [1, 3, 3, 2, 2, 3, 300],
    [3, 2, 3, 1, 2, 1, 160],
    [4, 3, 2, 1, 3, 2, 210],
    [5, 3, 2, 3, 1, 3, 192],
  ],
  ([m, n, p, q, r, s, total], inverse) => {
    const abd = (total * m) / (m + n);
    const small = p * r;
    const denom = (p + q) * (r + s);
    const keep = denom - small;
    const area = (abd * keep) / denom;
    const answer = inverse ? total : area;
    const calc = inverse
      ? `${area} × ${denom}/${keep} × ${m + n}/${m} = ${total}`
      : `${total} × ${m}/${m + n} × ${keep}/${denom} = ${area}`;
    return {
      question: [
        `三角形ABCの辺BC上にBD:DC＝${m}:${n}となる点Dをとります。線分AD上にAE:ED＝${p}:${q}となる点E、辺AB上にAF:FB＝${r}:${s}となる点Fをとります。` +
          (inverse
            ? `四角形BDEFの面積が${area}cm²なら、三角形ABCの面積は何cm²ですか。`
            : `三角形ABCの面積が${total}cm²なら、四角形BDEFの面積は何cm²ですか。`),
        `In triangle ABC, D on BC satisfies BD:DC = ${m}:${n}. E on AD satisfies AE:ED = ${p}:${q}. F on AB satisfies AF:FB = ${r}:${s}. ` +
          (inverse
            ? `If quadrilateral BDEF has area ${area} cm², find the area of ABC.`
            : `If ABC has area ${total} cm², find the area of quadrilateral BDEF.`),
      ],
      answer,
      unit: ['cm²', 'cm²'],
      steps: [
        [
          `ABDはABCと高さが同じで、面積はABCの${m}/${m + n}。`,
          `ABD has the same altitude as ABC and ${m}/${m + n} of its area.`,
        ],
        [
          `ABDからABE、AEFの順に底辺を替えて比べる。AEFはABDの${p}/${p + q} × ${r}/${r + s} = ${small}/${denom}。`,
          `Compare ABD to ABE, then ABE to AEF. AEF is ${p}/${p + q} × ${r}/${r + s} = ${small}/${denom} of ABD.`,
        ],
        [
          `BDEFはABDの残り${keep}/${denom}。${calc}cm²。`,
          `BDEF is the remaining ${keep}/${denom} of ABD. ${calc} cm².`,
        ],
      ],
    };
  }
);

// 水の流入をポンプ何台分かで表す。
const pumps = bank(
  [
    [1, 60, 4, 6, 7, 4, 6],
    [2, 120, 6, 8, 10, 6, 9],
    [3, 90, 6, 8, 9, 6, 8],
    [2, 84, 5, 9, 8, 5, 7],
    [1, 96, 5, 7, 9, 5, 5],
    [3, 144, 9, 11, 12, 6, 10],
  ],
  ([inflow, initial, a, b, first, last, change], inverse) => {
    const ta = initial / (a - inflow);
    const tb = initial / (b - inflow);
    const finish =
      change + (initial - change * (first - inflow)) / (last - inflow);
    const answer = inverse ? change : finish;
    const calc = inverse
      ? `(${initial} − ${last - inflow} × ${finish}) ÷ ${first - last} = ${change}`
      : `${change} + (${initial} − ${first - inflow} × ${change}) ÷ ${last - inflow} = ${finish}`;
    return {
      question: [
        `一定の割合で水が流れ込む池を同じポンプ${a}台でくみ出すと${ta}分、${b}台なら${tb}分で空になります。同じ初めの水量で、` +
          (inverse
            ? `${first}台から途中で${last}台に減らすと計${finish}分で空になりました。何分後に減らしましたか。`
            : `初めの${change}分は${first}台、その後は${last}台を使うと、計何分で空になりますか。`),
        `A pond has constant inflow. From the same level, ${a} identical pumps empty it in ${ta} min or ${b} in ${tb} min. Start at that level. ` +
          (inverse
            ? `Using ${first} pumps then ${last} takes ${finish} min in all. After how many minutes did the number change?`
            : `Use ${first} pumps for ${change} min then ${last}. How many minutes in all?`),
      ],
      answer,
      unit: ['分', 'min'],
      steps: [
        [
          `1台の毎分の量を1とする。毎分の流入は(${a} × ${ta} − ${b} × ${tb}) ÷ (${ta} − ${tb}) = ${inflow}。`,
          `One pump removes 1 unit/min. Inflow is (${a} × ${ta} − ${b} × ${tb}) ÷ (${ta} − ${tb}) = ${inflow} units/min.`,
        ],
        [
          `初めは(${a} − ${inflow}) × ${ta} = ${initial}。毎分の減りは前半${first - inflow}、後半${last - inflow}。`,
          `Start with (${a} − ${inflow}) × ${ta} = ${initial} units. Net rates are ${first - inflow} then ${last - inflow}.`,
        ],
        [
          `${inverse ? 'ずっと後半の台数で動かしたときの不足分から求める。' : '残りの水量を後半の減り方で割る。'}${calc}分。`,
          `${inverse ? 'Use the extra work above the slower rate.' : 'Divide the remaining water by the slower rate.'} ${calc} min.`,
        ],
      ],
    };
  }
);

export const musashi = [hike, groups, partition, pumps];
