export type Operation =
  | 'addition'
  | 'subtraction'
  | 'multiplication'
  | 'division';

export type ProblemType =
  | 'basic'
  | 'fraction'
  | 'decimal'
  | 'mixed'
  | 'hissan'
  | 'hissan-div' // わり算筆算（日本式長除法）
  | 'missing'
  | 'word'
  | 'word-en' // 英語文章問題
  | 'singapore' // Singapore Math（ダイアグラム付き）
  | 'anzan' // 暗算のコツ（複数項の式）
  | 'number-tracing' // 数字なぞり書き（幼児向け）
  | 'care'; // 計算ミス対策（見本から自力へ進む固定レイアウト）

export type Grade = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type Language = 'ja' | 'en';

export type LayoutColumns = 1 | 2 | 3;
/** 1列・2列・3列の順の、A4用紙1枚に収まる行数。 */
export type PrintRows = readonly [number, number, number];
export type ProblemOrder = 'column' | 'row';

// 計算パターンの型をインポート
export type { CalculationPattern } from './calculation-patterns';
export {
  PATTERNS_BY_GRADE,
  PATTERN_LABELS,
  PATTERN_DESCRIPTIONS,
} from './calculation-patterns';
import type { CalculationPattern } from './calculation-patterns';

export interface BasicProblem {
  id: string;
  type: 'basic';
  operation: Operation;
  operand1: number | null;
  operand2: number | null;
  answer: number | null;
  carryOver?: boolean;
  remainder?: number;
  missingPosition?: 'operand1' | 'operand2' | 'answer';
  operands?: number[];
  operators?: Operation[];
}

export interface HissanProblem {
  id: string;
  type: 'hissan';
  operation: Operation;
  operand1: number;
  operand2: number;
  answer: number;
  showProcess?: boolean; // 計算過程を表示するか
  showCarry?: boolean; // 繰り上がり・繰り下がりを表示するか
  showPartialProducts?: boolean; // 部分積を表示するか（かけ算）
  remainder?: number; // 余り（わり算）
}

export interface FractionProblem {
  id: string;
  type: 'fraction';
  operation: Operation;
  numerator1: number;
  denominator1: number;
  numerator2?: number;
  denominator2?: number;
  answerNumerator: number;
  answerDenominator: number;
  simplified?: boolean; // 約分済みかどうか
}

export interface DecimalProblem {
  id: string;
  type: 'decimal';
  operation: Operation;
  operand1: number; // 12.5 など
  operand2: number; // 3.7 など
  answer: number;
  decimalPlaces: number; // 小数点以下の桁数
}

export interface MixedNumberProblem {
  id: string;
  type: 'mixed';
  operation: Operation;
  whole1: number;
  numerator1: number;
  denominator1: number;
  whole2?: number;
  numerator2?: number;
  denominator2?: number;
  answerWhole: number;
  answerNumerator: number;
  answerDenominator: number;
}

export interface MissingNumberProblem {
  id: string;
  type: 'missing';
  operation: Operation;
  operand1: number | null;
  operand2: number | null;
  answer: number | null;
  missingPosition: 'operand1' | 'operand2' | 'answer';
}

export type GardenFigure = { width: number; height: number } & (
  | { kind: 'corner-garden'; cutWidth: number; cutHeight: number }
  | { kind: 'crossing-paths' | 'garden-border'; pathWidth: number }
);

export type CubeSectionFigure =
  | { kind: 'level-slice'; edge: number; height: number }
  | { kind: 'corner-marks'; edge: number; distance: number }
  | { kind: 'diagonal-slice'; edge: number };

export type EntranceFigure =
  | { kind: 'bar-pair'; a: number; b: number; difference?: number }
  | { kind: 'work-table'; daysA: number; daysB: number }
  | { kind: 'notch'; width: number; height: number; top: number; right: number }
  | { kind: 'tower-grid'; rows: number[][] }
  | { kind: 'route-grid'; width: number; height: number; x: number; y: number }
  | { kind: 'weighing'; rows: [number, number, number | null][] };

export type WorksheetFigure =
  | EntranceFigure
  | { kind: 'polygon'; sides: 3 | 4 }
  | { kind: 'rectangle'; width: number; height: number }
  | { kind: 'split-angle'; total: 90 | 180; known: number }
  | { kind: 'circle'; radius: number }
  | GardenFigure
  | { kind: 'split-triangle'; left: number; right: number; midpoint: boolean }
  | { kind: 'trapezoid-diagonals'; top: number; bottom: number }
  | { kind: 'sector'; angle: number; highlight: 'area' | 'arc' | 'perimeter' }
  | CubeSectionFigure
  | { kind: 'cube-net'; first: number }
  | {
      kind: 'depth-graph';
      firstMinute: number;
      lastMinute: number;
      firstDepth: number;
      lastDepth: number;
    };

export interface WordProblem {
  figure?: WorksheetFigure;
  id: string;
  type: 'word';
  operation: Operation;
  problemText: string;
  answer: number | string;
  unit?: string;
  showCalculation?: boolean;
  isSymbolProblem?: boolean;
  solutionSteps?: string[];
  dataDisplay?: ({ kind: 'table' | 'bar' } | { kind: 'line'; step: number }) & {
    label: string;
    unit: string;
    entries: { label: string; value: number }[];
  };
}

export interface WordProblemEn {
  figure?: WorksheetFigure;
  id: string;
  type: 'word-en';
  operation: Operation;
  problemText: string; // 英語の問題文
  answer: number | string;
  unit?: string;
  category:
    | 'missing-number'
    | 'word-story'
    | 'comparison'
    | 'bar-model'
    | 'number-bond'
    | 'multi-step';
  showCalculation?: boolean;
  /** 解答表示時に示す解き方（受験文章題の英語版など） */
  solutionSteps?: string[];
  language: 'en';
}

// Singapore Math ダイアグラム型
export interface BarModelPartWholeDiagram {
  diagramType: 'bar-model';
  variant: 'part-whole';
  totalValue: number;
  totalLabel?: string;
  segments: Array<{ value: number; label?: string }>;
  /** 'total' で全体を隠す、数値でそのインデックスのセグメントを隠す */
  hidden: 'total' | number;
}

export interface BarModelComparisonDiagram {
  diagramType: 'bar-model';
  variant: 'comparison';
  bars: Array<{ value: number; label: string }>;
  differenceValue: number;
  /** どの値を隠すか: 'difference' または barのインデックス */
  hidden: 'difference' | number;
}

export type BarModelDiagram =
  | BarModelPartWholeDiagram
  | BarModelComparisonDiagram;

export interface NumberBondDiagram {
  diagramType: 'number-bond';
  whole: number;
  parts: number[];
  /** 'whole' で全体を隠す、数値でそのインデックスのpartを隠す */
  hidden: 'whole' | number;
}

export interface ComparisonDiagram {
  diagramType: 'comparison';
  bars: Array<{ label: string; value: number }>;
  differenceValue: number;
  multiplicative?: boolean;
  multiplier?: number;
  /** どの値を隠すか: 'difference' または barのインデックス */
  hidden: 'difference' | number;
}

/**
 * 線分図のラベル。`hidden` のラベルは問題用紙で `?` に、解答用紙で `text` になる。
 */
export interface UnitBarLabel {
  text: string;
  hidden?: boolean;
}

/** 線分図の1区間。長さは図の中の値の単位で持ち、`unit` は同じ長さのユニット。 */
export interface UnitBarPart {
  value: number;
  label?: UnitBarLabel;
  /** 'shaded' は使った・あげた部分、'dashed' は増える前のまだない部分 */
  style?: 'plain' | 'shaded' | 'dashed';
}

export interface UnitBarRow {
  /** 行の左に書く名前（人物名など） */
  name?: string;
  /** 行の始まりの位置（値の単位）。前の行の残りの部分の下にそろえるときに使う */
  offset?: number;
  parts: UnitBarPart[];
}

/** 1つの行の上か下に付ける括弧。from と to は値の単位の位置 */
export interface UnitBarBracket {
  row: number;
  side: 'above' | 'below';
  from: number;
  to: number;
  label: UnitBarLabel;
}

/** 複数の行をまとめる右側の括弧（「合わせて」など） */
export interface UnitBarSideBrace {
  fromRow: number;
  toRow: number;
  label: UnitBarLabel;
}

/**
 * 同じ長さのユニットで表す線分図。倍・比・分数・やりとり・変化の前後を描く。
 */
export interface UnitBarDiagram {
  diagramType: 'unit-bar';
  rows: UnitBarRow[];
  brackets?: UnitBarBracket[];
  sideBraces?: UnitBarSideBrace[];
}

/**
 * 10のわくの1枠（2段×5マス）。左上から横に詰めて、●・○の順に並べる。
 */
export interface TenFrame {
  /** はじめからある●の数 */
  filled: number;
  /** たす数として●の後ろに並べる○の数 */
  added?: number;
  /** ひく数として●の後ろから×で消す数 */
  crossed?: number;
}

/**
 * 10のわく（Ten Frame）。1年生の数の合成・分解と、10をつくるたし算・ひき算に使う。
 * - total: ●と○を合わせた数（数える・たす）
 * - missing: 10にするのに足りない数。解答用紙で空いたマスに赤い●を描く
 * - remaining: ×で消したあとに残る●の数（ひく）
 */
export interface TenFrameDiagram {
  diagramType: 'ten-frame';
  frames: TenFrame[];
  ask: 'total' | 'missing' | 'remaining';
}

/** 位取りの円ばんの1つの位 */
export interface PlaceValueColumn {
  /** 位の大きさ（100、10、1、0.1 など） */
  place: number;
  /** はじめからある●の数 */
  filled: number;
  /** たす数として●の後ろに並べる○の数 */
  added?: number;
  /** ひく数として●の後ろから×で消す数 */
  crossed?: number;
  /** 1つ下の位の10こに替えた円ばんの数（●には数えず、点線の○で描く） */
  traded?: number;
}

/**
 * 位取りの円ばん（Place Value Discs）。左から大きい位の順に並べる。
 * - total: ●と○を合わせた数（読む・たす）
 * - remaining: ×で消したあとに残る数（ひく）
 */
export interface PlaceValueDiagram {
  diagramType: 'place-value';
  columns: PlaceValueColumn[];
  ask: 'total' | 'remaining';
}

/**
 * 面積図（Area Model）。かける数・かけられる数を位ごとに分けた長方形。
 * - total: マスは空欄にし、解答用紙で部分の積を赤字で書く。答えは全体の積
 * - part: 1つのマスだけを `?` にし、ほかの部分の積は示す
 */
export interface AreaModelDiagram {
  diagramType: 'area-model';
  /** 上に書く、横の辺を分けた数 */
  columns: number[];
  /** 左に書く、縦の辺を分けた数 */
  rows: number[];
  ask: 'total' | { row: number; column: number };
}

/** 数直線の印。`hidden` は答え（`?`）、`blank` は自分で書き込む途中の数 */
export interface NumberLineMark {
  value: number;
  hidden?: boolean;
  blank?: boolean;
}

/**
 * 数直線（Number Line）。値は誤差を出さないよう、divisor で割る前の整数で持つ。
 * scale があれば等しい目もりの数直線、なければ目もりのない数直線（Open Number Line）。
 */
export interface NumberLineDiagram {
  diagramType: 'number-line';
  /** 目もりは start から step おきに count 区間。labelEvery ごとに数を書く */
  scale?: {
    start: number;
    step: number;
    count: number;
    labelEvery: number;
  };
  /** 値を割る数。10なら小数第1位、分数なら分母（省略時は1） */
  divisor?: number;
  /** 分数で表すか（省略時は整数・小数） */
  fraction?: boolean;
  marks: NumberLineMark[];
  /** とぶ動き。前のとびの終わりから次が始まる */
  jumps?: { from: number; to: number }[];
}

export type SingaporeDiagram =
  | BarModelDiagram
  | NumberBondDiagram
  | ComparisonDiagram
  | UnitBarDiagram
  | TenFrameDiagram
  | PlaceValueDiagram
  | AreaModelDiagram
  | NumberLineDiagram;

export interface SingaporeProblem {
  id: string;
  type: 'singapore';
  operation: Operation;
  problemText: string;
  answer: number | string;
  unit?: string;
  category:
    | 'bar-model'
    | 'number-bond'
    | 'ten-frame'
    | 'place-value'
    | 'area-model'
    | 'number-line'
    | 'comparison'
    | 'multi-step'
    | 'fraction-set'
    | 'decimal'
    | 'ratio'
    | 'percentage'
    | 'rate'
    | 'volume'
    | 'algebra'
    | 'ratio-advanced'
    | 'circle'
    | 'data-analysis';
  diagram?: SingaporeDiagram;
  showCalculation?: boolean;
  language: 'en' | 'ja';
}

export interface NumberTracingProblem {
  id: string;
  type: 'number-tracing';
  operation: 'addition'; // placeholder（なぞり書きには演算なし）
  digit: number; // 0-9
  traceCount: number;
  practiceCount: number;
}

export type CareStep = 'example' | 'guided' | 'correct' | 'solo' | 'check';

export interface CareMistake {
  answer: number;
  reason: string;
}

export interface CareProblem {
  id: string;
  type: 'care';
  grade: Grade;
  step: CareStep;
  operation: 'addition' | 'subtraction';
  operand1: number;
  operand2: number;
  answer: number;
  /** よくあるミスの手順で計算した誤答 */
  mistakes: CareMistake[];
  /** まちがい直しの問題で示す誤答 */
  shownMistake?: CareMistake;
  /** 検算の用紙。basic は3つの方法、nines は九去法を扱う */
  checking?: 'basic' | 'nines';
  /** 検算の用紙で、1つずつ練習する方法 */
  checkMethod?: 'estimate' | 'ones' | 'another' | 'nines';
}

/** かけ算・わり算の検算の用紙 */
export interface FactorCheckProblem {
  id: string;
  type: 'care';
  grade: Grade;
  step: CareStep;
  checking: 'mult' | 'mult-nines' | 'div';
  operation: 'multiplication' | 'division';
  operand1: number;
  operand2: number;
  answer: number;
  /** かけ算では0 */
  remainder: number;
  /** 用紙に示す誤答。正しい答えを示す問題では省く */
  shown?: { answer: number; remainder: number; reason: string };
  checkMethod?:
    | 'estimate'
    | 'ones'
    | 'parts'
    | 'remainder'
    | 'restore'
    | 'nines';
}

/** 小数・分数のミス対策で扱う単元 */
export type DecFracTopic =
  | 'dec-mult'
  | 'dec-div'
  | 'frac-add-sub'
  | 'frac-mult-div';

/** 分数。whole があれば帯分数 */
export interface Fraction {
  n: number;
  d: number;
  whole?: number;
}

/** 小数は表記どおりの文字列（"3.12"）、分数は Fraction */
export type DecFracAnswer = string | Fraction;

/** 5・6年の小数・分数のミス対策 */
export interface DecFracProblem {
  id: string;
  type: 'care';
  grade: Grade;
  step: CareStep;
  topic: DecFracTopic;
  operation: 'addition' | 'subtraction' | 'multiplication' | 'division';
  /** 出題の種類（0を書き足す、あまりを出す など） */
  variant: string;
  left: DecFracAnswer;
  right: DecFracAnswer;
  answer: DecFracAnswer;
  /** 小数のわり算で、商を整数で止めたときのあまり */
  remainder?: string;
  /** まちがい直しで示す誤答 */
  shownMistake?: { answer: DecFracAnswer; remainder?: string; reason: string };
}

/** 解き方を選ぶ用紙で、いちばん楽な解き方 */
export type StrategyWay =
  | 'round-add'
  | 'round-sub'
  | 'count-up'
  | 'half'
  | 'quarter'
  | 'near-hundred'
  | 'written';

/** 筆算とくふうから、楽な解き方を選ぶ用紙 */
export interface StrategyProblem {
  id: string;
  type: 'care';
  grade: Grade;
  step: CareStep;
  strategy: 'add-sub' | 'mult';
  operation: 'addition' | 'subtraction' | 'multiplication';
  operand1: number;
  operand2: number;
  answer: number;
  way: StrategyWay;
}

export type Problem =
  | BasicProblem
  | FractionProblem
  | DecimalProblem
  | MixedNumberProblem
  | HissanProblem
  | MissingNumberProblem
  | WordProblem
  | WordProblemEn
  | SingaporeProblem
  | NumberTracingProblem
  | CareProblem
  | FactorCheckProblem
  | StrategyProblem
  | DecFracProblem;

export interface WorksheetSettings {
  graphSeed?: number;
  schoolPractice?: import('../config/school-practice').SchoolPractice;
  grade: Grade;
  problemType: ProblemType;
  operation: Operation;
  calculationPattern?: CalculationPattern;
  problemCount: number;
  layoutColumns: LayoutColumns;
  problemOrder?: ProblemOrder;
  showEquationLine?: boolean;
  title?: string;
  studentName?: string;
  date?: string;
}

export interface WorksheetData {
  settings: WorksheetSettings;
  problems: Problem[];
  generatedAt: Date;
}
