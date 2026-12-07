import type { ProblemType, CalculationPattern } from '../../types';
import { isEnglishUnitPattern } from '../generators/templates/en-word-story';
import {
  isSupplementalPattern,
  SUPPLEMENTAL_PATTERNS,
} from '../../config/supplemental-patterns';
import {
  isWordProblemPattern,
  isHissanPattern,
  isAnzanPattern,
  isSingaporePattern,
  isSingaporeDiagramPattern,
  isFractionPattern,
  isMixedNumberPattern,
  isMissingNumberPattern,
} from '../../config/problem-patterns';

/**
 * 問題タイプ判定ユーティリティ
 * 問題タイプと計算パターンから実効的な問題タイプを判定
 */

/**
 * 英語文章問題かどうかを判定
 */
export function isWordEnProblem(
  calculationPattern?: CalculationPattern
): boolean {
  if (
    calculationPattern === 'word-en' ||
    isEnglishUnitPattern(calculationPattern)
  )
    return true;
  return (
    calculationPattern !== undefined &&
    isSupplementalPattern(calculationPattern) &&
    SUPPLEMENTAL_PATTERNS[calculationPattern].type === 'word-en'
  );
}

/**
 * 文章問題かどうかを判定
 * - 問題タイプが'word'
 * - または、基本計算で文章問題パターンが選択されている場合
 */
export function isWordProblem(
  problemType?: ProblemType,
  calculationPattern?: CalculationPattern
): boolean {
  return (
    problemType === 'word' ||
    (problemType === 'basic' && isWordProblemPattern(calculationPattern))
  );
}

/**
 * 筆算問題かどうかを判定
 * - 問題タイプが'hissan'または'hissan-div'
 * - または、基本計算で筆算パターンが選択されている場合
 */
export function isHissanProblem(
  problemType?: ProblemType,
  calculationPattern?: CalculationPattern
): boolean {
  return (
    problemType === 'hissan' ||
    problemType === 'hissan-div' ||
    (problemType === 'basic' && isHissanPattern(calculationPattern))
  );
}

/**
 * わり算筆算かどうかを判定
 */
export function isDivisionHissanProblem(
  calculationPattern?: CalculationPattern
): boolean {
  return (
    calculationPattern === 'hissan-div-basic' ||
    calculationPattern === 'hissan-div-two-digit'
  );
}

/** 問題数・列数を変えられない、1枚10問の固定レイアウトの問題数 */
export function getFixedProblemCount(
  problemType?: ProblemType,
  calculationPattern?: CalculationPattern
): number | undefined {
  const type = getEffectiveProblemType(problemType, calculationPattern);
  return type === 'number-tracing' || type === 'care' ? 10 : undefined;
}

/**
 * 式記入行（Equation line）をサポートする問題タイプかどうかを判定
 * 文章問題（日本語・英語）とシンガポール式問題で利用可能
 */
export function supportsEquationLine(effectiveType: ProblemType): boolean {
  return (
    effectiveType === 'word' ||
    effectiveType === 'word-en' ||
    effectiveType === 'singapore'
  );
}

/**
 * 問題タイプと計算パターンから実効的な問題タイプを取得
 * 計算パターンによって実際の問題タイプが変わる場合に使用
 */
export function getEffectiveProblemType(
  problemType?: ProblemType,
  calculationPattern?: CalculationPattern
): ProblemType {
  if (problemType === 'basic' && isMissingNumberPattern(calculationPattern)) {
    return 'missing';
  }
  if (
    problemType === 'basic' &&
    calculationPattern &&
    isSupplementalPattern(calculationPattern)
  ) {
    return SUPPLEMENTAL_PATTERNS[calculationPattern].type;
  }
  if (isSingaporeDiagramPattern(calculationPattern)) {
    return 'singapore';
  }
  if (isSingaporePattern(calculationPattern)) {
    return 'word-en';
  }
  if (isWordEnProblem(calculationPattern)) {
    return 'word-en';
  }
  if (isWordProblem(problemType, calculationPattern)) {
    return 'word';
  }
  // わり算筆算の場合は'hissan-div'テンプレートを使用
  if (isDivisionHissanProblem(calculationPattern)) {
    return 'hissan-div';
  }
  if (isHissanProblem(problemType, calculationPattern)) {
    return 'hissan';
  }
  if (isAnzanPattern(calculationPattern)) {
    return 'anzan';
  }
  if (problemType === 'basic' && isMixedNumberPattern(calculationPattern)) {
    return 'mixed';
  }
  if (problemType === 'basic' && isFractionPattern(calculationPattern)) {
    return 'fraction';
  }
  return problemType || 'basic';
}
