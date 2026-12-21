import {
  entranceWord,
  entranceWordEn,
  type BilingualEntranceContent,
} from '../entrance-exam-shared';

// 右と上に進む歩数、左下から見た通過点A・Bまでの歩数。
const conditions = [
  [5, 4, 1, 1, 3, 2],
  [4, 5, 1, 2, 2, 4],
  [6, 4, 2, 1, 4, 3],
  [5, 5, 1, 2, 3, 3],
  [4, 4, 1, 1, 2, 3],
  [5, 6, 1, 3, 4, 4],
  [6, 5, 2, 2, 5, 4],
  [5, 4, 2, 1, 4, 2],
  [6, 4, 1, 1, 3, 3],
  [4, 6, 1, 2, 3, 5],
  [5, 5, 2, 1, 3, 4],
  [5, 6, 2, 2, 4, 5],
] as const;

// 右と上のうち、少ない方の歩を置く場所を選ぶ。
function paths(right: number, up: number): number {
  const k = Math.min(right, up);
  let n = 1;
  for (let i = 1; i <= k; i++) n = (n * (right + up - k + i)) / i;
  return n;
}

export const grids = conditions.map(
  ([w, h, a, b, c, d]) =>
    (en: boolean, exactlyOne: boolean): BilingualEntranceContent => {
      if (!(0 < a && a < c && c < w && 0 < b && b < d && d < h))
        throw new Error('Invalid checkpoints');
      const total = paths(w, h);
      const toA = paths(a, b);
      const toB = paths(c, d);
      const fromA = paths(w - a, h - b);
      const fromB = paths(w - c, h - d);
      const between = paths(c - a, d - b);
      const viaA = toA * fromA;
      const viaB = toB * fromB;
      const both = toA * between * fromB;
      const answer = exactlyOne
        ? viaA + viaB - 2 * both
        : total - viaA - viaB + both;
      const points = `A(${a},${b})、B(${c},${d})`;
      const through = `A: ${toA} × ${fromA} = ${viaA}、B: ${toB} × ${fromB} = ${viaB}、A→B: ${toA} × ${between} × ${fromB} = ${both}`;
      const result = exactlyOne
        ? `${viaA} + ${viaB} − 2 × ${both} = ${answer}`
        : `${total} − ${viaA} − ${viaB} + ${both} = ${answer}`;
      return en
        ? entranceWordEn(
            `On a grid go ${w} steps right and ${h} up in any order. A point (x,y) means x steps right and y up from the start. How many routes visit ${exactlyOne ? 'exactly one of' : 'neither of'} the checkpoints ${points.replace('、', ' and ')}?`,
            answer,
            'routes',
            [
              `Put 1 at the start. At each point add the counts from the left and below. Multiply counts for successive sections.`,
              through.replace(/、/g, ', ') + '.',
              exactlyOne
                ? `Subtract the overlap twice to get ${result}.`
                : `Subtract each group from the total and add back the overlap once. This gives ${result}.`,
            ]
          )
        : entranceWord(
            `格子道を右に${w}歩、上に${h}歩、好きな順に進みます。出発点から（右に進んだ歩数,上に進んだ歩数）で表すとき、${points}の${exactlyOne ? '一方だけを通る' : 'どちらも通らない'}道順は何通りですか。`,
            answer,
            '通り',
            [
              '出発点を1とし、各点に左と下から来る数の和を書く。指定した点で区切り、区間ごとの道順の数をかける。',
              through + '。',
              exactlyOne
                ? `両方を通る分が2回入るので、${result}通り。`
                : `全${total}通りから引き、重なりを1回戻す。${result}通り。`,
            ]
          );
    }
);
