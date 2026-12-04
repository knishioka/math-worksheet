import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { generateCheckingProblems } from '../../lib/generators/answer-checking';
import { generateFactorCheckProblems } from '../../lib/generators/factor-checking';
import { generateStrategyProblems } from '../../lib/generators/strategy-choice';
import { ProblemItem } from '../Preview/ProblemList';

it('教材一覧の例題に、かけ算・わり算の検算の見本を表示する', () => {
  for (const [kind, text] of [
    ['mult', '1586'],
    ['mult-nines', 'ずらし忘れ'],
    ['div', 'わる数×商＋あまり'],
  ] as const) {
    const [problem] = generateFactorCheckProblems(kind, 1);
    expect(
      renderToStaticMarkup(<ProblemItem problem={problem} number={1} />)
    ).toContain(text);
  }
});

it('教材一覧の例題に、検算マスターの見本を表示する', () => {
  for (const [kind, text] of [
    ['basic', 'ちがう道'],
    ['nines', '9でわった'],
  ] as const) {
    const [problem] = generateCheckingProblems(4, kind, 1);
    const html = renderToStaticMarkup(
      <ProblemItem problem={problem} number={1} />
    );
    expect(html).toContain(text);
    expect(html).not.toContain('data-care-place-values');
  }
});

it('99・101 のくふうでは、1×33 のような式を書かない', () => {
  let found = 0;
  for (let i = 0; i < 300; i++)
    for (const problem of generateStrategyProblems('mult', 10)) {
      if (problem.way !== 'near-hundred') continue;
      const html = renderToStaticMarkup(
        <ProblemItem problem={problem} number={1} showAnswer />
      );
      const near = [problem.operand1, problem.operand2].find(
        (n) => n >= 98 && n <= 102
      )!;
      if (Math.abs(near - 100) === 1) {
        found++;
        expect(html).not.toMatch(/>1 × \d/);
        expect(html).toContain('100より 1');
      } else expect(html).toContain(`${Math.abs(near - 100)} × `);
    }
  expect(found).toBeGreaterThan(0);
});
