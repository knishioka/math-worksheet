import type {
  ChallengePattern,
  ChallengeTopic,
  SchoolTopic,
} from '../../../config/entrance-challenges';
import {
  CASES_PER_SKILL,
  type SchoolPractice,
} from '../../../config/school-practice';
import { balancedVariants, generateId, shuffle } from '../../utils/math';
import type { EntranceExamProblem } from '../entrance-exam';
import type { BilingualEntranceContent } from '../entrance-exam-shared';
import { transfers } from './transfer';
import { journeys } from './journey';
import { grids } from './paths';
import { blocks } from './cubes';
import { visualCheck } from './schools/visual';
import { kaisei, kaiseiPractice } from './schools/kaisei';
import { azabu, azabuPractice } from './schools/azabu';
import { musashi, musashiPractice } from './schools/musashi';
import { nada, nadaPractice } from './schools/nada';
import { oin, oinPractice } from './schools/oin';
import { shibumaku, shibumakuPractice } from './schools/shibumaku';

const skills = {
  'challenge-kaisei': kaiseiPractice,
  'challenge-azabu': azabuPractice,
  'challenge-musashi': musashiPractice,
  'challenge-nada': nadaPractice,
  'challenge-oin': oinPractice,
  'challenge-shibumaku': shibumakuPractice,
} satisfies Record<SchoolTopic, readonly [Builder[], Builder[]]>;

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

// 各行の前半・後半で4題型を一巡する。2問だけでも組み合わせを変える。
const orders = [
  [0, 1, 2, 3],
  [2, 0, 3, 1],
  [1, 2, 3, 0],
  [3, 2, 1, 0],
  [1, 3, 0, 2],
  [0, 3, 2, 1],
];

// 2問でも両方を含める。4問のときは同じ題型が隣り合う回と交互になる回を作る。
const pairedOrders = [
  [0, 1, 3, 2],
  [3, 2, 0, 1],
  [1, 2, 3, 0],
  [2, 1, 0, 3],
  [1, 0, 2, 3],
  [2, 3, 1, 0],
  [0, 3, 2, 1],
  [3, 0, 1, 2],
];

export function generateSchoolPractice(
  topic: SchoolTopic,
  en: boolean,
  { mode, round }: SchoolPractice,
  count: number
): EntranceExamProblem[] {
  if (mode === 'visual') return visualCheck(topic, en, round, count);
  const r = round - 1;
  const practice = (
    skill: number,
    position: number
  ): BilingualEntranceContent => {
    // 256と互いに素な間隔で全条件を巡り、2巡目は同じ条件で問いを反転する。
    const i = position % CASES_PER_SKILL;
    const index = (i * 101 + skill * 47) % CASES_PER_SKILL;
    const firstPass =
      (i + Math.floor(i / 2) + Math.floor(i / 8) + skill) % 2 === 0;
    const alternate = position < CASES_PER_SKILL ? firstPass : !firstPass;
    return skills[topic][skill][index](en, alternate);
  };
  const order = pairedOrders[r % pairedOrders.length];
  const build = (slot: number): BilingualEntranceContent => {
    if (mode === 'first' || mode === 'second')
      return practice(mode === 'first' ? 0 : 1, 4 * r + slot);
    if (mode === 'pair')
      return practice(slot % 2, 2 * r + Math.floor(slot / 2));
    // 総復習は偶数枠に集中題型、奇数枠に基本題型を置く。
    if (slot % 2 === 0) return practice(slot / 2, r + (slot / 2) * 37);
    const cycle = Math.floor(r / 2);
    const bank =
      banks[topic][
        orders[cycle % orders.length][2 * (r % 2) + Math.floor(slot / 2)]
      ];
    return bank[cycle % bank.length](en, cycle >= bank.length);
  };
  return Array.from({ length: count }, (_, i) => ({
    ...build(order[i % 4]),
    id: `${generateId()}-${i}`,
  }));
}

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
