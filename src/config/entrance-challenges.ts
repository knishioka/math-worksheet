import { entranceDefinitions, type EntranceTopic } from './entrance-topic';

const topics = {
  'challenge-transfer': {
    grade: 6,
    printRows: { ja: [4, 2, 1], en: [4, 2, 1] },
    topics: ['ratio', 'fractions', 'reasoning'],
    ja: ['難関中学・カードの移動', '3人のやりとりを最後の比から逆にたどる。'],
    en: [
      'Challenge · Card Moves',
      'Recover the starting amounts from a final ratio after three transfers.',
    ],
  },
  'challenge-journey': {
    grade: 6,
    printRows: { ja: [4, 2, 1], en: [4, 2, 1] },
    topics: ['speed', 'time', 'reasoning'],
    ja: [
      '難関中学・往復と休けい',
      '2回の出会いと休けい時間から、道の長さと出会った位置を求める。',
    ],
    en: [
      'Challenge · Return Trip',
      'Use two meetings and a rest stop to find a position on the route.',
    ],
  },
  'challenge-paths': {
    grade: 6,
    printRows: { ja: [4, 2, 1], en: [4, 2, 1] },
    topics: ['counting', 'reasoning'],
    ja: [
      '難関中学・格子道と通過点',
      '2点を通る道の重なりに注意し、条件に合う道順を数える。',
    ],
    en: [
      'Challenge · Grid Routes',
      'Count routes that visit exactly one checkpoint or neither.',
    ],
  },
  'challenge-cubes': {
    grade: 6,
    printRows: { ja: [4, 2, 1], en: [4, 2, 1] },
    topics: ['geometry', 'counting', 'reasoning'],
    ja: [
      '難関中学・立体の色ぬり',
      '色のつき方から直方体の3辺を復元し、立方体の個数を求める。',
    ],
    en: [
      'Challenge · Cube Count',
      'Reconstruct a solid block from the counts of painted and unpainted cubes.',
    ],
  },
  'challenge-mixed': {
    grade: 6,
    printRows: { ja: [4, 2, 1], en: [4, 2, 1] },
    topics: [
      'reasoning',
      'ratio',
      'fractions',
      'speed',
      'time',
      'counting',
      'geometry',
    ],
    ja: [
      '難関中学・総合演習',
      '4問で4分野を1問ずつ。使う条件と解き方を自分で選ぶ。',
    ],
    en: [
      'Challenge · Mixed Set',
      'Choose a strategy for each problem. A set of four covers all four topics.',
    ],
  },
} as const satisfies Record<string, EntranceTopic>;

export const CHALLENGE_JA_PATTERNS = entranceDefinitions(topics, 'jap');
export const CHALLENGE_EN_PATTERNS = entranceDefinitions(topics, 'en');
export type ChallengeTopic = keyof typeof topics;
export type ChallengePattern =
  | keyof typeof CHALLENGE_JA_PATTERNS
  | keyof typeof CHALLENGE_EN_PATTERNS;

export function isChallengePattern(
  pattern?: string
): pattern is ChallengePattern {
  return (
    pattern !== undefined &&
    (Object.prototype.hasOwnProperty.call(CHALLENGE_JA_PATTERNS, pattern) ||
      Object.prototype.hasOwnProperty.call(CHALLENGE_EN_PATTERNS, pattern))
  );
}
