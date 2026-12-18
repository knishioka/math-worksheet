import React from 'react';
import type { NumberLineDiagram } from '../../../types';
import { COLORS } from '../../../config/styles';
import { formatNumberLineValue } from '../../../lib/utils/singapore-diagram';

interface NumberLineDiagramProps {
  diagram: NumberLineDiagram;
  showAnswer?: boolean;
  /** 列幅が狭いとき、図を縮小せずに列幅へ合わせて描く */
  compact?: boolean;
}

// viewBox の単位。縮小されない限り、そのまま px になる
const WIDTH = 220;
const COMPACT_WIDTH = 180;
const FONT_SIZE = 11;
const STROKE = 1.3;
/** 目もりの線の太さぶん、両端に残す余白 */
const END_MARGIN = 2;
/** 目もりのない数直線で、最初と最後の印の外側に残す線 */
const OPEN_PADDING = 20;
/** とぶ動きの弧と「+3」の高さ */
const JUMP_SPACE = 29;
const LABEL_DROP = 16;
const MARK_DROP = 29;
const BLANK_WIDTH = 28;
const BLANK_HEIGHT = 14;

/** 両端の数がはみ出さない余白。数字は1けた約0.6文字分で見積もる */
function scalePadding(diagram: NumberLineDiagram): number {
  if (!diagram.scale) return 0;
  const { start, step, count } = diagram.scale;
  const digits = Math.max(
    ...[start, start + step * count].map(
      (value) => formatNumberLineValue(diagram, value).length
    )
  );
  return (digits * FONT_SIZE * 0.6) / 2 + END_MARGIN;
}

/** とんだ先に描く、弧の終わりの向きに合わせた矢じり */
function arrowHead(x: number, y: number, dx: number, dy: number): string {
  const length = Math.hypot(dx, dy);
  const ux = dx / length;
  const uy = dy / length;
  const backX = x - ux * 6;
  const backY = y - uy * 6;
  return `M ${x} ${y} L ${backX - uy * 2.6} ${backY + ux * 2.6} L ${backX + uy * 2.6} ${backY - ux * 2.6} Z`;
}

/**
 * 値の横位置を返す関数を作る。目もりのある数直線は正確な縮尺で、ない数直線は
 * 数字が重ならないよう、幅の6割を等しく分けて残りを差に比例させる。
 */
function makeToX(
  diagram: NumberLineDiagram,
  width: number
): (value: number) => number {
  const { scale, marks } = diagram;
  if (scale) {
    const length = scale.step * scale.count;
    const padding = scalePadding(diagram);
    return (value) =>
      padding + ((value - scale.start) / length) * (width - padding * 2);
  }
  const values = marks.map((mark) => mark.value).sort((a, b) => a - b);
  const range = values[values.length - 1] - values[0];
  const usable = width - OPEN_PADDING * 2;
  const positions = new Map<number, number>();
  let x = OPEN_PADDING;
  values.forEach((value, i) => {
    if (i > 0) {
      const gap = value - values[i - 1];
      x += usable * (0.6 / (values.length - 1) + 0.4 * (gap / range));
    }
    positions.set(value, x);
  });
  return (value) => positions.get(value) ?? 0;
}

/** 数直線。`?` は印の下に書き、とぶ動きは線の上の弧で示す */
export const NumberLineDiagramComponent: React.FC<NumberLineDiagramProps> = ({
  diagram,
  showAnswer = false,
  compact = false,
}) => {
  const { scale, marks, jumps = [] } = diagram;
  const width = compact ? COMPACT_WIDTH : WIDTH;
  const toX = makeToX(diagram, width);
  const lineY = jumps.length > 0 ? JUMP_SPACE : 7;
  // 目もりの数と重ならないよう、印の数はその1段下に書く
  const markY = lineY + (scale ? MARK_DROP : LABEL_DROP);
  const height = markY + 4;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      style={{ display: 'block', maxWidth: `${width}px`, color: '#000' }}
      role="img"
      aria-label="number line"
      data-diagram="number-line"
    >
      <line
        x1={scale ? scalePadding(diagram) : END_MARGIN}
        y1={lineY}
        x2={width - (scale ? scalePadding(diagram) : END_MARGIN)}
        y2={lineY}
        stroke="currentColor"
        strokeWidth={STROKE}
      />
      {scale &&
        Array.from({ length: scale.count + 1 }, (_, i) => {
          const value = scale.start + i * scale.step;
          const labelled = i % scale.labelEvery === 0;
          const x = toX(value);
          const half = labelled ? 5 : 3;
          return (
            <g key={i}>
              <line
                x1={x}
                y1={lineY - half}
                x2={x}
                y2={lineY + half}
                stroke="currentColor"
                strokeWidth={labelled ? STROKE : 0.8}
                data-tick
              />
              {labelled && (
                <text
                  x={x}
                  y={lineY + LABEL_DROP}
                  textAnchor="middle"
                  fontSize={FONT_SIZE}
                  fill="currentColor"
                  data-tick-label
                >
                  {formatNumberLineValue(diagram, value)}
                </text>
              )}
            </g>
          );
        })}
      {jumps.map((jump, i) => {
        const from = toX(jump.from);
        const to = toX(jump.to);
        const middle = (from + to) / 2;
        const direction = Math.sign(to - from);
        const foot = lineY - 3;
        return (
          <g key={i}>
            <path
              d={`M ${from} ${foot} Q ${middle} ${foot - 24} ${to} ${foot}`}
              fill="none"
              stroke="currentColor"
              strokeWidth={STROKE}
            />
            <path
              d={arrowHead(to, foot, to - middle, 24)}
              fill="currentColor"
            />
            <text
              x={middle}
              y={10}
              textAnchor="middle"
              fontSize={FONT_SIZE}
              fill="currentColor"
              data-jump
            >
              {`${direction > 0 ? '+' : '−'}${Math.abs(jump.to - jump.from)}`}
            </text>
          </g>
        );
      })}
      {marks.map((mark) => {
        const x = toX(mark.value);
        return (
          <g key={mark.value}>
            {scale && (
              <line
                x1={x}
                y1={lineY}
                x2={x}
                y2={markY - FONT_SIZE + 1}
                stroke="currentColor"
                strokeWidth={0.8}
              />
            )}
            <circle cx={x} cy={lineY} r={2.6} fill="currentColor" />
            {mark.blank && (
              <rect
                x={x - BLANK_WIDTH / 2}
                y={markY - BLANK_HEIGHT + 3}
                width={BLANK_WIDTH}
                height={BLANK_HEIGHT}
                fill="white"
                stroke="currentColor"
                strokeWidth={0.8}
                data-blank-box
              />
            )}
            {(!mark.blank || showAnswer) && (
              <text
                x={x}
                y={markY}
                textAnchor="middle"
                fontSize={FONT_SIZE}
                fontWeight={mark.hidden ? 700 : 400}
                fill={
                  showAnswer && (mark.hidden || mark.blank)
                    ? COLORS.textRed
                    : 'currentColor'
                }
                data-blank={mark.blank ? true : undefined}
                data-mark-label={mark.blank ? undefined : true}
              >
                {mark.hidden && !showAnswer
                  ? '?'
                  : formatNumberLineValue(diagram, mark.value)}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
};
