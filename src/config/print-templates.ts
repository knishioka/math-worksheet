import {
  estimatePageLayout,
  A4_HEIGHT_MM,
} from '../components/Export/fitPageToA4';
import {
  NUMBER_TRACING_COL_GAP_PX,
  NUMBER_TRACING_MIN_PROBLEM_HEIGHT_PX,
  NUMBER_TRACING_ROW_GAP_PX,
} from './number-tracing-layout';
import type { ProblemType, LayoutColumns, Grade, PrintRows } from '../types';
import type { CalculationPattern } from '../types/calculation-patterns';
import { SUPPLEMENTAL_PATTERNS } from './supplemental-patterns';
import { SCHOOL_REVIEW_PATTERNS } from './problem-patterns';
import { ENTRANCE_EXAM_PATTERNS } from './entrance-exam-patterns';
import {
  ENGLISH_STORY_UNITS,
  isEnglishUnitPattern,
  type EnglishUnitPattern,
} from '../lib/generators/templates/en-word-story';

const LAYOUT_COLUMNS: LayoutColumns[] = [1, 2, 3];

const formatColumnLabel = (columns: LayoutColumns): string => `${columns}列`;

export const createPrintTemplate = <T extends ProblemType>(
  config: PrintTemplate & { type: T }
): PrintTemplate & { type: T } => {
  for (const column of LAYOUT_COLUMNS) {
    const recommended = config.recommendedCounts[column];
    const max = config.maxCounts[column];
    const threshold = config.fitsInA4.threshold[column];

    if (recommended > max) {
      throw new Error(
        `${config.displayName}: ${formatColumnLabel(column)}の推奨問題数（${recommended}問）は最大問題数（${max}問）以下にしてください。`
      );
    }

    if (recommended > threshold) {
      throw new Error(
        `${config.displayName}: ${formatColumnLabel(column)}の推奨問題数（${recommended}問）はA4閾値（${threshold}問）以下にしてください。`
      );
    }

    const layout = estimatePageLayout({
      problemCount: recommended,
      columns: column,
      template: config,
    });
    const totalHeight =
      layout.contentHeightMm + layout.topMarginMm + layout.bottomMarginMm;

    if (totalHeight > A4_HEIGHT_MM + 0.5) {
      throw new Error(
        `${config.displayName}: ${formatColumnLabel(column)}の推奨問題数（${recommended}問）はA4の高さを超えています（${totalHeight.toFixed(2)}mm > ${A4_HEIGHT_MM}mm）。`
      );
    }
  }

  return config;
};

/**
 * プリントテンプレート定義
 * 問題タイプごとに最適なレイアウト設定を提供
 */
export interface PrintTemplate {
  /** 問題タイプ */
  type: ProblemType;

  /** 表示名 */
  displayName: string;

  /** 説明 */
  description: string;

  /** レイアウト設定 */
  layout: {
    /** 行間隔（問題間の縦方向の間隔） */
    rowGap: string;
    /** 列間隔（列同士の横方向の間隔） */
    colGap: string;
    /** フォントサイズ */
    fontSize: string;
    /** 問題の高さ（最小値） */
    minProblemHeight: string;
  };

  /** 推奨問題数（列数ごと） */
  recommendedCounts: Record<LayoutColumns, number>;

  /** 最大問題数（列数ごと） */
  maxCounts: Record<LayoutColumns, number>;

  /** A4用紙1枚に収まるかの判定基準 */
  fitsInA4: {
    /** この問題数以下ならA4 1枚に収まる */
    threshold: Record<LayoutColumns, number>;
  };
}

/**
 * 問題タイプ別のプリントテンプレート定義
 */
export const PRINT_TEMPLATES = {
  // 基本計算（整数）
  basic: createPrintTemplate({
    type: 'basic',
    displayName: '基本計算',
    description: '整数の四則演算。標準的な問題間隔。',
    layout: {
      rowGap: '24px',
      colGap: '32px',
      fontSize: '18px',
      minProblemHeight: '40px',
    },
    recommendedCounts: {
      1: 10,
      2: 20,
      3: 30,
    },
    maxCounts: {
      1: 10,
      2: 20,
      3: 30,
    },
    fitsInA4: {
      threshold: {
        1: 10,
        2: 20,
        3: 30,
      },
    },
  }),

  // 分数
  fraction: createPrintTemplate({
    type: 'fraction',
    displayName: '分数',
    description:
      '分数の計算。分子・分母を縦に表示するため1問あたりの高さが大きく、' +
      '7行（1列7問/2列14問/3列21問）でA4に収まる想定。',
    layout: {
      rowGap: '24px',
      colGap: '32px',
      fontSize: '18px',
      minProblemHeight: '100px',
    },
    recommendedCounts: {
      1: 7,
      2: 14,
      3: 21,
    },
    maxCounts: {
      1: 7,
      2: 14,
      3: 21,
    },
    fitsInA4: {
      threshold: {
        1: 7,
        2: 14,
        3: 21,
      },
    },
  }),

  // 小数
  decimal: createPrintTemplate({
    type: 'decimal',
    displayName: '小数',
    description: '小数の計算。基本計算と同様の間隔。',
    layout: {
      rowGap: '24px',
      colGap: '32px',
      fontSize: '18px',
      minProblemHeight: '40px',
    },
    recommendedCounts: {
      1: 10,
      2: 20,
      3: 30,
    },
    maxCounts: {
      1: 10,
      2: 20,
      3: 30,
    },
    fitsInA4: {
      threshold: {
        1: 10,
        2: 20,
        3: 30,
      },
    },
  }),

  // 帯分数
  mixed: createPrintTemplate({
    type: 'mixed',
    displayName: '帯分数',
    description:
      '帯分数の計算。帯分数 + 分数の縦組みMathML表示のため1問あたりの高さが大きく、' +
      '7行（1列7問/2列14問/3列21問）でA4に収まる想定。',
    layout: {
      rowGap: '24px',
      colGap: '32px',
      fontSize: '18px',
      minProblemHeight: '100px',
    },
    recommendedCounts: {
      1: 7,
      2: 14,
      3: 21,
    },
    maxCounts: {
      1: 7,
      2: 14,
      3: 21,
    },
    fitsInA4: {
      threshold: {
        1: 7,
        2: 14,
        3: 21,
      },
    },
  }),

  // 筆算
  hissan: createPrintTemplate({
    type: 'hissan',
    displayName: '筆算',
    description:
      '筆算形式。3桁×2桁のかけ算など部分積を書く問題に合わせて最小高さを設定。' +
      '行間は広げすぎず alignContent:space-between で均等配分する。',
    layout: {
      rowGap: '32px',
      colGap: '32px',
      fontSize: '18px',
      minProblemHeight: '200px',
    },
    recommendedCounts: {
      1: 4,
      2: 8,
      3: 12,
    },
    maxCounts: {
      1: 4,
      2: 8,
      3: 12,
    },
    fitsInA4: {
      threshold: {
        1: 4,
        2: 8,
        3: 12,
      },
    },
  }),

  // わり算筆算（日本式長除法）
  'hissan-div': createPrintTemplate({
    type: 'hissan-div',
    displayName: 'わり算の筆算',
    description: '日本式わり算筆算（長除法）。計算過程を書くスペースを確保。',
    layout: {
      rowGap: '75px',
      colGap: '40px',
      fontSize: '18px',
      minProblemHeight: '160px',
    },
    recommendedCounts: {
      1: 4,
      2: 8,
      3: 12,
    },
    maxCounts: {
      1: 4,
      2: 8,
      3: 12,
    },
    fitsInA4: {
      threshold: {
        1: 4,
        2: 8,
        3: 12,
      },
    },
  }),

  // 虫食い算
  missing: createPrintTemplate({
    type: 'missing',
    displayName: '虫食い算',
    description: '虫食い算。36px角の記入欄を確保し、10行でA4に収める。',
    layout: {
      rowGap: '18px',
      colGap: '32px',
      fontSize: '18px',
      minProblemHeight: '80px',
    },
    recommendedCounts: {
      1: 10,
      2: 20,
      3: 30,
    },
    maxCounts: {
      1: 10,
      2: 20,
      3: 30,
    },
    fitsInA4: {
      threshold: {
        1: 10,
        2: 20,
        3: 30,
      },
    },
  }),

  // 文章問題
  word: createPrintTemplate({
    type: 'word',
    displayName: '文章問題',
    description: '文章問題。複数行表示のため大きなスペースが必要。',
    layout: {
      rowGap: '12px',
      colGap: '20px',
      fontSize: '12px',
      minProblemHeight: '100px',
    },
    recommendedCounts: {
      1: 8,
      2: 16,
      3: 24,
    },
    maxCounts: {
      1: 10,
      2: 20,
      3: 24,
    },
    fitsInA4: {
      threshold: {
        1: 8,
        2: 16,
        3: 24,
      },
    },
  }),

  // 英語文章問題
  'word-en': createPrintTemplate({
    type: 'word-en',
    displayName: 'English Word Problems',
    description:
      'Word problems for international school students. Ultra compact spacing for A4 fit.',
    layout: {
      rowGap: '2px',
      colGap: '16px',
      fontSize: '15px',
      minProblemHeight: '60px',
    },
    recommendedCounts: {
      1: 8,
      2: 16,
      3: 18,
    },
    maxCounts: {
      1: 10,
      2: 20,
      3: 18,
    },
    fitsInA4: {
      threshold: {
        1: 8,
        2: 16,
        3: 18,
      },
    },
  }),
  // Singapore Math（ダイアグラム付き）
  singapore: createPrintTemplate({
    type: 'singapore',
    displayName: 'Singapore Math',
    description:
      'Singapore Math with visual diagrams (bar models, number bonds). Larger spacing for diagrams.',
    layout: {
      rowGap: '8px',
      colGap: '20px',
      fontSize: '14px',
      minProblemHeight: '120px',
    },
    recommendedCounts: {
      1: 5,
      2: 8,
      3: 12,
    },
    maxCounts: {
      1: 6,
      2: 10,
      3: 12,
    },
    fitsInA4: {
      threshold: {
        1: 5,
        2: 8,
        3: 12,
      },
    },
  }),

  // 暗算のコツ（複数項の式）
  anzan: createPrintTemplate({
    type: 'anzan',
    displayName: '暗算のコツ',
    description:
      '複数項の暗算問題。式が長く2行になる場合があるため広めのスペースを確保。',
    layout: {
      rowGap: '24px',
      colGap: '32px',
      fontSize: '18px',
      minProblemHeight: '100px',
    },
    recommendedCounts: {
      1: 6,
      2: 12,
      3: 18,
    },
    maxCounts: {
      1: 8,
      2: 14,
      3: 21,
    },
    fitsInA4: {
      threshold: {
        1: 6,
        2: 12,
        3: 18,
      },
    },
  }),

  // 数字なぞり書き（幼児向け）
  // レイアウトは左右 2 分割固定（0〜4 を左、5〜9 を右）で、実際は 5 行のみ。
  // プレビューと同一の定数を共有し、A4判定ロジックとの乖離を抑える。
  'number-tracing': createPrintTemplate({
    type: 'number-tracing',
    displayName: '数字なぞり書き',
    description:
      '幼児向けの数字書き方練習。0〜4を左、5〜9を右に配置し、書き順付きお手本・なぞり書き・自由練習マスを表示。',
    layout: {
      rowGap: `${NUMBER_TRACING_ROW_GAP_PX}px`,
      colGap: `${NUMBER_TRACING_COL_GAP_PX}px`,
      fontSize: '14px',
      minProblemHeight: `${NUMBER_TRACING_MIN_PROBLEM_HEIGHT_PX}px`,
    },
    recommendedCounts: {
      1: 5,
      2: 5,
      3: 5,
    },
    maxCounts: {
      1: 5,
      2: 5,
      3: 5,
    },
    fitsInA4: {
      threshold: {
        1: 5,
        2: 5,
        3: 5,
      },
    },
  }),

  // 計算ミス対策。列数によらず、5段階・10問を1枚に固定する。
  care: createPrintTemplate({
    type: 'care',
    displayName: '計算ミス対策',
    description: '見本・穴うめ・まちがい直し・自力・たしかめの固定レイアウト。',
    layout: {
      rowGap: '6px',
      colGap: '12px',
      fontSize: '19px',
      minProblemHeight: '60px',
    },
    recommendedCounts: { 1: 10, 2: 10, 3: 10 },
    maxCounts: { 1: 10, 2: 10, 3: 10 },
    fitsInA4: { threshold: { 1: 10, 2: 10, 3: 10 } },
  }),
} satisfies Record<ProblemType, PrintTemplate>;

function countsFromRows([one, two, three]: PrintRows): Record<
  LayoutColumns,
  number
> {
  return { 1: one, 2: two * 2, 3: three * 3 };
}

/**
 * パターン固有の推奨問題数オーバーライド
 * テンプレートの minProblemHeight より実際のレンダリング高さが大きいパターン用
 */
export const PATTERN_COUNT_OVERRIDES: Partial<
  Record<
    CalculationPattern,
    {
      recommendedCounts: Record<LayoutColumns, number>;
      maxCounts: Record<LayoutColumns, number>;
    }
  >
> = {
  'complex-calc': {
    recommendedCounts: countsFromRows([6, 6, 4]),
    maxCounts: countsFromRows([6, 6, 4]),
  },
  ...Object.fromEntries(
    Object.entries(SUPPLEMENTAL_PATTERNS)
      .filter(([, definition]) => definition.type === 'word')
      .map(([pattern, definition]) => {
        const counts =
          definition.category === 'geometry'
            ? countsFromRows([4, 4, 3])
            : countsFromRows([6, 6, 4]);
        return [pattern, { recommendedCounts: counts, maxCounts: counts }];
      })
  ),
  // 式欄を付けた問題用紙と、解説付き解答の両方がA4に収まる行数。
  ...Object.fromEntries(
    Object.entries(ENTRANCE_EXAM_PATTERNS).map(([pattern, definition]) => {
      const counts = countsFromRows(definition.printRows);
      return [pattern, { recommendedCounts: counts, maxCounts: counts }];
    })
  ),
  // あまりのあるわり算は「あまり ___」の2行目が付くため、基本計算より
  // 1問あたりの高さが約2倍（実測96px）。1列9問・2列18問・3列27問で超過。
  'div-with-remainder': {
    recommendedCounts: { 1: 8, 2: 16, 3: 24 },
    maxCounts: { 1: 8, 2: 16, 3: 24 },
  },
  'data-bar-chart-jap': {
    recommendedCounts: { 1: 3, 2: 6, 3: 6 },
    maxCounts: { 1: 3, 2: 6, 3: 6 },
  },
  'data-line-graph-jap': {
    recommendedCounts: { 1: 4, 2: 6, 3: 8 },
    maxCounts: { 1: 4, 2: 8, 3: 12 },
  },
  'data-change-jap': {
    recommendedCounts: { 1: 4, 2: 8, 3: 9 },
    maxCounts: { 1: 4, 2: 8, 3: 9 },
  },
  'geometry-angle-jap': {
    recommendedCounts: { 1: 4, 2: 6, 3: 9 },
    maxCounts: { 1: 4, 2: 6, 3: 9 },
  },
  'add-counting': {
    recommendedCounts: { 1: 4, 2: 8, 3: 12 },
    maxCounts: { 1: 4, 2: 8, 3: 12 },
  },
  'counting-add': {
    recommendedCounts: { 1: 4, 2: 8, 3: 12 },
    maxCounts: { 1: 4, 2: 8, 3: 12 },
  },
  'counting-sub': {
    recommendedCounts: { 1: 4, 2: 8, 3: 12 },
    maxCounts: { 1: 4, 2: 8, 3: 12 },
  },
};

/**
 * 問題タイプに応じたテンプレートを取得
 * @param problemType 問題タイプ
 * @returns プリントテンプレート
 */
export function getPrintTemplate(problemType: ProblemType): PrintTemplate {
  return PRINT_TEMPLATES[problemType];
}

/**
 * レイアウト列ごとの推奨/最大/A4閾値をまとめた実効カウント。
 */
export interface EffectiveCounts {
  recommendedCounts: Record<LayoutColumns, number>;
  maxCounts: Record<LayoutColumns, number>;
  thresholds: Record<LayoutColumns, number>;
}

/**
 * 英語文章問題の高学年（4年生以上）向けカウント。
 *
 * grade>=4 では en-word-story が「advanced」な長文（長い名前・会場名・
 * 複数ステップの文）を使うため、2列/3列の狭いセルで3〜4行に折り返し、
 * 既定の16問/18問ではA4を高頻度で超過する（実測で2列53〜71%、3列60%）。
 * 行数を1〜2行ぶん減らして確実にA4へ収める。1列は8問で問題ないため据え置き。
 */
const WORD_EN_ADVANCED_COUNTS: EffectiveCounts = {
  recommendedCounts: { 1: 8, 2: 12, 3: 12 },
  maxCounts: { 1: 10, 2: 12, 3: 12 },
  thresholds: { 1: 8, 2: 12, 3: 12 },
};

/** 1列・2列・3列の問題数 */
type ColumnCounts = readonly [number, number, number];

function toColumnCounts([one, two, three]: ColumnCounts): Record<
  LayoutColumns,
  number
> {
  return { 1: one, 2: two, 3: three };
}

type SingaporeCountKind =
  | 'bar-model'
  | 'bar-model-jap'
  | 'number-bond'
  | 'ten-frame'
  | 'ten-frame-jap'
  | 'place-value'
  | 'area-model'
  | 'number-line';

/**
 * Singapore Math の図付き問題の問題数（1列・2列・3列）。
 * 図の高さが学年で変わるため、学年と式欄の有無ごとに実測した。5・6年の線分図は
 * 2段の図と括弧が多く、Number Bond は2年から3〜4つに分ける図が加わる。
 * 3列の線分図は文字が小さくならないよう列幅に合わせて描くため、図が少し高くなる。
 * 実測は scripts/check-singapore-layout.mjs で行う。
 */
const SINGAPORE_DIAGRAM_COUNTS: Record<
  SingaporeCountKind,
  (grade: Grade) => { plain: ColumnCounts; equation: ColumnCounts }
> = {
  'bar-model': (grade) =>
    grade >= 5
      ? { plain: [4, 8, 9], equation: [4, 6, 9] }
      : { plain: [6, 10, 12], equation: [5, 8, 12] },
  // 日本語版は文章に数をすべて書くため、1・2年と5・6年の3列で英語版より長くなる
  'bar-model-jap': (grade) =>
    grade <= 2
      ? { plain: [5, 8, 12], equation: [4, 8, 9] }
      : grade <= 4
        ? { plain: [6, 10, 12], equation: [5, 8, 12] }
        : { plain: [4, 8, 9], equation: [4, 6, 9] },
  // 1年生だけの教材。図が低いので3列では18問まで並べられる。
  // 日本語版は文章が2行になりやすく、2列（式欄なし）を少なくする
  'ten-frame': () => ({ plain: [7, 14, 18], equation: [6, 10, 15] }),
  'ten-frame-jap': () => ({ plain: [7, 12, 18], equation: [6, 10, 15] }),
  'place-value': () => ({ plain: [5, 10, 12], equation: [5, 8, 12] }),
  // 部分の積をたす計算を書けるよう、収まる数より少なくする
  'area-model': () => ({ plain: [5, 10, 12], equation: [5, 8, 12] }),
  'number-line': () => ({ plain: [6, 12, 15], equation: [5, 10, 12] }),
  // 日本語版も英語版と同じ数で収まる
  'number-bond': (grade) =>
    grade === 1
      ? { plain: [5, 10, 12], equation: [4, 8, 12] }
      : grade <= 4
        ? { plain: [5, 8, 12], equation: [4, 8, 9] }
        : { plain: [6, 10, 12], equation: [6, 10, 12] },
};

const SINGAPORE_COUNT_KINDS: Partial<
  Record<CalculationPattern, SingaporeCountKind>
> = {
  'singapore-bar-model': 'bar-model',
  'singapore-bar-model-jap': 'bar-model-jap',
  'singapore-number-bond': 'number-bond',
  'singapore-number-bond-jap': 'number-bond',
  'singapore-ten-frame': 'ten-frame',
  'singapore-ten-frame-jap': 'ten-frame-jap',
  'singapore-place-value': 'place-value',
  'singapore-place-value-jap': 'place-value',
  'singapore-area-model': 'area-model',
  'singapore-area-model-jap': 'area-model',
  'singapore-number-line': 'number-line',
  'singapore-number-line-jap': 'number-line',
};

function getSingaporeDiagramCounts(
  pattern: CalculationPattern | undefined,
  grade: Grade | undefined,
  showEquationLine: boolean
): EffectiveCounts | undefined {
  const kind = pattern && SINGAPORE_COUNT_KINDS[pattern];
  if (!kind) return undefined;
  const counts = SINGAPORE_DIAGRAM_COUNTS[kind](grade ?? 1);
  const maxCounts = toColumnCounts(
    showEquationLine ? counts.equation : counts.plain
  );
  // 推奨数は式欄があっても収まる数にそろえる
  const recommendedCounts = toColumnCounts(counts.equation);
  return { recommendedCounts, maxCounts, thresholds: maxCounts };
}

// 単元内の長い問題が各行に並んだ場合の実測行数。式の記入欄は1問につき約32px。
const storyRows = {
  short: { plain: [10, 8, 6], equation: [7, 6, 5] },
  medium: { plain: [9, 7, 5], equation: [7, 5, 4] },
  long: { plain: [8, 6, 4], equation: [6, 5, 3] },
  longest: { plain: [8, 5, 3], equation: [6, 4, 3] },
} as const satisfies Record<string, { plain: PrintRows; equation: PrintRows }>;

function storyLength(
  pattern: EnglishUnitPattern,
  grade: Grade | undefined
): keyof typeof storyRows {
  const lowerGrade = grade !== undefined && grade <= 3;
  switch (ENGLISH_STORY_UNITS[pattern]) {
    case 'patterns':
    case 'decimals':
    case 'time':
    case 'speed':
    case 'percent':
      return 'short';
    case 'money':
    case 'fractions':
      return lowerGrade ? 'short' : 'medium';
    case 'ratio':
    case 'data':
      return 'medium';
    case 'arithmetic':
      return grade === 1 ? 'short' : lowerGrade ? 'medium' : 'longest';
    case 'measurement':
      return lowerGrade ? 'short' : 'longest';
    case 'geometry':
      return grade === 3 ? 'short' : grade === 4 ? 'medium' : 'long';
    case 'multiplication':
    case 'reasoning':
    case 'division':
      return lowerGrade ? 'medium' : 'long';
  }
}

/**
 * 問題タイプ・パターン・学年に応じた実効カウントを取得する。
 *
 * パターン固有オーバーライド（PATTERN_COUNT_OVERRIDES）を基本としつつ、
 * 英語文章問題の高学年では長文に合わせて問題数を抑える。
 */
export function getEffectiveCounts(
  effectiveType: ProblemType,
  calculationPattern: CalculationPattern | undefined,
  grade: Grade | undefined,
  showEquationLine = false
): EffectiveCounts {
  const template = PRINT_TEMPLATES[effectiveType];
  const singapore = getSingaporeDiagramCounts(
    calculationPattern,
    grade,
    showEquationLine
  );
  // 図付きの Singapore Math は学年ごとに実測した上限を、そのまま警告の閾値にする
  if (singapore) return singapore;
  if (
    calculationPattern &&
    SCHOOL_REVIEW_PATTERNS.includes(calculationPattern)
  ) {
    // 式欄付きの3列は長い問題が折り返すため6行まで。
    const maxCounts = countsFromRows(showEquationLine ? [7, 7, 6] : [9, 9, 8]);
    const recommendedCounts = showEquationLine
      ? maxCounts
      : countsFromRows([8, 8, 8]);
    return { recommendedCounts, maxCounts, thresholds: maxCounts };
  }
  const override = calculationPattern
    ? PATTERN_COUNT_OVERRIDES[calculationPattern]
    : undefined;

  // パターン固有の上限は実測ベースなので、タイプ共通の調整より優先する。
  // A4閾値も上限に合わせて下げ、「2ページに分かれる」警告と上限を一致させる。
  if (override) {
    return {
      recommendedCounts: override.recommendedCounts,
      maxCounts: override.maxCounts,
      thresholds: {
        1: Math.min(template.fitsInA4.threshold[1], override.maxCounts[1]),
        2: Math.min(template.fitsInA4.threshold[2], override.maxCounts[2]),
        3: Math.min(template.fitsInA4.threshold[3], override.maxCounts[3]),
      },
    };
  }

  if (
    isEnglishUnitPattern(calculationPattern) ||
    (effectiveType === 'word-en' &&
      showEquationLine &&
      (!calculationPattern || calculationPattern === 'word-en'))
  ) {
    const length = isEnglishUnitPattern(calculationPattern)
      ? storyLength(calculationPattern, grade)
      : 'longest';
    const counts = countsFromRows(
      storyRows[length][showEquationLine ? 'equation' : 'plain']
    );
    return { recommendedCounts: counts, maxCounts: counts, thresholds: counts };
  }
  if (effectiveType === 'word-en' && grade !== undefined && grade >= 4) {
    return WORD_EN_ADVANCED_COUNTS;
  }

  return {
    recommendedCounts: template.recommendedCounts,
    maxCounts: template.maxCounts,
    thresholds: template.fitsInA4.threshold,
  };
}

/**
 * 問題配列から主要な問題タイプを判定
 * @param problems 問題配列
 * @returns 主要な問題タイプ
 */
export function detectPrimaryProblemType(
  problems: Array<{ type: ProblemType }>
): ProblemType {
  if (problems.length === 0) return 'basic';

  // 問題タイプの出現頻度をカウント
  const typeCounts: Partial<Record<ProblemType, number>> = {};
  problems.forEach((p) => {
    typeCounts[p.type] = (typeCounts[p.type] || 0) + 1;
  });

  // 最も多い問題タイプを返す
  let maxCount = 0;
  let primaryType: ProblemType = 'basic';
  (Object.keys(typeCounts) as ProblemType[]).forEach((type) => {
    const count = typeCounts[type] || 0;
    if (count > maxCount) {
      maxCount = count;
      primaryType = type;
    }
  });

  return primaryType;
}

/**
 * 問題数がA4用紙1枚に収まるかを判定
 * @param problemType 問題タイプ
 * @param layoutColumns 列数
 * @param problemCount 問題数
 * @returns A4 1枚に収まる場合true
 */
export function fitsInA4(
  problemType: ProblemType,
  layoutColumns: LayoutColumns,
  problemCount: number
): boolean {
  const template = getPrintTemplate(problemType);
  return problemCount <= template.fitsInA4.threshold[layoutColumns];
}
