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
import { kaisei } from './schools/kaisei';
import { azabu } from './schools/azabu';
import { musashi } from './schools/musashi';
import { nada } from './schools/nada';
import { oin } from './schools/oin';
import { shibumaku } from './schools/shibumaku';

type Builder = (en: boolean, alternate: boolean) => BilingualEntranceContent;
// 分野別の総合演習と学校別の演習は、それぞれ指定した題型だけを混ぜる。
const banks = {
  'challenge-transfer': [transfers],
  'challenge-journey': [journeys],
  'challenge-paths': [grids],
  'challenge-cubes': [blocks],
  'challenge-mixed': [transfers, journeys, grids, blocks],
  'challenge-kaisei': kaisei,
  'challenge-azabu': azabu,
  'challenge-musashi': musashi,
  'challenge-nada': nada,
  'challenge-oin': oin,
  'challenge-shibumaku': shibumaku,
} satisfies Record<ChallengeTopic, Builder[][]>;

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
  const selected = banks[topic];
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
