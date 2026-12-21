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
// 容器の中身を毎回同じ重さだけ取り替える。水を加える操作と食塩水を加える操作を区別する。
const solution = bank(
  [
    [400, 16, 100, 8],
    [300, 9, 100, 12],
    [600, 18, 200, 6],
    [800, 16, 200, 12],
    [500, 12, 250, 10],
    [900, 9, 300, 15],
  ],
  ([mass, p, x, q], inverse) => {
    const kept = mass - x;
    const start = (mass * p) / 100;
    const after = (start * kept) / mass;
    const left = (after * kept) / mass;
    const added = (x * q) / 100;
    const final = ((left + added) * 100) / mass;
    const answer = inverse ? q : final;
    return {
      question: [
        `${p}%の食塩水${mass}gから${x}gを取り出し、同じ重さの水を入れてよく混ぜます。もう一度${x}gを取り出し、今度は同じ重さの` +
          (inverse
            ? `別の食塩水を加えると${final}%になりました。最後に加えた食塩水は何%ですか。`
            : `${q}%の食塩水を加えます。最後の濃さは何%ですか。`),
        `Start with ${mass} g of ${p}% salt solution. Replace ${x} g with water and stir well. Replace another ${x} g with the same mass of ` +
          (inverse
            ? `a different salt solution. The final mixture is ${final}%. What percentage was the last solution added?`
            : `${q}% salt solution. What is the final percentage?`),
      ],
      answer,
      unit: ['%', '%'],
      steps: [
        [
          `初めの食塩は${start}g。取り出すたびに直前の食塩の${kept}/${mass}が残る。`,
          `Start with ${start} g of salt. Each removal leaves ${kept}/${mass} of the salt present.`,
        ],
        [
          `最初の食塩は${after}g、次に${left}gまで減る。`,
          `The original salt falls to ${after} g, then ${left} g.`,
        ],
        inverse
          ? [
              `加えた食塩は${left + added} − ${left} = ${added}g。${added} ÷ ${x} × 100 = ${q}%。`,
              `Salt added is ${left + added} − ${left} = ${added} g. ${added} ÷ ${x} × 100 = ${q}%.`,
            ]
          : [
              `加えた食塩は${added}g。(${left} + ${added}) ÷ ${mass} × 100 = ${final}%。`,
              `Add ${added} g of salt. (${left} + ${added}) ÷ ${mass} × 100 = ${final}%.`,
            ],
      ],
    };
  }
);

// 流れの寄与はエンジン停止中も含む往復全体の時間にかかる。
const river = bank(
  [
    [120, 18, 4, 10],
    [160, 20, 5, 15],
    [120, 16, 4, 12],
    [180, 24, 6, 15],
    [144, 21, 7, 14],
    [160, 20, 4, 16],
  ],
  ([speed, up, pause, down], restart) => {
    const total = up + pause + down;
    const diff = speed * (up - down);
    const current = diff / total;
    const answer = restart ? (speed + current) * down : current;
    return {
      question: [
        `流れが一定の川で、静水時に分速${speed}mの船が船着き場から${up}分上ります。エンジンを止めて${pause}分流された後、再び動かして${down}分下ると船着き場に戻りました。` +
          (restart
            ? '再出発の地点は船着き場から何mですか。'
            : '川の流れは分速何mですか。'),
        `A boat travels at ${speed} m/min in still water. From a dock it powers upstream for ${up} min, drifts for ${pause} min, then powers downstream for ${down} min to the dock. The current is steady. ` +
          (restart
            ? 'How far from the dock does it restart?'
            : 'What is the current in m/min?'),
      ],
      answer,
      unit: restart ? ['m', 'm'] : ['m/分', 'm/min'],
      steps: [
        [
          `流れがなければ上流へ${speed} × (${up} − ${down}) = ${diff}m進む。`,
          `Without current the boat would end up ${speed} × (${up} − ${down}) = ${diff} m upstream.`,
        ],
        [
          `流れがこの差を埋める時間は停止中も含めて${total}分。`,
          `The current offsets this distance in ${total} min, including the drift.`,
        ],
        [
          `流れは分速${diff} ÷ ${total} = ${current}m。` +
            (restart
              ? `再出発地点までの距離は(${speed} + ${current}) × ${down} = ${answer}m。`
              : ''),
          `The current is ${diff} ÷ ${total} = ${current} m/min.` +
            (restart
              ? ` Distance is (${speed} + ${current}) × ${down} = ${answer} m.`
              : ''),
        ],
      ],
    };
  }
);

export const azabu = [workshop, dial, solution, river];
