import { bank, sum } from './shared';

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
export const kaisei = [cards, stage];
