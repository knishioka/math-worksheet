/**
 * 題型を易しい順に並べる Singapore Math のプリント（10のわく・位取りの円ばん・
 * 面積図・数直線）で共通の組み立て。
 */
import type { Operation, SingaporeProblem } from '../../types';
import { generateId } from '../utils/math';
import { assertValidSingaporeDiagram } from '../utils/singapore-diagram';
import { assertValidProblem } from './assertions';

export type SingaporeLanguage = SingaporeProblem['language'];

/** 題型ごとに作る、問題文・正答・図・単位 */
export type BuiltProblem = Pick<
  SingaporeProblem,
  'problemText' | 'answer' | 'diagram' | 'unit'
>;

export interface SequencedKind {
  operation: Operation;
  build: (language: SingaporeLanguage) => BuiltProblem;
}

/** 同じ用紙で同じ問題が出たときに作り直す回数の上限 */
const MAX_RETRIES = 30;

/**
 * 易しい順の題型を、問題数に合わせて同じくらいずつ並べる。
 * 同じ問題（文章も図も同じもの）は、できるだけ1枚の中でくり返さない。
 */
export function buildSequencedSheet(
  kinds: SequencedKind[],
  options: {
    category: SingaporeProblem['category'];
    language: SingaporeLanguage;
    count: number;
    /** エラーメッセージに出す教材ID */
    pattern: string;
  }
): SingaporeProblem[] {
  const { category, language, count, pattern } = options;
  const seen = new Set<string>();
  return Array.from({ length: count }, (_, i) => {
    const kind = kinds[Math.floor((i * kinds.length) / count)];
    let built = kind.build(language);
    let key = JSON.stringify(built);
    for (let retry = 0; seen.has(key) && retry < MAX_RETRIES; retry++) {
      built = kind.build(language);
      key = JSON.stringify(built);
    }
    seen.add(key);
    const problem: SingaporeProblem = {
      id: generateId(),
      type: 'singapore',
      category,
      language,
      showCalculation: false,
      operation: kind.operation,
      ...built,
    };
    assertValidProblem(problem, pattern);
    assertValidSingaporeDiagram(problem.diagram, problem.answer, pattern);
    return problem;
  });
}
