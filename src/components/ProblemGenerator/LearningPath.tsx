import { useEffect, useState, type ReactNode } from 'react';
import type { CalculationPattern, Grade, Problem } from '../../types';
import { PATTERN_LABELS, PATTERN_DESCRIPTIONS } from '../../types';
import { getPatternDifficulty } from '../../config/pattern-categories';
import { DifficultyStars } from '../UI/DifficultyStars';
import { WorksheetFigure } from '../Math/WorksheetFigure';
import { SCHOOL_DRILLS } from '../../config/entrance-challenges';
import { CHECK_REVIEW, LEVEL_CHECKS } from '../../config/level-checks';
import {
  getLearningStages,
  type LearningCourse,
} from '../../config/learning-paths';
import {
  isEntranceExamPattern,
  isEntranceExamEnPattern,
} from '../../config/entrance-exam-patterns';

const STORAGE_KEY = 'math-worksheet-practice-v1';
function readPractice(): string[] {
  try {
    const saved: unknown = JSON.parse(
      localStorage.getItem(STORAGE_KEY) ?? '[]'
    );
    return Array.isArray(saved)
      ? saved.filter((v): v is string => typeof v === 'string')
      : [];
  } catch {
    return [];
  }
}

const STAGE_LABELS = [
  'はじめる',
  '身につける',
  '使ってみる',
  'のばす',
  'しあげる',
  '挑戦する',
  '志望校を選ぶ',
];
// 6段階のときは3列2行に並べる。3段階は .path-stages の既定の列数を使う。
const STAGE_COLUMNS: Partial<Record<number, string>> = {
  4: 'sm:grid-cols-2 lg:grid-cols-4',
  5: 'lg:grid-cols-5',
  6: 'sm:grid-cols-2 lg:grid-cols-3',
  7: 'sm:grid-cols-2 lg:grid-cols-4',
};

interface Props {
  grade: Grade;
  pattern?: CalculationPattern;
  example?: Problem;
  onSelect: (pattern: CalculationPattern) => void;
}
export function LearningPath({
  grade,
  pattern,
  example,
  onSelect,
}: Props): ReactNode {
  const hasEntranceCourse = getLearningStages(grade, 'entrance').length > 0;
  const [browsingCourse, setBrowsingCourse] = useState<LearningCourse | null>(
    null
  );
  const course =
    browsingCourse ??
    (hasEntranceCourse && isEntranceExamPattern(pattern)
      ? 'entrance'
      : 'school');
  const isCheck = course === 'check';
  const route = getLearningStages(grade, course);
  const stages =
    course === 'entrance' && isEntranceExamEnPattern(pattern)
      ? route.map((stage) => ({
          ...stage,
          patterns: stage.patterns.map((item) => {
            const english = item.replace(/-jap$/, '-en');
            return isEntranceExamEnPattern(english) ? english : item;
          }),
        }))
      : route;
  const currentStage = stages.findIndex(
    (stage) => pattern && stage.patterns.includes(pattern)
  );
  const [browsingStage, setBrowsingStage] = useState<number | null>(null);
  const [practiced, setPracticed] = useState(readPractice);
  const [storageNotice, setStorageNotice] = useState('');
  useEffect(() => {
    setBrowsingStage(null);
    setBrowsingCourse((current) =>
      current === 'check' &&
      grade !== 0 &&
      pattern &&
      LEVEL_CHECKS[grade].includes(pattern)
        ? 'check'
        : null
    );
  }, [grade, pattern]);
  const stageIndex = browsingStage ?? Math.max(0, currentStage);
  const stage = stages[stageIndex];
  if (!stage) return null;
  const allPatterns = stages.flatMap((s) => s.patterns);
  const practicedCount = allPatterns.filter((p) =>
    practiced.includes(`${grade}:${p}`)
  ).length;
  const currentIndex = pattern ? allPatterns.indexOf(pattern) : -1;
  const next = currentIndex >= 0 ? allPatterns[currentIndex + 1] : undefined;
  const previous = currentIndex > 0 ? allPatterns[currentIndex - 1] : undefined;
  const togglePractice = (): void => {
    if (!pattern) return;
    const key = `${grade}:${pattern}`;
    const updated = practiced.includes(key)
      ? practiced.filter((p) => p !== key)
      : [...practiced, key];
    setPracticed(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      setStorageNotice(
        'このブラウザでは記録を保存できません。画面を閉じるまで有効です。'
      );
    }
  };

  return (
    <section className="learning-path" aria-labelledby="learning-heading">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="eyebrow">LEARNING PATH</p>
          <h2
            id="learning-heading"
            className="mt-1 text-xl font-bold text-slate-900"
          >
            {grade}年生の
            {isCheck
              ? 'レベルチェック'
              : course === 'entrance'
                ? '中学受験の道すじ'
                : '学習の道すじ'}
          </h2>
        </div>
        <div className="text-right text-xs text-slate-600">
          <p>
            練習した教材{' '}
            <strong className="text-teal-800">
              {practicedCount} / {allPatterns.length}
            </strong>
          </p>
          <p className="mt-1">記録はこのブラウザに保存</p>
        </div>
      </div>
      <div
        className="flex flex-wrap gap-2 my-3"
        role="group"
        aria-label="学習コース"
      >
        {(['school', 'check', 'entrance'] as const).map(
          (item) =>
            (item !== 'entrance' || hasEntranceCourse) && (
              <button
                type="button"
                key={item}
                className="secondary-button"
                aria-pressed={course === item}
                onClick={() => {
                  setBrowsingCourse(item);
                  setBrowsingStage(null);
                  if (item === 'entrance' && !isEntranceExamPattern(pattern)) {
                    onSelect(
                      getLearningStages(grade, 'entrance')[0].patterns[0]
                    );
                  }
                }}
              >
                {item === 'school'
                  ? '学校算数'
                  : item === 'check'
                    ? 'レベルチェック'
                    : '中学受験'}
              </button>
            )
        )}
      </div>
      {!isCheck && (
        <div
          className={`path-stages ${course === 'entrance' ? 'entrance-stages' : ''} ${STAGE_COLUMNS[stages.length] ?? ''}`}
          role="group"
          aria-label="学習段階"
        >
          {stages.map((item, index) => (
            <button
              type="button"
              key={item.title}
              aria-pressed={stageIndex === index}
              onClick={() => {
                if (course === 'entrance' && currentStage !== index)
                  onSelect(item.patterns[0]);
                else setBrowsingStage(index);
              }}
              className="path-stage"
            >
              <span className="stage-number">0{index + 1}</span>
              <span>
                <span className="block text-xs mb-1">
                  {STAGE_LABELS[index]}
                </span>
                <strong>{item.title}</strong>
              </span>
            </button>
          ))}
        </div>
      )}
      {course === 'entrance' &&
        pattern &&
        currentStage === stageIndex &&
        example &&
        (example.type === 'word' || example.type === 'word-en') && (
          <div className="rounded-xl border border-teal-200 bg-teal-50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold text-teal-900">
              <span role="status">1問目 · {PATTERN_LABELS[pattern]}</span>
              <a
                className="underline underline-offset-4"
                href="#worksheet-preview"
              >
                プリント全体を見る ↓
              </a>
            </div>
            <div
              className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm leading-relaxed text-slate-900"
              lang={example.type === 'word-en' ? 'en' : 'ja'}
            >
              <p className="flex-1 min-w-[min(100%,15rem)]">
                {example.problemText}
              </p>
              {example.figure && (
                <WorksheetFigure
                  figure={example.figure}
                  english={example.type === 'word-en'}
                />
              )}
            </div>
          </div>
        )}
      <div className="flex flex-wrap justify-between gap-2 text-sm">
        <p className="font-medium text-slate-800">{stage.goal}</p>
        <p className="text-xs text-slate-500">
          {course === 'entrance'
            ? '段階を選ぶと最初の教材を表示します。下から教材を変更できます。'
            : '教材を選ぶとプリントを自動作成します'}
        </p>
      </div>
      <div className="path-lessons" role="group" aria-label={stage.title}>
        {stage.patterns.map((item) => (
          <button
            type="button"
            key={item}
            aria-pressed={pattern === item}
            className="path-lesson"
            onClick={() => {
              setBrowsingStage(null);
              onSelect(item);
            }}
            title={PATTERN_DESCRIPTIONS[item]}
          >
            <span
              className="lesson-check"
              aria-label={
                practiced.includes(`${grade}:${item}`) ? '練習済み' : '未記録'
              }
            >
              {practiced.includes(`${grade}:${item}`) ? '✓' : '○'}
            </span>
            <span>
              {PATTERN_LABELS[item]}
              {(isCheck || item.replace(/-en$/, '-jap') in SCHOOL_DRILLS) && (
                <span className="mt-1 block text-xs font-normal leading-relaxed text-slate-600">
                  {PATTERN_DESCRIPTIONS[item]}
                </span>
              )}
            </span>
            <DifficultyStars
              difficulty={getPatternDifficulty(item)}
              className="ml-auto shrink-0"
            />
          </button>
        ))}
      </div>
      <div className="path-reflection">
        <p>
          <strong>ふりかえり</strong>
          <span className="ml-3">{stage.check}</span>
        </p>
        {isCheck && pattern && currentIndex >= 0 && (
          <div
            className="mt-3 flex flex-wrap items-center gap-2"
            role="group"
            aria-label="苦手なところを練習"
          >
            <strong>苦手なところを練習</strong>
            {CHECK_REVIEW[pattern]?.map((item) => (
              <button
                key={item}
                className="secondary-button"
                type="button"
                onClick={() => {
                  setBrowsingCourse('school');
                  onSelect(item);
                }}
              >
                {PATTERN_LABELS[item]}
              </button>
            ))}
          </div>
        )}
        {currentIndex >= 0 && currentStage === stageIndex && (
          <div className="flex flex-wrap items-center gap-3 mt-3">
            <button
              type="button"
              className="secondary-button"
              aria-pressed={practiced.includes(`${grade}:${pattern}`)}
              onClick={togglePractice}
            >
              {practiced.includes(`${grade}:${pattern}`)
                ? '✓ 練習済み（取り消す）'
                : 'この教材を「練習した」にする'}
            </button>
            {previous && (
              <button
                type="button"
                className="text-teal-800 font-semibold text-xs hover:underline"
                onClick={() => {
                  setBrowsingStage(null);
                  onSelect(previous);
                }}
              >
                ← 前の教材：{PATTERN_LABELS[previous]}
              </button>
            )}
            {next && (
              <button
                type="button"
                className="text-teal-800 font-semibold text-xs hover:underline"
                onClick={() => {
                  setBrowsingStage(null);
                  onSelect(next);
                }}
              >
                次の教材：{PATTERN_LABELS[next]} →
              </button>
            )}
            {!next && (
              <span className="text-xs text-slate-600">
                道すじの最後です。苦手だった教材をもう一度練習しましょう。
              </span>
            )}
          </div>
        )}
        {storageNotice && (
          <p role="status" className="mt-2">
            {storageNotice}
          </p>
        )}
      </div>
    </section>
  );
}
