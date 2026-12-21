import { bank, sum } from './shared';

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
export const nada = [multiples, placeValues];
