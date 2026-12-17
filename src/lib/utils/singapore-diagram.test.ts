import { describe, expect, it } from 'vitest';
import type { UnitBarDiagram } from '../../types';
import {
  getSingaporeDiagramErrors,
  getUnitBarExtent,
} from './singapore-diagram';

const ratioDiagram: UnitBarDiagram = {
  diagramType: 'unit-bar',
  rows: [
    { name: 'A', parts: [{ value: 50 }, { value: 50 }] },
    { name: 'B', parts: [{ value: 50 }, { value: 50 }, { value: 50 }] },
  ],
  brackets: [
    {
      row: 0,
      side: 'above',
      from: 0,
      to: 100,
      label: { text: '100', hidden: true },
    },
    { row: 1, side: 'below', from: 100, to: 150, label: { text: '50' } },
  ],
};

describe('getSingaporeDiagramErrors', () => {
  it('accepts a unit-bar whose hidden label is the answer', () => {
    expect(getSingaporeDiagramErrors(ratioDiagram, 100)).toEqual([]);
    expect(getUnitBarExtent(ratioDiagram)).toBe(150);
  });

  it('rejects a diagram whose hidden value is not the answer', () => {
    expect(getSingaporeDiagramErrors(ratioDiagram, 150)).toContain(
      'no hidden value equals the answer 150'
    );
  });

  it('rejects numeric bracket labels that do not match the span', () => {
    const wrong: UnitBarDiagram = {
      ...ratioDiagram,
      brackets: [
        ratioDiagram.brackets![0],
        { row: 1, side: 'below', from: 100, to: 150, label: { text: '60' } },
      ],
    };
    expect(getSingaporeDiagramErrors(wrong, 100)).toContain(
      'bracket 1 label 60 != 50'
    );
  });

  it('rejects overlapping brackets on the same side of a row', () => {
    const overlapping: UnitBarDiagram = {
      ...ratioDiagram,
      brackets: [
        ...ratioDiagram.brackets!,
        { row: 0, side: 'above', from: 50, to: 100, label: { text: '50' } },
      ],
    };
    expect(getSingaporeDiagramErrors(overlapping, 100)).toContain(
      'brackets 0 and 2 overlap'
    );
  });

  it('checks that a side brace totals the rows it groups', () => {
    const multiple: UnitBarDiagram = {
      diagramType: 'unit-bar',
      rows: [
        { parts: [{ value: 40 }, { value: 40 }] },
        { parts: [{ value: 40, label: { text: '40', hidden: true } }] },
      ],
      sideBraces: [{ fromRow: 0, toRow: 1, label: { text: '100' } }],
    };
    expect(getSingaporeDiagramErrors(multiple, 40)).toContain(
      'side brace 0 label 100 != 120'
    );
  });

  it('checks that number bond parts add up to the whole', () => {
    expect(
      getSingaporeDiagramErrors(
        { diagramType: 'number-bond', whole: 10, parts: [3, 6], hidden: 1 },
        6
      )
    ).toContain('number bond parts sum 9 != whole 10');
  });
});
