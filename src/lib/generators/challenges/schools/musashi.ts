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
export const musashi = [hike, groups];
