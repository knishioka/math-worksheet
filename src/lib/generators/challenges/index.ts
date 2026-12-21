import type {
  ChallengePattern,
  ChallengeTopic,
} from '../../../config/entrance-challenges';
import { balancedVariants, generateId, shuffle } from '../../utils/math';
import type { EntranceExamProblem } from '../entrance-exam';
import type { BilingualEntranceContent } from '../entrance-exam-shared';
import { transfers } from './transfer';
import { journeys } from './journey';
import { grids } from './paths';
import { blocks } from './cubes';

type Builder = (en: boolean, alternate: boolean) => BilingualEntranceContent;
const banks = {
  'challenge-transfer': transfers,
  'challenge-journey': journeys,
  'challenge-paths': grids,
  'challenge-cubes': blocks,
} satisfies Record<Exclude<ChallengeTopic, 'challenge-mixed'>, Builder[]>;

// 同じ条件は一巡するまで使わない。二巡目では問いを変える。
function draw(
  bank: Builder[],
  count: number,
  en: boolean
): BilingualEntranceContent[] {
  const order = shuffle([...bank]);
  const variants = balancedVariants(Math.min(count, bank.length), 2);
  return Array.from({ length: count }, (_, i) => {
    const index = i % bank.length;
    const round = Math.floor(i / bank.length);
    return order[index](en, variants[index] !== round % 2);
  });
}

export function generateChallengeProblems(
  pattern: ChallengePattern,
  count: number
): EntranceExamProblem[] {
  const en = pattern.endsWith('-en');
  const topic = pattern.slice(
    'entrance-'.length,
    pattern.lastIndexOf('-')
  ) as ChallengeTopic;
  const selected =
    topic === 'challenge-mixed' ? Object.values(banks) : [banks[topic]];
  const order =
    selected.length === 1
      ? Array<number>(count).fill(0)
      : balancedVariants(count, selected.length);
  const sets = selected.map((bank, i) =>
    draw(bank, order.filter((k) => k === i).length, en)
  );
  return order.map((key, index) => ({
    ...sets[key].shift()!,
    id: `${generateId()}-${index}`,
  }));
}
