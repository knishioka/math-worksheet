import React from 'react';
import type {
  LayoutColumns,
  ProblemType,
  CalculationPattern,
  Grade,
  ProblemOrder,
} from '../../types';
import {
  getPrintTemplate,
  getEffectiveCounts,
} from '../../config/print-templates';
import {
  isWordEnProblem,
  isWordProblem,
  getEffectiveProblemType,
  supportsEquationLine,
} from '../../lib/utils/problem-type-detector';

interface SettingsPanelProps {
  problemCount: number;
  layoutColumns: LayoutColumns;
  grade?: Grade;
  problemType?: ProblemType;
  calculationPattern?: CalculationPattern;
  showEquationLine?: boolean;
  problemOrder?: ProblemOrder;
  onProblemOrderChange?: (order: ProblemOrder) => void;
  stepNumber?: 2 | 3;
  onProblemCountChange: (count: number) => void;
  onLayoutColumnsChange: (columns: LayoutColumns) => void;
  onShowEquationLineChange: (show: boolean) => void;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  problemCount,
  layoutColumns,
  grade,
  problemType,
  calculationPattern,
  showEquationLine = false,
  problemOrder = 'column',
  onProblemOrderChange,
  stepNumber = 3,
  onProblemCountChange,
  onLayoutColumnsChange,
  onShowEquationLineChange,
}) => {
  // 問題タイプの判定
  const isWordEn =
    problemType === 'word-en' || isWordEnProblem(calculationPattern);
  const isWord = isWordProblem(problemType, calculationPattern);

  // 実効的な問題タイプを取得
  const effectiveProblemType = getEffectiveProblemType(
    problemType,
    calculationPattern
  );
  const template = getPrintTemplate(effectiveProblemType);
  const isAnzan = effectiveProblemType === 'anzan';
  const isNumberTracing = effectiveProblemType === 'number-tracing';
  const isCare = effectiveProblemType === 'care';
  const showEquationLineToggle = supportsEquationLine(effectiveProblemType);

  // 列数に応じた最大問題数と推奨問題数を取得
  // （パターン固有オーバーライド＋英語文章問題の高学年向け調整に対応）
  const effectiveCounts = getEffectiveCounts(
    effectiveProblemType,
    calculationPattern,
    grade,
    showEquationLine
  );
  const maxProblems = effectiveCounts.maxCounts[layoutColumns];
  const recommendedCount = effectiveCounts.recommendedCounts[layoutColumns];
  const twoColumnRecommendedCount = effectiveCounts.recommendedCounts[2];

  // 教材変更時は推奨問題数を適用し、列数変更時は選んだ問題数を上限内で保つ。
  // 初回マウントでは適用しない（URL から復元した問題数を上書きしてしまうため）。
  // 「初回かどうか」ではなく直前の組み合わせを覚えることで、StrictMode の
  // 再マウントでも値が変わっていなければ適用されない
  const lastRecommendationRef = React.useRef<{
    material: string;
    problemType: ProblemType;
  } | null>(null);
  React.useEffect(() => {
    const material = `${effectiveProblemType}:${calculationPattern}:${grade}`;
    const previous = lastRecommendationRef.current;
    lastRecommendationRef.current = {
      material,
      problemType: effectiveProblemType,
    };
    if (!previous) return;
    if (previous.material !== material) {
      const columns =
        previous.problemType !== effectiveProblemType &&
        (isWord || isWordEn || isAnzan)
          ? 2
          : layoutColumns;
      if (columns !== layoutColumns) onLayoutColumnsChange(columns);
      onProblemCountChange(
        columns === 2 ? twoColumnRecommendedCount : recommendedCount
      );
    } else if (problemCount > maxProblems) {
      onProblemCountChange(maxProblems);
    }
  }, [
    effectiveProblemType,
    calculationPattern,
    grade,
    layoutColumns,
    recommendedCount,
    twoColumnRecommendedCount,
    problemCount,
    maxProblems,
    onProblemCountChange,
    onLayoutColumnsChange,
    isWord,
    isWordEn,
    isAnzan,
  ]);

  // 列数に応じた問題数の選択肢を生成
  // 小さなステップ（2問または4問）で細かく選択可能にする
  const problemCountOptions = [];

  // ステップサイズの決定: 文章問題は2問、それ以外は問題数に応じて調整
  const getStepSize = (): number => {
    if (isWord || isWordEn) return 2; // 文章問題は2問ステップ
    if (recommendedCount >= 20) return 5; // 20問以上は5問ステップ
    if (recommendedCount >= 10) return 2; // 10-19問は2問ステップ
    return 1; // 10問未満は1問ステップ
  };

  const step = getStepSize();
  const minProblems = 1;

  const lessCount = Math.floor((recommendedCount * 0.75) / step) * step;
  const moreCount = Math.ceil((recommendedCount * 1.25) / step) * step;

  // 最小値から最大値まで、ステップごとに選択肢を生成
  problemCountOptions.push(1);
  for (let i = step; i <= maxProblems; i += step) {
    if (problemCountOptions.includes(i)) continue;
    problemCountOptions.push(i);
  }

  // 推奨問題数が選択肢に含まれていない場合は追加
  if (!problemCountOptions.includes(recommendedCount)) {
    problemCountOptions.push(recommendedCount);
    problemCountOptions.sort((a, b) => a - b);
  }

  // 最大値が選択肢に含まれていない場合は追加
  if (!problemCountOptions.includes(maxProblems)) {
    problemCountOptions.push(maxProblems);
  }
  if (
    problemCount > 0 &&
    problemCount <= maxProblems &&
    !problemCountOptions.includes(problemCount)
  ) {
    problemCountOptions.push(problemCount);
  }
  problemCountOptions.sort((a, b) => a - b);

  const showLessOption =
    lessCount >= minProblems && problemCountOptions.includes(lessCount);
  const showMoreOption =
    moreCount <= maxProblems && problemCountOptions.includes(moreCount);

  // なぞり書きと計算ミス対策はレイアウト・問題数固定なので設定UIを省略
  if (isNumberTracing || isCare) {
    return (
      <section aria-labelledby="print-settings-heading" className="space-y-4">
        <div>
          <p className="text-xs font-semibold tracking-wide text-teal-600">
            STEP {stepNumber}
          </p>
          <h3
            id="print-settings-heading"
            className="text-sm font-semibold text-slate-800"
          >
            プリントを整える
          </h3>
        </div>
        <div className="rounded-2xl border border-teal-100 bg-teal-50/80 p-4">
          <h4 className="mb-2 text-sm font-semibold text-teal-900">
            レイアウトと問題数
          </h4>
          <p className="text-sm text-slate-600 leading-relaxed">
            {isCare
              ? '見本・穴うめ・まちがい直し・自力・たしかめをA4一枚に並べた固定レイアウトです（見本を含めて10問）。解答表示では、よくある誤答とその原因も確認できます。'
              : '数字なぞり書きはA4一枚に0〜4を左、5〜9を右に配置した固定レイアウトです（10問）。'}
          </p>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="print-settings-heading" className="space-y-5">
      <div>
        <p className="text-xs font-semibold tracking-wide text-teal-600">
          STEP {stepNumber}
        </p>
        <h3
          id="print-settings-heading"
          className="text-sm font-semibold text-slate-800"
        >
          プリントを整える
        </h3>
      </div>
      {/* レイアウトを先に選択 */}
      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-700">
          レイアウト
        </label>
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            aria-pressed={layoutColumns === 1}
            onClick={() => onLayoutColumnsChange(1)}
            className={`rounded-2xl border px-4 py-2 text-sm font-semibold transition ${
              layoutColumns === 1
                ? 'border-teal-500 bg-teal-700/90 text-white shadow'
                : 'border-teal-200 bg-white/80 text-slate-600 hover:bg-teal-50'
            }`}
          >
            1列
          </button>
          <button
            type="button"
            aria-pressed={layoutColumns === 2}
            onClick={() => onLayoutColumnsChange(2)}
            className={`rounded-2xl border px-4 py-2 text-sm font-semibold transition ${
              layoutColumns === 2
                ? 'border-teal-500 bg-teal-700/90 text-white shadow'
                : 'border-teal-200 bg-white/80 text-slate-600 hover:bg-teal-50'
            }`}
          >
            2列
          </button>
          <button
            type="button"
            aria-pressed={layoutColumns === 3}
            onClick={() => onLayoutColumnsChange(3)}
            className={`rounded-2xl border px-4 py-2 text-sm font-semibold transition ${
              layoutColumns === 3
                ? 'border-teal-500 bg-teal-700/90 text-white shadow'
                : 'border-teal-200 bg-white/80 text-slate-600 hover:bg-teal-50'
            }`}
          >
            3列
          </button>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          印刷時のレイアウトを選択してください
        </p>
        <p className="mt-1 text-xs text-slate-500">
          ※ {layoutColumns}列の場合、最大{maxProblems}問まで入ります
        </p>
        {(isWord || isWordEn) && (
          <div className="mt-2 rounded-2xl border border-teal-100 bg-teal-50/70 p-3">
            <p className="mb-2 text-xs font-semibold text-teal-800">
              💡 {template.displayName}の推奨問題数 (A4用紙1枚に最適)
            </p>
            <div className="grid grid-cols-3 gap-1">
              {([1, 2, 3] as const).map((cols) => {
                const colRecommended = effectiveCounts.recommendedCounts[cols];
                const isCurrentLayout = layoutColumns === cols;
                const isSelected =
                  isCurrentLayout && problemCount === colRecommended;
                return (
                  <button
                    key={cols}
                    type="button"
                    onClick={() => {
                      onLayoutColumnsChange(cols);
                      onProblemCountChange(colRecommended);
                    }}
                    aria-pressed={isSelected}
                    className={`relative rounded-2xl border px-2 py-1 text-xs transition ${
                      isSelected
                        ? 'border-teal-500 bg-teal-700/90 text-white shadow'
                        : isCurrentLayout
                          ? 'border-teal-300 bg-teal-100/90 text-teal-700 ring-2 ring-teal-200 hover:bg-teal-200/80'
                          : 'border-teal-200 bg-white/80 text-teal-600 hover:bg-teal-50'
                    }`}
                  >
                    {cols}列: {colRecommended}問
                    {isCurrentLayout && (
                      <span className="absolute -top-1 -right-1 w-2 h-2 bg-blue-500 rounded-full"></span>
                    )}
                  </button>
                );
              })}
            </div>
            <p className="mt-1 text-xs text-teal-700">
              🎯 現在のレイアウト({layoutColumns}列)の推奨: {recommendedCount}問
            </p>
          </div>
        )}
      </div>

      {onProblemOrderChange && (
        <fieldset>
          <legend className="mb-2 text-sm font-semibold text-slate-700">
            問題の並び
          </legend>
          <div className="grid grid-cols-2 gap-2">
            {(['column', 'row'] as const).map((order) => (
              <label
                key={order}
                className={`cursor-pointer rounded-xl border p-3 text-sm ${problemOrder === order ? 'border-teal-500 bg-teal-50 text-teal-900' : 'border-slate-200 text-slate-600'}`}
              >
                <input
                  type="radio"
                  name="problem-order"
                  value={order}
                  checked={problemOrder === order}
                  onChange={() => onProblemOrderChange(order)}
                  className="mr-2 accent-teal-700"
                />
                {order === 'column' ? 'たて順 ↓' : 'よこ順 →'}
                <span className="mt-1 block text-xs">
                  {order === 'column'
                    ? '列ごとに上から下へ'
                    : '行ごとに左から右へ'}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-700">
          問題数
        </label>

        {/* クイック選択ボタン */}
        <div className="mb-3 rounded-2xl border border-teal-100 bg-slate-50/80 p-3">
          <p className="mb-2 text-xs font-semibold text-slate-600">
            クイック選択
          </p>
          <div className="grid grid-cols-3 gap-2">
            {/* 少なめ: 推奨の約0.75倍 */}
            {showLessOption && (
              <button
                type="button"
                onClick={() => onProblemCountChange(lessCount)}
                className={`rounded-2xl border px-3 py-2 text-sm font-medium transition ${
                  problemCount === lessCount
                    ? 'border-teal-500 bg-teal-700/90 text-white shadow'
                    : 'border-teal-200 bg-white/80 text-slate-600 hover:bg-teal-50'
                }`}
              >
                少なめ
                <br />
                <span className="text-xs">{lessCount}問</span>
              </button>
            )}

            {/* 推奨 */}
            <button
              type="button"
              onClick={() => onProblemCountChange(recommendedCount)}
              className={`rounded-2xl border px-3 py-2 text-sm font-medium transition ${
                problemCount === recommendedCount
                  ? 'border-teal-500 bg-teal-700/90 text-white shadow'
                  : 'border-teal-200 bg-teal-50/80 text-teal-700 hover:bg-teal-100'
              }`}
            >
              推奨 🎯
              <br />
              <span className="text-xs font-medium">{recommendedCount}問</span>
            </button>

            {/* 多め: 推奨の約1.25倍 */}
            {showMoreOption && (
              <button
                type="button"
                onClick={() => onProblemCountChange(moreCount)}
                className={`rounded-2xl border px-3 py-2 text-sm font-medium transition ${
                  problemCount === moreCount
                    ? 'border-teal-500 bg-teal-700/90 text-white shadow'
                    : 'border-teal-200 bg-white/80 text-slate-600 hover:bg-teal-50'
                }`}
              >
                多め
                <br />
                <span className="text-xs">{moreCount}問</span>
              </button>
            )}
          </div>
        </div>

        {/* 詳細選択 */}
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-500">
            詳細選択 ({minProblems}〜{maxProblems}問、{step}問ステップ)
          </label>
          <select
            value={problemCount}
            onChange={(e) => onProblemCountChange(Number(e.target.value))}
            className="w-full rounded-2xl border border-teal-200 bg-white/80 px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-400 focus:border-teal-300"
          >
            {problemCountOptions.map((count) => (
              <option key={count} value={count}>
                {count}問{count === recommendedCount ? ' (推奨)' : ''}
              </option>
            ))}
          </select>
        </div>

        {problemCount > effectiveCounts.thresholds[layoutColumns] && (
          <p className="text-xs text-amber-600 mt-2 flex items-start gap-1">
            <span>⚠️</span>
            <span>{problemCount}問だと2ページに分かれる可能性があります</span>
          </p>
        )}
        {problemCount === recommendedCount && (
          <p className="text-xs text-green-600 mt-2 flex items-start gap-1">
            <span>✓</span>
            <span>A4用紙1枚に最適な問題数です</span>
          </p>
        )}
      </div>

      {showEquationLineToggle && (
        <div className="rounded-2xl border border-teal-100 bg-slate-50/80 p-3">
          <label className="flex items-center justify-between gap-4 text-sm text-slate-700">
            <span className="font-semibold">式を書く欄</span>
            <input
              type="checkbox"
              checked={showEquationLine}
              onChange={(e) => onShowEquationLineChange(e.target.checked)}
              className="h-4 w-4 rounded border-teal-300 text-teal-500 focus:ring-teal-400"
            />
          </label>
          <p className="mt-1 text-xs text-slate-500">
            文章から数量関係を読み取って式を書く練習欄を追加します
          </p>
        </div>
      )}
    </section>
  );
};
