import { entranceDefinitions, type EntranceTopic } from './entrance-topic';

const schoolTopics = {
  'challenge-kaisei': {
    grade: 6,
    printRows: { ja: [4, 2, 1], en: [4, 2, 1] },
    topics: ['reasoning', 'counting', 'geometry', 'speed'],
    ja: [
      '開成中対策・独自問題',
      '札・演目の選び方を比べ、立体や動く図形の重なりを考える。',
    ],
    en: [
      'Kaisei Practice',
      'Optimize choices and analyze overlapping solids and sliding shapes.',
    ],
  },
  'challenge-azabu': {
    grade: 6,
    printRows: { ja: [4, 2, 1], en: [4, 2, 1] },
    topics: ['patterns', 'reasoning', 'percent', 'speed'],
    ja: [
      '麻布中対策・独自問題',
      '増え方・周期の規則を見つけ、食塩の量や川の流れを追う。',
    ],
    en: [
      'Azabu Practice',
      'Trace patterns, cycles, changes in concentration and river currents.',
    ],
  },
  'challenge-musashi': {
    grade: 6,
    printRows: { ja: [4, 2, 1], en: [4, 2, 1] },
    topics: [
      'speed',
      'time',
      'counting',
      'reasoning',
      'geometry',
      'ratio',
      'work',
    ],
    ja: [
      '武蔵中対策・独自問題',
      '登山や班分けの条件、面積比や仕事量の関係を図や式で説明する。',
    ],
    en: [
      'Musashi Practice',
      'Explain trips, group sizes, area ratios and changing work rates.',
    ],
  },
  'challenge-nada': {
    grade: 6,
    printRows: { ja: [4, 2, 1], en: [4, 2, 1] },
    topics: ['counting', 'reasoning', 'arithmetic', 'geometry', 'speed'],
    ja: [
      '灘中対策・独自問題',
      '2日目を参考に、整数の桁や並べ方、立体の切断、周回の関係を調べる。',
    ],
    en: [
      'Nada Practice',
      'Explore digit constraints, solid cuts and relative motion on a track.',
    ],
  },
  'challenge-oin': {
    grade: 6,
    printRows: { ja: [4, 2, 1], en: [4, 2, 1] },
    topics: ['geometry', 'speed', 'work', 'reasoning', 'money', 'counting'],
    ja: [
      '桜蔭中対策・独自問題',
      '水位・動点・料金の変化を区切って調べ、立体の構造を読み取る。',
    ],
    en: [
      'Oin Practice',
      'Track changing rates, compare pricing plans and count exposed faces.',
    ],
  },
  'challenge-shibumaku': {
    grade: 6,
    printRows: { ja: [4, 2, 1], en: [4, 2, 1] },
    topics: ['geometry', 'ratio', 'reasoning', 'work', 'counting', 'data'],
    ja: [
      '渋幕中対策・独自問題',
      '渋谷教育学園幕張中の第1次を参考に、立体・水深の記録・円の塗り分けに挑む。',
    ],
    en: [
      'Shibumaku Practice',
      'Reconstruct solids, read water levels and count circular colorings.',
    ],
  },
} as const satisfies Record<string, EntranceTopic>;

export type SchoolTopic = keyof typeof schoolTopics;
export const SCHOOL_DRILLS = entranceDefinitions(schoolTopics, 'jap');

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
  ...schoolTopics,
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
