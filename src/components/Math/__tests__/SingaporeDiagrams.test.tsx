import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { UnitBarDiagram } from '../../../types';
import { UnitBarDiagramComponent } from '../diagrams/UnitBarDiagram';
import { TenFrameDiagramComponent } from '../diagrams/TenFrameDiagram';
import { NumberBondDiagramComponent } from '../diagrams/NumberBondDiagram';
import { BarModelDiagramComponent } from '../diagrams/BarModelDiagram';

const diagram: UnitBarDiagram = {
  diagramType: 'unit-bar',
  rows: [
    { name: 'Maya', parts: [{ value: 120 }, { value: 120 }] },
    {
      name: 'Noah',
      parts: [{ value: 120, label: { text: '120', hidden: true } }],
    },
  ],
  sideBraces: [{ fromRow: 0, toRow: 1, label: { text: '360' } }],
};

describe('UnitBarDiagramComponent', () => {
  it('shows ? for the hidden value on the problem sheet', () => {
    render(<UnitBarDiagramComponent diagram={diagram} />);
    expect(screen.getByText('?')).toBeInTheDocument();
    expect(screen.queryByText('120')).not.toBeInTheDocument();
    expect(screen.getByText('360')).toBeInTheDocument();
    expect(screen.getByText('Maya')).toBeInTheDocument();
  });

  it('writes the hidden value in red on the answer sheet', () => {
    render(<UnitBarDiagramComponent diagram={diagram} showAnswer />);
    expect(screen.queryByText('?')).not.toBeInTheDocument();
    expect(screen.getByText('120')).toHaveAttribute('fill', 'red');
  });

  it('draws every unit with the same width', () => {
    const { container } = render(<UnitBarDiagramComponent diagram={diagram} />);
    const widths = [...container.querySelectorAll('rect')].map((rect) =>
      rect.getAttribute('width')
    );
    expect(new Set(widths).size).toBe(1);
  });

  it('fits a narrow column without shrinking the text in compact mode', () => {
    const { container } = render(
      <UnitBarDiagramComponent diagram={diagram} compact />
    );
    const svg = container.querySelector('svg')!;
    const [, , width] = svg.getAttribute('viewBox')!.split(' ').map(Number);
    // 3列の1マス（約185px）に縮小せずに収まる
    expect(width).toBeLessThanOrEqual(180);
    expect(screen.getByText('Maya')).toHaveAttribute('font-size', '11');
  });

  it('keeps the bars wide enough when a name is very long', () => {
    const longName: UnitBarDiagram = {
      ...diagram,
      rows: [
        { ...diagram.rows[0], name: 'ながいながいなまえのひと' },
        diagram.rows[1],
      ],
    };
    const { container } = render(
      <UnitBarDiagramComponent diagram={longName} compact />
    );
    for (const rect of container.querySelectorAll('rect')) {
      expect(Number(rect.getAttribute('width'))).toBeGreaterThan(0);
    }
  });
});

describe('existing diagrams on the answer sheet', () => {
  it('fills the hidden number bond part', () => {
    const bond = {
      diagramType: 'number-bond' as const,
      whole: 15,
      parts: [8, 7],
      hidden: 1 as const,
    };
    const { rerender } = render(<NumberBondDiagramComponent diagram={bond} />);
    expect(screen.getByText('?')).toBeInTheDocument();
    rerender(<NumberBondDiagramComponent diagram={bond} showAnswer />);
    expect(screen.getByText('7')).toHaveAttribute('fill', 'red');
  });

  it('fills the hidden bar model segment', () => {
    const bar = {
      diagramType: 'bar-model' as const,
      variant: 'part-whole' as const,
      totalValue: 30,
      segments: [{ value: 12 }, { value: 18 }],
      hidden: 'total' as const,
    };
    const { rerender } = render(<BarModelDiagramComponent diagram={bar} />);
    expect(screen.getByText('?')).toBeInTheDocument();
    rerender(<BarModelDiagramComponent diagram={bar} showAnswer />);
    expect(screen.getByText('30')).toHaveStyle({ color: 'red' });
  });
});

describe('TenFrameDiagramComponent', () => {
  const missing = {
    diagramType: 'ten-frame' as const,
    frames: [{ filled: 7 }],
    ask: 'missing' as const,
  };

  it('leaves the empty boxes blank on the problem sheet', () => {
    const { container } = render(
      <TenFrameDiagramComponent diagram={missing} />
    );
    expect(container.querySelectorAll('rect')).toHaveLength(11);
    expect(container.querySelectorAll('circle')).toHaveLength(7);
    expect(container.querySelector('circle[fill="red"]')).toBeNull();
  });

  it('fills the missing boxes with red counters on the answer sheet', () => {
    const { container } = render(
      <TenFrameDiagramComponent diagram={missing} showAnswer />
    );
    expect(container.querySelectorAll('circle[fill="red"]')).toHaveLength(3);
  });

  it('draws crossed counters lighter with an x', () => {
    const { container } = render(
      <TenFrameDiagramComponent
        diagram={{
          diagramType: 'ten-frame',
          frames: [{ filled: 10, crossed: 8 }, { filled: 3 }],
          ask: 'remaining',
        }}
        showAnswer
      />
    );
    // 2枠ぶんのマスと外枠、×は消した数だけ、赤い●は描かない
    expect(container.querySelectorAll('rect')).toHaveLength(22);
    expect(container.querySelectorAll('[data-mark="crossed"]')).toHaveLength(8);
    expect(container.querySelectorAll('[data-mark="filled"]')).toHaveLength(5);
    expect(container.querySelector('circle[fill="red"]')).toBeNull();
  });

  it('draws 8 + 5 as a full ten with open circles carried to the next frame', () => {
    const { container } = render(
      <TenFrameDiagramComponent
        diagram={{
          diagramType: 'ten-frame',
          frames: [
            { filled: 8, added: 2 },
            { filled: 0, added: 3 },
          ],
          ask: 'total',
        }}
      />
    );
    expect(container.querySelectorAll('[data-mark="filled"]')).toHaveLength(8);
    const added = container.querySelectorAll('[data-mark="added"]');
    expect(added).toHaveLength(5);
    added.forEach((circle) => expect(circle).toHaveAttribute('fill', 'white'));
  });
});
