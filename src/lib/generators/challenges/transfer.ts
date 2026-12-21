import {
  entranceWord,
  entranceWordEn,
  type BilingualEntranceContent,
} from '../entrance-exam-shared';

// 合計、A→B・B→C・C→Aで渡す割合の分母、最後の比の3項。
const conditions = [
  [117, 2, 2, 4, 3, 4, 6],
  [96, 2, 3, 3, 5, 3, 4],
  [135, 2, 4, 2, 5, 6, 4],
  [117, 2, 4, 4, 3, 4, 6],
  [120, 3, 2, 3, 5, 2, 3],
  [104, 3, 3, 2, 5, 6, 2],
  [90, 3, 3, 4, 6, 5, 4],
  [112, 3, 4, 3, 6, 3, 5],
  [108, 4, 2, 2, 5, 4, 3],
  [126, 4, 2, 4, 6, 3, 5],
  [112, 4, 3, 3, 7, 2, 5],
  [108, 4, 4, 3, 3, 4, 2],
] as const;

export const transfers = conditions.map(
  ([total, p, q, r, a, b, c]) =>
    (en: boolean, difference: boolean): BilingualEntranceContent => {
      // 渡した後の枚数は、渡した枚数の「分母−1」倍。逆順に一意に戻せる。
      const part = total / (a + b + c);
      const fromC = (c * part) / (r - 1);
      const fromB = (b * part) / (q - 1);
      const fromA = (a * part - fromC) / (p - 1);
      const startA = p * fromA;
      const startB = q * fromB - fromA;
      const startC = r * fromC - fromB;
      if (
        ![part, fromA, fromB, fromC, startA, startB, startC].every(
          (n) => Number.isInteger(n) && n > 0
        ) ||
        startA + startB + startC !== total
      )
        throw new Error('Invalid card transfer');

      const answer = difference ? Math.abs(startA - startB) : startB;
      const ratio = `${a}:${b}:${c}`;
      const split = `${total} ÷ (${a} + ${b} + ${c}) = ${part}`;
      const cMove = `${c * part} ÷ ${r - 1} = ${fromC}`;
      const bMove = `${b * part} ÷ ${q - 1} = ${fromB}`;
      const aMove = `(${a * part} − ${fromC}) ÷ ${p - 1} = ${fromA}`;
      const originalB = `${b * part} + ${fromB} − ${fromA} = ${startB}`;
      const diff = `${Math.max(startA, startB)} − ${Math.min(startA, startB)} = ${answer}`;

      return en
        ? entranceWordEn(
            `A, B and C have ${total} cards in all. A gives B 1/${p} of A's cards, then B gives C 1/${q} of B's current cards, then C gives A 1/${r} of C's current cards. The final ratio A:B:C is ${ratio}. ${difference ? "What was the difference between A's and B's starting card counts?" : 'How many cards did B start with?'}`,
            answer,
            'cards',
            [
              `One part is ${split}. After each transfer, divide the remainder by the denominator minus 1 to find the gift.`,
              `C gave ${cMove}. B gave ${bMove}. A gave ${aMove}.`,
              `B started with ${originalB}.` +
                (difference
                  ? ` A had ${fromA} × ${p} = ${startA}. The difference is ${diff}.`
                  : ''),
            ]
          )
        : entranceWord(
            `AとBとCのカードは合計${total}枚です。Aが手持ちの1/${p}をBに、次にBがその時点の手持ちの1/${q}をCに、最後にCがその時点の手持ちの1/${r}をAに渡すと、枚数の比はA:B:C＝${ratio}になりました。${difference ? '最初にAとBが持っていたカードの枚数の差は何枚ですか。' : 'Bが最初に持っていたカードは何枚ですか。'}`,
            answer,
            '枚',
            [
              `比の1にあたる枚数は${split}。渡した枚数を1組とすると、残りの組数は分母から1を引いた数。`,
              `渡した枚数は、Cが${cMove}、Bが${bMove}、Aが${aMove}。`,
              `Bの最初の枚数は${originalB}枚。` +
                (difference
                  ? `Aは${fromA} × ${p} = ${startA}枚。差は${diff}枚。`
                  : ''),
            ]
          );
    }
);
