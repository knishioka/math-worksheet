import React from 'react';
import type { AreaModelDiagram } from '../../../types';
import { COLORS } from '../../../config/styles';
import { getAreaModelCell } from '../../../lib/utils/singapore-diagram';

interface AreaModelDiagramProps {
  diagram: AreaModelDiagram;
  showAnswer?: boolean;
  /** 列幅が狭いとき、図を縮小せずに列幅へ合わせて描く */
  compact?: boolean;
}

// viewBox の単位。縮小されない限り、そのまま px になる
const WIDTH = 220;
const COMPACT_WIDTH = 180;
const LEFT = 22;
const TOP = 15;
const FONT_SIZE = 11;
const STROKE = 1.5;
/** 手で部分の積を書き込める高さ */
const ROW_HEIGHT = 27;
/** 大きい位ほど少し広くする（正確な縮尺ではない） */
const COLUMN_WEIGHTS = [1.35, 1.15, 1];

/**
 * 面積図。上と左に位ごとに分けた数を書き、マスに部分の積を入れる。
 * 全体の積を求める問題ではマスを空欄にし、解答用紙で部分の積を赤字で示す。
 */
export const AreaModelDiagramComponent: React.FC<AreaModelDiagramProps> = ({
  diagram,
  showAnswer = false,
  compact = false,
}) => {
  const { columns, rows, ask } = diagram;
  const blank = ask === 'total';
  const width = compact ? COMPACT_WIDTH : WIDTH;
  const weights = COLUMN_WEIGHTS.slice(0, columns.length);
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
  const widths = weights.map(
    (weight) => ((width - LEFT - STROKE) * weight) / totalWeight
  );
  const lefts = widths.map((_, i) =>
    widths.slice(0, i).reduce((x, w) => x + w, LEFT)
  );
  const height = TOP + rows.length * ROW_HEIGHT + STROKE;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      style={{ display: 'block', maxWidth: `${width}px`, color: '#000' }}
      role="img"
      aria-label="area model"
      data-diagram="area-model"
      data-ask={blank ? 'total' : 'part'}
    >
      <text
        x={LEFT / 2}
        y={TOP - 4}
        textAnchor="middle"
        fontSize={FONT_SIZE}
        fill="currentColor"
      >
        ×
      </text>
      {columns.map((value, c) => (
        <text
          key={c}
          x={lefts[c] + widths[c] / 2}
          y={TOP - 4}
          textAnchor="middle"
          fontSize={FONT_SIZE}
          fill="currentColor"
          data-factor="column"
        >
          {value}
        </text>
      ))}
      {rows.map((value, r) => {
        const top = TOP + r * ROW_HEIGHT;
        const textY = top + ROW_HEIGHT / 2 + FONT_SIZE * 0.36;
        return (
          <g key={r}>
            <text
              x={LEFT - 4}
              y={textY}
              textAnchor="end"
              fontSize={FONT_SIZE}
              fill="currentColor"
              data-factor="row"
            >
              {value}
            </text>
            {columns.map((_, c) => {
              const hidden =
                ask !== 'total' && ask.row === r && ask.column === c;
              return (
                <g key={c} data-cell={`${r},${c}`}>
                  <rect
                    x={lefts[c]}
                    y={top}
                    width={widths[c]}
                    height={ROW_HEIGHT}
                    fill="white"
                    stroke="currentColor"
                    strokeWidth={STROKE}
                  />
                  {(!blank || showAnswer) && (
                    <text
                      x={lefts[c] + widths[c] / 2}
                      y={textY}
                      textAnchor="middle"
                      fontSize={FONT_SIZE}
                      fill={
                        showAnswer && (hidden || blank)
                          ? COLORS.textRed
                          : 'currentColor'
                      }
                      data-blank={blank ? true : undefined}
                    >
                      {hidden && !showAnswer
                        ? '?'
                        : getAreaModelCell(diagram, r, c)}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
};
