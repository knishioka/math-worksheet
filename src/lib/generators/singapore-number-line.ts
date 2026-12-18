/**
 * Singapore Math の数直線（Number Line）。目もりを読む問題のあと、1年は10で区切り、
 * 2・3年は位ごとに分けてとぶ動きで、たし算とひき算を考える。
 */
import type {
  Grade,
  NumberLineDiagram,
  Operation,
  SingaporeProblem,
} from '../../types';
import { randomInt } from '../utils/math';
import { getNumberLineAnswer } from '../utils/singapore-diagram';
import { gcd } from './entrance-exam-shared';
import {
  buildSequencedSheet,
  type BuiltProblem,
  type SequencedKind,
} from './singapore-sequenced';

interface LineText {
  en: string;
  ja: string;
}

type Scale = NonNullable<NumberLineDiagram['scale']>;

function lineKind(
  operation: Operation,
  make: () => { diagram: NumberLineDiagram; text: LineText }
): SequencedKind {
  return {
    operation,
    build: (language): BuiltProblem => {
      const { diagram, text } = make();
      return {
        problemText: text[language],
        answer: getNumberLineAnswer(diagram),
        diagram,
      };
    },
  };
}

const READ_TEXT: LineText = {
  en: 'What number does ? mark?',
  ja: '?の めもりは いくつですか。',
};

/** 目もりを読む。数の書いてある目もりは答えにしない */
function readKind(
  pick: () => {
    scale: Scale;
    divisor?: number;
    fraction?: boolean;
    text?: LineText;
  }
): SequencedKind {
  return lineKind('addition', () => {
    const { text = READ_TEXT, ...line } = pick();
    const { start, step, count, labelEvery } = line.scale;
    let index = randomInt(1, count - 1);
    // 約分できる分数は答え方が1つに決まらないので出さない
    while (
      index % labelEvery === 0 ||
      (line.fraction && gcd(index, line.divisor ?? 1) !== 1)
    ) {
      index = randomInt(1, count - 1);
    }
    return {
      text,
      diagram: {
        diagramType: 'number-line',
        ...line,
        marks: [{ value: start + index * step, hidden: true }],
      },
    };
  });
}

const TO_TEN: Scale = { start: 0, step: 1, count: 10, labelEvery: 5 };
const TO_TWENTY: Scale = { start: 0, step: 1, count: 20, labelEvery: 5 };

function jumpText(
  start: number,
  add: boolean,
  size: number,
  hint: LineText
): LineText {
  const sign = add ? '+' : '−';
  return {
    en: `${start} ${sign} ${size} = ? ${hint.en}`,
    ja: `${start}${sign}${size}は いくつですか。${hint.ja}`,
  };
}

/** 10までの数を1回でとぶ（1年）。はじめの数と答えは、数の書いてある5にしない */
function singleJump(add: boolean): SequencedKind {
  return lineKind(add ? 'addition' : 'subtraction', () => {
    let start = 5;
    let end = 5;
    while (start === 5 || end === 5) {
      start = add ? randomInt(1, 7) : randomInt(4, 9);
      end = add ? randomInt(start + 2, 9) : randomInt(1, start - 2);
    }
    return {
      text: jumpText(start, add, Math.abs(end - start), {
        en: add ? 'Jump forward.' : 'Jump back.',
        ja: add ? 'みぎへ とびましょう。' : 'ひだりへ とびましょう。',
      }),
      diagram: {
        diagramType: 'number-line',
        scale: TO_TEN,
        marks: [{ value: start }, { value: end, hidden: true }],
        jumps: [{ from: start, to: end }],
      },
    };
  });
}

/**
 * 10で区切って2回とぶ（1年）。とびの数が重ならないよう4以上を足し引きし、
 * はじめの数と答えは、数の書いてある5と15にしない。
 */
function jumpThroughTen(add: boolean): SequencedKind {
  return lineKind(add ? 'addition' : 'subtraction', () => {
    let start = 5;
    let end = 5;
    while (start % 5 === 0 || end % 5 === 0) {
      start = add ? randomInt(6, 9) : randomInt(11, 18);
      const size = randomInt(Math.max(4, Math.abs(10 - start) + 1), 9);
      end = add ? start + size : start - size;
    }
    return {
      text: jumpText(start, add, Math.abs(end - start), {
        en: 'Stop at 10 first.',
        ja: 'まず 10まで とびましょう。',
      }),
      diagram: {
        diagramType: 'number-line',
        scale: TO_TWENTY,
        marks: [{ value: start }, { value: end, hidden: true }],
        jumps: [
          { from: start, to: 10 },
          { from: 10, to: end },
        ],
      },
    };
  });
}

/** 足し引きする数を2つの位に分けてとぶ（2年: 何十と何、3年: 何百と何十） */
function jumpByPlace(add: boolean, unit: 1 | 10): SequencedKind {
  return lineKind(add ? 'addition' : 'subtraction', () => {
    const limit = 100 * unit;
    const big = randomInt(1, 4) * 10 * unit;
    const small = randomInt(2, 9) * unit;
    const size = big + small;
    const start = add
      ? randomInt(11 * unit, limit - 1 - size)
      : randomInt(size + 5 * unit, limit - 1);
    const sign = add ? 1 : -1;
    const middle = start + sign * big;
    const end = middle + sign * small;
    const text = jumpText(start, add, size, {
      en: `Jump ${big}, then ${small}.`,
      ja:
        unit === 1
          ? `${big}と ${small}に わけて とびましょう。`
          : `${big}と${small}に分けてとびましょう。`,
    });
    return {
      text: unit === 1 ? text : { en: text.en, ja: text.ja.replace(/ /g, '') },
      diagram: {
        diagramType: 'number-line',
        marks: [
          { value: start },
          { value: middle, blank: true },
          { value: end, hidden: true },
        ],
        jumps: [
          { from: start, to: middle },
          { from: middle, to: end },
        ],
      },
    };
  });
}

function kindsForGrade(grade: Grade): SequencedKind[] {
  if (grade <= 1) {
    return [
      readKind(() => ({ scale: TO_TWENTY })),
      singleJump(true),
      singleJump(false),
      jumpThroughTen(true),
      jumpThroughTen(false),
    ];
  }
  if (grade === 2) {
    return [
      readKind(() => {
        // 0〜100か、何百から次の何百までを10等分した目もり
        const start = randomInt(0, 9) * 100;
        return { scale: { start, step: 10, count: 10, labelEvery: 10 } };
      }),
      jumpByPlace(true, 1),
      jumpByPlace(false, 1),
    ];
  }
  return [
    readKind(() => ({
      scale: { start: 0, step: 1, count: 20, labelEvery: 10 },
      divisor: 10,
      text: {
        en: 'What decimal does ? mark?',
        ja: '?の目もりを小数で表しましょう。',
      },
    })),
    readKind(() => {
      const divisor = randomInt(3, 8);
      return {
        scale: { start: 0, step: 1, count: divisor, labelEvery: divisor },
        divisor,
        fraction: true,
        text: {
          en: 'What fraction does ? mark?',
          ja: '?の目もりを分数で表しましょう。',
        },
      };
    }),
    jumpByPlace(true, 10),
    jumpByPlace(false, 10),
  ];
}

/** Number Line（英語版） */
export function generateSingaporeNumberLine(
  grade: Grade,
  count: number
): SingaporeProblem[] {
  return buildSequencedSheet(kindsForGrade(grade), {
    category: 'number-line',
    language: 'en',
    count,
    pattern: 'singapore-number-line',
  });
}

/** 数直線（日本語版） */
export function generateSingaporeNumberLineJa(
  grade: Grade,
  count: number
): SingaporeProblem[] {
  return buildSequencedSheet(kindsForGrade(grade), {
    category: 'number-line',
    language: 'ja',
    count,
    pattern: 'singapore-number-line-jap',
  });
}
