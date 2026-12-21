import {
  entranceWord,
  entranceWordEn,
  type BilingualEntranceContent,
} from '../entrance-exam-shared';

// AとBの分速、Aの休けい時間、最初の出会いから次の出会いまでの時間。
const conditions = [
  [60, 80, 7, 21],
  [80, 60, 7, 26],
  [60, 90, 5, 18],
  [90, 60, 5, 23],
  [60, 75, 9, 30],
  [75, 60, 9, 29],
  [90, 120, 7, 23],
  [120, 90, 7, 22],
  [80, 100, 9, 32],
  [100, 80, 9, 21],
  [50, 75, 5, 26],
  [75, 50, 5, 25],
] as const;

export const journeys = conditions.map(
  ([a, b, rest, gap]) =>
    (en: boolean, fromQ: boolean): BilingualEntranceContent => {
      const length = (a * (gap - rest) + b * gap) / 2;
      const first = length / (a + b);
      const second = first + gap;
      const x = b * second - length;
      // 折り返し・休けいの境界の間では位置の差は一次式。途中で追いつかないことも確かめる。
      const boundaries = [length / a, length / a + rest, length / b];
      const separated = boundaries.every(
        (t) =>
          t > first &&
          t < second &&
          Math.min(a * t, length, 2 * length - a * (t - rest)) >
            Math.abs(length - b * t)
      );
      if (
        !separated ||
        ![length, first, x].every(Number.isInteger) ||
        x <= 0 ||
        x >= length ||
        x !== 2 * length - a * (second - rest)
      )
        throw new Error('Invalid second meeting');
      const end = fromQ ? 'Q' : 'P';
      const answer = fromQ ? length - x : x;
      const distance = `(${a} × (${gap} − ${rest}) + ${b} × ${gap}) ÷ 2 = ${length}`;
      const time = `${length} ÷ (${a} + ${b}) + ${gap} = ${second}`;
      const position = fromQ
        ? `${a} × (${second} − ${rest}) − ${length} = ${answer}`
        : `${b} × ${second} − ${length} = ${answer}`;

      return en
        ? entranceWordEn(
            `A leaves P for Q at ${a} m/min as B leaves Q for P at ${b} m/min on the same road. A rests ${rest} min at Q before returning. B turns at P without stopping. They meet again on their return trips ${gap} min after first meeting. How far from ${end} is the second meeting?`,
            answer,
            'm',
            [
              `Together they cover one road length by the first meeting. By the second they cover two lengths out and one back. Half the extra distance is ${distance} m.`,
              `They meet again after ${time} min.`,
              `${fromQ ? 'A' : 'B'} travels ${position} m on the way back.`,
            ]
          )
        : entranceWord(
            `一本道でAはPからQへ分速${a}m、BはQからPへ分速${b}mで同時に出発します。AはQで${rest}分休んでから、BはPですぐに折り返します。初めて出会ってから${gap}分後、2人はともに帰り道で2回目に出会いました。そこは${end}から何mですか。`,
            answer,
            'm',
            [
              `1回目までに2人で片道分進む。2回目までに行きで片道の2倍、帰りで合わせて片道分進む。差は片道の2倍なので、片道は${distance}m。`,
              `2回目は出発から${time}分後。`,
              `${fromQ ? 'A' : 'B'}の道のりから片道分を引くと、${position}m。`,
            ]
          );
    }
);
