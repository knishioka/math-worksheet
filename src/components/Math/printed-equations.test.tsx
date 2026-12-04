import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { CareProblem, FactorCheckProblem } from '../../types';
import { generateCareProblems } from '../../lib/generators/calculation-care';
import { generateCheckingProblems } from '../../lib/generators/answer-checking';
import { generateFactorCheckProblems } from '../../lib/generators/factor-checking';
import { AnswerCheckingSheet } from './AnswerChecking';
import { CalculationCareSheet } from './CalculationCare';
import { FactorCheckingSheet } from './FactorChecking';
import { generateStrategyProblems } from '../../lib/generators/strategy-choice';
import { StrategySheet } from './StrategyChoice';
import { generateDecFracProblems } from '../../lib/generators/care-decimal-fraction';
import { DecFracCareSheet } from './DecFracCare';

/** 生成処理を使わず、×÷を先に計算して左辺を求める。 */
function evaluate(expression: string): number {
  return (expression.match(/[+−]?[^+−]+/g) ?? []).reduce((sum, term) => {
    const negative = term.startsWith('−');
    const [first, ...rest] = term
      .replace(/^[+−]/, '')
      .split(/(?=[×÷])/)
      .map((part) => [part[0], Number(part.replace(/^[×÷]/, ''))] as const);
    const value = rest.reduce(
      (product, [sign, n]) => (sign === '×' ? product * n : product / n),
      first[1]
    );
    return sum + (negative ? -value : value);
  }, 0);
}

interface Equation {
  text: string;
  left: string;
  right: number;
  remainder: number;
}

/** 解答用紙に印刷される「式＝数」「式＝商 あまり 数」をすべて取り出す。 */
function equations(html: string): Equation[] {
  const text = html
    .replace(/<\/?(span|strong|s)\b[^>]*>/g, '')
    .replace(/<[^>]*>/g, '|')
    .replace(/\s/g, '')
    .replace(/＋/g, '+');
  // 小数（0.8×27+0.1＝21.7）も読む。
  const num = String.raw`\d+(?:\.\d+)?`;
  const pattern = new RegExp(
    `(${num}(?:[+−×÷]${num})+)＝(${num})(?:あまり(${num}))?`,
    'g'
  );
  return [...text.matchAll(pattern)].map(([all, left, right, remainder]) => ({
    text: all,
    left,
    right: Number(right),
    remainder: Number(remainder ?? 0),
  }));
}

const care = (problems: CareProblem[]): string =>
  renderToStaticMarkup(
    <CalculationCareSheet problems={problems} showAnswers />
  );
const checking = (problems: CareProblem[]): string =>
  renderToStaticMarkup(<AnswerCheckingSheet problems={problems} showAnswers />);
const factor = (problems: FactorCheckProblem[]): string =>
  renderToStaticMarkup(<FactorCheckingSheet problems={problems} showAnswers />);

interface Sheet {
  html: string;
  /** 1年の「まちがい」は横書きの式なので、その誤答だけを除く。 */
  wrong: string[];
}

function careSheet(
  grade: CareProblem['grade'],
  operation: CareProblem['operation']
): Sheet {
  const problems = generateCareProblems(grade, operation, 10);
  const sign = operation === 'addition' ? '+' : '−';
  return {
    html: care(problems),
    wrong: problems.flatMap((p) =>
      p.shownMistake
        ? [`${p.operand1}${sign}${p.operand2}＝${p.shownMistake.answer}`]
        : []
    ),
  };
}

const SHEETS: [string, () => Sheet][] = [];
for (const grade of [1, 2, 3, 4] as const)
  for (const operation of ['addition', 'subtraction'] as const)
    SHEETS.push([
      `ミス対策 ${grade}年 ${operation}`,
      (): Sheet => careSheet(grade, operation),
    ]);
for (const digits of [3, 4] as const)
  SHEETS.push([
    `検算 ${digits}桁`,
    (): Sheet => ({
      html: checking(generateCheckingProblems(digits, 'basic', 10)),
      wrong: [],
    }),
  ]);
for (const kind of ['mult', 'mult-nines', 'div'] as const)
  SHEETS.push([
    `検算 ${kind}`,
    (): Sheet => ({
      html: factor(generateFactorCheckProblems(kind, 10)),
      wrong: [],
    }),
  ]);
for (const kind of ['add-sub', 'mult'] as const)
  SHEETS.push([
    `解き方を選ぶ ${kind}`,
    (): Sheet => ({
      html: renderToStaticMarkup(
        <StrategySheet
          problems={generateStrategyProblems(kind, 10)}
          showAnswers
        />
      ),
      wrong: [],
    }),
  ]);
const SIGN = {
  addition: '+',
  subtraction: '−',
  multiplication: '×',
  division: '÷',
} as const;
for (const topic of ['dec-mult', 'dec-div'] as const)
  SHEETS.push([
    `小数のミス対策 ${topic}`,
    (): Sheet => {
      const problems = generateDecFracProblems(topic, 10);
      return {
        html: renderToStaticMarkup(
          <DecFracCareSheet problems={problems} showAnswers />
        ),
        // まちがい直しに示す誤答の式
        wrong: problems.flatMap(({ shownMistake: m, ...p }) =>
          m
            ? [
                `${p.left}${SIGN[p.operation]}${p.right}＝${m.answer}${m.remainder === undefined ? '' : `あまり${m.remainder}`}`,
              ]
            : []
        ),
      };
    },
  ]);

describe('解答用紙に印刷される式', () => {
  it('×÷を先に計算する', () => {
    expect(evaluate('4×216+3')).toBe(867);
    expect(evaluate('800÷4')).toBe(200);
    expect(evaluate('12−7')).toBe(5);
  });

  it.each(SHEETS)('%s: 左辺と右辺が等しい', (name, make) => {
    let count = 0;
    for (let i = 0; i < 100; i++) {
      const { html, wrong } = make();
      for (const { text, left, right, remainder } of equations(html)) {
        if (wrong.includes(text)) continue;
        if (remainder) {
          const [dividend, divisor] = left.split('÷').map(Number);
          expect(remainder, text).toBeLessThan(divisor);
          expect(divisor * right + remainder, text).toBeCloseTo(dividend, 9);
        } else expect(evaluate(left), `${name}: ${text}`).toBeCloseTo(right, 9);
        count++;
      }
    }
    expect(count).toBeGreaterThan(100);
  });
});
