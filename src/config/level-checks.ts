import type { CalculationPattern, Grade } from '../types';

type SchoolGrade = Exclude<Grade, 0>;

interface CheckDefinition {
  grade: SchoolGrade;
  label: string;
  description: string;
  difficulty: 2 | 3;
}

function wordCheck(
  grade: SchoolGrade,
  description: string
): CheckDefinition & {
  type: 'word';
  category: 'word';
  topics: readonly [];
} {
  return {
    grade,
    type: 'word',
    category: 'word',
    topics: [],
    difficulty: 3,
    label: `文章題のレベルチェック（${grade}年）`,
    description,
  };
}

export const WORD_CHECKS = {
  'word-check-grade1-jap': wordCheck(
    1,
    'たし算・ひき算の混合。今の数、はじめの数、2回変わった数を求める。'
  ),
  'word-check-grade2-jap': wordCheck(
    2,
    'たし算・ひき算・九九の混合。まとまりとばらの数を使い分ける。'
  ),
  'word-check-grade3-jap': wordCheck(
    3,
    '全部の数、1人分、人数を区別し、配る前後の変化も考える。'
  ),
  'word-check-grade4-jap': wordCheck(
    4,
    '何倍かを表す式や、面積と辺の関係を使って長さを求める。'
  ),
  'word-check-grade5-jap': wordCheck(
    5,
    '割合・速さ・平均を使い、一部と全体、道のりと時間を求め分ける。'
  ),
  'word-check-grade6-jap': wordCheck(
    6,
    '比・比例・反比例の使い分けと、円の直径から考える問題。'
  ),
};
export type WordCheckPattern = keyof typeof WORD_CHECKS;
export function isWordCheck(pattern: string): pattern is WordCheckPattern {
  return Object.prototype.hasOwnProperty.call(WORD_CHECKS, pattern);
}

function calculation(
  grade: SchoolGrade,
  label: string,
  description: string,
  category: 'basic' | 'fraction' = 'basic',
  difficulty: 2 | 3 = 3
): CheckDefinition & { type: 'basic'; category: 'basic' | 'fraction' } {
  return {
    grade,
    label,
    description,
    category,
    type: 'basic',
    difficulty,
  };
}

export const CALCULATION_CHECKS = {
  'add-sub-three-mixed': calculation(
    1,
    '3つの数のたし算・ひき算',
    '20までの混合問題。＋＋、＋−、−＋、−−を組み合わせる。'
  ),
  'calc-check-grade2': calculation(
    2,
    'たし算・ひき算・九九ミックス',
    '2桁までの加減と九九の混合。式の記号を見て計算する。'
  ),
  'calc-check-grade3': calculation(
    3,
    '整数の四則ミックス',
    'たし算・ひき算・かけ算・わり切れるわり算の混合。'
  ),
  'add-sub-dec-tenth': calculation(
    3,
    '小数のたし算・ひき算ミックス（0.1）',
    '小数第一位までの加減。繰り上がり・繰り下がりのある式とない式を混合。',
    'fraction',
    2
  ),
  'add-sub-dec-hundredth': calculation(
    4,
    '小数のたし算・ひき算ミックス（0.01）',
    '小数第二位までの加減。位をそろえ、繰り上がり・繰り下がりも混合。',
    'fraction',
    2
  ),
  'calc-check-grade4': calculation(
    4,
    '計算の順序と四則ミックス',
    'たし算・ひき算とかけ算・わり算が混ざった式で、どこから計算するかを見分ける。'
  ),
  'calc-dec-check-grade5': calculation(
    5,
    '小数の四則ミックス',
    '小数のたし算・ひき算・かけ算・わり切れるわり算の混合。',
    'fraction'
  ),
  'frac-check-grade6': {
    ...calculation(
      6,
      '分数の四則ミックス',
      '分数のたし算・ひき算・かけ算・わり算の混合。通分や逆数を使い分けて約分する。',
      'fraction'
    ),
    type: 'fraction',
  },
} as const;
export type CalculationCheckPattern = keyof typeof CALCULATION_CHECKS;
export function isCalculationCheck(
  pattern: string
): pattern is CalculationCheckPattern {
  return Object.prototype.hasOwnProperty.call(CALCULATION_CHECKS, pattern);
}

// 学校算数の道すじから、解き方を切り替える教材だけを取り出す。
export const LEVEL_CHECKS: Record<SchoolGrade, CalculationPattern[]> = {
  1: [
    'add-sub-mixed-basic',
    'add-sub-mixed-carry',
    'add-sub-three-mixed',
    'word-check-grade1-jap',
    'add-sub-double-single-mixed',
  ],
  2: ['add-sub-double-mixed', 'calc-check-grade2', 'word-check-grade2-jap'],
  3: [
    'add-sub-triple-mixed',
    'calc-check-grade3',
    'add-sub-dec-tenth',
    'frac-same-denom',
    'word-check-grade3-jap',
  ],
  4: [
    'add-sub-large-mixed',
    'calc-check-grade4',
    'add-sub-dec-hundredth',
    'frac-mixed-number',
    'word-check-grade4-jap',
  ],
  5: [
    'add-sub-dec-hundredth',
    'calc-dec-check-grade5',
    'frac-different-denom',
    'word-check-grade5-jap',
  ],
  6: [
    'frac-different-denom',
    'frac-check-grade6',
    'complex-calc',
    'word-check-grade6-jap',
  ],
};

export const CHECK_REVIEW: Partial<
  Record<CalculationPattern, CalculationPattern[]>
> = {
  'add-sub-mixed-basic': ['add-single-digit', 'sub-single-digit'],
  'add-sub-mixed-carry': ['add-single-digit-carry', 'sub-single-digit-borrow'],
  'add-sub-three-mixed': ['add-sub-mixed-carry', 'word-two-changes-jap'],
  'add-sub-double-single-mixed': [
    'add-double-single-carry',
    'sub-double-single-borrow',
  ],
  'word-check-grade1-jap': [
    'word-add-sub-jap',
    'word-two-changes-jap',
    'add-single-missing',
    'sub-single-missing',
  ],
  'add-sub-double-mixed': ['add-double-digit-carry', 'sub-double-digit-borrow'],
  'calc-check-grade2': ['add-sub-double-mixed', 'mult-single-digit'],
  'word-check-grade2-jap': [
    'word-equal-groups-jap',
    'word-product-jap',
    'word-product-change-jap',
  ],
  'add-sub-triple-mixed': ['hissan-add-triple', 'hissan-sub-triple'],
  'calc-check-grade3': [
    'add-sub-triple-mixed',
    'mult-double-digit',
    'div-basic',
  ],
  'add-sub-dec-tenth': ['add-dec-simple', 'sub-dec-simple'],
  'frac-same-denom': ['frac-same-add', 'frac-same-sub'],
  'word-check-grade3-jap': [
    'word-share-jap',
    'word-group-count-jap',
    'word-remainder-jap',
  ],
  'add-sub-large-mixed': ['add-large-numbers', 'sub-large-numbers'],
  'calc-check-grade4': ['hissan-mult-advanced', 'hissan-div-basic'],
  'add-sub-dec-hundredth': ['add-dec-simple', 'sub-dec-simple'],
  'frac-mixed-number': ['frac-same-add', 'frac-same-sub'],
  'word-check-grade4-jap': [
    'word-times-jap',
    'word-times-original-jap',
    'geometry-rectangle-area-jap',
  ],
  'calc-dec-check-grade5': [
    'add-sub-dec-hundredth',
    'mult-dec-dec',
    'div-dec-dec',
  ],
  'frac-different-denom': ['frac-different-add', 'frac-different-sub'],
  'word-check-grade5-jap': [
    'word-percent-whole-jap',
    'word-duration-jap',
    'data-average-jap',
  ],
  'frac-check-grade6': ['frac-different-denom', 'frac-mult', 'frac-div'],
  'complex-calc': ['speed-time-distance', 'anzan-mixed'],
  'word-check-grade6-jap': [
    'word-ratio-share-jap',
    'word-inverse-jap',
    'geometry-circle-jap',
  ],
};
