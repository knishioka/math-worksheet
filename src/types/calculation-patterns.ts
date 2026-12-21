import {
  SUPPLEMENTAL_LABELS,
  SUPPLEMENTAL_DESCRIPTIONS,
  supplementalPatternsForGrade,
  type SupplementalPattern,
} from '../config/supplemental-patterns';
import { WORD_TOPICS } from '../config/word-topics';
import {
  ENGLISH_STORY_UNITS,
  englishUnitPatternsForGrade,
  type EnglishUnitPattern,
} from '../lib/generators/templates/en-word-story';

// 計算パターンの定義
export type CalculationPattern =
  | SupplementalPattern
  | EnglishUnitPattern
  // 1年生のパターン（入門）
  | 'add-plus-one' // □＋1（+1のたし算）
  | 'add-plus-two' // □＋2（+2のたし算）
  | 'add-plus-three' // □＋3（+3のたし算、答えが10を超えてよい）
  | 'add-plus-four' // □＋4（+4のたし算、答えが10を超えてよい）
  | 'add-plus-five' // □＋5（+5のたし算、答えが10を超えてよい）
  | 'add-plus-six' // □＋6（+6のたし算、答えが10を超えてよい）
  | 'add-plus-seven' // □＋7（+7のたし算、答えが10を超えてよい）
  | 'add-plus-eight' // □＋8（+8のたし算、答えが10を超えてよい）
  | 'add-plus-nine' // □＋9（+9のたし算、答えが10を超えてよい）
  | 'add-counting' // かずをかぞえよう（順番に+1）
  | 'counting-add' // ○を使ったたし算
  | 'counting-sub' // ○を使ったひき算
  // 1年生のパターン
  | 'add-single-digit' // 1桁＋1桁（答えが10まで）
  | 'add-single-digit-carry' // 1桁＋1桁（繰り上がりあり、答えが20まで）
  | 'add-single-digit-mixed' // 1桁＋1桁（繰り上がりあり・なし混在、答えが20まで）
  | 'add-to-10' // 10を作る計算（□＋△＝10）
  | 'add-10-plus' // 10＋□の計算
  | 'sub-single-digit' // 1桁－1桁（繰り下がりなし）
  | 'sub-single-digit-borrow' // 繰り下がりのある引き算（20まで）
  | 'sub-from-10' // 10－□の計算
  | 'add-sub-mixed-basic' // たし算・ひき算混合（10まで、繰り上がり・繰り下がりなし）
  | 'add-sub-mixed-carry' // たし算・ひき算混合（20まで、繰り上がり・繰り下がりあり/なし混在）
  | 'add-single-missing' // □＋△＝答え の虫食い算
  | 'sub-single-missing' // □－△＝答え の虫食い算

  // 2年生のパターン
  | 'add-double-digit-no-carry' // 2桁＋2桁（繰り上がりなし）
  | 'add-double-digit-carry' // 2桁＋2桁（繰り上がりあり）
  | 'sub-double-digit-no-borrow' // 2桁－2桁（繰り下がりなし）
  | 'sub-double-digit-borrow' // 2桁－2桁（繰り下がりあり）
  | 'add-sub-double-mixed' // 2桁のたし算・ひき算混合（繰り上がり・繰り下がりあり/なし混在）
  | 'mult-single-digit' // 九九（1×1〜9×9）
  | 'add-hundreds-simple' // 100単位の簡単な計算
  | 'add-double-missing' // 2桁の虫食い算（たし算）
  | 'sub-double-missing' // 2桁の虫食い算（ひき算）
  | 'mult-single-missing' // 九九の虫食い算
  | 'hissan-add-double' // 2桁のたし算の筆算
  | 'hissan-sub-double' // 2桁のひき算の筆算

  // 3年生のパターン
  | 'add-triple-digit' // 3桁の足し算
  | 'sub-triple-digit' // 3桁の引き算
  | 'add-sub-triple-mixed' // 3桁のたし算・ひき算混合（繰り上がり・繰り下がりあり/なし混在）
  | 'mult-double-digit' // 2桁×1桁
  | 'div-basic' // 基本的なわり算（九九の範囲）
  | 'add-dec-simple' // 小数のたし算（0.1の位まで）
  | 'sub-dec-simple' // 小数のひき算（0.1の位まで）
  | 'frac-same-denom' // 同分母分数の加減
  | 'hissan-add-triple' // 3桁のたし算の筆算
  | 'hissan-sub-triple' // 3桁のひき算の筆算
  | 'hissan-mult-basic' // 2桁×1桁のかけ算の筆算

  // 4年生のパターン
  | 'add-large-numbers' // 大きな数の足し算
  | 'sub-large-numbers' // 大きな数の引き算
  | 'add-sub-large-mixed' // 大きな数の足し算・引き算混合
  | 'mult-triple-digit' // 3桁×1桁
  | 'div-with-remainder' // あまりのあるわり算
  | 'mult-dec-int' // 小数×整数
  | 'div-dec-int' // 小数÷整数
  | 'frac-mixed-number' // 帯分数の計算
  | 'frac-to-decimal' // 分数から小数への変換
  | 'decimal-to-frac' // 小数から分数への変換
  | 'hissan-mult-advanced' // 3桁×2桁のかけ算の筆算
  | 'hissan-div-basic' // わり算の筆算
  | 'hissan-div-two-digit' // 2けたでわるわり算の筆算

  // 5年生のパターン
  | 'mult-dec-dec' // 小数×小数
  | 'div-dec-dec' // 小数÷小数
  | 'frac-different-denom' // 異分母分数の加減算
  | 'frac-simplify' // 分数の約分
  | 'percent-basic' // 百分率の基本
  | 'area-volume' // 面積・体積

  // 6年生のパターン
  | 'frac-mult' // 分数×分数
  | 'frac-div' // 分数÷分数
  | 'ratio-proportion' // 比と比例
  | 'speed-time-distance' // 速さ・時間・距離
  | 'complex-calc' // 複雑な計算

  // 英語文章問題（全学年対応）
  | 'word-en' // English word problems for international schools
  | 'singapore-bar-model' // Singapore Math: bar model problems
  | 'singapore-number-bond' // Singapore Math: number bond decomposition
  | 'singapore-bar-model-jap' // Singapore Math 日本語版: 線分図
  | 'singapore-number-bond-jap' // Singapore Math 日本語版: ナンバーボンド
  | 'singapore-ten-frame' // Singapore Math: ten frame (grade 1)
  | 'singapore-ten-frame-jap' // Singapore Math 日本語版: 10のわく（1年）
  | 'singapore-place-value' // Singapore Math: place value discs (grades 2-4)
  | 'singapore-place-value-jap' // Singapore Math 日本語版: 位取りの円ばん（2〜4年）
  | 'singapore-area-model' // Singapore Math: area model (grades 3-5)
  | 'singapore-area-model-jap' // Singapore Math 日本語版: 面積図（3〜5年）
  | 'singapore-number-line' // Singapore Math: number line (grades 1-3)
  | 'singapore-number-line-jap' // Singapore Math 日本語版: 数直線（1〜3年）

  // お金の計算（1-4年生）
  | 'money-change-jap' // おつりの計算（日本円）
  | 'money-total-jap' // お金の合計（日本円）
  | 'money-payment-jap' // 支払い方法（日本円）
  | 'money-change-en' // Change calculation (Malaysian Ringgit)
  | 'money-total-en' // Money total (Malaysian Ringgit)
  | 'money-payment-en' // Payment methods (Malaysian Ringgit)

  // 時刻・時間の計算（2-4年生）
  | 'time-reading-jap' // 時刻の読み方（日本語）
  | 'time-elapsed-jap' // 経過時間（日本語）
  | 'time-calc-jap' // 時間の計算（日本語）
  | 'time-reading-en' // Reading time (English)
  | 'time-elapsed-en' // Elapsed time (English)
  | 'time-calc-en' // Time calculation (English)

  // 単位変換（3-6年生）
  | 'unit-length-jap' // 長さの単位変換（m, cm, mm, km）
  | 'unit-weight-jap' // 重さの単位変換（kg, g）
  | 'unit-capacity-jap' // かさの単位変換（L, dL, mL）
  | 'unit-length-en' // Length unit conversion (m, cm, mm, km)
  | 'unit-weight-en' // Weight unit conversion (kg, g)
  | 'unit-capacity-en' // Capacity unit conversion (L, mL)

  // 買い物の計算（3-6年生）
  | 'shopping-discount-jap' // 割引計算（日本円）
  | 'shopping-budget-jap' // 予算内の買い物（日本円）
  | 'shopping-comparison-jap' // 値段の比較（日本円）
  | 'shopping-discount-en' // Discount calculation (RM)
  | 'shopping-budget-en' // Shopping within budget (RM)
  | 'shopping-comparison-en' // Price comparison (RM)

  // 温度の計算（2-6年生）
  | 'temperature-diff-jap' // 温度差の計算（日本語）
  | 'temperature-conversion-jap' // 温度の変換（日本語、高学年）
  | 'temperature-diff-en' // Temperature difference (English)
  | 'temperature-conversion-en' // Temperature conversion (English)

  // 距離と地図の計算（3-6年生）
  | 'distance-walk-jap' // 歩く距離の計算（日本語）
  | 'distance-map-scale-jap' // 地図の縮尺計算（日本語、高学年）
  | 'distance-comparison-jap' // 距離の比較（日本語）
  | 'distance-walk-en' // Walking distance (English)
  | 'distance-map-scale-en' // Map scale calculation (English)
  | 'distance-comparison-en' // Distance comparison (English)

  // 料理の計算（3-6年生）
  | 'cooking-ingredients-jap' // 材料の量の計算（日本語）
  | 'cooking-time-jap' // 調理時間の計算（日本語）
  | 'cooking-serving-jap' // 人数分の計算（日本語）
  | 'cooking-ingredients-en' // Ingredient quantities (English)
  | 'cooking-time-en' // Cooking time calculation (English)
  | 'cooking-serving-en' // Serving size calculation (English)

  // カレンダー・日付の計算（2-4年生）
  | 'calendar-days-jap' // 日数の計算（日本語）
  | 'calendar-week-jap' // 週数の計算（日本語）
  | 'calendar-age-jap' // 年齢の計算（日本語）
  | 'calendar-days-en' // Days calculation (English)
  | 'calendar-week-en' // Weeks calculation (English)
  | 'calendar-age-en' // Age calculation (English)

  // 省エネ・電気の計算（4-6年生）
  | 'energy-usage-jap' // 電気使用量の計算（日本語）
  | 'energy-saving-jap' // 節約額の計算（日本語）
  | 'energy-usage-en' // Energy usage calculation (English)
  | 'energy-saving-en' // Energy saving calculation (English)

  // 交通費の計算（2-4年生）
  | 'transport-fare-jap' // 運賃の計算（日本円）
  | 'transport-change-jap' // 交通機関のおつり（日本円）
  | 'transport-discount-jap' // 回数券・定期券（日本円）
  | 'transport-fare-en' // Transportation fare (RM)
  | 'transport-change-en' // Transport change (RM)
  | 'transport-discount-en' // Ticket/Pass discounts (RM)

  // お小遣いの管理（2-4年生）
  | 'allowance-saving-jap' // 貯金の計算（日本円）
  | 'allowance-goal-jap' // 目標達成までの計算（日本円）
  | 'allowance-saving-en' // Saving calculation (RM)
  | 'allowance-goal-en' // Savings goal (RM)

  // 暗算のコツ（1-6年生）
  | 'anzan-complement-10' // 10の補数を使った計算
  | 'anzan-complement-100' // 100の補数を使った計算
  | 'anzan-change-making' // おつり算（補数応用）
  | 'anzan-round-add' // キリのいい数に丸めて足す
  | 'anzan-round-sub' // キリのいい数に丸めて引く
  | 'anzan-round-mul' // キリのいい数に丸めてかける
  | 'anzan-distributive' // 分配法則を使った計算
  | 'anzan-mul-decompose' // かけ算の分解（例: 12×15 = 12×10 + 12×5）
  | 'anzan-square-diff' // 平方差の公式（例: 19×21 = 20²−1²）
  | 'anzan-mul-5' // ×5のコツ（÷2×10）
  | 'anzan-mul-9' // ×9のコツ（×10−元の数）
  | 'anzan-mul-11' // ×11のコツ
  | 'anzan-mul-25' // ×25のコツ（÷4×100）
  | 'anzan-pair-sum' // ペアで10/100を作る足し算
  | 'anzan-reorder' // 計算順序の工夫
  | 'anzan-mixed'; // 暗算テクニック混合

// 学年別の利用可能なパターン
export const PATTERNS_BY_GRADE: Record<number, CalculationPattern[]> = {
  1: [
    ...supplementalPatternsForGrade(1),
    ...englishUnitPatternsForGrade(1),
    'add-plus-one',
    'add-plus-two',
    'add-plus-three',
    'add-plus-four',
    'add-plus-five',
    'add-plus-six',
    'add-plus-seven',
    'add-plus-eight',
    'add-plus-nine',
    'add-counting',
    'counting-add',
    'counting-sub',
    'add-single-digit',
    'add-single-digit-carry',
    'add-single-digit-mixed',
    'add-to-10',
    'add-10-plus',
    'sub-single-digit',
    'sub-single-digit-borrow',
    'sub-from-10',
    'add-sub-mixed-basic',
    'add-sub-mixed-carry',
    'add-single-missing',
    'sub-single-missing',
    'word-en',
    'singapore-bar-model',
    'singapore-number-bond',
    'singapore-bar-model-jap',
    'singapore-number-bond-jap',
    'singapore-ten-frame',
    'singapore-ten-frame-jap',
    'singapore-number-line',
    'singapore-number-line-jap',
    'money-change-jap',
    'money-total-jap',
    'money-change-en',
    'money-total-en',
    'anzan-complement-10',
  ],
  2: [
    ...supplementalPatternsForGrade(2),
    ...englishUnitPatternsForGrade(2),
    'add-double-digit-no-carry',
    'add-double-digit-carry',
    'sub-double-digit-no-borrow',
    'sub-double-digit-borrow',
    'add-sub-double-mixed',
    'mult-single-digit',
    'add-hundreds-simple',
    'add-double-missing',
    'sub-double-missing',
    'mult-single-missing',
    'hissan-add-double',
    'hissan-sub-double',
    'word-en',
    'money-change-jap',
    'money-total-jap',
    'money-payment-jap',
    'money-change-en',
    'money-total-en',
    'money-payment-en',
    'singapore-bar-model',
    'singapore-number-bond',
    'singapore-bar-model-jap',
    'singapore-number-bond-jap',
    'singapore-place-value',
    'singapore-place-value-jap',
    'singapore-number-line',
    'singapore-number-line-jap',
    'time-reading-jap',
    'time-elapsed-jap',
    'time-reading-en',
    'time-elapsed-en',
    'temperature-diff-jap',
    'temperature-diff-en',
    'calendar-days-jap',
    'calendar-week-jap',
    'calendar-age-jap',
    'calendar-days-en',
    'calendar-week-en',
    'calendar-age-en',
    'transport-fare-jap',
    'transport-change-jap',
    'transport-fare-en',
    'transport-change-en',
    'allowance-saving-jap',
    'allowance-goal-jap',
    'allowance-saving-en',
    'allowance-goal-en',
    'anzan-complement-10',
    'anzan-pair-sum',
  ],
  3: [
    ...supplementalPatternsForGrade(3),
    // 4桁の加減は3年の学習内容。4年生には復習として配当する。
    'care-add-grade4-jap',
    'care-sub-grade4-jap',
    'checking-grade4-jap',
    ...englishUnitPatternsForGrade(3),
    'add-triple-digit',
    'sub-triple-digit',
    'add-sub-triple-mixed',
    'mult-double-digit',
    'div-basic',
    'add-dec-simple',
    'sub-dec-simple',
    'frac-same-denom',
    'hissan-add-triple',
    'hissan-sub-triple',
    'hissan-mult-basic',
    'word-en',
    'money-change-jap',
    'money-total-jap',
    'money-payment-jap',
    'money-change-en',
    'money-total-en',
    'money-payment-en',
    'singapore-bar-model',
    'singapore-number-bond',
    'singapore-bar-model-jap',
    'singapore-number-bond-jap',
    'singapore-place-value',
    'singapore-place-value-jap',
    'singapore-number-line',
    'singapore-number-line-jap',
    'singapore-area-model',
    'singapore-area-model-jap',
    'time-reading-jap',
    'time-elapsed-jap',
    'time-calc-jap',
    'time-reading-en',
    'time-elapsed-en',
    'time-calc-en',
    'unit-length-jap',
    'unit-weight-jap',
    'unit-capacity-jap',
    'unit-length-en',
    'unit-weight-en',
    'unit-capacity-en',
    'shopping-discount-jap',
    'shopping-budget-jap',
    'shopping-comparison-jap',
    'shopping-discount-en',
    'shopping-budget-en',
    'shopping-comparison-en',
    'temperature-diff-jap',
    'temperature-diff-en',
    'distance-walk-jap',
    'distance-comparison-jap',
    'distance-walk-en',
    'distance-comparison-en',
    'cooking-ingredients-jap',
    'cooking-time-jap',
    'cooking-serving-jap',
    'cooking-ingredients-en',
    'cooking-time-en',
    'cooking-serving-en',
    'calendar-days-jap',
    'calendar-week-jap',
    'calendar-age-jap',
    'calendar-days-en',
    'calendar-week-en',
    'calendar-age-en',
    'transport-fare-jap',
    'transport-change-jap',
    'transport-discount-jap',
    'transport-fare-en',
    'transport-change-en',
    'transport-discount-en',
    'allowance-saving-jap',
    'allowance-goal-jap',
    'allowance-saving-en',
    'allowance-goal-en',
    'anzan-complement-10',
    'anzan-pair-sum',
    'anzan-complement-100',
    'anzan-round-add',
    'anzan-round-sub',
    'anzan-mul-5',
    'anzan-mul-9',
  ],
  4: [
    ...supplementalPatternsForGrade(4),
    'add-dec-simple',
    'sub-dec-simple',
    'frac-same-add',
    'frac-same-sub',
    // 2桁×2桁は3年の学習内容。4年生には復習として配当する。
    'checking-mult-grade3-jap',
    // 3桁の加減は3年の学習内容。4年生には復習として配当する。
    'strategy-add-sub-grade3-jap',
    ...englishUnitPatternsForGrade(4),
    'add-large-numbers',
    'sub-large-numbers',
    'add-sub-large-mixed',
    'mult-triple-digit',
    'div-with-remainder',
    'mult-dec-int',
    'div-dec-int',
    'frac-mixed-number',
    'frac-to-decimal',
    'decimal-to-frac',
    'hissan-mult-advanced',
    'hissan-div-basic',
    'hissan-div-two-digit',
    'word-en',
    'money-change-jap',
    'money-total-jap',
    'money-payment-jap',
    'money-change-en',
    'money-total-en',
    'money-payment-en',
    'singapore-bar-model',
    'singapore-number-bond',
    'singapore-bar-model-jap',
    'singapore-number-bond-jap',
    'singapore-place-value',
    'singapore-place-value-jap',
    'singapore-area-model',
    'singapore-area-model-jap',
    'time-reading-jap',
    'time-elapsed-jap',
    'time-calc-jap',
    'time-reading-en',
    'time-elapsed-en',
    'time-calc-en',
    'unit-length-jap',
    'unit-weight-jap',
    'unit-capacity-jap',
    'unit-length-en',
    'unit-weight-en',
    'unit-capacity-en',
    'shopping-discount-jap',
    'shopping-budget-jap',
    'shopping-comparison-jap',
    'shopping-discount-en',
    'shopping-budget-en',
    'shopping-comparison-en',
    'temperature-diff-jap',
    'temperature-diff-en',
    'distance-walk-jap',
    'distance-comparison-jap',
    'distance-walk-en',
    'distance-comparison-en',
    'cooking-ingredients-jap',
    'cooking-time-jap',
    'cooking-serving-jap',
    'cooking-ingredients-en',
    'cooking-time-en',
    'cooking-serving-en',
    'calendar-days-jap',
    'calendar-week-jap',
    'calendar-age-jap',
    'calendar-days-en',
    'calendar-week-en',
    'calendar-age-en',
    'energy-usage-jap',
    'energy-saving-jap',
    'energy-usage-en',
    'energy-saving-en',
    'transport-fare-jap',
    'transport-change-jap',
    'transport-discount-jap',
    'transport-fare-en',
    'transport-change-en',
    'transport-discount-en',
    'allowance-saving-jap',
    'allowance-goal-jap',
    'allowance-saving-en',
    'allowance-goal-en',
    'anzan-complement-10',
    'anzan-pair-sum',
    'anzan-complement-100',
    'anzan-round-add',
    'anzan-round-sub',
    'anzan-mul-5',
    'anzan-mul-9',
    'anzan-change-making',
    'anzan-distributive',
    'anzan-mul-11',
    'anzan-mul-25',
  ],
  5: [
    ...supplementalPatternsForGrade(5),
    'add-dec-simple',
    'sub-dec-simple',
    'add-sub-dec-hundredth',
    ...englishUnitPatternsForGrade(5),
    'speed-time-distance',
    'mult-dec-dec',
    'div-dec-dec',
    'frac-different-denom',
    'frac-simplify',
    'frac-to-decimal',
    'decimal-to-frac',
    'percent-basic',
    'area-volume',
    'word-en',
    'singapore-bar-model',
    'singapore-number-bond',
    'singapore-bar-model-jap',
    'singapore-number-bond-jap',
    'singapore-area-model',
    'singapore-area-model-jap',
    'unit-length-jap',
    'unit-weight-jap',
    'unit-capacity-jap',
    'unit-length-en',
    'unit-weight-en',
    'unit-capacity-en',
    'shopping-discount-jap',
    'shopping-budget-jap',
    'shopping-comparison-jap',
    'shopping-discount-en',
    'shopping-budget-en',
    'shopping-comparison-en',
    'temperature-diff-jap',
    'temperature-conversion-jap',
    'temperature-diff-en',
    'temperature-conversion-en',
    'distance-walk-jap',
    'distance-map-scale-jap',
    'distance-comparison-jap',
    'distance-walk-en',
    'distance-map-scale-en',
    'distance-comparison-en',
    'cooking-ingredients-jap',
    'cooking-time-jap',
    'cooking-serving-jap',
    'cooking-ingredients-en',
    'cooking-time-en',
    'cooking-serving-en',
    'energy-usage-jap',
    'energy-saving-jap',
    'energy-usage-en',
    'energy-saving-en',
    'anzan-complement-10',
    'anzan-pair-sum',
    'anzan-complement-100',
    'anzan-round-add',
    'anzan-round-sub',
    'anzan-mul-5',
    'anzan-mul-9',
    'anzan-change-making',
    'anzan-distributive',
    'anzan-mul-11',
    'anzan-mul-25',
    'anzan-mul-decompose',
    'anzan-round-mul',
    'anzan-reorder',
  ],
  6: [
    ...supplementalPatternsForGrade(6),
    'frac-different-add',
    'frac-different-sub',
    'frac-different-denom',
    ...englishUnitPatternsForGrade(6),
    'frac-mult',
    'frac-div',
    'ratio-proportion',
    'speed-time-distance',
    'complex-calc',
    'word-en',
    'singapore-bar-model',
    'singapore-number-bond',
    'singapore-bar-model-jap',
    'singapore-number-bond-jap',
    'unit-length-jap',
    'unit-weight-jap',
    'unit-capacity-jap',
    'unit-length-en',
    'unit-weight-en',
    'unit-capacity-en',
    'shopping-discount-jap',
    'shopping-budget-jap',
    'shopping-comparison-jap',
    'shopping-discount-en',
    'shopping-budget-en',
    'shopping-comparison-en',
    'temperature-diff-jap',
    'temperature-conversion-jap',
    'temperature-diff-en',
    'temperature-conversion-en',
    'distance-walk-jap',
    'distance-map-scale-jap',
    'distance-comparison-jap',
    'distance-walk-en',
    'distance-map-scale-en',
    'distance-comparison-en',
    'cooking-ingredients-jap',
    'cooking-time-jap',
    'cooking-serving-jap',
    'cooking-ingredients-en',
    'cooking-time-en',
    'cooking-serving-en',
    'energy-usage-jap',
    'energy-saving-jap',
    'energy-usage-en',
    'energy-saving-en',
    'anzan-complement-10',
    'anzan-pair-sum',
    'anzan-complement-100',
    'anzan-round-add',
    'anzan-round-sub',
    'anzan-mul-5',
    'anzan-mul-9',
    'anzan-change-making',
    'anzan-distributive',
    'anzan-mul-11',
    'anzan-mul-25',
    'anzan-mul-decompose',
    'anzan-round-mul',
    'anzan-reorder',
    'anzan-square-diff',
    'anzan-mixed',
  ],
};

// パターンの表示名
export const PATTERN_LABELS: Record<CalculationPattern, string> = {
  ...(Object.fromEntries(
    Object.entries(ENGLISH_STORY_UNITS).map(([pattern, topic]) => [
      pattern,
      WORD_TOPICS[topic].ja + 'の文章題（英語）',
    ])
  ) as Record<EnglishUnitPattern, string>),
  ...SUPPLEMENTAL_LABELS,
  // 1年生（入門）
  'add-plus-one': '+1のたし算',
  'add-plus-two': '+2のたし算',
  'add-plus-three': '+3のたし算',
  'add-plus-four': '+4のたし算',
  'add-plus-five': '+5のたし算',
  'add-plus-six': '+6のたし算',
  'add-plus-seven': '+7のたし算',
  'add-plus-eight': '+8のたし算',
  'add-plus-nine': '+9のたし算',
  'add-counting': 'かずをかぞえよう（○の数）',
  'counting-add': '○をつかった たし算',
  'counting-sub': '○をつかった ひき算',
  // 1年生
  'add-single-digit': '1桁のたし算（10まで）',
  'add-single-digit-carry': '1桁のたし算（繰り上がりあり）',
  'add-single-digit-mixed': '1桁のたし算（繰り上がり混在）',
  'add-to-10': '10を作る計算',
  'add-10-plus': '10＋□の計算',
  'sub-single-digit': '1桁のひき算（繰り下がりなし）',
  'sub-single-digit-borrow': '1桁のひき算（繰り下がりあり）',
  'sub-from-10': '10－□の計算',
  'add-sub-mixed-basic': 'たし算・ひき算ミックス（10まで）',
  'add-sub-mixed-carry': 'たし算・ひき算ミックス（20まで）',
  'add-single-missing': 'たし算の虫食い算',
  'sub-single-missing': 'ひき算の虫食い算',

  // 2年生
  'add-double-digit-no-carry': '2桁のたし算（繰り上がりなし）',
  'add-double-digit-carry': '2桁のたし算（繰り上がりあり）',
  'sub-double-digit-no-borrow': '2桁のひき算（繰り下がりなし）',
  'sub-double-digit-borrow': '2桁のひき算（繰り下がりあり）',
  'add-sub-double-mixed': '2桁のたし算・ひき算ミックス',
  'mult-single-digit': '九九（かけ算）',
  'add-hundreds-simple': '100単位のたし算',
  'add-double-missing': '2桁たし算の虫食い算',
  'sub-double-missing': '2桁ひき算の虫食い算',
  'mult-single-missing': '九九の虫食い算',
  'hissan-add-double': '2桁のたし算の筆算',
  'hissan-sub-double': '2桁のひき算の筆算',

  // 3年生
  'add-triple-digit': '3桁のたし算',
  'sub-triple-digit': '3桁のひき算',
  'add-sub-triple-mixed': '3桁のたし算・ひき算ミックス',
  'mult-double-digit': '2桁×1桁のかけ算',
  'div-basic': '基本的なわり算',
  'add-dec-simple': '小数のたし算',
  'sub-dec-simple': '小数のひき算',
  'frac-same-denom': '同じ分母の分数のたし算・ひき算ミックス',
  'hissan-add-triple': '3桁のたし算の筆算',
  'hissan-sub-triple': '3桁のひき算の筆算',
  'hissan-mult-basic': '2桁×1桁のかけ算の筆算',

  // 4年生
  'add-large-numbers': '大きな数のたし算',
  'sub-large-numbers': '大きな数のひき算',
  'add-sub-large-mixed': '大きな数のたし算・ひき算ミックス',
  'mult-triple-digit': '3桁×1桁のかけ算',
  'div-with-remainder': 'あまりのあるわり算',
  'mult-dec-int': '小数×整数',
  'div-dec-int': '小数÷整数',
  'frac-mixed-number': '帯分数のたし算・ひき算ミックス',
  'frac-to-decimal': '分数→小数',
  'decimal-to-frac': '小数→分数',
  'hissan-mult-advanced': '3桁×2桁のかけ算の筆算',
  'hissan-div-basic': 'わり算の筆算',
  'hissan-div-two-digit': '2けたでわるわり算の筆算',

  // 5年生
  'mult-dec-dec': '小数×小数',
  'div-dec-dec': '小数÷小数',
  'frac-different-denom': '異なる分母の分数のたし算・ひき算ミックス',
  'frac-simplify': '分数の約分',
  'percent-basic': '百分率（％）',
  'area-volume': '面積・体積',

  // 6年生
  'frac-mult': '分数×分数',
  'frac-div': '分数÷分数',
  'ratio-proportion': '比と比例',
  'speed-time-distance': '速さ・時間・距離',
  'complex-calc': '複雑な計算',

  // 英語文章問題
  'word-en': '英語の文章題｜学年別ミックス',
  'singapore-bar-model': 'Singapore Math: Bar Model',
  'singapore-number-bond': 'Singapore Math: Number Bond',
  'singapore-bar-model-jap': 'Singapore Math: 線分図（バーモデル）',
  'singapore-number-bond-jap': 'Singapore Math: ナンバーボンド（数の分解）',
  'singapore-ten-frame': 'Singapore Math: Ten Frame',
  'singapore-ten-frame-jap': 'Singapore Math: 10のわく（テンフレーム）',
  'singapore-place-value': 'Singapore Math: Place Value Discs',
  'singapore-place-value-jap': 'Singapore Math: 位取りの円ばん',
  'singapore-area-model': 'Singapore Math: Area Model',
  'singapore-area-model-jap': 'Singapore Math: 面積図でかけ算',
  'singapore-number-line': 'Singapore Math: Number Line',
  'singapore-number-line-jap': 'Singapore Math: 数直線',

  // お金の計算
  'money-change-jap': 'おつりの計算',
  'money-total-jap': 'お金の合計',
  'money-payment-jap': '支払い方法',
  'money-change-en': 'Change Calculation (RM)',
  'money-total-en': 'Money Total (RM)',
  'money-payment-en': 'Payment Methods (RM)',

  // 時刻・時間
  'time-reading-jap': '時刻の読み方',
  'time-elapsed-jap': '経過時間',
  'time-calc-jap': '時間の計算',
  'time-reading-en': 'Reading Time',
  'time-elapsed-en': 'Elapsed Time',
  'time-calc-en': 'Time Calculation',

  // 単位変換
  'unit-length-jap': '長さの単位（m, cm, mm, km）',
  'unit-weight-jap': '重さの単位（kg, g）',
  'unit-capacity-jap': 'かさの単位（L, dL, mL）',
  'unit-length-en': 'Length Units (m, cm, mm, km)',
  'unit-weight-en': 'Weight Units (kg, g)',
  'unit-capacity-en': 'Capacity Units (L, mL)',

  // 買い物の計算
  'shopping-discount-jap': '割引計算',
  'shopping-budget-jap': '予算内の買い物',
  'shopping-comparison-jap': '値段の比較',
  'shopping-discount-en': 'Discount Calculation',
  'shopping-budget-en': 'Shopping within Budget',
  'shopping-comparison-en': 'Price Comparison',

  // 温度の計算
  'temperature-diff-jap': '温度差の計算',
  'temperature-conversion-jap': '温度の変換（℃⇔℉）',
  'temperature-diff-en': 'Temperature Difference',
  'temperature-conversion-en': 'Temperature Conversion (°C⇔°F)',

  // 距離と地図
  'distance-walk-jap': '歩く距離の計算',
  'distance-map-scale-jap': '地図の縮尺',
  'distance-comparison-jap': '距離の比較',
  'distance-walk-en': 'Walking Distance',
  'distance-map-scale-en': 'Map Scale',
  'distance-comparison-en': 'Distance Comparison',

  // 料理の計算
  'cooking-ingredients-jap': '材料の量（倍量・半量）',
  'cooking-time-jap': '調理時間',
  'cooking-serving-jap': '人数分の計算',
  'cooking-ingredients-en': 'Ingredient Quantities',
  'cooking-time-en': 'Cooking Time',
  'cooking-serving-en': 'Serving Size',

  // カレンダー・日付
  'calendar-days-jap': '日数の計算',
  'calendar-week-jap': '週数の計算',
  'calendar-age-jap': '年齢の計算',
  'calendar-days-en': 'Days Calculation',
  'calendar-week-en': 'Weeks Calculation',
  'calendar-age-en': 'Age Calculation',

  // 省エネ・電気
  'energy-usage-jap': '電気使用量',
  'energy-saving-jap': '節約額',
  'energy-usage-en': 'Energy Usage',
  'energy-saving-en': 'Energy Saving',

  // 交通費
  'transport-fare-jap': '運賃の計算',
  'transport-change-jap': '交通機関のおつり',
  'transport-discount-jap': '回数券・定期券',
  'transport-fare-en': 'Transportation Fare',
  'transport-change-en': 'Transport Change',
  'transport-discount-en': 'Ticket/Pass Discounts',

  // お小遣い管理
  'allowance-saving-jap': '貯金の計算',
  'allowance-goal-jap': '目標達成までの期間',
  'allowance-saving-en': 'Saving Calculation',
  'allowance-goal-en': 'Savings Goal',

  // 暗算のコツ
  'anzan-complement-10': '10の補数',
  'anzan-complement-100': '100の補数',
  'anzan-change-making': 'おつり算',
  'anzan-round-add': '丸めて足す',
  'anzan-round-sub': '丸めて引く',
  'anzan-round-mul': '丸めてかける',
  'anzan-distributive': '分配法則',
  'anzan-mul-decompose': 'かけ算の分解',
  'anzan-square-diff': '平方差の公式',
  'anzan-mul-5': '×5のコツ',
  'anzan-mul-9': '×9のコツ',
  'anzan-mul-11': '×11のコツ',
  'anzan-mul-25': '×25のコツ',
  'anzan-pair-sum': 'ペアで10/100を作る',
  'anzan-reorder': '計算順序の工夫',
  'anzan-mixed': '暗算テクニック混合',
};

// パターンの説明
export const PATTERN_DESCRIPTIONS: Record<CalculationPattern, string> = {
  ...(Object.fromEntries(
    Object.entries(ENGLISH_STORY_UNITS).map(([pattern, topic]) => [
      pattern,
      `${WORD_TOPICS[topic].en} — ${WORD_TOPICS[topic].description}`,
    ])
  ) as Record<EnglishUnitPattern, string>),
  ...SUPPLEMENTAL_DESCRIPTIONS,
  // 1年生（入門）
  'add-plus-one': '□＋1の計算で数の感覚を身につける',
  'add-plus-two': '□＋2の計算で数の感覚を身につける（くり上がりあり）',
  'add-plus-three': '□＋3の計算で数の感覚を身につける（くり上がりあり）',
  'add-plus-four': '□＋4の計算で数の感覚を身につける（くり上がりあり）',
  'add-plus-five': '□＋5の計算で数の感覚を身につける（くり上がりあり）',
  'add-plus-six': '□＋6の計算で数の感覚を身につける（くり上がりあり）',
  'add-plus-seven': '□＋7の計算で数の感覚を身につける（くり上がりあり）',
  'add-plus-eight': '□＋8の計算で数の感覚を身につける（くり上がりあり）',
  'add-plus-nine': '□＋9の計算で数の感覚を身につける（くり上がりあり）',
  'add-counting': '○や★の数を数えて答える',
  'counting-add': '○○○ と ○○ で あわせていくつ？',
  'counting-sub': '○○○○○ から ○○ とると のこりはいくつ？',
  // 1年生
  'add-single-digit': '5＋3などの基本的なたし算',
  'add-single-digit-carry': '8＋7などの繰り上がりのあるたし算',
  'add-single-digit-mixed': '3＋4と8＋7が混ざったたし算',
  'add-to-10': '□＋△＝10になる組み合わせ',
  'add-10-plus': '10＋5などの計算',
  'sub-single-digit': '8－3などの基本的なひき算',
  'sub-single-digit-borrow': '13－5などの繰り下がりのあるひき算',
  'sub-from-10': '10から引く計算',
  'add-sub-mixed-basic':
    '5＋3・8－3など、繰り上がり・繰り下がりのない10までのたし算・ひき算混合',
  'add-sub-mixed-carry':
    '8＋7・13－5と3＋4・8－3が混ざった、20までのたし算・ひき算混合（繰り上がり・繰り下がりあり/なし）',
  'add-single-missing': '□＋3＝7 のような虫食い算',
  'sub-single-missing': '8－□＝3 のような虫食い算',

  // 2年生
  'add-double-digit-no-carry': '23＋45などの繰り上がりのないたし算',
  'add-double-digit-carry': '67＋58などの繰り上がりのあるたし算',
  'sub-double-digit-no-borrow': '86－32などの繰り下がりのないひき算',
  'sub-double-digit-borrow': '72－38などの繰り下がりのあるひき算',
  'add-sub-double-mixed':
    '67＋58・72－38と23＋45・86－32が混ざった、2桁のたし算・ひき算混合（繰り上がり・繰り下がりあり/なし）',
  'mult-single-digit': '1×1から9×9までの九九',
  'add-hundreds-simple': '300＋200などの100単位の計算',
  'add-double-missing': '□＋23＝45 のような2桁の虫食い算',
  'sub-double-missing': '56－□＝23 のような2桁の虫食い算',
  'mult-single-missing': '□×3＝12 のような九九の虫食い算',
  'hissan-add-double': '2桁＋2桁の筆算形式',
  'hissan-sub-double': '2桁－2桁の筆算形式',

  // 3年生
  'add-triple-digit': '234＋567などの3桁のたし算',
  'sub-triple-digit': '876－432などの3桁のひき算',
  'add-sub-triple-mixed':
    '358＋267・523－178と234＋415・876－432が混ざった、3桁のたし算・ひき算混合（繰り上がり・繰り下がりあり/なし）',
  'mult-double-digit': '34×6などの2桁×1桁の計算',
  'div-basic': '48÷6などの九九範囲のわり算',
  'add-dec-simple': '1.2＋0.5などの小数のたし算',
  'sub-dec-simple': '3.5－1.2などの小数のひき算',
  'frac-same-denom': '2/5＋1/5と4/5−1/5など、同じ分母の分数の加減を混合。',
  'hissan-add-triple': '3桁＋3桁の筆算形式',
  'hissan-sub-triple': '3桁－3桁の筆算形式',
  'hissan-mult-basic': '2桁×1桁の筆算形式（例：34×6）',

  // 4年生
  'add-large-numbers': '1234＋5678などの大きな数のたし算',
  'sub-large-numbers': '8765－4321などの大きな数のひき算',
  'add-sub-large-mixed': '1234＋5678や8765－4321などの大きな数のたし算・ひき算',
  'mult-triple-digit': '234×5などの3桁×1桁のかけ算',
  'div-with-remainder': '50÷7などのあまりのあるわり算',
  'mult-dec-int': '2.3×4などの小数×整数',
  'div-dec-int': '7.2÷3などの小数÷整数（割り切れる問題）',
  'frac-mixed-number': '同じ分母の帯分数で、整数部分と分数部分の加減を混合。',
  'frac-to-decimal': '3/4を0.75など、分数を有限小数に直す練習',
  'decimal-to-frac': '0.75を3/4など、小数を約分した分数に直す練習',
  'hissan-mult-advanced':
    '3桁×2桁の筆算形式（例：234×56）。部分積を2段に分けて練習',
  'hissan-div-basic': 'わり算の筆算形式（例：84÷7）',
  'hissan-div-two-digit':
    '2けたの数でわる筆算。わり切れる問題とあまりのある問題（例：84÷12、347÷15）',

  // 5年生
  'mult-dec-dec': '1.2×3.4などの小数同士のかけ算',
  'div-dec-dec': '5.6÷1.4などの小数同士のわり算',
  'frac-different-denom': '1/2＋1/3と2/3−1/4など、通分して計算する加減を混合。',
  'frac-simplify': '6/9を2/3に約分する計算',
  'percent-basic':
    '百分率を小数に直す、一部の量を求める、何％かを求める練習を混ぜて出題。',
  'area-volume': '長方形の面積や直方体の体積',

  // 6年生
  'frac-mult': '2/3×3/4などの分数同士のかけ算',
  'frac-div': '3/5÷2/3などの分数同士のわり算',
  'ratio-proportion':
    '比を簡単にする練習と、等しい比の空欄を求める練習を混ぜて出題。',
  'speed-time-distance': '速さ・時間・距離の関係',
  'complex-calc': '計算の順序・割引・分速から時速への単位換算を混合。',

  // 英語文章問題
  'word-en':
    'English Word Problems — 学年に合う複数の単元から出題。どの計算を使うか自分で考える総合演習。',
  'singapore-bar-model':
    'Singapore bar model problems focusing on part-whole and comparison reasoning',
  'singapore-number-bond':
    'Number bond decomposition problems that break a whole into related parts',
  'singapore-bar-model-jap':
    '線分図で全体と部分・ちがい・倍・比を読み取って解く文章題',
  'singapore-number-bond-jap':
    '全体がどんな数に分かれるかを、円をつないだ図で考える',
  'singapore-ten-frame':
    'Count, make 10, and add or subtract within 20 with ten frames',
  'singapore-ten-frame-jap':
    '10のわくで数をとらえ、10をつくるたし算・10からひくひき算を考える',
  'singapore-place-value':
    'Read numbers, then add and subtract by trading 10 discs with the next place',
  'singapore-place-value-jap':
    '位ごとに並べた円ばんで数を読み、10こずつ替えてくり上がり・くり下がりを考える',
  'singapore-area-model':
    'Split the factors by place value, fill in each part, then add the parts',
  'singapore-area-model-jap':
    'かけ算を位ごとの長方形に分け、部分の積をたして答えを求める',
  'singapore-number-line':
    'Read points on a number line and jump along it to add and subtract',
  'singapore-number-line-jap':
    '数直線の目もりを読み、とぶ動きでたし算・ひき算を考える',

  // お金の計算
  'money-change-jap': '100円で68円のお菓子を買ったら、おつりはいくら？',
  'money-total-jap': '50円のえんぴつと30円の消しゴムで、合計いくら？',
  'money-payment-jap': '150円の買い物を100円玉と50円玉で支払う方法',
  'money-change-en': 'Buy candy for RM2.50 with RM5. How much change?',
  'money-total-en': 'A pencil costs RM1.50 and an eraser costs RM0.80. Total?',
  'money-payment-en': 'How to pay RM3.50 using RM1 and RM0.50 coins?',

  // 時刻・時間
  'time-reading-jap': '時計の針を見て、何時何分か答える',
  'time-elapsed-jap': '8時30分から2時間30分後は何時？',
  'time-calc-jap': '午前9時から午後3時まで何時間？',
  'time-reading-en': 'Read the clock: What time is it?',
  'time-elapsed-en': '2 hours 30 minutes after 8:30 is what time?',
  'time-calc-en': 'How many hours from 9:00 AM to 3:00 PM?',

  // 単位変換
  'unit-length-jap': '3m 50cm = □cm、1.5km = □m',
  'unit-weight-jap': '2kg 300g = □g、2500g = □kg □g',
  'unit-capacity-jap': '2L 400mL = □mL、1.5L = □dL',
  'unit-length-en': '3m 50cm = □cm, 1.5km = □m',
  'unit-weight-en': '2kg 300g = □g, 2500g = □kg □g',
  'unit-capacity-en': '2L 400mL = □mL, 1.5L = □mL',

  // 買い物の計算
  'shopping-discount-jap':
    '割引後の金額と割引率を求める。3・4年生には百分率を使う先取り問題。',
  'shopping-budget-jap': '500円で買えるお菓子は？',
  'shopping-comparison-jap': '50g で100円と80g で150円、どちらがお得？',
  'shopping-discount-en': 'RM40 shirt with 25% discount. How much to pay?',
  'shopping-budget-en': 'What can you buy with RM10 budget?',
  'shopping-comparison-en':
    'Which is better value: 50g for RM2 or 80g for RM3?',

  // 温度の計算
  'temperature-diff-jap': '朝15℃、昼25℃。何度上がった？',
  'temperature-conversion-jap': '25℃は華氏何度？（高学年）',
  'temperature-diff-en': 'Temperature rose from 20°C to 28°C. How much?',
  'temperature-conversion-en': '25°C = □°F, 77°F = □°C',

  // 距離と地図
  'distance-walk-jap': '家から学校800m、学校から公園600m。合計何km？',
  'distance-map-scale-jap': '地図の1cm が実際の500m。3cm は何m？',
  'distance-comparison-jap': '1.2km と1500m、どちらが長い？',
  'distance-walk-en': 'Home to school 1.2km, school to park 800m. Total?',
  'distance-map-scale-en': '1cm on map = 500m in reality. 3cm = ?',
  'distance-comparison-en': 'Which is longer: 1.2km or 1500m?',

  // 料理の計算
  'cooking-ingredients-jap': '4人分で砂糖50g。6人分だと何g？',
  'cooking-time-jap': 'ケーキを焼くのに40分。3時に食べるには何時に始める？',
  'cooking-serving-jap': '8個のクッキーを4人で分けると1人何個？',
  'cooking-ingredients-en':
    'Recipe for 4 uses 200g flour. How much for 6 people?',
  'cooking-time-en': 'Baking takes 40 minutes. Start time to eat at 3 PM?',
  'cooking-serving-en': 'Share 12 cookies among 4 people. How many each?',

  // カレンダー・日付
  'calendar-days-jap': '5月10日から20日後は何月何日？',
  'calendar-week-jap': '28日は何週間？',
  'calendar-age-jap': '2010年生まれの人は今年何歳？',
  'calendar-days-en': 'Today is May 15. What date is 25 days later?',
  'calendar-week-en': 'How many weeks in 28 days?',
  'calendar-age-en': 'Born in 2010. How old this year?',

  // 省エネ・電気
  'energy-usage-jap': '1時間50Wh の電気を3時間使うと何Wh？',
  'energy-saving-jap': 'LED で月500円節約。1年で何円？',
  'energy-usage-en': 'Device uses 40Wh per hour. Usage in 5 hours?',
  'energy-saving-en': 'Save RM20 monthly with LED. Yearly savings?',

  // 交通費
  'transport-fare-jap': 'バス1回150円。10回乗ると何円？',
  'transport-change-jap': '280円の切符を500円で買う。おつりは？',
  'transport-discount-jap': '10回で1500円の回数券。1回あたり何円？',
  'transport-fare-en': 'Bus fare RM2.50 per trip. Cost for 8 trips?',
  'transport-change-en': 'Buy RM2.80 ticket with RM5. Change?',
  'transport-discount-en': '10-trip pass costs RM20. Price per trip?',

  // お小遣い管理
  'allowance-saving-jap': '毎週100円貯金。500円貯めるには何週間？',
  'allowance-goal-jap': '1000円のゲームを買いたい。毎月200円貯金すると何ヶ月？',
  'allowance-saving-en': 'Save RM5 weekly. How many weeks to save RM50?',
  'allowance-goal-en': 'Want to buy RM80 toy. Save RM10 monthly. How long?',

  // 暗算のコツ
  'anzan-complement-10': '3＋□＝10 → □＝7 のように10の補数を素早く求める',
  'anzan-complement-100': '37＋□＝100 → □＝63 のように100の補数を素早く求める',
  'anzan-change-making': '1000円で680円の買い物。おつりを補数で素早く計算',
  'anzan-round-add': '298＋45 → 300＋45−2＝343 のようにキリのいい数で計算',
  'anzan-round-sub': '503−198 → 503−200＋2＝305 のようにキリのいい数で計算',
  'anzan-round-mul': '99×6 → 100×6−6＝594 のようにキリのいい数で計算',
  'anzan-distributive': '7×12 → 7×10＋7×2＝84 のように分配法則を活用',
  'anzan-mul-decompose': '12×15 → 12×10＋12×5＝180 のようにかけ算を分解',
  'anzan-square-diff': '19×21 → 20²−1²＝399 のように平方差の公式を活用',
  'anzan-mul-5': '48×5 → 48÷2×10＝240 のように×5を÷2×10に変換',
  'anzan-mul-9': '7×9 → 7×10−7＝63 のように×9を×10−元の数に変換',
  'anzan-mul-11': '23×11 → 253（2と3の間に2+3=5を挟む）',
  'anzan-mul-25': '36×25 → 36÷4×100＝900 のように×25を÷4×100に変換',
  'anzan-pair-sum': '3＋7＋8＋2 → (3+7)＋(8+2)＝20 のようにペアで10を作る',
  'anzan-reorder': '25×7×4 → 25×4×7＝700 のように計算しやすい順序に並べ替え',
  'anzan-mixed': '様々な暗算テクニックを組み合わせた総合問題',
};
