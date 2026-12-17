import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { UnitBarDiagram } from '../../../types';
import { UnitBarDiagramComponent } from '../diagrams/UnitBarDiagram';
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
