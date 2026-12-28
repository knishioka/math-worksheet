import { isChallengePattern } from './entrance-challenges';
import type { CalculationPattern } from '../types/calculation-patterns';
import { LEVEL_CHECKS } from './level-checks';
import {
  isSupplementalPattern,
  SUPPLEMENTAL_PATTERNS,
} from './supplemental-patterns';

/**
 * 問題パターン定義
 * 問題タイプを判定するためのパターン定義を集約
 */

/**
 * 文章問題を生成する計算パターン
 */
export const SINGAPORE_MATH_PATTERNS: readonly CalculationPattern[] = [
  'singapore-bar-model',
  'singapore-number-bond',
  'singapore-bar-model-jap',
  'singapore-number-bond-jap',
  'singapore-ten-frame',
  'singapore-ten-frame-jap',
  'singapore-place-value',
  'singapore-place-value-jap',
  'singapore-area-model',
  'singapore-area-model-jap',
  'singapore-number-line',
  'singapore-number-line-jap',
] as const;

export const SCHOOL_REVIEW_PATTERNS: readonly CalculationPattern[] = [
  'percent-basic',
  'shopping-discount-jap',
  'area-volume',
  'ratio-proportion',
  'speed-time-distance',
];

export const WORD_PROBLEM_PATTERNS: readonly CalculationPattern[] = [
  // 1年生（入門）
  'add-counting', // かずをかぞえよう
  'counting-add', // ○を使ったたし算
  'counting-sub', // ○を使ったひき算
  // 高学年向け
  'frac-to-decimal', // 分数から小数への変換
  'decimal-to-frac', // 小数から分数への変換
  ...SCHOOL_REVIEW_PATTERNS,
  'complex-calc', // 複雑な計算

  // 時刻・時間（日本語）
  'time-reading-jap', // 時刻の読み方
  'time-elapsed-jap', // 経過時間
  'time-calc-jap', // 時間の計算

  // 時刻・時間（英語）
  'time-reading-en', // Reading Time
  'time-elapsed-en', // Elapsed Time
  'time-calc-en', // Time Calculation

  // お金（日本語）
  'money-change-jap', // おつりの計算
  'money-total-jap', // お金の合計
  'money-payment-jap', // 支払い方法

  // お金（英語）
  'money-change-en', // Change Calculation (RM)
  'money-total-en', // Money Total (RM)
  'money-payment-en', // Payment Methods (RM)

  // 単位変換（日本語）
  'unit-length-jap', // 長さの単位
  'unit-weight-jap', // 重さの単位
  'unit-capacity-jap', // かさの単位

  // 単位変換（英語）
  'unit-length-en', // Length Units
  'unit-weight-en', // Weight Units
  'unit-capacity-en', // Capacity Units

  // 買い物（日本語）
  'shopping-budget-jap', // 予算内の買い物
  'shopping-comparison-jap', // 値段の比較

  // 買い物（英語）
  'shopping-discount-en', // Discount Calculation
  'shopping-budget-en', // Shopping within Budget
  'shopping-comparison-en', // Price Comparison

  // 温度（日本語・英語）
  'temperature-diff-jap', // 温度差の計算
  'temperature-diff-en', // Temperature Difference

  // 距離（日本語）
  'distance-walk-jap', // 歩く距離の計算
  'distance-comparison-jap', // 距離の比較

  // 距離（英語）
  'distance-walk-en', // Walking Distance
  'distance-comparison-en', // Distance Comparison

  // 料理（日本語）
  'cooking-ingredients-jap', // 材料の量
  'cooking-time-jap', // 調理時間
  'cooking-serving-jap', // 人数分の計算

  // 料理（英語）
  'cooking-ingredients-en', // Ingredient Quantities
  'cooking-time-en', // Cooking Time
  'cooking-serving-en', // Serving Size

  // カレンダー（日本語）
  'calendar-days-jap', // 日数の計算
  'calendar-week-jap', // 週数の計算
  'calendar-age-jap', // 年齢の計算

  // カレンダー（英語）
  'calendar-days-en', // Days Calculation
  'calendar-week-en', // Weeks Calculation
  'calendar-age-en', // Age Calculation

  // 交通機関（日本語）
  'transport-fare-jap', // 運賃の計算
  'transport-change-jap', // 交通機関のおつり
  'transport-discount-jap', // 回数券・定期券

  // 交通機関（英語）
  'transport-fare-en', // Transportation Fare
  'transport-change-en', // Transport Change
  'transport-discount-en', // Ticket/Pass Discounts

  // お小遣い管理（日本語）
  'allowance-saving-jap', // 貯金の計算
  'allowance-goal-jap', // 目標達成までの期間

  // お小遣い管理（英語）
  'allowance-saving-en', // Saving Calculation (RM)
  'allowance-goal-en', // Savings Goal (RM)

  // Singapore Math（英語・日本語）
  ...SINGAPORE_MATH_PATTERNS,
] as const;

/**
 * 筆算を生成する計算パターン
 */
export const HISSAN_PATTERNS: readonly CalculationPattern[] = [
  'hissan-add-double', // 2桁のたし算の筆算
  'hissan-sub-double', // 2桁のひき算の筆算
  'hissan-add-triple', // 3桁のたし算の筆算
  'hissan-sub-triple', // 3桁のひき算の筆算
  'hissan-mult-basic', // 2桁×1桁のかけ算の筆算
  'hissan-mult-advanced', // 3桁×2桁のかけ算の筆算
  'hissan-div-basic', // わり算の筆算
  'hissan-div-two-digit', // 2けたでわるわり算の筆算
] as const;

/**
 * 分数を生成する計算パターン（帯分数は MIXED_NUMBER_PATTERNS）
 */
export const FRACTION_PATTERNS: readonly CalculationPattern[] = [
  'frac-same-denom', // 同分母分数の加減
  'frac-different-denom', // 異分母分数の加減算
  'frac-simplify', // 分数の約分
  'frac-mult', // 分数×分数
  'frac-div', // 分数÷分数
] as const;

/**
 * 帯分数を生成する計算パターン
 */
export const MIXED_NUMBER_PATTERNS: readonly CalculationPattern[] = [
  'frac-mixed-number', // 帯分数の計算
] as const;

export const MISSING_NUMBER_PATTERNS: readonly CalculationPattern[] = [
  'add-single-missing',
  'sub-single-missing',
  'add-double-missing',
  'sub-double-missing',
  'mult-single-missing',
  'div-single-missing',
] as const;

export const ANZAN_PATTERNS: readonly CalculationPattern[] = [
  'anzan-complement-10',
  'anzan-complement-100',
  'anzan-change-making',
  'anzan-round-add',
  'anzan-round-sub',
  'anzan-round-mul',
  'anzan-distributive',
  'anzan-mul-decompose',
  'anzan-square-diff',
  'anzan-mul-5',
  'anzan-mul-9',
  'anzan-mul-11',
  'anzan-mul-25',
  'anzan-pair-sum',
  'anzan-reorder',
  'anzan-mixed',
] as const;

/**
 * たし算とひき算を1枚に混ぜて出題する計算パターン
 * （見出しを「たし算・ひき算」と表示するために使う）
 */
export const ADD_SUB_MIXED_PATTERNS: readonly CalculationPattern[] = [
  'add-sub-mixed-basic', // 1年: 10まで
  'add-sub-mixed-carry', // 1年: 20まで・繰り上がり/繰り下がり混在
  'add-sub-double-single-mixed', // 1年: 100まで・2桁と1桁
  'add-sub-double-mixed', // 2年: 2桁
  'add-sub-triple-mixed', // 3年: 3桁
  'add-sub-large-mixed', // 4年: 大きな数
  'add-sub-three-mixed',
  'add-sub-dec-tenth',
  'add-sub-dec-hundredth',
] as const;

export function isAddSubMixedPattern(pattern?: string): boolean {
  return (
    pattern !== undefined &&
    (ADD_SUB_MIXED_PATTERNS as readonly string[]).includes(pattern)
  );
}

/**
 * パターンが文章問題かどうかを判定
 */
export function isWordProblemPattern(pattern?: CalculationPattern): boolean {
  if (pattern && isSupplementalPattern(pattern))
    return SUPPLEMENTAL_PATTERNS[pattern].type === 'word';
  return pattern !== undefined && WORD_PROBLEM_PATTERNS.includes(pattern);
}

/**
 * パターンが筆算問題かどうかを判定
 */
export function isHissanPattern(pattern?: CalculationPattern): boolean {
  return pattern !== undefined && HISSAN_PATTERNS.includes(pattern);
}

/**
 * パターンがSingapore Math問題かどうかを判定
 */
export function isSingaporePattern(pattern?: CalculationPattern): boolean {
  return pattern !== undefined && SINGAPORE_MATH_PATTERNS.includes(pattern);
}

/**
 * Singapore Mathパターンのうちダイアグラム付きのもの
 * Bar Model は全学年、Number Bond は1〜4年で図を付ける（5・6年は文章と式のみ）。
 * Ten Frame・Place Value Discs・Area Model・Number Line は、すべての問題に図がある。
 */
const SINGAPORE_DIAGRAM_PATTERNS: readonly CalculationPattern[] = [
  'singapore-bar-model',
  'singapore-number-bond',
  'singapore-bar-model-jap',
  'singapore-number-bond-jap',
  'singapore-ten-frame',
  'singapore-ten-frame-jap',
  'singapore-place-value',
  'singapore-place-value-jap',
  'singapore-area-model',
  'singapore-area-model-jap',
  'singapore-number-line',
  'singapore-number-line-jap',
] as const;

/**
 * 1枚の中で問題数に合わせて題型の順序や配分を決める教材。
 * 末尾を足したり削ったりすると題型の偏った用紙になるため、問題数が変わったら作り直す。
 */
const SEQUENCED_SHEET_PATTERNS: readonly CalculationPattern[] = [
  ...Object.values(LEVEL_CHECKS).flat(),
  'data-line-graph-jap',
  'word-add-sub-jap',
  'add-single-digit-mixed',
  'sub-single-digit-mixed',
  'word-difference-jap',
  'word-two-changes-jap',
  'word-equal-groups-jap',
  'word-product-jap',
  'word-product-change-jap',
  'word-remainder-jap',
  'word-decimal-scale-jap',
  'word-simple-ratio-jap',
  'word-equal-ratio-jap',
  'word-ratio-share-jap',
  'word-inverse-jap',
  'shopping-discount-en',
  ...SCHOOL_REVIEW_PATTERNS,
  'singapore-ten-frame',
  'singapore-ten-frame-jap',
  'singapore-place-value',
  'singapore-place-value-jap',
  'singapore-area-model',
  'singapore-area-model-jap',
  'singapore-number-line',
  'singapore-number-line-jap',
] as const;

export function isSequencedSheetPattern(pattern?: CalculationPattern): boolean {
  return (
    pattern !== undefined &&
    (isChallengePattern(pattern) || SEQUENCED_SHEET_PATTERNS.includes(pattern))
  );
}

/**
 * ダイアグラム付きSingapore Mathかどうかを判定
 */
export function isSingaporeDiagramPattern(
  pattern?: CalculationPattern
): boolean {
  return pattern !== undefined && SINGAPORE_DIAGRAM_PATTERNS.includes(pattern);
}

/**
 * パターンが暗算のコツ問題かどうかを判定
 */
export function isAnzanPattern(pattern?: CalculationPattern): boolean {
  return pattern !== undefined && ANZAN_PATTERNS.includes(pattern);
}

/**
 * パターンが分数問題かどうかを判定
 */
export function isFractionPattern(pattern?: CalculationPattern): boolean {
  if (pattern && isSupplementalPattern(pattern))
    return SUPPLEMENTAL_PATTERNS[pattern].type === 'fraction';
  return pattern !== undefined && FRACTION_PATTERNS.includes(pattern);
}

/**
 * パターンが帯分数問題かどうかを判定
 */
export function isMixedNumberPattern(pattern?: CalculationPattern): boolean {
  return pattern !== undefined && MIXED_NUMBER_PATTERNS.includes(pattern);
}

export function isMissingNumberPattern(pattern?: CalculationPattern): boolean {
  return pattern !== undefined && MISSING_NUMBER_PATTERNS.includes(pattern);
}
