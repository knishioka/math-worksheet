import { describe, expect, it } from 'vitest';
import type { UnitBarDiagram } from '../../types';
import {
  getSingaporeDiagramErrors,
  getUnitBarExtent,
  spreadLabelCenters,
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

  it('rejects negative offsets and a diagram without length', () => {
    const shifted: UnitBarDiagram = {
      ...ratioDiagram,
      rows: [{ ...ratioDiagram.rows[0], offset: -100 }, ratioDiagram.rows[1]],
    };
    expect(getSingaporeDiagramErrors(shifted, 100)).toContain(
      'row 0 has an invalid offset -100'
    );
    const empty: UnitBarDiagram = {
      diagramType: 'unit-bar',
      rows: [
        {
          offset: -5,
          parts: [{ value: 5, label: { text: '5', hidden: true } }],
        },
      ],
    };
    expect(getSingaporeDiagramErrors(empty, 5)).toContain(
      'unit-bar has no length'
    );
  });

  it('rejects side braces and brackets that point between rows', () => {
    const fractional: UnitBarDiagram = {
      ...ratioDiagram,
      sideBraces: [{ fromRow: 0.5, toRow: 1, label: { text: 'all' } }],
    };
    expect(getSingaporeDiagramErrors(fractional, 100)).toContain(
      'side brace 0 has invalid rows'
    );
  });

  it('rejects malformed number bonds', () => {
    expect(
      getSingaporeDiagramErrors(
        { diagramType: 'number-bond', whole: 4, parts: [7, -3], hidden: 0 },
        7
      )
    ).toContain('number bond values must be positive');
    expect(
      getSingaporeDiagramErrors(
        { diagramType: 'number-bond', whole: 5, parts: [5], hidden: 'whole' },
        5
      )
    ).toContain('number bond needs at least 2 parts');
  });

  it('rejects a second hidden value that is not the answer', () => {
    const twoUnknowns: UnitBarDiagram = {
      ...ratioDiagram,
      brackets: [
        ratioDiagram.brackets![0],
        {
          row: 1,
          side: 'below',
          from: 100,
          to: 150,
          label: { text: '50', hidden: true },
        },
      ],
    };
    expect(getSingaporeDiagramErrors(twoUnknowns, 100)).toContain(
      'hidden values 50 differ from the answer'
    );
  });
});

describe('10のわくの検査', () => {
  it('accepts 8 + 5 drawn as a full ten and 3 more', () => {
    expect(
      getSingaporeDiagramErrors(
        {
          diagramType: 'ten-frame',
          frames: [
            { filled: 8, added: 2 },
            { filled: 0, added: 3 },
          ],
          ask: 'total',
        },
        13
      )
    ).toEqual([]);
  });

  it('rejects an overfilled frame and a second frame after a partial first', () => {
    const errors = getSingaporeDiagramErrors(
      {
        diagramType: 'ten-frame',
        frames: [{ filled: 7, added: 4 }, { filled: 2 }],
        ask: 'total',
      },
      13
    );
    expect(errors).toContain('frame 0 has more than 10 counters');
    expect(errors).toContain('the first frame must be full before the second');
  });

  it('rejects crossing out more counters than there are', () => {
    expect(
      getSingaporeDiagramErrors(
        {
          diagramType: 'ten-frame',
          frames: [{ filled: 3, crossed: 5 }],
          ask: 'remaining',
        },
        -2
      )
    ).toContain('frame 0 crosses out more than it has');
  });
});

describe('10のわくの印と問い', () => {
  it('rejects crosses on a total question and open circles on a remaining one', () => {
    expect(
      getSingaporeDiagramErrors(
        {
          diagramType: 'ten-frame',
          frames: [{ filled: 7, crossed: 3 }],
          ask: 'total',
        },
        7
      )
    ).toContain('total must not cross out counters');
    expect(
      getSingaporeDiagramErrors(
        {
          diagramType: 'ten-frame',
          frames: [{ filled: 4, added: 2 }],
          ask: 'remaining',
        },
        4
      )
    ).toContain('remaining must not add counters');
  });
});

describe('spreadLabelCenters', () => {
  it('keeps labels that already fit where they are', () => {
    expect(
      spreadLabelCenters(
        [
          { center: 20, width: 10 },
          { center: 80, width: 10 },
        ],
        0,
        100
      )
    ).toEqual([20, 80]);
  });

  it('pushes a wide label away from its neighbour and inside the edges', () => {
    const labels = [
      { center: 10, width: 33 },
      { center: 30, width: 14 },
    ];
    const [a, b] = spreadLabelCenters(labels, 0, 100);
    expect(a - 33 / 2).toBeGreaterThanOrEqual(0);
    expect(b - 14 / 2).toBeGreaterThanOrEqual(a + 33 / 2 + 4);
  });

  it('pulls labels back from the right edge', () => {
    const [a, b] = spreadLabelCenters(
      [
        { center: 95, width: 20 },
        { center: 85, width: 20 },
      ],
      0,
      100
    );
    expect(a + 10).toBeLessThanOrEqual(100);
    expect(b + 10 + 4).toBeLessThanOrEqual(a - 10);
  });

  it('centres labels that are wider than the range together', () => {
    const [a, b] = spreadLabelCenters(
      [
        { center: 20, width: 60 },
        { center: 70, width: 60 },
      ],
      0,
      100
    );
    // 重ならず、はみ出しは左右に半分ずつ
    expect(b - a).toBe(64);
    expect(a - 30).toBeCloseTo(-12);
    expect(b + 30).toBeCloseTo(112);
  });
});
