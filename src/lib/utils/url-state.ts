import type {
  WorksheetSettings,
  Grade,
  ProblemType,
  CalculationPattern,
  LayoutColumns,
} from '../../types';
import { PATTERN_LABELS, PATTERNS_BY_GRADE } from '../../types';
import { GRADES } from '../../config/grades';
import { parsePractice, schoolTopic } from '../../config/school-practice';
import {
  getStoriesForGrade,
  isEnglishUnitPattern,
} from '../generators/templates/en-word-story';
import { getEffectiveCounts } from '../../config/print-templates';
import {
  getEffectiveProblemType,
  getFixedProblemCount,
  supportsEquationLine as supportsEquationLineForType,
} from './problem-type-detector';

const VALID_PROBLEM_TYPES: readonly string[] = [
  'basic',
  'fraction',
  'decimal',
  'mixed',
  'hissan',
  'hissan-div',
  'missing',
  'word',
  'word-en',
  'anzan',
  'number-tracing',
];
const VALID_COLUMNS: readonly number[] = [1, 2, 3];

function supportsEquationLine(settings: Partial<WorksheetSettings>): boolean {
  const effectiveType = getEffectiveProblemType(
    settings.problemType,
    settings.calculationPattern
  );
  return supportsEquationLineForType(effectiveType);
}

export function getOperationFromPattern(
  pattern: CalculationPattern
): WorksheetSettings['operation'] {
  if (pattern.includes('add')) return 'addition';
  if (pattern.includes('sub')) return 'subtraction';
  if (pattern.includes('mult')) return 'multiplication';
  if (pattern.includes('div')) return 'division';
  return 'addition';
}

export function parseUrlSettings(
  search: string,
  defaults: WorksheetSettings
): Partial<WorksheetSettings> {
  const params = new URLSearchParams(search);
  const result: Partial<WorksheetSettings> = {};

  const gradeParam = params.get('grade');
  if (gradeParam !== null) {
    const grade = Number(gradeParam);
    result.grade = GRADES.includes(grade as Grade)
      ? (grade as Grade)
      : defaults.grade;
  }

  const typeParam = params.get('type');
  if (typeParam !== null) {
    result.problemType = VALID_PROBLEM_TYPES.includes(typeParam)
      ? (typeParam as ProblemType)
      : defaults.problemType;
  }

  const patternParam = params.get('pattern');
  if (patternParam !== null) {
    // 学年の一覧がある学年では、その学年で選べる教材だけを復元する
    const gradePatterns = PATTERNS_BY_GRADE[result.grade ?? defaults.grade];
    if (
      Object.prototype.hasOwnProperty.call(PATTERN_LABELS, patternParam) &&
      (!gradePatterns ||
        gradePatterns.includes(patternParam as CalculationPattern)) &&
      (!isEnglishUnitPattern(patternParam) ||
        getStoriesForGrade(result.grade ?? defaults.grade, patternParam)
          .length > 0)
    ) {
      result.calculationPattern = patternParam as CalculationPattern;
      result.operation = getOperationFromPattern(result.calculationPattern);
    }
    // Invalid pattern is silently ignored (no calculationPattern set)
  }

  if (schoolTopic(result.calculationPattern)) {
    const practice = parsePractice(
      params.get('practice'),
      Number(params.get('round') ?? 1)
    );
    if (practice) result.schoolPractice = practice;
  }
  const seed = params.get('seed');
  if (
    result.calculationPattern === 'data-line-graph-jap' &&
    seed &&
    /^\d{1,10}$/.test(seed) &&
    Number(seed) <= 0xffffffff
  )
    result.graphSeed = Number(seed);
  const colsParam = params.get('cols');
  if (colsParam !== null) {
    const cols = Number(colsParam);
    result.layoutColumns = VALID_COLUMNS.includes(cols)
      ? (cols as LayoutColumns)
      : defaults.layoutColumns;
  }

  const equationParam = params.get('eq');
  if (equationParam !== null && supportsEquationLine(result)) {
    result.showEquationLine =
      equationParam === '1' || equationParam.toLowerCase() === 'true';
  }

  const countParam = params.get('count');
  if (countParam !== null) {
    const count = Number(countParam);
    if (Number.isInteger(count) && count > 0) {
      const effectiveType = getEffectiveProblemType(
        result.problemType ?? defaults.problemType,
        result.calculationPattern
      );
      const cols = result.layoutColumns ?? defaults.layoutColumns;
      const maxCount = getEffectiveCounts(
        effectiveType,
        result.calculationPattern,
        result.grade ?? defaults.grade,
        result.showEquationLine ?? defaults.showEquationLine
      ).maxCounts[cols];
      result.problemCount =
        getFixedProblemCount(effectiveType) ?? Math.min(count, maxCount);
    }
  }

  const orderParam = params.get('order');
  if (orderParam === 'column' || orderParam === 'row')
    result.problemOrder = orderParam;

  return result;
}

export function settingsToUrlParams(settings: WorksheetSettings): string {
  const params = new URLSearchParams();
  params.set('grade', String(settings.grade));
  params.set('type', settings.problemType);
  if (settings.calculationPattern) {
    params.set('pattern', settings.calculationPattern);
  }
  if (
    settings.calculationPattern === 'data-line-graph-jap' &&
    settings.graphSeed !== undefined
  )
    params.set('seed', String(settings.graphSeed));
  params.set('cols', String(settings.layoutColumns));
  params.set('count', String(settings.problemCount));
  if (settings.schoolPractice && schoolTopic(settings.calculationPattern)) {
    params.set('practice', settings.schoolPractice.mode);
    params.set('round', String(settings.schoolPractice.round));
  }
  if (settings.problemOrder === 'row') params.set('order', 'row');
  if (settings.showEquationLine && supportsEquationLine(settings)) {
    params.set('eq', '1');
  }
  return params.toString();
}

export function syncUrlFromSettings(settings: WorksheetSettings): void {
  const queryString = settingsToUrlParams(settings);
  const newUrl = `${window.location.pathname}?${queryString}${window.location.hash}`;
  window.history.replaceState(null, '', newUrl);
}
