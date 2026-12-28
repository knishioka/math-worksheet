import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Header } from './components/Layout/Header';
import { Discovery, RelatedMaterials } from './components/Discovery';
import { useLastMaterial } from './hooks/useLastMaterial';
import { WorksheetCatalog } from './components/WorksheetCatalog';
import { isCatalogHash } from './config/worksheet-catalog';
import { getGradeProblemType } from './config/grades';
import { Container } from './components/Layout/Container';
import { ProblemTypeSelector } from './components/ProblemGenerator/ProblemTypeSelector';
import { CalculationPatternSelector } from './components/ProblemGenerator/CalculationPatternSelector';
import { LearningPath } from './components/ProblemGenerator/LearningPath';
import { SchoolPracticePanel } from './components/ProblemGenerator/SchoolPracticePanel';
import {
  schoolTopic,
  advancePractice,
  type SchoolPractice,
} from './config/school-practice';
import { SettingsPanel } from './components/ProblemGenerator/SettingsPanel';
import { WorksheetPreview } from './components/Preview/WorksheetPreview';
import { useProblemStore } from './stores/problemStore';
import { buildWorksheet } from './lib/generators/worksheet';
import {
  syncUrlFromSettings,
  getOperationFromPattern,
} from './lib/utils/url-state';
import { getLearningStages } from './config/learning-paths';
import type { CalculationPattern, WorksheetData } from './types';

function App(): React.ReactElement {
  const { settings, updateSettings, setProblems } = useProblemStore();
  const [openedSample, setOpenedSample] = useState(0);
  const last = useLastMaterial(settings, openedSample > 0);
  const [worksheetData, setWorksheetData] = useState<WorksheetData>();
  const previousWorksheet = useRef<WorksheetData | undefined>(undefined);
  const [showAnswers, setShowAnswers] = useState(false);
  const [error, setError] = useState('');
  const [showPath, setShowPath] = useState(true);
  const [hash, setHash] = useState(() => window.location.hash);
  const catalogOpen = isCatalogHash(hash);
  useEffect(() => {
    const onHashChange = (): void => setHash(window.location.hash);
    window.addEventListener('hashchange', onHashChange);
    return (): void => window.removeEventListener('hashchange', onHashChange);
  }, []);
  const replaceCatalogHash = (next: string): void => {
    window.history.replaceState(null, '', next);
    setHash(next);
  };
  const openSample = (sheet: WorksheetData): void => {
    // 見本の問題をそのまま使い、教材変更時の自動設定は初期化する。
    previousWorksheet.current = sheet;
    setShowAnswers(false);
    setShowPath(true);
    setOpenedSample((n) => n + 1);
    updateSettings(sheet.settings);
    replaceCatalogHash('#worksheet-preview');
  };
  const hasPatternSelectionStep = settings.problemType === 'basic';
  const school =
    hasPatternSelectionStep && schoolTopic(settings.calculationPattern);
  const practice = school ? settings.schoolPractice : undefined;
  const changePractice = (schoolPractice?: SchoolPractice): void => {
    setShowAnswers(false);
    updateSettings({ schoolPractice });
  };
  const selectPattern = (calculationPattern: CalculationPattern): void => {
    setShowAnswers(false);
    updateSettings({
      calculationPattern,
      schoolPractice: schoolTopic(calculationPattern)
        ? school
          ? practice
          : { mode: 'visual', round: 1 }
        : undefined,
      problemType: 'basic',
      operation: getOperationFromPattern(calculationPattern),
    });
  };
  const handleGenerate = useCallback(
    (regenerate = false) => {
      try {
        if (regenerate && settings.graphSeed !== undefined) {
          updateSettings({ graphSeed: (settings.graphSeed + 1) >>> 0 });
          return;
        }
        const worksheet = buildWorksheet(
          settings,
          regenerate ? undefined : previousWorksheet.current
        );
        previousWorksheet.current = worksheet;
        setProblems(worksheet.problems);
        setWorksheetData(worksheet);
        setError('');
      } catch {
        setWorksheetData(undefined);
        setError(
          '問題を作成できませんでした。別の教材を選ぶか、もう一度作成してください。'
        );
      }
    },
    [settings, setProblems, updateSettings]
  );

  useEffect(() => {
    if (catalogOpen) return;
    handleGenerate();
    syncUrlFromSettings(settings);
  }, [handleGenerate, settings, catalogOpen]);

  useEffect(() => {
    if (
      ![
        '#worksheet-preview',
        '#learning-path-panel',
        '#main',
        '#worksheet-settings',
        '#practice-options',
      ].includes(hash)
    )
      return;
    const frame = requestAnimationFrame(() => {
      const target = document.getElementById(hash.slice(1));
      target?.focus({ preventScroll: true });
      target?.scrollIntoView?.();
    });
    return (): void => cancelAnimationFrame(frame);
  }, [hash, openedSample]);

  if (catalogOpen) {
    return (
      <div className="app-shell min-h-screen no-print">
        <a
          className="skip-link"
          href="#catalog-filters"
          onClick={(event) => {
            event.preventDefault();
            document
              .querySelector<HTMLInputElement>('#catalog input[type="search"]')
              ?.focus();
          }}
        >
          教材の絞り込みへ移動
        </a>
        <Header catalogHash={hash} />
        <WorksheetCatalog
          hash={hash}
          onReplaceHash={replaceCatalogHash}
          settings={settings}
        />
      </div>
    );
  }

  return (
    <div className="app-shell min-h-screen no-print">
      <a className="skip-link" href="#worksheet-settings">
        プリント設定へ移動
      </a>
      <Header />
      <main id="main" tabIndex={-1} className="py-5 md:py-7">
        <Container className="space-y-6">
          <Discovery
            last={last}
            worksheet={worksheetData}
            onOpen={openSample}
          />
          <div className="grade-bar">
            <ProblemTypeSelector
              grade={settings.grade}
              operation={settings.operation}
              problemType={settings.problemType}
              onGradeChange={(grade) => {
                setShowAnswers(false);
                updateSettings({
                  grade,
                  problemType: getGradeProblemType(grade),
                  calculationPattern: getLearningStages(grade)[0]?.patterns[0],
                  operation: 'addition',
                });
              }}
              onOperationChange={(operation) => updateSettings({ operation })}
              onProblemTypeChange={(problemType) =>
                updateSettings({ problemType })
              }
            />
            <a href="#worksheet-preview" className="guide-link">
              編集中のプリントを見る ↓
            </a>
            {settings.grade > 0 && (
              <button
                type="button"
                className="secondary-button"
                aria-expanded={showPath}
                aria-controls="learning-path-panel"
                onClick={() => setShowPath(!showPath)}
              >
                {showPath ? '道すじを閉じる' : '学習の道すじを見る'}
              </button>
            )}
          </div>
          {settings.grade > 0 && showPath && (
            <div id="learning-path-panel" tabIndex={-1}>
              <LearningPath
                key={`${settings.grade}-${openedSample}`}
                grade={settings.grade}
                pattern={settings.calculationPattern}
                example={
                  worksheetData?.settings.calculationPattern ===
                  settings.calculationPattern
                    ? worksheetData?.problems[0]
                    : undefined
                }
                onSelect={selectPattern}
              />
            </div>
          )}
          <div className="workspace-grid">
            <aside
              id="worksheet-settings"
              className="settings-card"
              key={openedSample}
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900">
                  プリントを整える
                </h2>
                <span className="text-xs text-slate-500">自動プレビュー</span>
              </div>
              {hasPatternSelectionStep && (
                <CalculationPatternSelector
                  grade={settings.grade}
                  selectedPattern={settings.calculationPattern}
                  onPatternChange={selectPattern}
                />
              )}
              <div id="practice-options" tabIndex={-1} className="space-y-4">
                {school && (
                  <SchoolPracticePanel
                    topic={school}
                    practice={practice}
                    onChange={changePractice}
                  />
                )}
                <div className="border-t border-slate-100 pt-5">
                  <SettingsPanel
                    problemCount={settings.problemCount}
                    layoutColumns={settings.layoutColumns}
                    grade={settings.grade}
                    problemType={settings.problemType}
                    calculationPattern={settings.calculationPattern}
                    showEquationLine={settings.showEquationLine}
                    problemOrder={settings.problemOrder}
                    onProblemOrderChange={(problemOrder) =>
                      updateSettings({ problemOrder })
                    }
                    stepNumber={hasPatternSelectionStep ? 3 : 2}
                    onProblemCountChange={(problemCount) =>
                      updateSettings({ problemCount })
                    }
                    onLayoutColumnsChange={(layoutColumns) =>
                      updateSettings({ layoutColumns })
                    }
                    onShowEquationLineChange={(showEquationLine) =>
                      updateSettings({ showEquationLine })
                    }
                  />
                </div>
                <div className="border-t border-slate-100 pt-5 space-y-4">
                  <label className="flex items-center justify-between text-sm font-medium text-slate-700">
                    解答表示
                    <input
                      type="checkbox"
                      checked={showAnswers}
                      onChange={(e) => setShowAnswers(e.target.checked)}
                      className="h-5 w-5 accent-teal-700"
                    />
                  </label>
                  <button
                    type="button"
                    className="secondary-button w-full"
                    onClick={() =>
                      practice
                        ? changePractice(advancePractice(practice))
                        : handleGenerate(true)
                    }
                  >
                    {practice
                      ? '次の回の問題を作る →'
                      : '同じ教材で問題を作り直す ↻'}
                  </button>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    レイアウトや解答欄を変えても問題はそのままです。
                    {!practice &&
                      '新しい問題にするには「作り直す」を押してください。'}
                  </p>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    まずは答えを見ずに解いてみましょう。丸つけの後は、まちがえた問題をもう一度。
                  </p>
                </div>
              </div>
            </aside>
            <div
              className="min-w-0 scroll-mt-4"
              id="worksheet-preview"
              tabIndex={-1}
            >
              <nav
                className="flex flex-wrap gap-x-4 gap-y-1 mb-2"
                aria-label="プリントの操作"
              >
                <a className="guide-link" href="#main">
                  見比べる画面に戻る ↑
                </a>
                {settings.grade > 0 && showPath && (
                  <a className="guide-link" href="#learning-path-panel">
                    学習の道すじ
                  </a>
                )}
                <a className="guide-link" href="#practice-options">
                  {school ? '演習の回・解答・印刷設定' : '解答・印刷設定'}
                </a>
              </nav>
              {error && (
                <div
                  role="alert"
                  className="rounded-xl bg-rose-50 p-4 mb-4 text-rose-800"
                >
                  {error}
                </div>
              )}
              <WorksheetPreview
                worksheetData={worksheetData}
                showAnswers={showAnswers}
              />
              <RelatedMaterials settings={settings} />
            </div>
          </div>
          <footer className="app-footer">
            <p>まいにち算数 · ご家庭と教室のための学習プリント</p>
            <p>印刷設定：A4・倍率100%・ヘッダーとフッターなし</p>
          </footer>
        </Container>
      </main>
    </div>
  );
}
export default App;
