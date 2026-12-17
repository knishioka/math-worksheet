import React from 'react';
import type { UnitBarDiagram, UnitBarLabel } from '../../../types';
import { COLORS } from '../../../config/styles';
import {
  getUnitBarExtent,
  getUnitBarRowRange,
} from '../../../lib/utils/singapore-diagram';

interface UnitBarDiagramProps {
  diagram: UnitBarDiagram;
  showAnswer?: boolean;
}

// viewBox の単位（最大幅で描いたときの px）
const BAR_AREA_WIDTH = 200;
const NAME_WIDTH = 46;
const BRACE_WIDTH = 50;
const BAR_HEIGHT = 20;
const BRACKET_SPACE = 17;
const ROW_GAP = 6;
const FONT_SIZE = 11;
const STROKE = 1.5;
const SHADE_FILL = '#d4d4d4';

/** 文字幅の目安。全角は1文字分、半角は0.6文字分で見積もる */
function estimateTextWidth(text: string): number {
  return [...text].reduce(
    (width, ch) =>
      width + (ch.charCodeAt(0) > 0xff ? FONT_SIZE : FONT_SIZE * 0.6),
    0
  );
}

function labelText(label: UnitBarLabel, showAnswer: boolean): string {
  return label.hidden && !showAnswer ? '?' : label.text;
}

function labelFill(label: UnitBarLabel, showAnswer: boolean): string {
  return label.hidden && showAnswer ? COLORS.textRed : 'currentColor';
}

/**
 * 同じ長さのユニットで表す線分図。
 * すべての行を同じ縮尺で描き、区間の中の数・上下の括弧・右側の括弧で値を示す。
 */
export const UnitBarDiagramComponent: React.FC<UnitBarDiagramProps> = ({
  diagram,
  showAnswer = false,
}) => {
  const { rows, brackets = [], sideBraces = [] } = diagram;
  const extent = getUnitBarExtent(diagram);
  const scale = BAR_AREA_WIDTH / extent;
  const nameWidth = rows.some((row) => row.name) ? NAME_WIDTH : 0;
  const braceWidth = sideBraces.length > 0 ? BRACE_WIDTH : 0;
  const barLeft = nameWidth;
  const barRight = nameWidth + BAR_AREA_WIDTH;
  const toX = (value: number): number => barLeft + value * scale;

  // 行ごとの上端（棒の上端）を決める
  const barTops: number[] = [];
  let y = 0;
  rows.forEach((_, i) => {
    const hasAbove = brackets.some((b) => b.row === i && b.side === 'above');
    const hasBelow = brackets.some((b) => b.row === i && b.side === 'below');
    if (hasAbove) y += BRACKET_SPACE;
    barTops.push(y);
    y += BAR_HEIGHT;
    if (hasBelow) y += BRACKET_SPACE;
    if (i < rows.length - 1) y += ROW_GAP;
  });
  const height = y + 2;
  const width = barRight + braceWidth;

  // 文字が図の外にはみ出さないように中心をずらす
  const clampCenter = (center: number, text: string): number => {
    const half = estimateTextWidth(text) / 2;
    return Math.min(Math.max(center, barLeft + half), barRight - half);
  };

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      style={{
        display: 'block',
        maxWidth: `${width}px`,
        overflow: 'visible',
        color: '#000',
      }}
      role="img"
      aria-label="bar model"
    >
      {rows.map((row, i) => {
        const top = barTops[i];
        let cursor = getUnitBarRowRange(row).start;
        return (
          <g key={`row-${i}`}>
            {row.name && (
              <text
                x={nameWidth - 6}
                y={top + BAR_HEIGHT / 2 + FONT_SIZE / 3}
                textAnchor="end"
                fontSize={FONT_SIZE}
                fill="currentColor"
              >
                {row.name}
              </text>
            )}
            {row.parts.map((part, j) => {
              const x = toX(cursor);
              const w = part.value * scale;
              cursor += part.value;
              const style = part.style ?? 'plain';
              return (
                <g key={`part-${j}`}>
                  <rect
                    x={x}
                    y={top}
                    width={w}
                    height={BAR_HEIGHT}
                    fill={style === 'shaded' ? SHADE_FILL : 'white'}
                    stroke="currentColor"
                    strokeWidth={STROKE}
                    strokeDasharray={style === 'dashed' ? '4 3' : undefined}
                  />
                  {part.label && (
                    <text
                      x={x + w / 2}
                      y={top + BAR_HEIGHT / 2 + FONT_SIZE / 3}
                      textAnchor="middle"
                      fontSize={FONT_SIZE}
                      fontWeight={part.label.hidden && showAnswer ? 700 : 500}
                      fill={labelFill(part.label, showAnswer)}
                    >
                      {labelText(part.label, showAnswer)}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        );
      })}

      {brackets.map((bracket, i) => {
        const top = barTops[bracket.row];
        const x1 = toX(bracket.from) + 1;
        const x2 = toX(bracket.to) - 1;
        const above = bracket.side === 'above';
        const lineY = above ? top - 5 : top + BAR_HEIGHT + 5;
        const tickY = above ? top - 1 : top + BAR_HEIGHT + 1;
        const textY = above ? lineY - 3 : lineY + FONT_SIZE;
        const text = labelText(bracket.label, showAnswer);
        return (
          <g key={`bracket-${i}`}>
            <path
              d={`M ${x1} ${tickY} L ${x1} ${lineY} L ${x2} ${lineY} L ${x2} ${tickY}`}
              stroke="currentColor"
              strokeWidth={1}
              fill="none"
            />
            <text
              x={clampCenter((x1 + x2) / 2, text)}
              y={textY}
              textAnchor="middle"
              fontSize={FONT_SIZE}
              fontWeight={bracket.label.hidden && showAnswer ? 700 : 400}
              fill={labelFill(bracket.label, showAnswer)}
            >
              {text}
            </text>
          </g>
        );
      })}

      {sideBraces.map((brace, i) => {
        const top = barTops[brace.fromRow];
        const bottom = barTops[brace.toRow] + BAR_HEIGHT;
        const x = barRight + 6;
        return (
          <g key={`brace-${i}`}>
            <path
              d={`M ${x - 4} ${top} L ${x} ${top} L ${x} ${bottom} L ${x - 4} ${bottom}`}
              stroke="currentColor"
              strokeWidth={1}
              fill="none"
            />
            <text
              x={x + 4}
              y={(top + bottom) / 2 + FONT_SIZE / 3}
              textAnchor="start"
              fontSize={FONT_SIZE}
              fontWeight={brace.label.hidden && showAnswer ? 700 : 400}
              fill={labelFill(brace.label, showAnswer)}
            >
              {labelText(brace.label, showAnswer)}
            </text>
          </g>
        );
      })}
    </svg>
  );
};
