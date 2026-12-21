import type { Grade } from '../types';
import type { WordTopic } from './word-topics';

interface SchoolWordDefinition {
  grade: Exclude<Grade, 0>;
  difficulty: 1 | 2 | 3;
  topics: readonly [WordTopic, ...WordTopic[]];
  label: string;
  description: string;
  type: 'word';
  category: 'word' | 'geometry' | 'data';
}

function lesson(
  grade: SchoolWordDefinition['grade'],
  difficulty: SchoolWordDefinition['difficulty'],
  topics: SchoolWordDefinition['topics'],
  label: string,
  description: string,
  category: SchoolWordDefinition['category'] = 'word'
): SchoolWordDefinition {
  return {
    grade,
    difficulty,
    topics,
    label,
    description,
    type: 'word',
    category,
  };
}

export const SCHOOL_WORD_PATTERNS = {
  'word-add-ten-jap': lesson(
    1,
    1,
    ['arithmetic'],
    'あわせて いくつ',
    '2つのまとまりを合わせる。答えは10まで。'
  ),
  'word-sub-ten-jap': lesson(
    1,
    1,
    ['arithmetic'],
    'のこりは いくつ',
    '10までの数から、使った分を引く。'
  ),
  'word-difference-jap': lesson(
    1,
    2,
    ['arithmetic'],
    'どれだけ おおい',
    '2つの数を比べ、大きい方から小さい方を引く。'
  ),
  'word-two-changes-jap': lesson(
    1,
    3,
    ['arithmetic', 'reasoning'],
    'ふえたり へったり',
    '20までの数で、増えた分と減った分を順に追う発展問題。'
  ),

  'word-equal-groups-jap': lesson(
    2,
    1,
    ['multiplication'],
    '同じ数ずつ あわせる',
    '同じ数を2〜4回たして、かけ算の意味を考える。'
  ),
  'word-product-jap': lesson(
    2,
    2,
    ['multiplication'],
    'ひとつ分と いくつ分',
    'ひとつ分の数とまとまりの数を読み取り、九九で全部の数を求める。'
  ),
  'word-product-change-jap': lesson(
    2,
    3,
    ['multiplication', 'arithmetic'],
    'かけ算のあとに たす・ひく',
    'まとまりのほかにある分や、使った分を考える発展問題。'
  ),

  'word-share-jap': lesson(
    3,
    1,
    ['division'],
    '同じ数ずつ分ける',
    '分ける人数から、1人分の数を求める。あまりなし。'
  ),
  'word-group-count-jap': lesson(
    3,
    2,
    ['division'],
    'いくつ分になるかな',
    '1袋分の数から、できる袋の数を求める。あまりなし。'
  ),
  'word-remainder-jap': lesson(
    3,
    3,
    ['division', 'reasoning'],
    'あまりをどうする？',
    'いっぱいになる箱の数と、全部入れるのに必要な箱の数を使い分ける発展問題。'
  ),

  'word-times-jap': lesson(
    4,
    1,
    ['multiplication', 'measurement'],
    '何倍かした長さ',
    'もとの長さに整数をかけて、比べる長さを求める。'
  ),
  'word-times-factor-jap': lesson(
    4,
    2,
    ['division', 'measurement'],
    '長さは何倍？',
    '比べる長さをもとの長さで割って、何倍かを求める。'
  ),
  'word-times-original-jap': lesson(
    4,
    3,
    ['division', 'measurement', 'reasoning'],
    'もとの長さと差',
    '何倍かした長さからもとの長さを逆算し、差を求める発展問題。'
  ),

  'word-decimal-scale-jap': lesson(
    5,
    1,
    ['decimals', 'measurement'],
    '小数の10倍と10分の1',
    '長さを10倍したり10等分したりして、小数点の位置を確かめる。'
  ),
  'word-equal-fractions-jap': lesson(
    5,
    1,
    ['fractions'],
    '大きさの等しい分数',
    '同じ量をもっと細かく分け、指定された分母に合う分子を求める。'
  ),
  'word-percent-hundred-jap': lesson(
    5,
    1,
    ['percent'],
    '100をもとにした割合',
    '100個のうち何個かを百分率で表す。'
  ),
  'word-percent-part-jap': lesson(
    5,
    2,
    ['percent'],
    '割合から個数を求める',
    '全体の個数に、小数に直した割合をかける。'
  ),
  'word-percent-rate-jap': lesson(
    5,
    2,
    ['percent'],
    '全体の何％？',
    '一部の個数を全体の個数で割り、百分率で表す。'
  ),
  'word-percent-whole-jap': lesson(
    5,
    3,
    ['percent', 'reasoning'],
    '割合から全体を逆算',
    '一部の個数と百分率から、もとにする量を求める発展問題。'
  ),
  'word-hourly-speed-jap': lesson(
    5,
    1,
    ['speed'],
    '1時間あたりの道のり',
    '道のりをかかった時間で割り、時速を求める。'
  ),
  'word-hourly-distance-jap': lesson(
    5,
    2,
    ['speed'],
    '時速から道のりを求める',
    '1時間あたりの道のりに、走った時間をかける。'
  ),
  'word-duration-jap': lesson(
    5,
    2,
    ['speed'],
    '道のりと時速から時間を求める',
    '道のりを1時間あたりの道のりで割る。'
  ),
  'word-box-volume-jap': lesson(
    5,
    1,
    ['geometry'],
    '直方体の体積',
    '1段の積み木の数と段数から、直方体の体積を求める。',
    'geometry'
  ),
  'word-triangle-area-jap': lesson(
    5,
    2,
    ['geometry'],
    '三角形の面積',
    '底辺と高さをかけて2で割る。答えが整数になる問題。',
    'geometry'
  ),

  'word-simple-ratio-jap': lesson(
    6,
    1,
    ['ratio'],
    '比を簡単にする',
    '2つの数を同じ公約数で割り、最も簡単な整数の比にする。'
  ),
  'word-equal-ratio-jap': lesson(
    6,
    2,
    ['ratio'],
    '等しい比をつくる',
    '比の両方に同じ数をかけ、一方の量からもう一方を求める。'
  ),
  'word-ratio-share-jap': lesson(
    6,
    3,
    ['ratio', 'reasoning'],
    '合計を比で分ける',
    '比の和から1つ分を求め、指定された方の個数を計算する発展問題。'
  ),
  'word-proportion-intro-jap': lesson(
    6,
    1,
    ['ratio', 'measurement'],
    '枚数が何倍かになると',
    '同じ紙の枚数を整数倍したときの重さを求める。'
  ),
  'word-proportional-jap': lesson(
    6,
    2,
    ['ratio', 'measurement'],
    '比例する量',
    '同じ紙の枚数と重さの関係から、1枚分を使って別の枚数の重さを求める。'
  ),
  'word-inverse-jap': lesson(
    6,
    3,
    ['ratio', 'geometry'],
    '反比例する量',
    '面積が変わらない長方形で、たてを変えたときの横の長さを求める発展問題。'
  ),
  'word-radius-jap': lesson(
    6,
    1,
    ['geometry'],
    '直径と半径の復習',
    '円の面積を求める前に、直径から半径を求める。',
    'geometry'
  ),
  'word-range-jap': lesson(
    6,
    1,
    ['data'],
    '記録の範囲',
    '記録の中で最も大きい値と最も小さい値を見つけて、差を求める。',
    'data'
  ),
  'word-mode-jap': lesson(
    6,
    2,
    ['data'],
    '資料の代表値（最頻値）',
    'それぞれの値がいくつあるかを数え、最も多く現れる値を求める。',
    'data'
  ),
};

export type SchoolWordPattern = keyof typeof SCHOOL_WORD_PATTERNS;

export function isSchoolWordPattern(
  pattern: string
): pattern is SchoolWordPattern {
  return Object.prototype.hasOwnProperty.call(SCHOOL_WORD_PATTERNS, pattern);
}
