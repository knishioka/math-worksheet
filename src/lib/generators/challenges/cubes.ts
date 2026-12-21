import {
  entranceWord,
  entranceWordEn,
  type BilingualEntranceContent,
} from '../entrance-exam-shared';

// 内部に残る直方体の3辺を、向きの違いを除いてすべて調べる。
export function uniqueInterior(
  unpainted: number,
  twoFaces: number
): [number, number, number] | undefined {
  const sum = twoFaces / 4;
  if (!Number.isInteger(sum) || !Number.isInteger(unpainted) || unpainted <= 0)
    return;
  let match: [number, number, number] | undefined;
  for (let x = 1; 3 * x <= sum; x++) {
    for (let y = x; x + 2 * y <= sum; y++) {
      const z = sum - x - y;
      if (x * y * z !== unpainted) continue;
      if (match) return;
      match = [x, y, z];
    }
  }
  return match;
}

// 色のつかない個数、ちょうど2面に色のついた個数。
const conditions = [
  [24, 36],
  [36, 44],
  [40, 44],
  [60, 52],
  [84, 60],
  [36, 40],
  [54, 48],
  [63, 52],
  [60, 48],
  [84, 56],
  [90, 56],
  [126, 64],
] as const;

export const blocks = conditions.map(
  ([inside, edges]) =>
    (en: boolean, singleFace: boolean): BilingualEntranceContent => {
      const sides = uniqueInterior(inside, edges);
      if (!sides) throw new Error('Expected one possible block');
      const [x, y, z] = sides;
      const sum = edges / 4;
      const answer = singleFace
        ? 2 * (x * y + y * z + z * x)
        : (x + 2) * (y + 2) * (z + 2);
      const calc = singleFace
        ? `2 × (${x} × ${y} + ${y} × ${z} + ${z} × ${x}) = ${answer}`
        : `${x + 2} × ${y + 2} × ${z + 2} = ${answer}`;
      return en
        ? entranceWordEn(
            `Identical cubes form a solid rectangular block. After painting the entire outside, ${inside} cubes have no paint and ${edges} have exactly two painted faces. ${singleFace ? 'How many cubes have exactly one painted face?' : 'How many cubes are in the block?'}`,
            answer,
            'cubes',
            [
              `Four edges run each way. Excluding corners, the three inner lengths sum to ${edges} ÷ 4 = ${sum}.`,
              `List factor triples of ${inside}. Only ${x}, ${y}, ${z} sum to ${sum}.`,
              singleFace
                ? `The interiors of three pairs of faces give ${calc}.`
                : `Adding two to each inner length gives ${calc}.`,
            ]
          )
        : entranceWord(
            `同じ大きさの小さな立方体をすき間なく積んで直方体を作り、外側全体に色をぬりました。色がつかないものは${inside}個、ちょうど2面に色がついたものは${edges}個です。${singleFace ? 'ちょうど1面に色がついたものは何個ですか。' : '小さな立方体を全部で何個使いましたか。'}`,
            answer,
            '個',
            [
              `2面に色がつくのは辺の両端を除く部分。各方向に4辺ずつあるので、内側の3辺の和は${edges} ÷ 4 = ${sum}。`,
              `${inside}を小さい約数から順に割り、商を2つの整数の積に分ける。3数の和が${sum}なのは${x}、${y}、${z}だけ。`,
              singleFace
                ? `辺を除いた向かい合う面が3組。${calc}個。`
                : `各辺に両端の2個を戻し、${calc}個。`,
            ]
          );
    }
);
