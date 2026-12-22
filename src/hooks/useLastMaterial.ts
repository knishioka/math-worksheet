import { useEffect, useState, useRef } from 'react';
import { GRADE_LABELS, getGradeProblemType } from '../config/grades';
import { getLearningStages } from '../config/learning-paths';
import { PATTERN_LABELS, type WorksheetSettings } from '../types';
import { parseUrlSettings, settingsToUrlParams } from '../lib/utils/url-state';

const base = import.meta.env.BASE_URL;
const storageKey = 'math-worksheet-last-material-v1';
export type Resume = { label: string; href: string };
function readResume(settings: WorksheetSettings): Resume | undefined {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return;
    const saved = parseUrlSettings(raw, settings);
    const {
      grade,
      problemType,
      calculationPattern: pattern,
      schoolPractice: practice,
    } = saved;
    if (
      grade === undefined ||
      problemType !== getGradeProblemType(grade) ||
      (grade === 0 ? pattern : !pattern)
    )
      return;
    const query = settingsToUrlParams({
      ...settings,
      problemOrder: saved.problemOrder ?? 'column',
      showEquationLine: saved.showEquationLine ?? false,
      ...saved,
      calculationPattern: pattern,
      schoolPractice: practice,
    });
    const label = pattern
      ? PATTERN_LABELS[pattern].replace('・独自問題', '')
      : '数字のなぞり書き';
    return {
      href: `${base}?${query}#worksheet-preview`,
      label: `${GRADE_LABELS[grade]} · ${label}${practice ? ' 第' + practice.round + '回' : ''}`,
    };
  } catch {
    return;
  }
}

export function useLastMaterial(
  settings: WorksheetSettings,
  openedSample = false
): Resume | undefined {
  const [last] = useState(() => readResume(settings));
  const explicit = useRef(
    new URLSearchParams(window.location.search).has('grade')
  );
  useEffect(() => {
    const p = settings.calculationPattern;
    if (
      (settings.grade !== 0 && !p) ||
      settings.problemType !== getGradeProblemType(settings.grade)
    )
      return;
    // 初回の自動選択で前回の教材を上書きしない。
    if (
      !explicit.current &&
      !openedSample &&
      settings.grade === 1 &&
      p === getLearningStages(1)[0].patterns[0]
    )
      return;
    explicit.current = true;
    try {
      localStorage.setItem(storageKey, settingsToUrlParams(settings));
    } catch {
      /* 保存できない環境でも教材を開ける。 */
    }
  }, [settings, openedSample]);
  return last;
}
