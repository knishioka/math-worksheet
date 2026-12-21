import { bank } from './shared';

// 3日ずつを1組とし、最後の組は1日または2日だけ進める。
const workshop = bank(
  [
    [3, 6, 4, 2, 8, 2],
    [4, 7, 5, 3, 9, 1],
    [6, 3, 8, 4, 7, 2],
    [7, 4, 5, 2, 12, 1],
    [5, 9, 3, 3, 11, 2],
    [4, 8, 6, 5, 10, 1],
  ],
  ([a, b, c, d, groups, extra], inverse) => {
    const days = groups * 3 + extra;
    const first = a + b + c;
    const last = first + 3 * d * (groups - 1);
    const complete = ((first + last) * groups) / 2;
    const tail = [a + groups * d, b + groups * d].slice(0, extra);
    const total = complete + tail.reduce((s, n) => s + n, 0);
    const target = total - d;
    const prior = total - tail[tail.length - 1];
    const answer = inverse ? days : total;
    const calc = `(${first} + ${last}) × ${groups} ÷ 2 = ${complete}`;
    const end = `${complete} + ${tail.join(' + ')} = ${total}`;
    return {
      question: [
        `工房で初日から順に${a}個、${b}個、${c}個の飾りを作りました。4日目からは毎日、3日前より${d}個多く作ります。` +
          (inverse
            ? `合計が初めて${target}個以上になるのは何日目ですか。`
            : `初日から${days}日目までに合計何個作りますか。`),
        `A workshop makes ${a}, ${b} and ${c} ornaments on its first three days. Each later day it makes ${d} more than three days earlier. ` +
          (inverse
            ? `How many days does it take to first reach or exceed ${target}?`
            : `How many ornaments are made in the first ${days} days?`),
      ],
      answer,
      unit: inverse ? ['日目', 'days'] : ['個', 'ornaments'],
      steps: [
        [
          `3日ごとの合計は${first}から${3 * d}ずつ増える。`,
          `Three-day totals start at ${first} and grow by ${3 * d}.`,
        ],
        [
          `${inverse ? '組数を順に試す。' : ''}最初と最後を組にすると、${groups}組で${calc}個。`,
          `${inverse ? 'Try successive blocks. ' : ''}Pair the first and last totals for ${groups} blocks. ${calc}.`,
        ],
        [
          `続く${extra}日で${end}個。` +
            (inverse
              ? `前日は${prior}個なので、初めて${target}個以上になるのは${days}日目。`
              : ''),
          `After ${days} days the total is ${end}.` +
            (inverse ? ` The day before, ${prior} was below ${target}.` : ''),
        ],
      ],
    };
  }
);

const dial = bank(
  [
    [10, 5, 3, 124, 4],
    [12, 7, 4, 157, 7],
    [9, 5, 3, 151, 6],
    [14, 9, 5, 206, 5],
    [15, 7, 4, 193, 9],
    [16, 7, 5, 231, 3],
  ],
  ([size, a, b, moves, mark], count) => {
    // 位置と次の向きがそろって初めて同じ状態に戻る。
    const cycle: number[] = [];
    let pos = 0;
    for (let i = 0; i < size; i++) {
      const forward = (pos + a) % size;
      pos = (forward + size - b) % size;
      cycle.push(forward, pos);
      if (pos === 0) break;
    }
    const laps = Math.floor(moves / cycle.length);
    const rest = moves % cycle.length;
    const visits = (xs: number[]): number =>
      xs.filter((x) => x === mark).length;
    const hits = visits(cycle);
    const more = visits(cycle.slice(0, rest));
    const answer = count
      ? hits * laps + more
      : cycle[(moves - 1) % cycle.length];
    const orbit = cycle.join('→');
    return {
      question: [
        `円周に0から${size - 1}まで時計回りに数字が並びます。0から、時計回りに${a}目盛り、反時計回りに${b}目盛りの移動を交互に行います。向きが変わるまでを1回として、` +
          (count
            ? `${moves}回目までに${mark}に止まるのは何回ですか。`
            : `${moves}回目に止まる数字は何ですか。`),
        `A dial is numbered clockwise from 0 to ${size - 1}. From 0, alternate moving ${a} spaces clockwise and ${b} back. Each move counts separately. ` +
          (count
            ? `How many of the first ${moves} moves end at ${mark}?`
            : `Where does the pointer stop after ${moves} moves?`),
      ],
      answer,
      unit: count ? ['回', 'times'] : ['', ''],
      steps: [
        [`止まる順は${orbit}。`, `Stops are ${orbit}.`],
        [
          `0に戻り次も時計回り。${moves} ÷ ${cycle.length} = ${laps}あまり${rest}。`,
          `Back at 0 and facing the same way, ${moves} moves give ${laps} cycles of ${cycle.length} and ${rest} more moves.`,
        ],
        count
          ? [
              `1周期に${hits}回。${hits} × ${laps} + ${more} = ${answer}回。`,
              `${hits} per cycle. ${hits} × ${laps} + ${more} = ${answer}.`,
            ]
          : [
              `周期の${rest}番目は${answer}。`,
              `Stop ${rest} of the cycle is ${answer}.`,
            ],
      ],
    };
  }
);
export const azabu = [workshop, dial];
