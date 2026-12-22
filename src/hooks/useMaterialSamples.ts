import { useRef, useState } from 'react';
import { discoverySettings } from '../config/discovery';
import { isEntranceExamPattern } from '../config/entrance-exam-patterns';
import { isWordCheck } from '../config/level-checks';
import { schoolTopic } from '../config/school-practice';
import { buildWorksheet } from '../lib/generators/worksheet';
import type { Grade, CalculationPattern, WorksheetData } from '../types';

export type SampleGroup = 'grade' | 'entrance' | 'check';
export interface Sample {
  sheet: WorksheetData;
  group: SampleGroup;
  position: number;
}
type SelectSample = (
  group: SampleGroup,
  grade: Grade,
  pattern?: CalculationPattern
) => void;
interface Comparison {
  active?: Sample;
  previous?: Sample;
  error?: string;
  choose: SelectSample;
  revisit: SelectSample;
  goBack: () => void;
  move: (delta: number) => void;
}

function groupKey(
  group: SampleGroup,
  grade: Grade,
  pattern?: CalculationPattern
): string {
  return `${group}:${grade}:${schoolTopic(pattern) ?? ''}`;
}
function initialSample(sheet?: WorksheetData): Sample | undefined {
  if (!sheet?.problems.length) return;
  const p = sheet.settings.calculationPattern;
  const group = isEntranceExamPattern(p)
    ? 'entrance'
    : p && isWordCheck(p)
      ? 'check'
      : 'grade';
  return { sheet, group, position: 0 };
}

// 見比べている間はURLやプリントの設定、学習記録に触れない。
export function useMaterialSamples(worksheet?: WorksheetData): Comparison {
  const samples = useRef(new Map<string, Sample>());
  const recent = useRef(new Map<string, Sample>());
  const [selected, setSelected] = useState<Sample>();
  const [previous, setPrevious] = useState<Sample>();
  const [error, setError] = useState<string>();
  const active = selected ?? initialSample(worksheet);
  const switchTo = (next: Sample): void => {
    setError(undefined);
    if (active) {
      const { grade, calculationPattern } = active.sheet.settings;
      const group = groupKey(active.group, grade, calculationPattern);
      samples.current.set(`${group}:${calculationPattern}`, active);
      recent.current.set(group, active);
    }
    setPrevious(active);
    setSelected(next);
  };
  const choose: SelectSample = (group, grade, pattern) => {
    const id = groupKey(group, grade, pattern);
    if (
      active?.group === group &&
      active.sheet.settings.grade === grade &&
      active.sheet.settings.calculationPattern === pattern
    )
      return;
    try {
      const sample = samples.current.get(`${id}:${pattern}`) ?? {
        group,
        sheet: buildWorksheet(discoverySettings(grade, pattern)),
        position: 0,
      };
      switchTo(sample);
    } catch {
      setError(
        'この教材の見本を作成できませんでした。もう一度選んでください。'
      );
    }
  };
  return {
    active,
    error,
    choose,
    previous,
    revisit(group, grade, pattern): void {
      const last = recent.current.get(groupKey(group, grade, pattern));
      if (last) switchTo(last);
      else choose(group, grade, pattern);
    },
    goBack(): void {
      if (previous) switchTo(previous);
    },
    move(delta): void {
      if (!active) return;
      const position = active.position + delta;
      if (position < 0 || position >= active.sheet.problems.length) return;
      setSelected({ ...active, position });
    },
  };
}
