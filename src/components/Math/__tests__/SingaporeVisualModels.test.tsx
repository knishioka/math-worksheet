import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type {
  AreaModelDiagram,
  NumberLineDiagram,
  PlaceValueDiagram,
} from '../../../types';
import { getSingaporeDiagramErrors } from '../../../lib/utils/singapore-diagram';
import { AreaModelDiagramComponent } from '../diagrams/AreaModelDiagram';
import { NumberLineDiagramComponent } from '../diagrams/NumberLineDiagram';
import { PlaceValueDiagramComponent } from '../diagrams/PlaceValueDiagram';

const texts = (container: HTMLElement, selector = 'text'): string[] =>
  [...container.querySelectorAll(selector)].map((t) => t.textContent ?? '');

describe('PlaceValueDiagramComponent', () => {
  it('groups the first ten discs when adding makes ten', () => {
    const { container } = render(
      <PlaceValueDiagramComponent
        diagram={{
          diagramType: 'place-value',
          columns: [
            { place: 10, filled: 4, added: 2 },
            { place: 1, filled: 5, added: 7 },
          ],
          ask: 'total',
        }}
      />
    );
    expect(texts(container)).toEqual(['10', '1']);
    expect(container.querySelectorAll('[data-mark="filled"]')).toHaveLength(9);
    expect(container.querySelectorAll('[data-mark="added"]')).toHaveLength(9);
    expect(container.querySelectorAll('[data-ten-group]')).toHaveLength(1);
  });

  it('keeps the traded disc as a dashed outline when subtracting', () => {
    const { container } = render(
      <PlaceValueDiagramComponent
        diagram={{
          diagramType: 'place-value',
          columns: [
            { place: 10, filled: 4, crossed: 2, traded: 1 },
            { place: 1, filled: 12, crossed: 7 },
          ],
          ask: 'remaining',
        }}
        compact
      />
    );
    const traded = container.querySelectorAll('[data-mark="traded"]');
    expect(traded).toHaveLength(1);
    expect(traded[0]).toHaveAttribute('stroke-dasharray');
    expect(container.querySelectorAll('[data-mark="filled"]')).toHaveLength(7);
    expect(container.querySelector('[data-ten-group]')).toBeNull();
  });
});

describe('AreaModelDiagramComponent', () => {
  const total: AreaModelDiagram = {
    diagramType: 'area-model',
    columns: [30, 6],
    rows: [20, 4],
    ask: 'total',
  };

  it('leaves the parts blank and fills them in red on the answer sheet', () => {
    const { container, rerender } = render(
      <AreaModelDiagramComponent diagram={total} />
    );
    expect(texts(container, '[data-cell] text')).toEqual([]);
    rerender(<AreaModelDiagramComponent diagram={total} showAnswer />);
    expect(texts(container, '[data-cell] text[fill="red"]')).toEqual([
      '600',
      '120',
      '120',
      '24',
    ]);
  });

  it('hides only the part that is asked about', () => {
    const { container, rerender } = render(
      <AreaModelDiagramComponent
        diagram={{ ...total, ask: { row: 0, column: 1 } }}
      />
    );
    expect(texts(container, '[data-cell] text')).toEqual([
      '600',
      '?',
      '120',
      '24',
    ]);
    rerender(
      <AreaModelDiagramComponent
        diagram={{ ...total, ask: { row: 0, column: 1 } }}
        showAnswer
      />
    );
    expect(texts(container, 'text[fill="red"]')).toEqual(['120']);
  });
});

describe('NumberLineDiagramComponent', () => {
  const open: NumberLineDiagram = {
    diagramType: 'number-line',
    marks: [
      { value: 63 },
      { value: 43, blank: true },
      { value: 35, hidden: true },
    ],
    jumps: [
      { from: 63, to: 43 },
      { from: 43, to: 35 },
    ],
  };

  it('draws jumps to the left with a box for the number in between', () => {
    const { container, rerender } = render(
      <NumberLineDiagramComponent diagram={open} />
    );
    expect(texts(container, '[data-jump]')).toEqual(['−20', '−8']);
    expect(texts(container, '[data-mark-label]')).toEqual(['63', '?']);
    expect(container.querySelectorAll('[data-blank-box]')).toHaveLength(1);
    expect(texts(container)).not.toContain('43');
    rerender(<NumberLineDiagramComponent diagram={open} showAnswer />);
    expect(texts(container, 'text[fill="red"]')).toEqual(['43', '35']);
  });

  it('puts ticks at equal steps and writes fractions', () => {
    const { container } = render(
      <NumberLineDiagramComponent
        diagram={{
          diagramType: 'number-line',
          scale: { start: 0, step: 1, count: 5, labelEvery: 5 },
          divisor: 5,
          fraction: true,
          marks: [{ value: 3, hidden: true }],
        }}
        showAnswer
      />
    );
    expect(container.querySelectorAll('[data-tick]')).toHaveLength(6);
    expect(texts(container)).toEqual(['0', '1', '3/5']);
  });
});

describe('図の整合性の検査', () => {
  const place = (
    columns: PlaceValueDiagram['columns'],
    ask: PlaceValueDiagram['ask'] = 'remaining'
  ): PlaceValueDiagram => ({ diagramType: 'place-value', columns, ask });

  it('くずした円ばんと下の位の10こが合わない図を見つける', () => {
    const errors = getSingaporeDiagramErrors(
      place([
        { place: 10, filled: 4, crossed: 2 },
        { place: 1, filled: 12, crossed: 7 },
      ]),
      25
    );
    expect(errors).toEqual(['place 10 trades do not match the next place']);
  });

  it('位の大きさの順と、答えの違いを見つける', () => {
    expect(
      getSingaporeDiagramErrors(
        place(
          [
            { place: 100, filled: 2 },
            { place: 1, filled: 3 },
          ],
          'total'
        ),
        203
      )
    ).toContain('place 1 must be a tenth of 100');
    expect(
      getSingaporeDiagramErrors(
        {
          diagramType: 'area-model',
          columns: [30, 6],
          rows: [4],
          ask: 'total',
        },
        120
      )
    ).toContain('no hidden value equals the answer 120');
  });

  it('数直線で続かないとびと、数の書いてある答えを見つける', () => {
    const errors = getSingaporeDiagramErrors(
      {
        diagramType: 'number-line',
        scale: { start: 0, step: 1, count: 20, labelEvery: 5 },
        marks: [{ value: 8 }, { value: 15, hidden: true }],
        jumps: [
          { from: 8, to: 10 },
          { from: 11, to: 15 },
        ],
      },
      15
    );
    expect(errors).toEqual([
      'a mark is already labelled on the scale',
      'jump 1 does not continue',
    ]);
  });
});
