/**
 * Singapore Math の位取りの円ばん（Place Value Discs）。2年は100まで、3年は1000まで、
 * 4年は小数で、数を読む・くり上がり・くり下がりを易しい順に並べる。
 */
import type {
  Grade,
  PlaceValueColumn,
  PlaceValueDiagram,
  SingaporeProblem,
} from '../../types';
import { randomInt } from '../utils/math';
import { getPlaceValueValue } from '../utils/singapore-diagram';
import {
  buildSequencedSheet,
  type BuiltProblem,
  type SequencedKind,
  type SingaporeLanguage,
} from './singapore-sequenced';

/** 大きい位から順に並べた、各位の数字 */
type Digits = number[];

const PLACE_NAMES: Record<string, { one: string; many: string }> = {
  '100': { one: 'hundred', many: 'hundreds' },
  '10': { one: 'ten', many: 'tens' },
  '1': { one: 'one', many: 'ones' },
  '0.1': { one: 'tenth', many: 'tenths' },
  '0.01': { one: 'hundredth', many: 'hundredths' },
};

function toNumber(places: number[], digits: Digits): number {
  return getPlaceValueValue({
    diagramType: 'place-value',
    columns: places.map((place, i) => ({ place, filled: digits[i] })),
    ask: 'total',
  });
}

/** 数を読む。途中の位には0も入れる */
function readKind(places: number[], lowerGrade: boolean): SequencedKind {
  return {
    operation: 'addition',
    build: (language): BuiltProblem => {
      const digits = places.map((_, i) =>
        i === 0 || i === places.length - 1 ? randomInt(1, 9) : randomInt(0, 9)
      );
      return {
        problemText:
          language === 'en'
            ? 'What number do the discs show?'
            : lowerGrade
              ? 'いくつを あらわして いますか。'
              : 'いくつを表していますか。',
        answer: toNumber(places, digits),
        diagram: {
          diagramType: 'place-value',
          columns: places.map((place, i) => ({ place, filled: digits[i] })),
          ask: 'total',
        },
      };
    },
  };
}

/** `regroup` 番目の位だけがくり上がる2つの数（省略するとくり上がりなし） */
function addDigits(size: number, regroup?: number): [Digits, Digits] {
  const first: Digits = [];
  const second: Digits = [];
  for (let i = 0; i < size; i++) {
    if (i === regroup) {
      const a = randomInt(2, 9);
      first.push(a);
      second.push(randomInt(10 - a, 9));
    } else {
      // くり上がりを受ける位は、1を足しても9を超えないようにする
      const max = i + 1 === regroup ? 8 : 9;
      const a = randomInt(1, max - 1);
      first.push(a);
      second.push(randomInt(1, max - a));
    }
  }
  return [first, second];
}

/** `regroup` 番目の位だけがくり下がる2つの数（省略するとくり下がりなし） */
function subtractDigits(size: number, regroup?: number): [Digits, Digits] {
  const whole: Digits = [];
  const taken: Digits = [];
  for (let i = 0; i < size; i++) {
    if (i === regroup) {
      const w = randomInt(0, 8);
      whole.push(w);
      taken.push(randomInt(w + 1, 9));
    } else {
      // いちばん大きい位と、1つくずす位は、必ず引く数より大きくする
      const bigger = i === 0 || i + 1 === regroup;
      const w = randomInt(bigger ? 2 : 1, 9);
      whole.push(w);
      taken.push(randomInt(1, bigger ? w - 1 : w));
    }
  }
  return [whole, taken];
}

function regroupText(
  operation: 'add' | 'subtract',
  places: number[],
  regroup: number,
  language: SingaporeLanguage,
  lowerGrade: boolean
): string {
  const small = places[regroup];
  const big = places[regroup - 1];
  if (language === 'en') {
    const s = PLACE_NAMES[String(small)].many;
    const b = PLACE_NAMES[String(big)].one;
    return operation === 'add'
      ? ` Trade 10 ${s} for 1 ${b}.`
      : ` Trade 1 ${b} for 10 ${s}.`;
  }
  const text =
    operation === 'add'
      ? `${small}が 10こで ${big}に なります。`
      : `${big}を 1つ くずして、${small}を 10こに します。`;
  return lowerGrade ? text : text.replace(/ /g, '');
}

function equationText(
  expression: string,
  language: SingaporeLanguage,
  lowerGrade: boolean
): string {
  if (language === 'en') return `${expression} = ?`;
  const compact = expression.replace(/ /g, '');
  return lowerGrade
    ? `${compact}は いくつですか。`
    : `${compact}はいくつですか。`;
}

/** たし算。●に○を足し、10こ集まった位は10こを枠で囲んで見せる */
function addKind(
  places: number[],
  lowerGrade: boolean,
  pickRegroup?: () => number
): SequencedKind {
  return {
    operation: 'addition',
    build: (language): BuiltProblem => {
      const regroup = pickRegroup?.();
      const [a, b] = addDigits(places.length, regroup);
      const diagram: PlaceValueDiagram = {
        diagramType: 'place-value',
        columns: places.map((place, i) => ({
          place,
          filled: a[i],
          added: b[i],
        })),
        ask: 'total',
      };
      return {
        problemText:
          equationText(
            `${toNumber(places, a)} + ${toNumber(places, b)}`,
            language,
            lowerGrade
          ) +
          (regroup === undefined
            ? ''
            : regroupText('add', places, regroup, language, lowerGrade)),
        answer: getPlaceValueValue(diagram),
        diagram,
      };
    },
  };
}

/** ひき算。足りない位は、1つ上の位を1つくずして10こにした図から×で消す */
function subtractKind(
  places: number[],
  lowerGrade: boolean,
  pickRegroup?: () => number
): SequencedKind {
  return {
    operation: 'subtraction',
    build: (language): BuiltProblem => {
      const regroup = pickRegroup?.();
      const [whole, taken] = subtractDigits(places.length, regroup);
      const diagram: PlaceValueDiagram = {
        diagramType: 'place-value',
        columns: places.map((place, i): PlaceValueColumn => {
          const crossed = taken[i];
          if (i === regroup) return { place, filled: whole[i] + 10, crossed };
          if (i + 1 === regroup) {
            return { place, filled: whole[i] - 1, crossed, traded: 1 };
          }
          return { place, filled: whole[i], crossed };
        }),
        ask: 'remaining',
      };
      return {
        problemText:
          equationText(
            `${toNumber(places, whole)} − ${toNumber(places, taken)}`,
            language,
            lowerGrade
          ) +
          (regroup === undefined
            ? ''
            : regroupText('subtract', places, regroup, language, lowerGrade)),
        answer: getPlaceValueValue(diagram),
        diagram,
      };
    },
  };
}

function kindsForGrade(grade: Grade): SequencedKind[] {
  if (grade <= 2) {
    return [
      readKind([100, 10, 1], true),
      addKind([10, 1], true),
      subtractKind([10, 1], true),
      addKind([10, 1], true, () => 1),
      subtractKind([10, 1], true, () => 1),
    ];
  }
  if (grade === 3) {
    const places = [100, 10, 1];
    return [
      readKind([1000, 100, 10, 1], false),
      addKind(places, false, () => 2),
      subtractKind(places, false, () => 2),
      addKind(places, false, () => 1),
      subtractKind(places, false, () => 1),
    ];
  }
  const places = [1, 0.1, 0.01];
  return [
    readKind(places, false),
    addKind([1, 0.1], false),
    subtractKind([1, 0.1], false),
    addKind(places, false, () => randomInt(1, 2)),
    subtractKind(places, false, () => randomInt(1, 2)),
  ];
}

/** Place Value Discs（英語版） */
export function generateSingaporePlaceValue(
  grade: Grade,
  count: number
): SingaporeProblem[] {
  return buildSequencedSheet(kindsForGrade(grade), {
    category: 'place-value',
    language: 'en',
    count,
    pattern: 'singapore-place-value',
  });
}

/** 位取りの円ばん（日本語版） */
export function generateSingaporePlaceValueJa(
  grade: Grade,
  count: number
): SingaporeProblem[] {
  return buildSequencedSheet(kindsForGrade(grade), {
    category: 'place-value',
    language: 'ja',
    count,
    pattern: 'singapore-place-value-jap',
  });
}
