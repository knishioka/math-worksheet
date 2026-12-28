import { ENTRANCE_EXAM_PATTERNS } from './entrance-exam-patterns';
import { SCHOOL_WORD_PATTERNS } from './school-word-patterns';
import { CALCULATION_CHECKS, WORD_CHECKS } from './level-checks';
import type { WordTopic } from './word-topics';

// 学習の片側だけが欠けないよう、追加教材の表示・配当・印刷種別を一元管理する。
interface SupplementalDefinition {
  label: string;
  description: string;
  grade: number;
  type: 'basic' | 'fraction' | 'word' | 'word-en' | 'care';
  category:
    | 'basic'
    | 'fraction'
    | 'word'
    | 'geometry'
    | 'data'
    | 'entrance'
    | 'care';
  difficulty: 1 | 2 | 3;
  topics?: readonly WordTopic[];
}

const subtraction = (n: number): SupplementalDefinition => ({
  label: `−${n}のひき算`,
  description: `${n}から${n + 9}までの数から${n}を引く。答えは0〜9（${n > 1 ? '繰り下がりを含む' : '1つ前の数'}）。`,
  grade: 1,
  type: 'basic',
  category: 'basic',
  difficulty: n === 1 ? 1 : 2,
});
const table = (n: number): SupplementalDefinition => ({
  label: `九九・${n}の段`,
  description: `${n}×1〜${n}×9を、重複なく一巡して練習する。`,
  grade: 2,
  type: 'basic',
  category: 'basic',
  difficulty: 1,
});

const care = (
  grade: 1 | 2 | 3 | 4,
  operation: 'たし算' | 'ひき算',
  focus: string
): SupplementalDefinition => ({
  label: `${grade === 1 ? '20までの' : `${grade}桁の`}${operation}・ミス対策`,
  description: `${focus}。見本→穴うめ→まちがい直し→自力→たしかめの順に進む。`,
  grade,
  type: 'care',
  category: 'care',
  difficulty: 2,
});

const checking = (
  grade: 3 | 4,
  label: string,
  focus: string,
  operations = 'たし算・ひき算'
): SupplementalDefinition => ({
  label,
  description: `${focus}。${operations}を、見本→練習→○✕の見分け→自力の順に進む。`,
  grade,
  type: 'care',
  category: 'care',
  difficulty: 3,
});

export const SUPPLEMENTAL_PATTERNS = {
  'care-add-grade1-jap': care(1, 'たし算', '8＋7を10のまとまりで考える'),
  'care-sub-grade1-jap': care(1, 'ひき算', '13−5を10からひいて考える'),
  'care-add-grade2-jap': care(2, 'たし算', 'くり上がりの1の忘れを防ぐ'),
  'care-sub-grade2-jap': care(2, 'ひき算', '52−27など、くり下がりのミスを防ぐ'),
  'care-add-grade3-jap': care(3, 'たし算', '続けてくり上がる計算のミスを防ぐ'),
  'care-sub-grade3-jap': care(
    3,
    'ひき算',
    '402−178など、0をまたぐくり下がりのミスを防ぐ'
  ),
  'care-add-grade4-jap': care(
    4,
    'たし算',
    '3年で学ぶ4桁の計算（4年は復習）。続けてくり上がる計算のミスを防ぐ'
  ),
  'care-sub-grade4-jap': care(
    4,
    'ひき算',
    '3年で学ぶ4桁の計算（4年は復習）。5003−1678など、0をまたぐくり下がりのミスを防ぐ'
  ),
  'checking-grade3-jap': checking(
    3,
    '検算マスター・3桁',
    'だいたい・一の位・ちがう道の3つで、答えのまちがいを見つける'
  ),
  'checking-grade4-jap': checking(
    4,
    '検算マスター・4桁',
    'だいたい・一の位・ちがう道の3つで、答えのまちがいを見つける'
  ),
  'checking-nines-grade4-jap': checking(
    4,
    '検算マスター・九去法',
    '各位の数をたして確かめる、学習指導要領解説にはない発展の方法'
  ),
  'checking-mult-grade3-jap': checking(
    3,
    '検算マスター・かけ算',
    'だいたい・一の位・位ごとに分けるかけ算で、2桁×2桁のまちがいを見つける',
    'かけ算'
  ),
  'checking-mult-nines-grade4-jap': checking(
    4,
    '検算・かけ算の九去法',
    '2桁×2桁を各位の数で確かめる、学習指導要領解説にはない発展の方法',
    'かけ算'
  ),
  'checking-div-grade4-jap': checking(
    4,
    '検算マスター・わり算',
    'だいたい・あまりの大きさ・「わる数×商＋あまり」で、3桁÷1桁のまちがいを見つける',
    'わり算'
  ),
  'care-dec-mult-grade5-jap': {
    label: '小数のかけ算・ミス対策',
    description:
      '2.4×1.3、0.3×0.2、2.5×1.4など。小数点の位置、0の書き足し、0を消す順番のミスを防ぐ。見本→穴うめ→まちがい直し→自力の順に進む。',
    grade: 5,
    type: 'care',
    category: 'care',
    difficulty: 2,
  },
  'care-dec-div-grade5-jap': {
    label: '小数のわり算・ミス対策',
    description:
      '8.4÷1.2、9.12÷2.4、7.3÷0.4（あまり）など。小数点の移し忘れ、商とあまりの小数点のミスを防ぐ。見本→穴うめ→まちがい直し→自力の順に進む。',
    grade: 5,
    type: 'care',
    category: 'care',
    difficulty: 2,
  },
  'care-frac-add-sub-grade5-jap': {
    label: '分数の＋−・ミス対策',
    description:
      '分母のちがう分数。分母どうしをたす、通分で分子にかけ忘れる、約分忘れのミスを防ぐ。見本→穴うめ→まちがい直し→自力の順に進む。',
    grade: 5,
    type: 'care',
    category: 'care',
    difficulty: 2,
  },
  'care-frac-mult-div-grade6-jap': {
    label: '分数の×÷・ミス対策',
    description:
      '逆数にし忘れる、わられる数を逆数にする、帯分数のままかける、約分忘れのミスを防ぐ。見本→穴うめ→まちがい直し→自力の順に進む。',
    grade: 6,
    type: 'care',
    category: 'care',
    difficulty: 2,
  },
  'strategy-add-sub-grade3-jap': {
    label: '解き方を選ぶ・＋−',
    description:
      '298＋147、500−178など。筆算とくふうをくらべ、切りのいい数を使う解き方と、筆算が楽な問題を見分ける。見本→くふう→選ぶ→自力の順に進む。',
    grade: 3,
    type: 'care',
    category: 'care',
    difficulty: 3,
  },
  'strategy-mult-grade4-jap': {
    label: '解き方を選ぶ・×',
    description:
      '25×36、99×14など。×5・×25・100に近い数のくふうと、筆算が楽な2桁×2桁を見分ける。見本→くふう→選ぶ→自力の順に進む。',
    grade: 4,
    type: 'care',
    category: 'care',
    difficulty: 3,
  },
  ...ENTRANCE_EXAM_PATTERNS,
  ...SCHOOL_WORD_PATTERNS,
  ...CALCULATION_CHECKS,
  ...WORD_CHECKS,
  'number-rounding-jap': {
    label: 'がい数（四捨五入）',
    description: '十の位・百の位までのがい数に直す。',
    grade: 4,
    type: 'word',
    category: 'basic',
    difficulty: 2,
  },
  'number-gcd-jap': {
    label: '最大公約数',
    description: '共通する約数のうち、いちばん大きい数を求める。',
    grade: 5,
    type: 'word',
    category: 'basic',
    difficulty: 2,
  },
  'number-lcm-jap': {
    label: '最小公倍数',
    description: '共通する倍数のうち、いちばん小さい正の数を求める。',
    grade: 5,
    type: 'word',
    category: 'basic',
    difficulty: 2,
  },
  'frac-mult-int': {
    label: '分数×整数',
    description: '分数を整数倍する。分数同士のかけ算の前に練習。',
    grade: 6,
    type: 'fraction',
    category: 'fraction',
    difficulty: 1,
  },
  'frac-div-int': {
    label: '分数÷整数',
    description: '分数を等しく分ける。分数同士のわり算の前に練習。',
    grade: 6,
    type: 'fraction',
    category: 'fraction',
    difficulty: 1,
  },
  'data-combinations-jap': {
    topics: ['counting'],
    label: '場合の数（組み合わせ）',
    description: '2つの種類から1つずつ選ぶ組み合わせを、順序よく調べる。',
    grade: 6,
    type: 'word',
    category: 'data',
    difficulty: 2,
  },
  'data-bar-chart-jap': {
    label: '棒グラフを読もう',
    description: '目盛りと棒の長さから人数の差を読み取る。',
    grade: 3,
    type: 'word',
    category: 'data',
    difficulty: 2,
  },
  'data-change-jap': {
    label: '表から変化を読もう',
    description: '時刻ごとの気温の表から、変化の大きさを読み取る。',
    grade: 4,
    type: 'word',
    category: 'data',
    difficulty: 2,
  },
  'data-line-graph-jap': {
    label: '折れ線グラフを読もう',
    description: '水の深さを目盛りから読み、差や変化の大きい時間を調べる。',
    grade: 4,
    type: 'word',
    category: 'data',
    difficulty: 2,
  },
  'sub-minus-one': subtraction(1),
  'sub-minus-two': subtraction(2),
  'sub-minus-three': subtraction(3),
  'sub-minus-four': subtraction(4),
  'sub-minus-five': subtraction(5),
  'sub-minus-six': subtraction(6),
  'sub-minus-seven': subtraction(7),
  'sub-minus-eight': subtraction(8),
  'sub-minus-nine': subtraction(9),
  'sub-counting-back': {
    label: 'かずをもどろう（−1ずつ）',
    description: '10から0まで、1つずつ前の数を考える。',
    grade: 1,
    type: 'basic',
    category: 'basic',
    difficulty: 1,
  },
  'sub-take-10': {
    label: '10をひく計算',
    description: '15−10など、十のまとまりを取り去る。',
    grade: 1,
    type: 'basic',
    category: 'basic',
    difficulty: 1,
  },
  'sub-single-digit-mixed': {
    label: 'ひき算（繰り下がり混在）',
    description: '10までのひき算と、繰り下がりのあるひき算を半分ずつ練習。',
    grade: 1,
    type: 'basic',
    category: 'basic',
    difficulty: 3,
  },
  'add-sub-zero': {
    label: '0のたし算・ひき算',
    description: '0を足す・0を引く・同じ数を引く計算を確かめる。',
    grade: 1,
    type: 'basic',
    category: 'basic',
    difficulty: 1,
  },
  'add-tens': {
    label: '何十のたし算',
    description: '30＋20など、10のまとまりで考える。答えは100まで。',
    grade: 1,
    type: 'basic',
    category: 'basic',
    difficulty: 2,
  },
  'sub-tens': {
    label: '何十のひき算',
    description: '50−20、100−30など、10のまとまりで考える。',
    grade: 1,
    type: 'basic',
    category: 'basic',
    difficulty: 2,
  },
  'add-double-single': {
    label: '2桁＋1桁（繰り上がりなし）',
    description: '25＋3など、20より大きい数に1桁の数を足す。',
    grade: 1,
    type: 'basic',
    category: 'basic',
    difficulty: 2,
  },
  'sub-double-single': {
    label: '2桁−1桁（繰り下がりなし）',
    description: '28−3など、20より大きい数から1桁の数を引く。',
    grade: 1,
    type: 'basic',
    category: 'basic',
    difficulty: 2,
  },
  'add-double-single-carry': {
    label: '2桁＋1桁（繰り上がりあり）',
    description:
      '28＋5など、何十をつくって足す。答えは100まで。2年生につながるチャレンジ。',
    grade: 1,
    type: 'basic',
    category: 'basic',
    difficulty: 3,
  },
  'sub-double-single-borrow': {
    label: '2桁−1桁（繰り下がりあり）',
    description:
      '32−5など、十のまとまりを1つくずして引く。2年生につながるチャレンジ。',
    grade: 1,
    type: 'basic',
    category: 'basic',
    difficulty: 3,
  },
  'add-sub-double-single-mixed': {
    label: '2桁と1桁のたし算・ひき算ミックス',
    description:
      '100までの計算。繰り上がり・繰り下がりのあり・なしを混ぜて練習するチャレンジ。',
    grade: 1,
    type: 'basic',
    category: 'basic',
    difficulty: 3,
  },
  'mult-table-one': table(1),
  'mult-table-two': table(2),
  'mult-table-three': table(3),
  'mult-table-four': table(4),
  'mult-table-five': table(5),
  'mult-table-six': table(6),
  'mult-table-seven': table(7),
  'mult-table-eight': table(8),
  'mult-table-nine': table(9),
  'sub-hundreds-simple': {
    label: '100単位のひき算',
    description: '700−300など、100をひとまとまりとして引く。',
    grade: 2,
    type: 'basic',
    category: 'basic',
    difficulty: 1,
  },
  'div-single-missing': {
    label: 'わり算の虫食い算',
    description: '□÷3＝4、12÷□＝4から、かけ算との関係を考える。',
    grade: 3,
    type: 'basic',
    category: 'basic',
    difficulty: 3,
  },
  'div-remainder-intro': {
    label: 'はじめてのあまり',
    description: '14÷3など、九九の範囲の商とあまりを求める。',
    grade: 3,
    type: 'word',
    category: 'basic',
    difficulty: 2,
  },
  'frac-same-add': {
    label: '同じ分母のたし算',
    description: '1/5＋2/5など、分母を変えずに分子を足す（答えは1まで）。',
    grade: 3,
    type: 'fraction',
    category: 'fraction',
    difficulty: 1,
  },
  'frac-same-sub': {
    label: '同じ分母のひき算',
    description: '3/5−1/5など、分母を変えずに分子を引く。',
    grade: 3,
    type: 'fraction',
    category: 'fraction',
    difficulty: 1,
  },
  'frac-different-add': {
    label: '異なる分母のたし算',
    description: '通分して足し、答えを約分する。',
    grade: 5,
    type: 'fraction',
    category: 'fraction',
    difficulty: 2,
  },
  'frac-different-sub': {
    label: '異なる分母のひき算',
    description: '通分して引き、答えを約分する。',
    grade: 5,
    type: 'fraction',
    category: 'fraction',
    difficulty: 2,
  },
  'word-add-sub-jap': {
    topics: ['arithmetic'],
    label: 'あわせて・のこり・ちがい',
    description: '短い日本語の文章から、たし算かひき算かを考える。',
    grade: 1,
    type: 'word',
    category: 'word',
    difficulty: 3,
  },
  'geometry-shapes-jap': {
    label: 'かたちをしらべよう',
    description: '三角形と四角形を、辺や頂点の数から見分ける。',
    grade: 2,
    type: 'word',
    category: 'geometry',
    difficulty: 1,
  },
  'geometry-perimeter-jap': {
    label: 'まわりの長さ',
    description: '正方形と長方形の辺の長さを足して求める。',
    grade: 3,
    type: 'word',
    category: 'geometry',
    difficulty: 2,
  },
  'geometry-rectangle-area-jap': {
    label: '長方形・正方形の面積',
    description: '1cm²をもとに、たて×よこで面積を求める。',
    grade: 4,
    type: 'word',
    category: 'geometry',
    difficulty: 1,
  },
  'geometry-angle-jap': {
    label: '角の大きさ',
    description: '直角90°・一直線180°をもとに、残りの角を求める。',
    grade: 4,
    type: 'word',
    category: 'geometry',
    difficulty: 2,
  },
  'geometry-circle-jap': {
    label: '円の面積',
    description: '半径から円の面積を求める。円周率は3.14。',
    grade: 6,
    type: 'word',
    category: 'geometry',
    difficulty: 2,
  },
  'data-count-jap': {
    label: 'かずをくらべよう',
    description: '2種類のものの数を読み、どちらが多いかを考える。',
    grade: 1,
    type: 'word',
    category: 'data',
    difficulty: 1,
  },
  'data-table-jap': {
    label: '人数を整理して読もう',
    description: '3つの組の人数から、合計や差を読み取る。',
    grade: 2,
    type: 'word',
    category: 'data',
    difficulty: 2,
  },
  'data-average-jap': {
    label: '平均を求めよう',
    description: '4日間の記録の合計を、日数で割って平均を求める。',
    grade: 5,
    type: 'word',
    category: 'data',
    difficulty: 2,
  },
  'data-median-jap': {
    label: '資料の代表値（中央値）',
    description: '5つの記録を小さい順に並べ、真ん中の値を求める。',
    grade: 6,
    type: 'word',
    category: 'data',
    difficulty: 2,
  },
} satisfies Record<string, SupplementalDefinition>;

export type SupplementalPattern = keyof typeof SUPPLEMENTAL_PATTERNS;
export function isSupplementalPattern(
  pattern: string
): pattern is SupplementalPattern {
  return Object.prototype.hasOwnProperty.call(SUPPLEMENTAL_PATTERNS, pattern);
}
export function supplementalPatternsForGrade(
  grade: number
): SupplementalPattern[] {
  return (Object.keys(SUPPLEMENTAL_PATTERNS) as SupplementalPattern[]).filter(
    (pattern) => SUPPLEMENTAL_PATTERNS[pattern].grade === grade
  );
}
export const SUPPLEMENTAL_LABELS = Object.fromEntries(
  Object.entries(SUPPLEMENTAL_PATTERNS).map(([id, item]) => [id, item.label])
) as Record<SupplementalPattern, string>;
export const SUPPLEMENTAL_DESCRIPTIONS = Object.fromEntries(
  Object.entries(SUPPLEMENTAL_PATTERNS).map(([id, item]) => [
    id,
    item.description,
  ])
) as Record<SupplementalPattern, string>;
