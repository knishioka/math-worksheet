import { useMemo, useRef, useState, type ReactElement } from 'react';
import {
  PATTERNS_BY_GRADE,
  PATTERN_LABELS,
  type CalculationPattern,
  type Problem,
  type WorksheetData,
} from '../types';
import {
  buildPatternCatalog,
  entryHasPattern,
  getEntryPatterns,
} from '../config/pattern-catalog';
import {
  CATEGORY_CONFIG,
  getPatternDifficulty,
} from '../config/pattern-categories';
import { LEVEL_CHECKS } from '../config/level-checks';
import { schoolTopic } from '../config/school-practice';
import { schools } from '../config/discovery';
import { buildPreviewTitle } from '../lib/utils/previewTitle';
import type { Sample } from '../hooks/useMaterialSamples';
import { WorksheetFigure } from './Math/WorksheetFigure';
import { NumberTracingRow } from './Math/NumberTracingRow';
import { DataDisplay } from './Math/DataDisplay';
import { ProblemItem } from './Preview/ProblemList';

function Question({
  problem: p,
  index,
}: {
  problem: Problem;
  index: number;
}): ReactElement {
  if (p.type === 'word' || p.type === 'word-en') {
    return (
      <div lang={p.type === 'word-en' ? 'en' : 'ja'} className="sample-word">
        <p
          className={
            p.type === 'word' && p.isSymbolProblem
              ? 'text-xl tracking-widest'
              : ''
          }
        >
          {p.problemText}
        </p>
        {p.figure && (
          <WorksheetFigure figure={p.figure} english={p.type === 'word-en'} />
        )}
        {p.type === 'word' && p.dataDisplay && (
          <DataDisplay data={p.dataDisplay} />
        )}
      </div>
    );
  }
  if (p.type === 'number-tracing')
    return (
      <NumberTracingRow
        digit={p.digit}
        traceCount={p.traceCount}
        practiceCount={p.practiceCount}
        cellHeight={45}
      />
    );
  return <ProblemItem number={index + 1} problem={p} compact />;
}

function shortName(sample: Sample): string {
  const { grade, calculationPattern: p } = sample.sheet.settings;
  if (!grade) return '幼児';
  const topic = schoolTopic(p);
  const school = schools.find((s) => s.topic === topic);
  if (school) return school.name;
  if (sample.group === 'check') return '小' + grade + 'の確認';
  if (sample.group === 'entrance') return '受験 小' + grade;
  return '小' + grade;
}

function MaterialPicker({
  sample,
  onChoose,
}: {
  sample: Sample;
  onChoose: (p: CalculationPattern) => void;
}): ReactElement {
  const { grade, calculationPattern: pattern } = sample.sheet.settings;
  const groups = useMemo(() => {
    if (!grade) return [];
    if (sample.group === 'check')
      return [
        { name: 'レベルチェック', patterns: LEVEL_CHECKS[grade], entries: [] },
      ];
    return buildPatternCatalog(PATTERNS_BY_GRADE[grade], grade)
      .filter(
        (c) => (c.category === 'entrance') === (sample.group === 'entrance')
      )
      .map((c) => ({
        name: CATEGORY_CONFIG[c.category].label,
        entries: c.entries,
        patterns: c.entries.flatMap(getEntryPatterns),
      }));
  }, [grade, sample.group]);
  if (!grade || !pattern)
    return (
      <div className="sample-picker">
        <strong>
          {buildPreviewTitle({ settings: sample.sheet.settings })}
        </strong>
      </div>
    );
  const pairs = groups
    .flatMap((g) => g.entries)
    .find((e) => entryHasPattern(e, pattern))?.patterns;
  const other = pairs?.ja === pattern ? pairs.en : pairs?.ja;
  return (
    <div className="sample-picker">
      <select
        value={pattern}
        aria-label="見比べる教材"
        onChange={(e) => onChoose(e.currentTarget.value as CalculationPattern)}
      >
        {groups.map((g) => (
          <optgroup label={g.name} key={g.name}>
            {g.patterns.map((p) => (
              <option key={p} value={p}>
                {PATTERN_LABELS[p]} {'★'.repeat(getPatternDifficulty(p))}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
      {other && (
        <button
          type="button"
          className="sample-language"
          onClick={() => onChoose(other)}
        >
          {other === pairs?.en ? 'English' : '日本語'}
        </button>
      )}
    </div>
  );
}

interface Props {
  sample: Sample;
  previous?: Sample;
  onBack: () => void;
  move: (delta: number) => void;
  onChoose: (p: CalculationPattern) => void;
  onOpen: (sheet: WorksheetData) => void;
}

export function MaterialSample({
  sample,
  previous,
  onBack,
  move,
  onChoose,
  onOpen,
}: Props): ReactElement {
  const { sheet, position } = sample;
  const { problems, settings } = sheet;
  const [expanded, setExpanded] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const title = settings.calculationPattern
    ? PATTERN_LABELS[settings.calculationPattern]
    : buildPreviewTitle({ settings });
  const label =
    shortName(sample) +
    (settings.schoolPractice
      ? ' · 第' + settings.schoolPractice.round + '回'
      : '');
  const open = (): void => {
    dialog.current?.close();
    onOpen(sheet);
  };
  return (
    <section className="sample-panel" aria-label="問題を見比べる">
      <div className="sample-heading">
        <h2>
          問題の見本 <span>{label}</span>
        </h2>
        {previous && (
          <button
            type="button"
            onClick={onBack}
            title={
              previous.sheet.settings.calculationPattern
                ? PATTERN_LABELS[previous.sheet.settings.calculationPattern]
                : undefined
            }
          >
            ←{' '}
            {shortName(previous) === shortName(sample)
              ? '前の教材'
              : shortName(previous)}
            に戻る
          </button>
        )}
      </div>
      <MaterialPicker sample={sample} onChoose={onChoose} />
      <div aria-live="polite" aria-atomic="true">
        <div className="sample-stage" key={problems[position].id} tabIndex={0}>
          <span className="sr-only">
            {title} {position + 1}問目
          </span>
          <Question problem={problems[position]} index={position} />
        </div>
      </div>
      <div className="sample-controls">
        <div className="sample-paging">
          <button
            type="button"
            disabled={position === 0}
            onClick={() => move(-1)}
          >
            <span aria-hidden="true">‹</span>{' '}
            <span className="sample-detail">前の問題</span>
          </button>
          <div>
            {position + 1} / {problems.length} 問
            <div className="sample-progress" aria-hidden="true">
              <span
                style={{
                  width: `${(100 * (position + 1)) / problems.length}%`,
                }}
              />
            </div>
          </div>
          <button
            type="button"
            disabled={position === problems.length - 1}
            onClick={() => move(1)}
          >
            <span className="sample-detail">次の問題</span>{' '}
            <span aria-hidden="true">›</span>
          </button>
        </div>
        <div className="sample-actions">
          <button
            type="button"
            onClick={() => {
              setExpanded(true);
              dialog.current?.showModal();
              if (dialog.current) dialog.current.scrollTop = 0;
            }}
          >
            全{problems.length}問<span className="sample-detail">を見る</span>
          </button>
          <button type="button" className="sample-use" onClick={open}>
            <span className="sample-detail">この内容で</span>プリントへ ↓
          </button>
        </div>
      </div>
      <dialog
        ref={dialog}
        aria-labelledby="all-sample-title"
        className="all-samples"
        onClose={() => setExpanded(false)}
      >
        <div className="sample-dialog-heading">
          <h2 id="all-sample-title">
            {title} · 全{problems.length}問
          </h2>
          <button type="button" onClick={() => dialog.current?.close()}>
            選択に戻る
          </button>
        </div>
        {expanded &&
          problems.map((p, i) => (
            <div key={p.id} className="sample-list-item">
              {(p.type === 'word' ||
                p.type === 'word-en' ||
                p.type === 'number-tracing') && <b>第{i + 1}問</b>}
              <Question problem={p} index={i} />
            </div>
          ))}
        <div className="sample-dialog-actions">
          <button type="button" className="sample-use" onClick={open}>
            この内容でプリントへ ↓
          </button>
        </div>
      </dialog>
    </section>
  );
}
