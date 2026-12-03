import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { generateCheckingProblems } from '../../lib/generators/answer-checking';
import { ProblemItem } from '../Preview/ProblemList';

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
