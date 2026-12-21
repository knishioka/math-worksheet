import { entranceDefinitions, type EntranceTopic } from './entrance-topic';

const schoolTopics = {
  'challenge-kaisei': {
    grade: 6,
    printRows: { ja: [4, 2, 1], en: [4, 2, 1] },
    topics: ['reasoning', 'counting'],
    ja: [
      '開成中対策・独自問題',
      '位置や時間の制約から候補を絞り、もっとよい選び方がないか確かめる。',
    ],
    en: [
      'Kaisei Practice',
      'Optimize choices under spacing and time constraints.',
    ],
  },
  'challenge-azabu': {
    grade: 6,
    printRows: { ja: [4, 2, 1], en: [4, 2, 1] },
    topics: ['patterns', 'reasoning'],
    ja: [
      '麻布中対策・独自問題',
      '小さな例から、まとまりごとの増え方と移動の周期を見つける。',
    ],
    en: ['Azabu Practice', 'Find growth patterns and cycles from a few steps.'],
  },
  'challenge-musashi': {
    grade: 6,
    printRows: { ja: [4, 2, 1], en: [4, 2, 1] },
    topics: ['speed', 'time', 'counting', 'reasoning'],
    ja: [
      '武蔵中対策・独自問題',
      '歩いた時間と休けいを分け、整数の組は表にして調べる。',
    ],
    en: [
      'Musashi Practice',
      'Separate travel and breaks, and organize integer cases.',
    ],
  },
  'challenge-nada': {
    grade: 6,
    printRows: { ja: [4, 2, 1], en: [4, 2, 1] },
    topics: ['counting', 'reasoning', 'arithmetic'],
    ja: [
      '灘中対策・独自問題',
      '2日目の整数問題を参考に、位ごとの制約と0の扱いを考える。',
    ],
    en: [
      'Nada Practice',
      'Explore digit restrictions and leading zeros in the spirit of Day 2.',
    ],
  },
  'challenge-oin': {
    grade: 6,
    printRows: { ja: [4, 2, 1], en: [4, 2, 1] },
    topics: ['geometry', 'speed', 'work', 'reasoning'],
    ja: [
      '桜蔭中対策・独自問題',
      '水位の変化と点の移動で、計算を切り替える時点を見つける。',
    ],
    en: [
      'Oin Practice',
      'Track changes in water level and the motion of a point.',
    ],
  },
  'challenge-shibumaku': {
    grade: 6,
    printRows: { ja: [4, 2, 1], en: [4, 2, 1] },
    topics: ['geometry', 'ratio', 'reasoning'],
    ja: [
      '渋幕中対策・独自問題',
      '渋谷教育学園幕張中の第1次を参考に、切り口や二方向からの眺めを立体に戻す。',
    ],
    en: [
      'Shibumaku Practice',
      'Reconstruct solids from cross sections and views, drawing on the first round.',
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
