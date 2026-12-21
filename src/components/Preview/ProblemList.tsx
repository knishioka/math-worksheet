import React, { useCallback, useState } from 'react';
import type {
  Problem,
  LayoutColumns,
  FractionProblem,
  DecimalProblem,
  MixedNumberProblem,
  BasicProblem,
  WordProblem,
  WordProblemEn,
  SingaporeProblem,
  HissanProblem,
  WorksheetSettings,
} from '../../types';
import { MathDecimal, MathMixedNumber } from '../Math/MathExpression';
import { MissingNumberBox } from '../Math/MissingNumberBox';
import { HissanDivisionJapanese } from '../Math/HissanDivisionJapanese';
import {
  calculateMissingOperand1,
  calculateMissingOperand2,
  calculateMissingAnswer,
} from '../../lib/utils/missing-number-calculator';
import { WordProblemEnComponent } from '../Math/WordProblemEn';
import { SingaporeProblemComponent } from '../Math/SingaporeProblemComponent';
import { EquationLine } from '../Math/EquationLine';
import { DataDisplay } from '../Math/DataDisplay';
import { WorksheetFigure } from '../Math/WorksheetFigure';
import { isEntranceExamPattern } from '../../config/entrance-exam-patterns';
import { getPatternLanguage } from '../../config/pattern-categories';
import {
  ENGLISH_STORY_UNITS,
  isEnglishUnitPattern,
} from '../../lib/generators/templates/en-word-story';
import { WORD_TOPICS } from '../../config/word-topics';
import { PATTERN_LABELS } from '../../types';
import { AnswerCheckingSheet, CheckingItem } from '../Math/AnswerChecking';
import {
  FactorCheckingItem,
  FactorCheckingSheet,
} from '../Math/FactorChecking';
import { CalculationCareSheet, CareItem } from '../Math/CalculationCare';
import { StrategyItem, StrategySheet } from '../Math/StrategyChoice';
import { DecFracCareSheet, DecFracItem } from '../Math/DecFracCare';
import { NumberTracingRow } from '../Math/NumberTracingRow';
import type {
  CareProblem,
  DecFracProblem,
  FactorCheckProblem,
  NumberTracingProblem,
  StrategyProblem,
} from '../../types';
import { getPrintTemplate } from '../../config/print-templates';
import {
  NUMBER_TRACING_CELL_HEIGHT_PX,
  NUMBER_TRACING_COL_GAP_PX,
  NUMBER_TRACING_ROW_GAP_PX,
} from '../../config/number-tracing-layout';
import {
  getEffectiveProblemType,
  supportsEquationLine,
} from '../../lib/utils/problem-type-detector';
import { estimateA4Fit } from '../../lib/utils/print-validator';
import { useA4SheetOverflow } from './useA4SheetOverflow';
import { buildPreviewTitle } from '../../lib/utils/previewTitle';
import { isAddSubMixedPattern } from '../../config/problem-patterns';
import { isWordCheck } from '../../config/level-checks';
import { arrangeProblems } from '../../lib/utils/problem-layout';
import {
  emptyA4ContainerStyle,
  getA4ContainerStyle,
  a4WarningContainerStyle,
  a4WarningIconRowStyle,
  a4WarningTitleStyle,
  a4WarningMessageStyle,
  headerBorderStyle,
  headerGridStyle,
  headerTextStyle,
  headerCenterTextStyle,
  headerRightTextStyle,
  getUnderlineStyle,
  problemNumberStyle,
  problemItemStyle,
  problemTextStyle,
  wordProblemTextStyle,
  wordProblemAnswerUnderlineStyle,
  answerDisplayStyle,
  answerUnderlineStyle,
  fractionContainerStyle,
  fractionNumeratorStyle,
  fractionDenominatorStyle,
  fractionAnswerNumeratorStyle,
  wordEnNumberStyle,
  symbolProblemAnswerRowStyle,
  solutionAnswerStyle,
  wordProblemAnswerLabelStyle,
  wordProblemAnswerRowStyle,
  hissanContainerStyle,
  hissanCellStyle,
  hissanAnswerBoxStyle,
  getHissanLineStyle,
  hissanRowStyle,
  SPACING,
} from '../../config/styles';

const multiOperandSymbols: Record<string, string> = {
  addition: '+',
  subtraction: '−',
  multiplication: '×',
  division: '÷',
};

interface ProblemListProps {
  problems: Problem[];
  layoutColumns: LayoutColumns;
  showAnswers?: boolean;
  settings: WorksheetSettings;
  printMode?: boolean;
}

export const ProblemList = React.forwardRef<HTMLDivElement, ProblemListProps>(
  (
    {
      problems,
      layoutColumns,
      showAnswers = false,
      settings,
      printMode = false,
    },
    ref
  ) => {
    // 実測ベースのA4超過検出（プレビュー表示時のみ）
    // useState ベースの callback ref を使うことで、要素のマウント時に
    // 再レンダーが走り、フック内の effect が確実に再実行される
    const [sheetElement, setSheetElement] = useState<HTMLDivElement | null>(
      null
    );
    const setSheetRef = useCallback(
      (node: HTMLDivElement | null): void => {
        setSheetElement(node);
        if (typeof ref === 'function') {
          ref(node);
        } else if (ref) {
          ref.current = node;
        }
      },
      [ref]
    );
    const measuredOverflow = useA4SheetOverflow(
      sheetElement,
      !printMode && problems.length > 0,
      `${problems.map((problem) => problem.id).join(',')}:${layoutColumns}:${showAnswers}:${settings.showEquationLine}:${settings.problemOrder}`
    );

    if (problems.length === 0) {
      return (
        <div className="flex justify-center py-8 bg-gray-100">
          <div
            className="bg-white flex items-center justify-center"
            style={emptyA4ContainerStyle}
          >
            <div className="text-center text-gray-500">
              設定を確認して「問題を生成」ボタンをクリックしてください
            </div>
          </div>
        </div>
      );
    }

    const gridCols = {
      1: 'grid-cols-1',
      2: 'grid-cols-2',
      3: 'grid-cols-3',
    }[layoutColumns];

    const reorderedProblems = arrangeProblems(
      problems,
      layoutColumns,
      settings.problemOrder
    );

    const pattern = settings.calculationPattern;
    const englishPattern = pattern && getPatternLanguage(pattern) === 'en';
    const english = englishPattern || settings.problemType === 'word-en';
    const englishTitle = isEnglishUnitPattern(pattern)
      ? WORD_TOPICS[ENGLISH_STORY_UNITS[pattern]].en
      : pattern && pattern !== 'word-en'
        ? PATTERN_LABELS[pattern]
        : 'Mixed Word Problems';
    const previewTitle = english
      ? `Grade ${settings.grade} · ${englishTitle}`
      : buildPreviewTitle({
          settings,
          labels:
            pattern && isWordCheck(pattern)
              ? { patternLabels: { [pattern]: '文章題のレベルチェック' } }
              : undefined,
          format: { gradeFirst: true, wrapGradeInParentheses: false },
        });

    // 実効的な問題タイプを取得（わり算筆算の場合は 'hissan-div'、暗算は 'anzan' になる）
    const effectiveProblemType = getEffectiveProblemType(
      settings.problemType,
      settings.calculationPattern
    );

    // 動的余白の計算（印刷プレビューと同じロジック）
    // A4サイズオーバーフロー判定
    // テンプレートから gap を取得
    const template = getPrintTemplate(effectiveProblemType);
    const showEquationLine =
      settings.showEquationLine === true &&
      supportsEquationLine(effectiveProblemType);
    const a4FitResult = estimateA4Fit(
      problems.length,
      layoutColumns,
      effectiveProblemType,
      showEquationLine
    );
    // 受験の文章題では、最終行にも途中式を書けるように各行に余白を配る。
    const gridGapStyle: React.CSSProperties = {
      display: 'grid',
      // 印刷用 iframe で Tailwind の grid-cols-* 読み込みが遅れても、
      // プレビューと同じ列数を維持する。
      gridTemplateColumns: `repeat(${layoutColumns}, minmax(0, 1fr))`,
      rowGap: template.layout.rowGap,
      columnGap: template.layout.colGap,
      ...(a4FitResult.fits && {
        alignContent: isEntranceExamPattern(settings.calculationPattern)
          ? 'stretch'
          : 'space-between',
        flex: 1,
      }),
    };

    // 推定（estimateA4Fit）と実測（useA4SheetOverflow）のどちらかが
    // 超過を検出したら警告を表示する。実測は問題文の折り返しなど
    // 推定で捉えられない変動を拾うため、実測結果を優先して表示する。
    const isMeasuredOverflow = measuredOverflow?.isOverflow ?? false;
    const showOverflowWarning = !a4FitResult.fits || isMeasuredOverflow;

    // 印刷モードの場合は外側のラッパーを省略
    const content = (
      <>
        {/* A4オーバーフロー警告 */}
        {!printMode && showOverflowWarning && (
          <div style={a4WarningContainerStyle}>
            <div style={a4WarningIconRowStyle}>
              <span style={{ fontSize: '20px' }}>⚠️</span>
              <div>
                <div style={a4WarningTitleStyle}>A4サイズを超えています</div>
                <div style={a4WarningMessageStyle}>
                  {isMeasuredOverflow &&
                  (measuredOverflow?.horizontalOverflowMm ||
                    measuredOverflow?.hasClippedProblems)
                    ? '問題が用紙の幅、または隣の列にはみ出しています。'
                    : isMeasuredOverflow && measuredOverflow
                      ? `実測高さ: ${measuredOverflow.heightMm.toFixed(0)}mm（A4: 297mm）— このまま印刷すると2ページ目にはみ出します。`
                      : `推定高さ: ${a4FitResult.estimatedHeight.toFixed(0)}mm（A4: ${a4FitResult.a4Height}mm）`}
                  <br />
                  縦にはみ出す場合は問題数を減らしてください。横にはみ出す場合は列数を減らしてください。
                </div>
              </div>
            </div>
          </div>
        )}

        {/* A4用紙風のコンテナ */}
        <div
          ref={setSheetRef}
          data-a4-sheet
          lang={english ? 'en' : undefined}
          className="bg-white"
          style={getA4ContainerStyle(
            '15mm 15mm 7.5mm',
            printMode,
            showOverflowWarning && !printMode
          )}
        >
          {/* ヘッダー */}
          <div style={headerBorderStyle}>
            <div style={headerGridStyle}>
              <div style={headerTextStyle}>
                {english ? 'Name: ' : '名前：'}
                <span style={getUnderlineStyle('128px')}></span>
              </div>
              <div style={headerCenterTextStyle}>
                {previewTitle}
                {settings.schoolPractice &&
                  ` · ${{ first: 'A', second: 'B', pair: 'AB', check: 'C', visual: 'V' }[settings.schoolPractice.mode]}-${settings.schoolPractice.round}`}
              </div>
              <div style={headerRightTextStyle}>
                {english ? 'Score: ' : '点数：'}
                <span style={getUnderlineStyle('64px')}></span>
                {!english && '点'}
              </div>
            </div>
          </div>

          {effectiveProblemType === 'number-tracing' ? (
            <NumberTracingGrid problems={problems} />
          ) : problems[0] && isDecFrac(problems[0]) ? (
            <DecFracCareSheet
              problems={problems.filter(isDecFrac)}
              showAnswers={showAnswers}
            />
          ) : problems[0] && isStrategy(problems[0]) ? (
            <StrategySheet
              problems={problems.filter(isStrategy)}
              showAnswers={showAnswers}
            />
          ) : problems[0]?.type === 'care' && 'remainder' in problems[0] ? (
            <FactorCheckingSheet
              problems={problems.filter(isFactorCheck)}
              showAnswers={showAnswers}
            />
          ) : problems[0] && isCare(problems[0]) && problems[0].checking ? (
            <AnswerCheckingSheet
              problems={problems.filter(isCare)}
              showAnswers={showAnswers}
            />
          ) : effectiveProblemType === 'care' ? (
            <CalculationCareSheet
              problems={problems.filter(isCare)}
              showAnswers={showAnswers}
            />
          ) : (
            <div data-problem-grid className={gridCols} style={gridGapStyle}>
              {reorderedProblems.map((entry, index) => {
                if (!entry) {
                  // 空のセルを配置（レイアウトを保つため）
                  return <div key={`empty-${index}`} className="avoid-break" />;
                }

                const { problem, number } = entry;

                return (
                  <div
                    key={problem.id}
                    className="avoid-break"
                    data-problem-number={number}
                  >
                    <ProblemItem
                      problem={problem}
                      number={number}
                      showAnswer={showAnswers}
                      showRegrouping={isAddSubMixedPattern(pattern)}
                      showEquationLine={showEquationLine}
                      compact={layoutColumns === 3}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </>
    );

    // 印刷モードの場合は直接コンテンツを返す、プレビューモードの場合は外側のラッパーで囲む
    if (printMode) {
      return content;
    }

    return (
      <div className="flex flex-col items-center py-5 bg-stone-100">
        {content}
      </div>
    );
  }
);

ProblemList.displayName = 'ProblemList';

/**
 * 数字なぞり書き専用のレイアウト
 * 0〜4 を左、5〜9 を右に配置し、各セルを大きく表示する
 */
const NumberTracingGrid: React.FC<{ problems: Problem[] }> = ({ problems }) => {
  // digit ごとに 1 つだけ採用（重複や count > 10 を防ぐ）
  const byDigit = new Map<number, NumberTracingProblem>();
  for (const p of problems) {
    if (p.type !== 'number-tracing') continue;
    const tp = p as NumberTracingProblem;
    if (!byDigit.has(tp.digit)) {
      byDigit.set(tp.digit, tp);
    }
  }
  const left: NumberTracingProblem[] = [];
  const right: NumberTracingProblem[] = [];
  for (let d = 0; d <= 4; d++) {
    const p = byDigit.get(d);
    if (p) left.push(p);
  }
  for (let d = 5; d <= 9; d++) {
    const p = byDigit.get(d);
    if (p) right.push(p);
  }

  // レイアウト定数はテンプレート定義と共有し、A4判定との乖離を防ぐ
  const cellHeight = NUMBER_TRACING_CELL_HEIGHT_PX;
  const traceCount = 2;
  const practiceCount = 1;
  // 1問あたり2行構成にして余白を活用（4マス追加で練習量を倍増）
  const extraPracticeCount = 4;

  const renderColumn = (items: NumberTracingProblem[]): React.ReactElement => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        rowGap: NUMBER_TRACING_ROW_GAP_PX,
        flex: 1,
        minWidth: 0,
      }}
    >
      {items.map((p) => (
        <div key={p.id} className="avoid-break">
          <NumberTracingRow
            digit={p.digit}
            traceCount={Math.min(p.traceCount, traceCount)}
            practiceCount={Math.min(p.practiceCount, practiceCount)}
            cellHeight={cellHeight}
            extraPracticeCount={extraPracticeCount}
          />
        </div>
      ))}
    </div>
  );

  return (
    <div
      data-problem-grid
      style={{
        display: 'flex',
        flexDirection: 'row',
        columnGap: NUMBER_TRACING_COL_GAP_PX,
        flex: 1,
        alignItems: 'stretch',
        justifyContent: 'space-between',
      }}
    >
      {renderColumn(left)}
      {renderColumn(right)}
    </div>
  );
};

/** 筆算の答え行（記入欄または解答表示） */
const HissanAnswerRow: React.FC<{
  answerWidth: number;
  answerDigits: string[];
  showAnswer: boolean;
}> = ({ answerWidth, answerDigits, showAnswer }) => (
  <div style={hissanRowStyle}>
    {showAnswer ? (
      <>
        {Array(Math.max(answerWidth - answerDigits.length, 0))
          .fill('')
          .concat(answerDigits)
          .map((d, i) => (
            <span
              key={i}
              style={{
                ...hissanCellStyle,
                ...answerDisplayStyle,
              }}
            >
              {d === '' ? '\u00A0' : d}
            </span>
          ))}
      </>
    ) : (
      <>
        {Array(answerWidth)
          .fill(0)
          .map((_, i) => (
            <span key={i} style={hissanAnswerBoxStyle} />
          ))}
      </>
    )}
  </div>
);

/** 多桁乗算の部分積行 */
const PartialProductRows: React.FC<{
  operand1: number;
  digits1Length: number;
  multiplierDigits: number[];
  lineBoxCount: number;
  showAnswer: boolean;
}> = ({
  operand1,
  digits1Length,
  multiplierDigits,
  lineBoxCount,
  showAnswer,
}) => {
  const partialWidth = digits1Length + 1;

  return (
    <>
      {multiplierDigits.map((digit, idx) => {
        const productDigits = (operand1 * digit).toString().split('');
        const paddedProductDigits = Array(
          Math.max(partialWidth - productDigits.length, 0)
        )
          .fill('')
          .concat(productDigits);
        const rightPad = idx;
        return (
          <div
            key={`partial-${idx}`}
            data-hissan-partial-row
            data-place-index={idx}
            style={hissanRowStyle}
          >
            {showAnswer
              ? paddedProductDigits.map((digitText, i) => (
                  <span
                    key={`pp-answer-${i}`}
                    data-hissan-cell="partial-answer"
                    style={{ ...hissanCellStyle, ...answerDisplayStyle }}
                  >
                    {digitText === '' ? '\u00A0' : digitText}
                  </span>
                ))
              : Array(partialWidth)
                  .fill(0)
                  .map((_, i) => (
                    <span
                      key={`pp-box-${i}`}
                      data-hissan-cell="partial-box"
                      style={hissanAnswerBoxStyle}
                    />
                  ))}
            {Array(Math.max(rightPad, 0))
              .fill('')
              .map((_, i) => (
                <span
                  key={`rpad-${i}`}
                  data-hissan-cell="pad-right"
                  style={hissanCellStyle}
                >
                  {'\u00A0'}
                </span>
              ))}
          </div>
        );
      })}
      <div style={getHissanLineStyle(lineBoxCount - 1)} />
    </>
  );
};

interface ProblemItemProps {
  problem: Problem;
  showRegrouping?: boolean;
  number: number;
  showAnswer?: boolean;
  showEquationLine?: boolean;
  /** 3列のように列幅が狭いときに図を列幅に合わせて描く */
  compact?: boolean;
}

const isDecFrac = (problem: Problem): problem is DecFracProblem =>
  problem.type === 'care' && 'topic' in problem;
const isFactorCheck = (problem: Problem): problem is FactorCheckProblem =>
  problem.type === 'care' && 'checking' in problem && 'remainder' in problem;
const isStrategy = (problem: Problem): problem is StrategyProblem =>
  problem.type === 'care' && 'way' in problem;
const isCare = (problem: Problem): problem is CareProblem =>
  problem.type === 'care' &&
  !('remainder' in problem) &&
  !('way' in problem) &&
  !('topic' in problem);

export function ProblemItem({
  problem,
  showRegrouping = false,
  number,
  showAnswer = false,
  showEquationLine = false,
  compact = false,
}: ProblemItemProps): React.ReactElement {
  const operationSymbol = {
    addition: '+',
    subtraction: '−',
    multiplication: '×',
    division: '÷',
  }[problem.operation];

  if (isDecFrac(problem)) {
    return (
      <DecFracItem problem={problem} number={number} showAnswer={showAnswer} />
    );
  }
  if (isStrategy(problem)) {
    return (
      <StrategyItem problem={problem} number={number} showAnswer={showAnswer} />
    );
  }
  if (isFactorCheck(problem)) {
    return (
      <FactorCheckingItem
        problem={problem}
        number={number}
        showAnswer={showAnswer}
      />
    );
  }
  if (isCare(problem)) {
    const Item = problem.checking ? CheckingItem : CareItem;
    return <Item problem={problem} number={number} showAnswer={showAnswer} />;
  }

  // 分数問題の場合
  if (problem.type === 'fraction') {
    const fractionProblem = problem as FractionProblem;
    const hasSecondFraction =
      fractionProblem.numerator2 !== undefined &&
      fractionProblem.denominator2 !== undefined;
    return (
      <div className="problem-text" style={problemItemStyle}>
        <div style={problemNumberStyle}>({number})</div>
        <div style={problemTextStyle}>
          {/* 分子1 */}
          <span style={fractionContainerStyle}>
            <span style={fractionNumeratorStyle}>
              {fractionProblem.numerator1}
            </span>
            <span style={fractionDenominatorStyle}>
              {fractionProblem.denominator1}
            </span>
          </span>
          {/* 二項演算の場合のみ演算子と2つ目の分数を表示する。約分は単項問題。 */}
          {hasSecondFraction && (
            <>
              {' ' + operationSymbol + ' '}
              {fractionProblem.denominator2 === 1 ? (
                <span>{fractionProblem.numerator2}</span>
              ) : (
                <span style={fractionContainerStyle}>
                  <span style={fractionNumeratorStyle}>
                    {fractionProblem.numerator2}
                  </span>
                  <span style={fractionDenominatorStyle}>
                    {fractionProblem.denominator2}
                  </span>
                </span>
              )}
            </>
          )}
          {' = '}
          {/* 答え */}
          {showAnswer ? (
            <span
              style={{
                ...answerDisplayStyle,
                ...fractionContainerStyle,
              }}
            >
              <span style={fractionAnswerNumeratorStyle}>
                {fractionProblem.answerNumerator}
              </span>
              <span style={fractionDenominatorStyle}>
                {fractionProblem.answerDenominator}
              </span>
            </span>
          ) : (
            <span style={answerUnderlineStyle} />
          )}
        </div>
      </div>
    );
  }

  // 小数問題の場合
  if (problem.type === 'decimal') {
    const decimalProblem = problem as DecimalProblem;
    return (
      <div className="problem-text space-y-1">
        <div className="text-xs text-gray-600">({number})</div>
        <div className="flex items-baseline space-x-2">
          <MathDecimal value={decimalProblem.operand1} />
          <span className="font-mono text-lg">{operationSymbol}</span>
          <MathDecimal value={decimalProblem.operand2} />
          <span className="font-mono text-lg">=</span>
          {showAnswer ? (
            <MathDecimal
              value={decimalProblem.answer}
              className="text-red-600 font-bold"
            />
          ) : (
            <span
              className="inline-block w-16 border-b border-black mx-1 align-bottom"
              style={{ height: '1.5rem' }}
            />
          )}
        </div>
      </div>
    );
  }

  // 帯分数問題の場合
  if (problem.type === 'mixed') {
    const mixedProblem = problem as MixedNumberProblem;
    return (
      <div className="problem-text space-y-1">
        <div className="text-xs text-gray-600">({number})</div>
        <div className="flex items-center space-x-2">
          <MathMixedNumber
            whole={mixedProblem.whole1}
            numerator={mixedProblem.numerator1}
            denominator={mixedProblem.denominator1}
          />
          <span className="font-mono text-lg">{operationSymbol}</span>
          {mixedProblem.whole2 !== undefined &&
            mixedProblem.numerator2 !== undefined &&
            mixedProblem.denominator2 !== undefined && (
              <MathMixedNumber
                whole={mixedProblem.whole2}
                numerator={mixedProblem.numerator2}
                denominator={mixedProblem.denominator2}
              />
            )}
          <span className="font-mono text-lg">=</span>
          {showAnswer ? (
            <MathMixedNumber
              whole={mixedProblem.answerWhole}
              numerator={mixedProblem.answerNumerator}
              denominator={mixedProblem.answerDenominator}
              className="text-red-600 font-bold"
            />
          ) : (
            <span
              className="inline-block w-16 border-b border-black mx-1 align-bottom"
              style={{ height: '1.5rem' }}
            />
          )}
        </div>
      </div>
    );
  }

  // 文章問題の場合
  if (problem.type === 'word') {
    const wordProblem = problem as WordProblem;
    const isCountingProblem = !!wordProblem.isSymbolProblem;
    const hasSolution = showAnswer && !!wordProblem.solutionSteps?.length;
    return (
      <div
        className="problem-text"
        style={
          hasSolution
            ? { marginBottom: SPACING.margin.medium }
            : problemItemStyle
        }
      >
        <div style={problemNumberStyle}>({number})</div>
        {isCountingProblem ? (
          <div>
            {wordProblem.problemText.split('\n').map((line, i) => (
              <div
                key={i}
                style={{
                  fontSize: '20px',
                  letterSpacing: '3px',
                  lineHeight: '1.2',
                }}
              >
                {line}
              </div>
            ))}
          </div>
        ) : (
          <div style={{ ...wordProblemTextStyle, whiteSpace: 'pre-line' }}>
            {wordProblem.problemText}
          </div>
        )}
        {wordProblem.figure && <WorksheetFigure figure={wordProblem.figure} />}
        {wordProblem.dataDisplay && (
          <DataDisplay data={wordProblem.dataDisplay} />
        )}
        {showAnswer && wordProblem.solutionSteps && (
          <ol
            aria-label="解き方"
            style={{
              ...wordProblemTextStyle,
              margin: '6px 0',
              paddingLeft: '1.5em',
              listStyleType: 'decimal',
              overflowWrap: 'anywhere',
            }}
          >
            {wordProblem.solutionSteps.map((step, index) => (
              <li key={index}>{step}</li>
            ))}
          </ol>
        )}
        {showEquationLine && !hasSolution && <EquationLine label="式:" />}
        <div
          style={
            hasSolution
              ? solutionAnswerStyle
              : isCountingProblem
                ? symbolProblemAnswerRowStyle
                : wordProblemAnswerRowStyle
          }
        >
          {showAnswer ? (
            <output aria-label="答え" style={answerDisplayStyle}>
              答え: {wordProblem.answer}
              {wordProblem.unit && wordProblem.unit}
            </output>
          ) : (
            <>
              <span style={wordProblemAnswerLabelStyle}>答え:</span>
              <span style={wordProblemAnswerUnderlineStyle} />
              {wordProblem.unit && (
                <span style={{ fontSize: '14px' }}>{wordProblem.unit}</span>
              )}
            </>
          )}
        </div>
      </div>
    );
  }

  // 英語文章問題の場合 - 問題番号を横並びに
  if (problem.type === 'word-en') {
    const wordProblemEn = problem as WordProblemEn;
    return (
      <div
        className="problem-item"
        style={{
          marginBottom:
            showAnswer && wordProblemEn.solutionSteps?.length
              ? SPACING.margin.medium
              : problemItemStyle.marginBottom,
          display: 'flex',
          gap: SPACING.gap.medium,
        }}
      >
        <div style={wordEnNumberStyle}>({number})</div>
        <div style={{ flex: 1 }}>
          <WordProblemEnComponent
            problem={wordProblemEn}
            showAnswer={showAnswer}
            showEquationLine={showEquationLine}
          />
        </div>
      </div>
    );
  }

  // Singapore Math問題の場合
  if (problem.type === 'singapore') {
    const sgProblem = problem as SingaporeProblem;
    return (
      <div
        className="problem-item"
        style={{
          ...problemItemStyle,
          display: 'flex',
          gap: SPACING.gap.medium,
        }}
      >
        <div style={wordEnNumberStyle}>({number})</div>
        <div style={{ flex: 1 }}>
          <SingaporeProblemComponent
            problem={sgProblem}
            showAnswer={showAnswer}
            showEquationLine={showEquationLine}
            compact={compact}
          />
        </div>
      </div>
    );
  }

  // 筆算問題の場合
  if (problem.type === 'hissan') {
    const hissanProblem = problem as HissanProblem;

    // わり算の場合は日本式長除法レイアウトを使用
    if (hissanProblem.operation === 'division') {
      return (
        <div className="problem-text" style={problemItemStyle}>
          <div style={problemNumberStyle}>({number})</div>
          <HissanDivisionJapanese
            dividend={hissanProblem.operand1}
            divisor={hissanProblem.operand2}
            quotient={hissanProblem.answer}
            remainder={hissanProblem.remainder}
            showAnswer={showAnswer}
          />
        </div>
      );
    }

    // その他の筆算（たし算、ひき算、かけ算）
    const operator = {
      addition: '+',
      subtraction: '−',
      multiplication: '×',
      division: '÷',
    }[hissanProblem.operation];

    const digits1 = hissanProblem.operand1.toString().split('');
    const digits2 = hissanProblem.operand2.toString().split('');
    const maxLength = Math.max(digits1.length, digits2.length);

    const paddedDigits1 = Array(maxLength - digits1.length)
      .fill('')
      .concat(digits1);
    const paddedDigits2 = Array(maxLength - digits2.length)
      .fill('')
      .concat(digits2);

    const answerDigits =
      showAnswer && hissanProblem.answer
        ? hissanProblem.answer.toString().split('')
        : [];

    // 答え行の桁数（かけ算は digits1+digits2、それ以外は maxLength+1）
    // 横線は答え行と同じ幅に揃える
    const answerWidth =
      hissanProblem.operation === 'multiplication'
        ? digits1.length + digits2.length
        : maxLength + 1;
    const showPartialProducts =
      hissanProblem.operation === 'multiplication' &&
      hissanProblem.showPartialProducts === true &&
      digits2.length >= 2;
    const multiplierDigits = showPartialProducts
      ? digits2.slice().reverse().map(Number)
      : [];

    return (
      <div className="problem-text" style={problemItemStyle}>
        <div style={problemNumberStyle}>({number})</div>
        <div style={hissanContainerStyle}>
          {/* 1つ目の数 */}
          <div style={hissanRowStyle}>
            {paddedDigits1.map((d, i) => (
              <span key={i} style={hissanCellStyle}>
                {d === '' ? '\u00A0' : d}
              </span>
            ))}
          </div>

          {/* 演算子と2つ目の数 */}
          <div style={hissanRowStyle}>
            {/* 演算子を数字の左に配置（digits2の長さに応じて左側にパディング） */}
            {Array(maxLength - digits2.length)
              .fill('')
              .map((_, i) => (
                <span key={`pad-${i}`} style={hissanCellStyle}>
                  {'\u00A0'}
                </span>
              ))}
            <span style={hissanCellStyle}>{operator}</span>
            {paddedDigits2.map((d, i) => (
              <span key={i} style={hissanCellStyle}>
                {d === '' ? '\u00A0' : d}
              </span>
            ))}
          </div>

          {/* 横線（答え行と同じ幅に揃える） */}
          <div style={getHissanLineStyle(answerWidth - 1)} />

          {/* 多桁乗算の部分積行（showPartialProducts が有効な問題のみ） */}
          {showPartialProducts && (
            <PartialProductRows
              operand1={hissanProblem.operand1}
              digits1Length={digits1.length}
              multiplierDigits={multiplierDigits}
              lineBoxCount={answerWidth}
              showAnswer={showAnswer}
            />
          )}

          {/* 答え */}
          <HissanAnswerRow
            answerWidth={answerWidth}
            answerDigits={answerDigits}
            showAnswer={showAnswer && !!hissanProblem.answer}
          />
        </div>
      </div>
    );
  }

  // 基本的な問題の場合（整数）
  const basicProblem = problem as BasicProblem;

  // 多項演算（3数以上）の場合
  if (basicProblem.operands && basicProblem.operators) {
    const gap = compact ? '' : ' ';
    const priority = basicProblem.operators.find(
      (op) => op === 'multiplication' || op === 'division'
    );
    return (
      <div className="problem-text" style={problemItemStyle}>
        <div style={problemNumberStyle}>
          ({number})
          {showAnswer && priority && (
            <span className="ml-2">
              先に{multiOperandSymbols[priority]}を計算
            </span>
          )}
        </div>
        <div style={problemTextStyle}>
          {basicProblem.operands.map((operand, idx) => (
            <React.Fragment key={idx}>
              {idx > 0 &&
                `${gap}${multiOperandSymbols[basicProblem.operators![idx - 1]]}${gap}`}
              {operand}
            </React.Fragment>
          ))}
          {' = '}
          {showAnswer && basicProblem.answer !== null ? (
            <span style={answerDisplayStyle}>{basicProblem.answer}</span>
          ) : (
            <span style={answerUnderlineStyle} />
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="problem-text" style={problemItemStyle}>
      <div style={problemNumberStyle}>
        ({number})
        {showAnswer && showRegrouping && basicProblem.carryOver && (
          <span className="ml-2">
            {basicProblem.operation === 'addition'
              ? 'くり上がり'
              : 'くり下がり'}
          </span>
        )}
      </div>
      <div style={problemTextStyle}>
        {/* operand1 */}
        {basicProblem.operand1 !== null ? (
          basicProblem.operand1
        ) : showAnswer ? (
          <span style={answerDisplayStyle}>
            {calculateMissingOperand1(basicProblem)}
          </span>
        ) : (
          <MissingNumberBox />
        )}
        {' ' + operationSymbol + ' '}
        {/* operand2 */}
        {basicProblem.operand2 !== null ? (
          basicProblem.operand2
        ) : showAnswer ? (
          <span style={answerDisplayStyle}>
            {calculateMissingOperand2(basicProblem)}
          </span>
        ) : (
          <MissingNumberBox />
        )}
        {' = '}
        {/* 答え */}
        {basicProblem.missingPosition === 'answer' ? (
          showAnswer ? (
            <span style={answerDisplayStyle}>
              {calculateMissingAnswer(basicProblem)}
            </span>
          ) : (
            <MissingNumberBox />
          )
        ) : basicProblem.missingPosition ? (
          // 虫食い算でoperand1またはoperand2が空白の場合、答えは常に表示
          <span style={{ fontFamily: 'monospace', fontSize: '18px' }}>
            {basicProblem.answer}
          </span>
        ) : showAnswer && basicProblem.answer !== null ? (
          <span style={answerDisplayStyle}>{basicProblem.answer}</span>
        ) : (
          <span style={answerUnderlineStyle} />
        )}
        {basicProblem.remainder !== undefined && (
          // 2行目の余白は詰める。mt-2 だと画面用の行高(1.8)で 1列8問/2列16問/3列24問が
          // A4をわずか(約2mm)に超え、プレビューに誤った警告が出る
          <div className="text-sm mt-1">
            あまり{' '}
            {showAnswer ? (
              <span style={answerDisplayStyle}>{basicProblem.remainder}</span>
            ) : (
              <span style={answerUnderlineStyle} />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
