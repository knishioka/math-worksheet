import type { CalculationPattern, Grade } from '../types';
import { LEVEL_CHECKS } from './level-checks';
import { SCHOOL_DRILLS } from './entrance-challenges';

export interface LearningStage {
  title: string;
  goal: string;
  check: string;
  patterns: CalculationPattern[];
}
export type LearningCourse = 'school' | 'entrance' | 'check';

export const ENTRANCE_LEARNING_PATHS: Partial<
  Record<Exclude<Grade, 0>, LearningStage[]>
> = {
  4: [
    {
      title: '数の関係を整理する',
      goal: '合計と差、木の本数と間の数を整理しよう。',
      check: '問題の条件を線分図や点と線に表して説明しよう。',
      patterns: ['entrance-sum-difference-jap', 'entrance-tree-planting-jap'],
    },
    {
      title: '1つあたりの差を使う',
      goal: '全部同じだったらと考え、1つあたりの差を見つけよう。',
      check: '全体の差を何で割るのか、単位を付けて説明しよう。',
      patterns: [
        'entrance-crane-turtle-jap',
        'entrance-difference-gathering-jap',
      ],
    },
    {
      title: '条件をそろえて比べる',
      goal: '配り方や買い物の条件をそろえ、差から求めよう。',
      check: '求めた人数や値段を、両方の条件に戻して確かめよう。',
      patterns: ['entrance-excess-shortage-jap', 'entrance-elimination-jap'],
    },
    {
      title: 'くり返しと数え方',
      goal: 'くり返しのまとまりや重なりに注目しよう。',
      check: '数えた範囲を図や表で確かめよう。',
      patterns: [
        'entrance-cycle-jap',
        'entrance-sequence-jap',
        'entrance-sets-jap',
        'entrance-changing-counts-jap',
      ],
    },
    {
      title: '角度と面積',
      goal: '図形を分けて、分かっている量を整理しよう。',
      check: '辺や角に分かっている値を書き込もう。',
      patterns: ['entrance-polygon-angles-jap', 'entrance-composite-area-jap'],
    },
  ],
  5: [
    {
      title: '比と変わらない量',
      goal: '比をそろえ、合計や差が変わらない関係を見つけよう。',
      check: '比の1つ分と、もとの個数・年齢の関係を説明しよう。',
      patterns: [
        'entrance-ratio-sharing-jap',
        'entrance-multiples-jap',
        'entrance-age-jap',
      ],
    },
    {
      title: '割合と逆向きの計算',
      goal: 'もとにする量を確かめ、残りや利益から逆に求めよう。',
      check: '全体・残り・原価のどれを基準にした割合か確認しよう。',
      patterns: [
        'entrance-reverse-jap',
        'entrance-equivalent-jap',
        'entrance-profit-loss-jap',
        'entrance-salt-water-jap',
      ],
    },
    {
      title: '速さと進む距離',
      goal: '速さの和・差と、必要な道のりを整理しよう。',
      check: '距離・時間・速さの単位をそろえて検算しよう。',
      patterns: [
        'entrance-traveler-jap',
        'entrance-train-passing-jap',
        'entrance-river-jap',
      ],
    },
    {
      title: '数量の変化と単位',
      goal: '比べる基準と単位をそろえよう。',
      check: 'もとの量や組全体の合計から確かめよう。',
      patterns: [
        'entrance-divisibility-jap',
        'entrance-averages-jap',
        'entrance-percent-change-jap',
        'entrance-exchange-jap',
        'entrance-speed-units-jap',
      ],
    },
    {
      title: '底辺と高さ',
      goal: '共通する底辺や高さを見つけよう。',
      check: '面積の比を図で説明しよう。',
      patterns: ['entrance-equal-area-jap', 'entrance-triangle-ratio-jap'],
    },
  ],
  6: [
    {
      title: '仕事と増減する量',
      goal: '1日・1分あたりの量をそろえて考えよう。',
      check: '仕事全体や最初の量を、求めた速さで確かめよう。',
      patterns: ['entrance-work-jap', 'entrance-newton-jap'],
    },
    {
      title: '複数の条件をつなぐ',
      goal: '3種類の数量や、現在と将来の比を整理しよう。',
      check: '求めた答えがすべての条件を満たすか確かめよう。',
      patterns: [
        'entrance-advanced-crane-turtle-jap',
        'entrance-advanced-ratio-age-jap',
      ],
    },
    {
      title: '場面を分けて考える',
      goal: '出発時刻や速さが変わる前後で、距離を分けよう。',
      check: 'それぞれの場面で進んだ距離と時間を説明しよう。',
      patterns: ['entrance-advanced-speed-jap'],
    },
    {
      title: '場合分けと変化',
      goal: '条件の変わるところで場合や区間を分けよう。',
      check: 'どの条件を使ったか説明しよう。',
      patterns: [
        'entrance-digit-count-jap',
        'entrance-clock-hands-jap',
        'entrance-water-depth-jap',
        'entrance-staged-rates-jap',
      ],
    },
    {
      title: '図形の変化と立体',
      goal: '移動・拡大・切断の前後を比べよう。',
      check: '対応する点や面を図で確かめよう。',
      patterns: [
        'entrance-motion-jap',
        'entrance-similar-area-jap',
        'entrance-sectors-jap',
        'entrance-solid-nets-jap',
        'entrance-cube-section-jap',
      ],
    },
    {
      title: '難関中学への挑戦',
      goal: '条件を整理し、複数の考え方を組み合わせよう。',
      check:
        '総合演習で解き方を選び、答えがすべての条件に合う理由を説明しよう。',
      patterns: [
        'entrance-challenge-transfer-jap',
        'entrance-challenge-journey-jap',
        'entrance-challenge-paths-jap',
        'entrance-challenge-cubes-jap',
        'entrance-challenge-mixed-jap',
      ],
    },
    {
      title: '学校別演習',
      goal: '2017〜2026年度の入試を参考にした独自問題です。図・表・式の実力確認から始め、プリント設定で集中演習や復習に切り替えられます。',
      check: '図や表を使って、ほかの答えがない理由を説明しよう。',
      patterns: Object.keys(SCHOOL_DRILLS) as (keyof typeof SCHOOL_DRILLS)[],
    },
  ],
};

export const LEARNING_PATHS: Record<Exclude<Grade, 0>, LearningStage[]> = {
  1: [
    {
      title: '数と計算の入り口',
      goal: '数を数え、増える・減るを確かめよう。',
      check: '指や○を使って、答えの理由を話してみよう。',
      patterns: [
        'add-counting',
        'counting-add',
        'counting-sub',
        'add-plus-one',
        'sub-minus-one',
        'sub-counting-back',
        'add-sub-zero',
        'data-count-jap',
      ],
    },
    {
      title: 'たす・ひくを対に',
      goal: '同じ数を足す練習と引く練習を、行き来しよう。',
      check: '8＋3＝11なら、11−3はいくつ？ 10のまとまりも使おう。',
      patterns: [
        // 10のわくで10のまとまりを目で見てから、式だけの練習へ進む
        'singapore-ten-frame-jap',
        'add-to-10',
        'sub-from-10',
        'add-single-digit',
        'sub-single-digit',
        'add-sub-mixed-basic',
        'add-10-plus',
        'sub-take-10',
        // ＋2以降は10をこえるので、先に数直線で確かめる。
        'singapore-number-line-jap',
        'add-plus-two',
        'sub-minus-two',
        'add-plus-three',
        'sub-minus-three',
        'add-plus-four',
        'sub-minus-four',
        'add-plus-five',
        'sub-minus-five',
        'add-plus-six',
        'sub-minus-six',
        'add-plus-seven',
        'sub-minus-seven',
        'add-plus-eight',
        'sub-minus-eight',
        'add-plus-nine',
        'sub-minus-nine',
      ],
    },
    {
      title: '使い分けて考える',
      goal: '繰り上がり・繰り下がりから、虫食い算に進もう。',
      check: 'まちがえた問題を○や式で説明し、もう一度解こう。',
      patterns: [
        'add-single-digit-carry',
        'sub-single-digit-borrow',
        'care-add-grade1-jap',
        'care-sub-grade1-jap',
        'add-single-digit-mixed',
        'sub-single-digit-mixed',
        'add-sub-mixed-carry',
        'add-sub-three-mixed',
        'add-single-missing',
        'sub-single-missing',
      ],
    },
    {
      title: 'おはなしを式に',
      goal: 'あわせる・のこる・くらべるの どれかを かんがえよう。',
      check: 'ふえたり へったり したとき、はじめに なにを したかな？',
      patterns: [
        'word-add-ten-jap',
        'word-sub-ten-jap',
        'word-difference-jap',
        'word-add-sub-jap',
        'word-two-changes-jap',
        'word-check-grade1-jap',
      ],
    },
    {
      title: '20より大きい数の計算',
      goal: '10のまとまりとばらに分けて、100までの数を計算しよう。',
      check: '28＋5は、28にいくつ足すと30になるか説明しよう。',
      patterns: [
        'add-tens',
        'sub-tens',
        'add-double-single',
        'sub-double-single',
        'add-double-single-carry',
        'sub-double-single-borrow',
        'add-sub-double-single-mixed',
      ],
    },
  ],
  2: [
    {
      title: '位をそろえる',
      goal: '2桁の加減を、繰り上がり・繰り下がりの順に。',
      check: '十の位と一の位を分けて説明してみよう。',
      patterns: [
        'add-double-digit-no-carry',
        'sub-double-digit-no-borrow',
        // 10こを1つ上の位に替える動きを、円ばんで見てから計算する
        'singapore-place-value-jap',
        'add-double-digit-carry',
        'sub-double-digit-borrow',
        'hissan-add-double',
        'hissan-sub-double',
        'care-add-grade2-jap',
        'care-sub-grade2-jap',
        'add-sub-double-mixed',
        // 何十といくつに分けて、数直線の上をとぶ
        'singapore-number-line-jap',
        'add-hundreds-simple',
        'sub-hundreds-simple',
      ],
    },
    {
      title: '九九を一段ずつ',
      goal: '同じ数をたしてから、2・5の段、ほかの段、文章題へ進もう。',
      check: '6×4を、6が4つある図に表してみよう。',
      patterns: [
        'word-equal-groups-jap',
        'mult-table-two',
        'mult-table-five',
        'mult-table-three',
        'mult-table-four',
        'mult-table-six',
        'mult-table-seven',
        'mult-table-eight',
        'mult-table-nine',
        'mult-table-one',
        'mult-single-digit',
        'calc-check-grade2',
        'word-product-jap',
        'word-product-change-jap',
      ],
    },
    {
      title: '計算を使ってみる',
      goal: '虫食い算・時刻・かたち・人数に取り組もう。',
      check: '答えの単位と、使った計算が合っているか確かめよう。',
      patterns: [
        'mult-single-missing',
        'add-double-missing',
        'sub-double-missing',
        'time-reading-jap',
        'geometry-shapes-jap',
        'data-table-jap',
        'word-check-grade2-jap',
      ],
    },
  ],
  3: [
    {
      title: '整数の計算を広げる',
      goal: '3桁の加減と、2桁に1桁をかける計算を学ぼう。',
      check: 'かけられる数を十の位と一の位に分けて説明しよう。',
      patterns: [
        'add-triple-digit',
        'sub-triple-digit',
        // 3けたのくり上がり・くり下がりを円ばんで確かめる
        'singapore-place-value-jap',
        'hissan-add-triple',
        'hissan-sub-triple',
        'add-sub-triple-mixed',
        'mult-double-digit',
        // 位ごとの積を面積図で見てから、筆算へ進む
        'singapore-area-model-jap',
        'hissan-mult-basic',
      ],
    },
    {
      title: '分け方とあまり',
      goal: '1人分を求めるわり算と、いくつ分かを求めるわり算を使おう。',
      check: 'あまりが出たら、もう1箱いるのはどんなとき？',
      patterns: [
        'word-share-jap',
        'div-basic',
        'word-group-count-jap',
        'div-remainder-intro',
        'word-remainder-jap',
        'div-single-missing',
        'calc-check-grade3',
      ],
    },
    {
      title: 'ミスを防ぎ、解き方を選ぶ',
      goal: 'ミスを直し、検算で見つけ、楽な解き方を選ぼう。',
      check: '筆算とくふうのどちらが楽か、わけを話そう。',
      patterns: [
        'care-add-grade3-jap',
        'care-sub-grade3-jap',
        'care-add-grade4-jap',
        'care-sub-grade4-jap',
        'checking-grade3-jap',
        'checking-mult-grade3-jap',
        'anzan-complement-100',
        'anzan-round-add',
        'anzan-round-sub',
        'strategy-add-sub-grade3-jap',
      ],
    },
    {
      title: '小数・分数の基礎',
      goal: '足す練習、引く練習、その後に混合問題へ。',
      check: '0.1がいくつ、1/5がいくつかを説明しよう。',
      patterns: [
        // 小数・分数の大きさを数直線でとらえる
        'singapore-number-line-jap',
        'add-dec-simple',
        'sub-dec-simple',
        'add-sub-dec-tenth',
        'frac-same-add',
        'frac-same-sub',
        'frac-same-denom',
      ],
    },
    {
      title: '量と長さを考える',
      goal: '長さ・重さ・かさと、まわりの長さを求めよう。',
      check: '単位をそろえてから計算できたか振り返ろう。',
      patterns: [
        'unit-length-jap',
        'unit-weight-jap',
        'unit-capacity-jap',
        'geometry-perimeter-jap',
        'data-bar-chart-jap',
        'time-calc-jap',
        'word-check-grade3-jap',
      ],
    },
  ],
  4: [
    {
      title: '大きな数と筆算',
      goal: '桁が増えても、位をそろえて計算しよう。',
      check: 'わり算は「わる数×商＋あまり」で検算しよう。',
      patterns: [
        'add-large-numbers',
        'sub-large-numbers',
        'add-sub-large-mixed',
        'number-rounding-jap',
        'mult-triple-digit',
        // 2けた×2けたの4つの積を面積図で見てから、筆算へ進む
        'singapore-area-model-jap',
        'hissan-mult-advanced',
        'div-with-remainder',
        'hissan-div-basic',
        'hissan-div-two-digit',
        'calc-check-grade4',
      ],
    },
    {
      title: 'ミスを防ぎ、解き方を選ぶ',
      goal: '大きな数でも、検算と楽な解き方を使い分けよう。',
      check: 'くふうした計算を、だいたいの数で確かめよう。',
      patterns: [
        'care-add-grade4-jap',
        'care-sub-grade4-jap',
        'checking-grade4-jap',
        'checking-div-grade4-jap',
        'strategy-add-sub-grade3-jap',
        'anzan-mul-5',
        'anzan-mul-25',
        'anzan-distributive',
        'strategy-mult-grade4-jap',
      ],
    },
    {
      title: '何倍かを考える',
      goal: 'もとの長さ、比べる長さ、何倍かの関係を式にしよう。',
      check: 'もとの長さに何倍かをかけると、比べる長さになるかな？',
      patterns: [
        'word-times-jap',
        'word-times-factor-jap',
        'word-times-original-jap',
      ],
    },
    {
      title: '小数・帯分数へ',
      goal: '小数に整数をかける・整数で割る計算に進もう。',
      check: '答えの大きさを、整数の計算と比べて予想しよう。',
      patterns: [
        // 0.1が10こで1になることを円ばんで確かめる
        'singapore-place-value-jap',
        'add-dec-simple',
        'sub-dec-simple',
        'add-sub-dec-hundredth',
        'mult-dec-int',
        'div-dec-int',
        'frac-same-add',
        'frac-same-sub',
        'frac-mixed-number',
      ],
    },
    {
      title: '面積・角・単位',
      goal: '単位の意味を確かめて、図形の量を求めよう。',
      check: '長さのcmと面積のcm²のちがいを説明しよう。',
      patterns: [
        'geometry-rectangle-area-jap',
        'geometry-angle-jap',
        'data-change-jap',
        'data-line-graph-jap',
        'unit-length-jap',
        'unit-weight-jap',
        'unit-capacity-jap',
        'word-check-grade4-jap',
      ],
    },
  ],
  5: [
    {
      title: '小数の乗除',
      goal: '小数をかける・小数で割る計算を身につけよう。',
      check: '1より小さい数で割ったとき、答えはどうなる？',
      patterns: [
        'word-decimal-scale-jap',
        'add-sub-dec-hundredth',
        'mult-dec-dec',
        // 小数どうしの積を、位ごとの長方形に分けて考える
        'singapore-area-model-jap',
        'care-dec-mult-grade5-jap',
        'div-dec-dec',
        'care-dec-div-grade5-jap',
        'calc-dec-check-grade5',
      ],
    },
    {
      title: '通分と約分',
      goal: '分数の大きさを保って、分母をそろえよう。',
      check: '分子と分母を同じ数でかける理由を説明しよう。',
      patterns: [
        'word-equal-fractions-jap',
        'number-gcd-jap',
        'number-lcm-jap',
        'frac-simplify',
        'frac-different-add',
        'frac-different-sub',
        'frac-different-denom',
        'care-frac-add-sub-grade5-jap',
      ],
    },
    {
      title: '割合と百分率',
      goal: '全体を100と見て、一部の個数、割合、全体の個数を求めよう。',
      check: 'もとにする量に割合をかけると、何が求められるかな？',
      patterns: [
        'word-percent-hundred-jap',
        'word-percent-part-jap',
        'word-percent-rate-jap',
        'percent-basic',
        'shopping-discount-jap',
        'word-percent-whole-jap',
      ],
    },
    {
      title: '平均と速さ',
      goal: '1日あたり、1時間あたりの量から考えよう。',
      check: '1時間あたりの道のりから、走った道のりを確かめよう。',
      patterns: [
        'word-hourly-speed-jap',
        'data-average-jap',
        'word-hourly-distance-jap',
        'word-duration-jap',
        'speed-time-distance',
      ],
    },
    {
      title: '体積と面積',
      goal: '直方体と三角形の練習をしてから、形に合う公式を選ぼう。',
      check: '答えの単位がcm²かcm³か、理由を説明しよう。',
      patterns: [
        'word-box-volume-jap',
        'word-triangle-area-jap',
        'area-volume',
        'word-check-grade5-jap',
      ],
    },
  ],
  6: [
    {
      title: '分数の乗除',
      goal: '分数のかけ算・わり算の意味を確かめよう。',
      check: '途中で約分できるか、答えが適切な大きさか確かめよう。',
      patterns: [
        'frac-different-denom',
        'frac-mult-int',
        'frac-div-int',
        'frac-mult',
        'frac-div',
        'care-frac-mult-div-grade6-jap',
        'frac-check-grade6',
      ],
    },
    {
      title: '比と分け方',
      goal: '等しい比を使って、一方の量や合計から求めよう。',
      check: '比の1つ分はどの量を何で割ると求められるかな？',
      patterns: [
        'word-simple-ratio-jap',
        'word-equal-ratio-jap',
        'ratio-proportion',
        'word-ratio-share-jap',
      ],
    },
    {
      title: '比例と反比例',
      goal: '2つの量が変わるとき、商と積のどちらが一定か考えよう。',
      check: '一方を2倍にしたとき、もう一方はどう変わるかな？',
      patterns: [
        'word-proportion-intro-jap',
        'word-proportional-jap',
        'word-inverse-jap',
        'speed-time-distance',
      ],
    },
    {
      title: '円と縮図',
      goal: '半径から面積を求めたり、縮図から実際の長さを求めたりしよう。',
      check: '与えられた長さは何を表すかな？ 単位も確かめよう。',
      patterns: [
        'word-radius-jap',
        'geometry-circle-jap',
        'distance-map-scale-jap',
      ],
    },
    {
      title: 'データと総合問題',
      goal: 'データの特徴を読み、計算方法を選んで使おう。',
      check: '答えだけでなく、考え方を別の人に説明してみよう。',
      patterns: [
        'word-range-jap',
        'data-median-jap',
        'word-mode-jap',
        'data-combinations-jap',
        'complex-calc',
        'anzan-mixed',
        'word-check-grade6-jap',
      ],
    },
  ],
};

export function getLearningStages(
  grade: Grade,
  course: LearningCourse = 'school'
): LearningStage[] {
  if (grade === 0) return [];
  if (course === 'check') {
    return [
      {
        title: 'レベルチェック',
        goal: '計算で記号の読み分けを、文章題で式の選び方を確かめよう。文章題は6問で3つの場面を2通りずつ練習できます。',
        check:
          '解答の式と見比べて、式を選ぶところと、計算するところのどちらで迷ったか考えよう。',
        patterns: LEVEL_CHECKS[grade],
      },
    ];
  }
  return course === 'entrance'
    ? (ENTRANCE_LEARNING_PATHS[grade] ?? [])
    : LEARNING_PATHS[grade];
}
