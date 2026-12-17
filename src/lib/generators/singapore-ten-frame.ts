/**
 * Singapore Math の10のわく（Ten Frame）。1年生向けに、数える・10をつくる・
 * 10までのたし算とひき算・くり上がり・くり下がりを、易しい順に並べる。
 * 数と図は共通の題型で作り、英語版と日本語版は文章だけを書き分ける。
 */
import type { Operation, SingaporeProblem } from '../../types';
import { generateId } from '../utils/math';
import { assertValidSingaporeDiagram } from '../utils/singapore-diagram';
import { assertValidProblem } from './assertions';
import {
  addWithinTenScenario,
  countFrameScenario,
  makeTenAddScenario,
  makeTenFrameScenario,
  subtractFromTenScenario,
  takeAwayFrameScenario,
} from './singapore-scenarios';

type Language = SingaporeProblem['language'];

/** 題型ごとに作る、問題文・正答・図・単位 */
type Built = Pick<
  SingaporeProblem,
  'problemText' | 'answer' | 'diagram' | 'unit'
>;

interface Kind {
  operation: Operation;
  build: (language: Language) => Built;
}

/** 1枚の中で易しい順に並べる題型 */
const KINDS: Kind[] = [
  {
    operation: 'addition',
    build: (language): Built => {
      const { answer, diagram } = countFrameScenario();
      return language === 'ja'
        ? {
            problemText: '●は いくつ ありますか。',
            answer,
            diagram,
            unit: 'こ',
          }
        : { problemText: 'How many counters are there?', answer, diagram };
    },
  },
  {
    operation: 'subtraction',
    build: (language): Built => {
      const { answer, diagram } = makeTenFrameScenario();
      return language === 'ja'
        ? {
            problemText: 'あと いくつで 10に なりますか。',
            answer,
            diagram,
            unit: 'こ',
          }
        : { problemText: 'How many more make 10?', answer, diagram };
    },
  },
  {
    operation: 'addition',
    build: (language): Built => {
      const { first, second, answer, diagram } = addWithinTenScenario();
      return language === 'ja'
        ? {
            problemText: `●が ${first}こ、○が ${second}こ あります。あわせて いくつですか。`,
            answer,
            diagram,
            unit: 'こ',
          }
        : {
            problemText: `There are ${first} ● and ${second} ○. How many in all?`,
            answer,
            diagram,
          };
    },
  },
  {
    operation: 'subtraction',
    build: (language): Built => {
      const { whole, taken, answer, diagram } = takeAwayFrameScenario();
      return language === 'ja'
        ? {
            problemText: `●が ${whole}こ あります。${taken}こ とると、のこりは いくつですか。`,
            answer,
            diagram,
            unit: 'こ',
          }
        : {
            problemText: `There are ${whole} counters. Take away ${taken}. How many are left?`,
            answer,
            diagram,
          };
    },
  },
  {
    operation: 'addition',
    build: (language): Built => {
      const { first, second, answer, diagram } = makeTenAddScenario();
      return language === 'ja'
        ? {
            problemText: `${first}+${second}は いくつですか。10の まとまりを つくって かんがえましょう。`,
            answer,
            diagram,
          }
        : {
            problemText: `${first} + ${second} = ? Make 10 first.`,
            answer,
            diagram,
          };
    },
  },
  {
    operation: 'subtraction',
    build: (language): Built => {
      const { whole, taken, answer, diagram } = subtractFromTenScenario();
      return language === 'ja'
        ? {
            problemText: `${whole}−${taken}は いくつですか。10の まとまりから ひいて かんがえましょう。`,
            answer,
            diagram,
          }
        : {
            problemText: `${whole} − ${taken} = ? Take away from the 10.`,
            answer,
            diagram,
          };
    },
  },
];

function generateTenFrame(
  language: Language,
  count: number,
  pattern: string
): SingaporeProblem[] {
  const problems = Array.from({ length: count }, (_, i) => {
    // 問題数に合わせて各題型を同じくらいずつ、易しい順に割り当てる
    const kind = KINDS[Math.floor((i * KINDS.length) / count)];
    const problem: SingaporeProblem = {
      id: generateId(),
      type: 'singapore',
      category: 'ten-frame',
      language,
      showCalculation: false,
      operation: kind.operation,
      ...kind.build(language),
    };
    assertValidProblem(problem, pattern);
    assertValidSingaporeDiagram(problem.diagram, problem.answer, pattern);
    return problem;
  });
  return problems;
}

/** Ten Frame（英語版） */
export function generateSingaporeTenFrame(count: number): SingaporeProblem[] {
  return generateTenFrame('en', count, 'singapore-ten-frame');
}

/** 10のわく（日本語版） */
export function generateSingaporeTenFrameJa(count: number): SingaporeProblem[] {
  return generateTenFrame('ja', count, 'singapore-ten-frame-jap');
}
