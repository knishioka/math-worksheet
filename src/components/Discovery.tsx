import type { AnchorHTMLAttributes, MouseEvent, ReactElement } from 'react';
import { GRADES, GRADE_LABELS } from '../config/grades';
import { getLearningStages } from '../config/learning-paths';
import {
  entranceGrades,
  gradeLink,
  guides,
  relatedLinks,
  schoolGrades,
  schools,
  wordCheck,
  worksheetLink,
} from '../config/discovery';
import {
  PATTERN_LABELS,
  type Grade,
  type CalculationPattern,
  type WorksheetData,
  type WorksheetSettings,
} from '../types';
import { schoolTopic } from '../config/school-practice';
import {
  useMaterialSamples,
  type SampleGroup,
} from '../hooks/useMaterialSamples';
import { MaterialSample } from './MaterialSample';
import type { Resume } from '../hooks/useLastMaterial';

const base = import.meta.env.BASE_URL;

interface Props {
  last?: Resume;
  worksheet?: WorksheetData;
  onOpen?: (sheet: WorksheetData) => void;
}
export function Discovery({ last, worksheet, onOpen }: Props): ReactElement {
  const { active, previous, choose, revisit, goBack, move, error } =
    useMaterialSamples(worksheet);
  const current = active?.sheet.settings;
  const currentSchool = schoolTopic(current?.calculationPattern);
  function quickLink(
    group: SampleGroup,
    grade: Grade,
    pattern?: CalculationPattern
  ): AnchorHTMLAttributes<HTMLAnchorElement> {
    const selected =
      group === active?.group &&
      current?.grade === grade &&
      (!pattern || !!current.calculationPattern) &&
      schoolTopic(pattern) === currentSchool;
    return {
      'aria-current': selected ? 'true' : undefined,
      onClick: (event: MouseEvent<HTMLAnchorElement>): void => {
        if (
          !onOpen ||
          event.defaultPrevented ||
          event.button !== 0 ||
          event.ctrlKey ||
          event.metaKey ||
          event.altKey ||
          event.shiftKey
        )
          return;
        event.preventDefault();
        if (!selected) revisit(group, grade, pattern);
      },
    };
  }
  return (
    <section className="discovery" aria-labelledby="discover-title">
      <div className="flex flex-wrap gap-2 items-center justify-between mb-4">
        <div>
          <h1
            className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900"
            id="discover-title"
          >
            教材を見比べる
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            学年や学校を選んで、問題を試し読み。決まったらA4で印刷できます。
          </p>
        </div>
        {last && (
          <a
            className="inline-flex items-center gap-2 text-sm text-teal-800 font-semibold hover:underline"
            href={last.href}
          >
            <span>
              前回の教材を開く
              <span className="sr-only md:not-sr-only"> {last.label}</span>
            </span>
            <span aria-hidden="true">→</span>
          </a>
        )}
      </div>
      <div className="discover-grid">
        <div className="sample-choices">
          <section className="discover-box">
            <h2>学年から始める</h2>
            <div className="quick-links grades">
              {GRADES.map((g) => (
                <a
                  href={gradeLink(g)}
                  {...quickLink(
                    'grade',
                    g,
                    getLearningStages(g)[0]?.patterns[0]
                  )}
                  key={g}
                  aria-label={(g ? '小' + g : '幼児') + 'の学習を始める'}
                >
                  {g ? '小' + g : '幼児'}
                </a>
              ))}
            </div>
          </section>
          <section className="discover-box exams">
            <div className="flex items-center justify-between gap-2">
              <h2>中学受験</h2>
              <a className="guide-link" href={base + guides[0].path}>
                学び方と例題 →
              </a>
            </div>
            <div className="quick-links entry-lessons">
              {entranceGrades.map((g) => {
                const p = getLearningStages(g, 'entrance')[0].patterns[0];
                return (
                  <a
                    href={worksheetLink(g, p)}
                    key={g}
                    {...quickLink('entrance', g, p)}
                  >
                    <b>小{g}</b>
                    <span>{PATTERN_LABELS[p]}から</span>
                  </a>
                );
              })}
            </div>
            <div className="school-label">
              <h3 className="font-bold">志望校別に挑戦</h3>
              <span>図・表・式の独自問題</span>
            </div>
            <div className="quick-links">
              {schools.map((s) => (
                <a
                  key={s.topic}
                  href={worksheetLink(6, s.pattern)}
                  {...quickLink('entrance', 6, s.pattern)}
                  aria-label={s.name + '中対策の問題を見る'}
                >
                  {s.name}
                </a>
              ))}
            </div>
          </section>
          <section className="discover-box">
            <div className="flex items-center justify-between gap-2">
              <h2>レベルチェック</h2>
              <a className="guide-link" href={base + guides[1].path}>
                混合計算も見る →
              </a>
            </div>
            <div className="quick-links checks">
              {schoolGrades.map((g) => (
                <a
                  key={g}
                  href={worksheetLink(g, wordCheck(g))}
                  {...quickLink('check', g, wordCheck(g))}
                  aria-label={'小' + g + 'の文章題レベルチェック'}
                >
                  小{g}
                </a>
              ))}
            </div>
          </section>
        </div>
        {active && onOpen ? (
          <MaterialSample
            sample={active}
            previous={previous}
            onBack={goBack}
            move={move}
            onOpen={onOpen}
            onChoose={(p) =>
              choose(active.group, active.sheet.settings.grade, p)
            }
          />
        ) : (
          <div className="sample-panel sample-placeholder">
            <h2>まいにち算数のプリント</h2>
            <p>
              幼児のなぞり書き、小学1〜6年生の計算・文章題、中学受験の学校別演習を選べます。問題の切り替えや印刷にはJavaScriptが必要です。
            </p>
            <a className="guide-link" href={base + 'learn/'}>
              教材ガイドを読む →
            </a>
          </div>
        )}
      </div>
      {error && <p role="alert">{error}</p>}
      <nav
        className="mt-3 flex flex-wrap gap-x-5 gap-y-2"
        aria-label="目的別の教材ガイド"
      >
        <a className="guide-link" href={base + 'learn/'}>
          学年・目的別ガイド
        </a>
        {guides.slice(2).map((g) => (
          <a className="guide-link" href={base + g.path} key={g.path}>
            {g.title}
          </a>
        ))}
        <a className="guide-link" href={base + 'learn/entrance/#schools'}>
          学校別の出題傾向
        </a>
      </nav>
    </section>
  );
}

export function RelatedMaterials({
  settings,
}: {
  settings: WorksheetSettings;
}): ReactElement {
  const { grade, calculationPattern } = settings;
  return (
    <nav
      className="mt-4 p-4 rounded-xl border border-slate-200 bg-white text-sm"
      aria-label="次の練習"
    >
      <h2 className="font-bold text-slate-900 mb-2">次の練習を選ぶ</h2>
      <div className="flex flex-wrap gap-2">
        {relatedLinks(grade, calculationPattern).map((l) => (
          <a className="catalog-launch" key={l.href} href={l.href}>
            {l.label}
          </a>
        ))}
        <a
          className="catalog-launch"
          href={base + 'learn/grade-' + grade + '/'}
        >
          {GRADE_LABELS[grade]}の教材ガイド
        </a>
        <a className="catalog-launch" href="#main">
          目的から選び直す ↑
        </a>
      </div>
    </nav>
  );
}
