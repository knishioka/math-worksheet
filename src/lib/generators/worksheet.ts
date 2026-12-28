import { newGraphSeed } from './patterns/line-graph';
import type { WorksheetData, WorksheetSettings } from '../../types';
import { generateProblems, validateSettings } from './index';
import { getFixedProblemCount } from '../utils/problem-type-detector';
import {
  generateFractionDecimalProblems,
  isFractionDecimalPattern,
} from './patterns/fraction-decimal';
import { isSequencedSheetPattern } from '../../config/problem-patterns';

/**
 * レイアウト変更では問題を保ち、問題数の増減では末尾だけを調整する。
 * 題型の順序や配分を問題数に合わせる教材は、問題数が変わったら作り直す。
 */
export function buildWorksheet(
  requestedSettings: WorksheetSettings,
  previous?: WorksheetData
): WorksheetData {
  const settings = {
    ...requestedSettings,
    problemCount:
      getFixedProblemCount(
        requestedSettings.problemType,
        requestedSettings.calculationPattern
      ) ?? requestedSettings.problemCount,
  };
  if (settings.calculationPattern === 'data-line-graph-jap')
    settings.graphSeed ??= previous?.settings.graphSeed ?? newGraphSeed();
  const validation = validateSettings(settings);
  if (!validation.valid) throw new Error(validation.errors.join('\n'));

  const sameMaterial =
    previous &&
    previous.settings.graphSeed === settings.graphSeed &&
    previous.settings.grade === settings.grade &&
    previous.settings.problemType === settings.problemType &&
    previous.settings.operation === settings.operation &&
    previous.settings.schoolPractice?.mode === settings.schoolPractice?.mode &&
    previous.settings.schoolPractice?.round ===
      settings.schoolPractice?.round &&
    previous.settings.calculationPattern === settings.calculationPattern;

  const resequence =
    isSequencedSheetPattern(settings.calculationPattern) &&
    previous?.problems.length !== settings.problemCount;

  if (!sameMaterial || resequence) {
    return {
      settings: { ...settings },
      problems: generateProblems(settings),
      generatedAt: new Date(),
    };
  }

  const count = settings.problemCount;
  const problems =
    previous.problems.length === count
      ? previous.problems
      : previous.problems.slice(0, count);
  if (problems.length < count) {
    const missingCount = count - problems.length;
    const additional =
      settings.problemType === 'basic' &&
      isFractionDecimalPattern(settings.calculationPattern)
        ? generateFractionDecimalProblems(
            settings,
            missingCount,
            new Set(
              problems.flatMap((problem) =>
                problem.type === 'word' ? [problem.problemText] : []
              )
            )
          )
        : generateProblems({
            ...settings,
            problemCount: missingCount,
          });
    problems.push(...additional);
  }
  return {
    settings: { ...settings },
    problems,
    generatedAt: previous.generatedAt,
  };
}
