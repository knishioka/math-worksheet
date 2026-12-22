import { getLearningStages } from './learning-paths';
import { getCategoryForPattern } from './pattern-categories';
import { getMaterialWordTopics } from './material-word-topics';
import type { WordTopic } from './word-topics';
import { SCHOOL_SKILLS } from './school-practice';
import { getGradeProblemType } from './grades';
import { SCHOOL_DRILLS, type SchoolTopic } from './entrance-challenges';
import { CHECK_REVIEW, LEVEL_CHECKS } from './level-checks';
import { schoolTopic, type SchoolPractice } from './school-practice';
import { getEffectiveCounts } from './print-templates';
import {
  getEffectiveProblemType,
  getFixedProblemCount,
  supportsEquationLine,
} from '../lib/utils/problem-type-detector';
import {
  getOperationFromPattern,
  settingsToUrlParams,
} from '../lib/utils/url-state';
import {
  PATTERN_LABELS,
  type CalculationPattern,
  type Grade,
  type WorksheetSettings,
} from '../types';

export const schools = (
  Object.keys(SCHOOL_DRILLS) as (keyof typeof SCHOOL_DRILLS)[]
).map((pattern) => {
  const topic = schoolTopic(pattern)!;
  return {
    pattern,
    topic,
    name: SCHOOL_DRILLS[pattern].label.split('中対策')[0],
    path: schoolGuide(topic),
  };
});
export function schoolGuide(topic: SchoolTopic): string {
  return `learn/${topic.slice('challenge-'.length)}/`;
}

export const entranceGrades = [4, 5, 6] as const;
export const schoolGrades = [1, 2, 3, 4, 5, 6] as const;
export const guides = [
  { path: 'learn/entrance/', title: '中学受験' },
  { path: 'learn/checks/', title: 'レベルチェック' },
  { path: 'learn/english/', title: '英語で算数' },
  { path: 'learn/singapore/', title: 'Singapore Math' },
] as const;

export function discoverySettings(
  grade: Grade,
  pattern?: CalculationPattern,
  practice?: SchoolPractice
): WorksheetSettings {
  const problemType = getGradeProblemType(grade);
  const cols =
    pattern?.startsWith('entrance-') || pattern?.startsWith('word-check-')
      ? 1
      : 2;
  const effective = getEffectiveProblemType(problemType, pattern);
  const counts = getEffectiveCounts(effective, pattern, grade, true);
  return {
    grade,
    problemType,
    calculationPattern: pattern,
    operation: pattern ? getOperationFromPattern(pattern) : 'addition',
    layoutColumns: cols,
    problemCount:
      getFixedProblemCount(effective, pattern) ??
      counts.recommendedCounts[cols],
    showEquationLine: supportsEquationLine(effective),
    problemOrder: 'column',
    schoolPractice: schoolTopic(pattern)
      ? (practice ?? { mode: 'visual', round: 1 })
      : undefined,
  };
}

export function worksheetLink(
  grade: Grade,
  pattern?: CalculationPattern,
  practice?: SchoolPractice,
  target: 'worksheet-preview' | 'learning-path-panel' = 'worksheet-preview'
): string {
  const query = settingsToUrlParams(
    discoverySettings(grade, pattern, practice)
  );
  return `${import.meta.env.BASE_URL}?${query}#${target}`;
}

export function gradeLink(grade: Grade): string {
  return grade
    ? worksheetLink(
        grade,
        getLearningStages(grade)[0].patterns[0],
        undefined,
        'learning-path-panel'
      )
    : worksheetLink(0);
}

export function wordCheck(grade: Exclude<Grade, 0>): CalculationPattern {
  return `word-check-grade${grade}-jap`;
}

type Extension = [
  Grade,
  CalculationPattern,
  SchoolTopic,
  SchoolPractice['mode'],
];
const extensions: Partial<Record<WordTopic, Extension>> = {
  percent: [5, 'entrance-salt-water-jap', 'challenge-azabu', 'second'],
  ratio: [5, 'entrance-ratio-sharing-jap', 'challenge-musashi', 'first'],
  age: [5, 'entrance-age-jap', 'challenge-musashi', 'first'],
  geometry: [6, 'entrance-challenge-cubes-jap', 'challenge-nada', 'visual'],
  speed: [6, 'entrance-challenge-journey-jap', 'challenge-shibumaku', 'visual'],
  work: [6, 'entrance-work-jap', 'challenge-musashi', 'second'],
  counting: [6, 'entrance-challenge-paths-jap', 'challenge-kaisei', 'visual'],
  patterns: [4, 'entrance-cycle-jap', 'challenge-azabu', 'first'],
  data: [6, 'entrance-challenge-journey-jap', 'challenge-oin', 'visual'],
};
export function relatedLinks(
  grade: Grade,
  pattern?: CalculationPattern
): { label: string; href: string }[] {
  if (!grade || !pattern) return [];
  const links: { label: string; href: string }[] = [];
  const topic = schoolTopic(pattern);
  const add = (label: string, g: Grade, p: CalculationPattern): void => {
    if (p !== pattern)
      links.push({
        label: label + ' · ' + PATTERN_LABELS[p],
        href: worksheetLink(g, p),
      });
  };
  if (topic)
    return [
      {
        label: 'この学校の出題傾向と例題',
        href: import.meta.env.BASE_URL + schoolGuide(topic),
      },
      {
        label: 'ほかの学校の問題',
        href: import.meta.env.BASE_URL + 'learn/entrance/#schools',
      },
    ];
  const checks = LEVEL_CHECKS[grade];
  if (checks.includes(pattern)) {
    CHECK_REVIEW[pattern]?.slice(0, 2).forEach((p) => add('復習', grade, p));
  } else {
    const check = checks.find((p) => CHECK_REVIEW[p]?.includes(pattern));
    add('力だめし', grade, check ?? wordCheck(grade));
  }
  if (grade >= 4) {
    const topics = getMaterialWordTopics(
      pattern,
      pattern.replace(/-(jap|en)$/, ''),
      getCategoryForPattern(pattern) ?? 'basic'
    );
    const next = topics.map((t) => extensions[t]).find((t) => t !== undefined);
    if (next) {
      const [g, p, key, mode] = next;
      add('中学受験 小' + g, g, p);
      const school = schools.find((s) => s.topic === key)!;
      const focus =
        mode === 'visual'
          ? '図・表・式'
          : SCHOOL_SKILLS[key][mode === 'first' ? 0 : 1];
      links.push({
        label: school.name + '中対策 · ' + focus,
        href: worksheetLink(6, school.pattern, { mode, round: 1 }),
      });
    } else if (!pattern.startsWith('entrance-')) {
      add(
        '中学受験',
        grade,
        getLearningStages(grade, 'entrance')[0].patterns[0]
      );
    } else
      links.push({
        label: '学校別の図・表・式に挑戦',
        href: import.meta.env.BASE_URL + 'learn/entrance/#schools',
      });
  }
  return links;
}
