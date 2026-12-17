/**
 * Singapore Math の日本語版。数の選び方と図は英語版と共有し、文章だけを書き分ける。
 * 1・2年は分かち書きのひらがな、3年からは漢字を使う。
 */
import type { Grade, Operation, SingaporeProblem } from '../../types';
import { generateId, randomInt } from '../utils/math';
import { assertValidSingaporeDiagram } from '../utils/singapore-diagram';
import { assertValidProblem } from './assertions';
import {
  complementNumbers,
  differenceScenario,
  fractionGivenScenario,
  fractionSplitNumbers,
  largeSplitNumbers,
  multipleTotalScenario,
  partWholeScenario,
  placeValueBondScenario,
  ratioDifferenceScenario,
  sumPartBondScenario,
  tensOnesBondScenario,
  threePartBondScenario,
  threePiecesScenario,
  transferScenario,
  twoPartBondScenario,
  twoStepFractionScenario,
  type UnitBarWords,
} from './singapore-scenarios';

const NAMES = ['ゆい', 'はると', 'そうた', 'めい', 'りく', 'あおい'];

/** 品物と数え方。答えの単位にもなる */
const ITEMS = [
  { name: 'シール', counter: 'まい' },
  { name: 'ビー玉', counter: 'こ' },
  { name: 'カード', counter: 'まい' },
  { name: 'あめ', counter: 'こ' },
  { name: 'えんぴつ', counter: '本' },
] as const;

const JA_WORDS: UnitBarWords = { used: '使った', given: 'あげた' };

function pick<T>(values: readonly T[]): T {
  return values[randomInt(0, values.length - 1)];
}

function pickTwoNames(): [string, string] {
  const first = pick(NAMES);
  let second = pick(NAMES);
  while (second === first) second = pick(NAMES);
  return [first, second];
}

/**
 * 線分図（バーモデル）の文章題。
 * 1・2年は部分と全体・ちがい、3・4年は倍・3つの部分・分数、5・6年は比・やりとり・残りの分数。
 */
export function generateSingaporeBarModelJa(
  grade: Grade,
  count: number
): SingaporeProblem[] {
  const problems: SingaporeProblem[] = [];
  const base = {
    type: 'singapore',
    category: 'bar-model',
    language: 'ja',
    showCalculation: true,
  } as const;

  for (let i = 0; i < count; i++) {
    const { name: item, counter } = pick(ITEMS);
    const [nameA, nameB] = pickTwoNames();
    const variant = randomInt(0, grade <= 2 ? 3 : 2);

    if (grade <= 2) {
      if (variant === 0) {
        const { total, part, answer, diagram } = partWholeScenario(true);
        problems.push({
          ...base,
          id: generateId(),
          operation: 'addition' as Operation,
          problemText: `${item}が ${part}${counter}と ${total - part}${counter} あります。ぜんぶで なん${counter}ですか。`,
          answer,
          unit: counter,
          diagram,
        });
      } else if (variant === 1) {
        const { total, part, answer, diagram } = partWholeScenario(
          false,
          'あか'
        );
        problems.push({
          ...base,
          id: generateId(),
          operation: 'subtraction' as Operation,
          problemText: `${nameA}さんは ${item}を ${total}${counter} もっています。そのうち ${part}${counter}は あかです。あかでない ${item}は なん${counter}ですか。`,
          answer,
          unit: counter,
          diagram,
        });
      } else {
        const askBigger = variant === 2;
        const { smaller, difference, bigger, answer, diagram } =
          differenceScenario(nameA, nameB, askBigger);
        problems.push({
          ...base,
          id: generateId(),
          operation: (askBigger ? 'addition' : 'subtraction') as Operation,
          problemText: askBigger
            ? `${nameB}さんは ${item}を ${smaller}${counter} もっています。${nameA}さんは ${nameB}さんより ${difference}${counter} おおく もっています。${nameA}さんは なん${counter} もっていますか。`
            : `${nameA}さんは ${item}を ${bigger}${counter}、${nameB}さんは ${smaller}${counter} もっています。${nameA}さんは ${nameB}さんより なん${counter} おおく もっていますか。`,
          answer,
          unit: counter,
          diagram,
        });
      }
    } else if (grade <= 4) {
      if (variant === 0) {
        const { multiplier, total, answer, diagram } = multipleTotalScenario(
          nameA,
          nameB
        );
        problems.push({
          ...base,
          id: generateId(),
          operation: 'division' as Operation,
          problemText: `${nameA}さんは、${nameB}さんの${multiplier}倍の${item}を持っています。2人合わせて${total}${counter}です。${nameB}さんは何${counter}持っていますか。`,
          answer,
          unit: counter,
          diagram,
        });
      } else if (variant === 1) {
        const { a, b, total, answer, diagram } = threePiecesScenario();
        problems.push({
          ...base,
          id: generateId(),
          operation: 'subtraction' as Operation,
          problemText: `${total}cmのリボンを3本に切りました。1本目は${a}cm、2本目は${b}cmです。3本目は何cmですか。`,
          answer,
          unit: 'cm',
          diagram,
        });
      } else {
        const { denom, total, answer, diagram } =
          fractionGivenScenario(JA_WORDS);
        problems.push({
          ...base,
          id: generateId(),
          operation: 'subtraction' as Operation,
          problemText: `${nameA}さんは${item}を${total}${counter}持っていました。そのうち${denom}分の1を友だちにあげました。残りは何${counter}ですか。`,
          answer,
          unit: counter,
          diagram,
        });
      }
    } else if (variant === 0) {
      const { r1, r2, diff, answer, diagram } = ratioDifferenceScenario(
        nameA,
        nameB
      );
      problems.push({
        ...base,
        id: generateId(),
        operation: 'multiplication' as Operation,
        problemText: `${nameA}さんと${nameB}さんが持っている${item}の数の比は${r1}:${r2}で、その差は${diff}${counter}です。${nameA}さんは何${counter}持っていますか。`,
        answer,
        unit: counter,
        diagram,
      });
    } else if (variant === 1) {
      const { aOriginal, bOriginal, answer, diagram } = transferScenario(
        nameA,
        nameB
      );
      problems.push({
        ...base,
        id: generateId(),
        operation: 'addition' as Operation,
        problemText: `${nameA}さんは${item}を${aOriginal}${counter}、${nameB}さんは${bOriginal}${counter}持っています。${nameA}さんが${nameB}さんにいくつかあげると、2人の数が同じになりました。それぞれ何${counter}になりましたか。`,
        answer,
        unit: counter,
        diagram,
      });
    } else {
      const { denom1, denom2, total, answer, diagram } =
        twoStepFractionScenario(JA_WORDS);
      problems.push({
        ...base,
        id: generateId(),
        operation: 'subtraction' as Operation,
        problemText: `${item}が${total}${counter}あります。全体の${denom1}分の1を使い、残りの${denom2}分の1を人にあげました。残りは何${counter}ですか。`,
        answer,
        unit: counter,
        diagram,
      });
    }
  }

  problems.forEach((p) => {
    assertValidProblem(p, 'singapore-bar-model-jap');
    assertValidSingaporeDiagram(p.diagram, p.answer, 'singapore-bar-model-jap');
  });
  return problems;
}

/**
 * ナンバーボンド（数の分解）の問題。
 * 1〜4年は図で全体と部分を示し、5・6年は図を使わず文章と式で考える。
 */
export function generateSingaporeNumberBondJa(
  grade: Grade,
  count: number
): SingaporeProblem[] {
  const problems: SingaporeProblem[] = [];
  const base = {
    type: 'singapore',
    category: 'number-bond',
    language: 'ja',
    showCalculation: false,
  } as const;

  for (let i = 0; i < count; i++) {
    const variant = randomInt(0, grade <= 2 ? 1 : 2);
    if (grade <= 2) {
      const lower = grade === 1 ? 1 : 2;
      if (variant === 0) {
        const { whole, part, answer, diagram } = twoPartBondScenario(lower);
        problems.push({
          ...base,
          id: generateId(),
          operation: 'subtraction' as Operation,
          problemText: `${whole}は ${part}と いくつに わけられますか。`,
          answer,
          diagram,
        });
      } else {
        const { whole, tens, answer, diagram } = tensOnesBondScenario(lower);
        problems.push({
          ...base,
          id: generateId(),
          operation: 'addition' as Operation,
          problemText: `${whole}は ${tens}と いくつですか。`,
          answer,
          diagram,
        });
      }
    } else if (grade <= 4) {
      if (variant === 0) {
        const { whole, parts, hiddenIndex, answer, diagram } =
          placeValueBondScenario();
        problems.push({
          ...base,
          id: generateId(),
          operation: 'addition' as Operation,
          problemText: `${whole}を位ごとに分けました。${whole} = ${parts.map((p, idx) => (idx === hiddenIndex ? '□' : p)).join(' + ')} の□に入る数は何ですか。`,
          answer,
          diagram,
        });
      } else if (variant === 1) {
        const { whole, part, answer, diagram } = sumPartBondScenario();
        problems.push({
          ...base,
          id: generateId(),
          operation: 'subtraction' as Operation,
          problemText: `2つの数をたすと${whole}になります。1つが${part}のとき、もう1つの数は何ですか。`,
          answer,
          diagram,
        });
      } else {
        const { whole, partA, partB, answer, diagram } =
          threePartBondScenario();
        problems.push({
          ...base,
          id: generateId(),
          operation: 'subtraction' as Operation,
          problemText: `${whole}を3つに分けました。${whole} = ${partA} + ${partB} + □ の□に入る数は何ですか。`,
          answer,
          diagram,
        });
      }
    } else if (variant === 0) {
      const { whole, numerator, denominator, answer } = fractionSplitNumbers();
      problems.push({
        ...base,
        id: generateId(),
        operation: 'subtraction' as Operation,
        problemText: `${whole}こを、全体の${denominator}分の${numerator}と残りに分けます。残りは何こですか。`,
        answer,
        unit: 'こ',
      });
    } else if (variant === 1) {
      const { whole, part, answer } = largeSplitNumbers();
      problems.push({
        ...base,
        id: generateId(),
        operation: 'subtraction' as Operation,
        problemText: `${whole} = ${part} + □ の□に入る数は何ですか。`,
        answer,
      });
    } else {
      const { target, part, answer } = complementNumbers();
      problems.push({
        ...base,
        id: generateId(),
        operation: 'subtraction' as Operation,
        problemText: `${part}にいくつをたすと${target}になりますか。`,
        answer,
      });
    }
  }

  problems.forEach((p) => {
    assertValidProblem(p, 'singapore-number-bond-jap');
    assertValidSingaporeDiagram(
      p.diagram,
      p.answer,
      'singapore-number-bond-jap'
    );
  });
  return problems;
}
