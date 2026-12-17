import React from 'react';
import type { UnitBarDiagram, UnitBarLabel } from '../../../types';
import { COLORS } from '../../../config/styles';
import {
  getUnitBarExtent,
  getUnitBarRowRange,
  spreadLabelCenters,
} from '../../../lib/utils/singapore-diagram';

interface UnitBarDiagramProps {
  diagram: UnitBarDiagram;
  showAnswer?: boolean;
  /** 列幅が狭いとき、図を縮小せずに列幅へ合わせて描く */
  compact?: boolean;
}

// viewBox の単位。縮小されない限り、そのまま px になる
const BAR_AREA_WIDTH = 200;
const NAME_WIDTH = 46;
const BRACE_WIDTH = 50;
/** 3列の1マスに収まる図の幅。これより広いと文字ごと縮小される */
const COMPACT_WIDTH = 180;
/** 3列でも棒に残す最小の幅 */
const MIN_COMPACT_BAR_WIDTH = 90;
const BAR_HEIGHT = 20;
const COMPACT_BAR_HEIGHT = 18;
const BRACKET_SPACE = 17;
const ROW_GAP = 6;
const COMPACT_ROW_GAP = 4;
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

/** 問題用紙と解答用紙の両方で収まる幅（`?` と答えの長いほう） */
function labelWidth(label: UnitBarLabel): number {
  return Math.max(estimateTextWidth(label.text), estimateTextWidth('?'));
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
  compact = false,
}) => {
  const { rows, brackets = [], sideBraces = [] } = diagram;
  const extent = getUnitBarExtent(diagram);
  const names = rows.flatMap((row) => (row.name ? [row.name] : []));
  // 3列では名前と右の括弧を実際の文字幅だけ取り、残りを棒に充てる
  const nameWidth =
    names.length === 0
      ? 0
      : compact
        ? Math.max(...names.map(estimateTextWidth)) + 6
        : NAME_WIDTH;
  const braceWidth =
    sideBraces.length === 0
      ? 0
      : compact
        ? Math.max(...sideBraces.map((brace) => labelWidth(brace.label))) + 12
        : BRACE_WIDTH;
  // 名前や括弧の文字が長くても、棒の幅は確保する（そのときは少し縮小される）
  const barAreaWidth = compact
    ? Math.max(COMPACT_WIDTH - nameWidth - braceWidth, MIN_COMPACT_BAR_WIDTH)
    : BAR_AREA_WIDTH;
  const barHeight = compact ? COMPACT_BAR_HEIGHT : BAR_HEIGHT;
  const rowGap = compact ? COMPACT_ROW_GAP : ROW_GAP;
  const scale = barAreaWidth / extent;
  const barLeft = nameWidth;
  const barRight = nameWidth + barAreaWidth;
  const toX = (value: number): number => barLeft + value * scale;

  // 行ごとの上端（棒の上端）を決める
  const barTops: number[] = [];
  let y = 0;
  rows.forEach((_, i) => {
    const hasAbove = brackets.some((b) => b.row === i && b.side === 'above');
    const hasBelow = brackets.some((b) => b.row === i && b.side === 'below');
    if (hasAbove) y += BRACKET_SPACE;
    barTops.push(y);
    y += barHeight;
    if (hasBelow) y += BRACKET_SPACE;
    if (i < rows.length - 1) y += rowGap;
  });
  const height = y + 2;
  const width = barRight + braceWidth;

  // 括弧の文字の中心。同じ行・同じ側の文字は重ならないように並べる
  const bracketCenters: number[] = brackets.map(
    (b) => (toX(b.from) + toX(b.to)) / 2
  );
  const groups = new Map<string, number[]>();
  brackets.forEach((b, i) => {
    const key = `${b.row}:${b.side}`;
    groups.set(key, [...(groups.get(key) ?? []), i]);
  });
  groups.forEach((indexes) => {
    const centers = spreadLabelCenters(
      indexes.map((i) => ({
        center: bracketCenters[i],
        width: labelWidth(brackets[i].label),
      })),
      barLeft,
      barRight
    );
    indexes.forEach((bracketIndex, j) => {
      bracketCenters[bracketIndex] = centers[j];
    });
  });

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
                y={top + barHeight / 2 + FONT_SIZE / 3}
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
                    height={barHeight}
                    fill={style === 'shaded' ? SHADE_FILL : 'white'}
                    stroke="currentColor"
                    strokeWidth={STROKE}
                    strokeDasharray={style === 'dashed' ? '4 3' : undefined}
                  />
                  {part.label && (
                    <text
                      x={x + w / 2}
                      y={top + barHeight / 2 + FONT_SIZE / 3}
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
        const lineY = above ? top - 5 : top + barHeight + 5;
        const tickY = above ? top - 1 : top + barHeight + 1;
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
              x={bracketCenters[i]}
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
        const bottom = barTops[brace.toRow] + barHeight;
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
