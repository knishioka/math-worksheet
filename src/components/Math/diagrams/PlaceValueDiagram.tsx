import React from 'react';
import type { PlaceValueColumn, PlaceValueDiagram } from '../../../types';

interface PlaceValueDiagramProps {
  diagram: PlaceValueDiagram;
  /** 列幅が狭いとき、図を縮小せずに列幅へ合わせて描く */
  compact?: boolean;
}

// viewBox の単位。縮小されない限り、そのまま px になる
const WIDTH = 220;
const COMPACT_WIDTH = 180;
const HEADER_HEIGHT = 17;
const FONT_SIZE = 11;
const PADDING = 4;
const MAX_PITCH = 13;
const STROKE = 1.2;
/** 10この囲みと、その下の円ばんの間 */
const GROUP_GAP = 4;
/** ×で消した●は薄くして、白黒印刷でも残りの●と見分けられるようにする */
const CROSSED_FILL = '#bdbdbd';

type Mark = 'filled' | 'added' | 'crossed' | 'traded';

function columnMarks(column: PlaceValueColumn): Mark[] {
  const { filled, added = 0, crossed = 0, traded = 0 } = column;
  const repeat = (mark: Mark, n: number): Mark[] =>
    Array.from({ length: n }, () => mark);
  return [
    ...repeat('filled', filled - crossed),
    ...repeat('crossed', crossed),
    ...repeat('added', added),
    ...repeat('traded', traded),
  ];
}

function Disc({
  mark,
  cx,
  cy,
  r,
}: {
  mark: Mark;
  cx: number;
  cy: number;
  r: number;
}): React.ReactElement {
  switch (mark) {
    case 'filled':
      return (
        <circle cx={cx} cy={cy} r={r} fill="currentColor" data-mark="filled" />
      );
    case 'crossed': {
      const d = r + 0.3;
      return (
        <g data-mark="crossed">
          <circle cx={cx} cy={cy} r={r} fill={CROSSED_FILL} />
          <path
            d={`M ${cx - d} ${cy - d} L ${cx + d} ${cy + d} M ${cx + d} ${cy - d} L ${cx - d} ${cy + d}`}
            stroke="currentColor"
            strokeWidth={STROKE * 1.2}
          />
        </g>
      );
    }
    case 'added':
    case 'traded':
      return (
        <circle
          cx={cx}
          cy={cy}
          r={r - STROKE / 2}
          fill="white"
          stroke="currentColor"
          strokeWidth={STROKE}
          strokeDasharray={mark === 'traded' ? '2 1.6' : undefined}
          data-mark={mark}
        />
      );
  }
}

/**
 * 位ごとに円ばんを並べた表。たし算で10こ集まった位は、はじめの10こを枠で囲む。
 * ひき算でくずした円ばんは点線で残し、1つ下の位の10こに替えたことを見せる。
 */
export const PlaceValueDiagramComponent: React.FC<PlaceValueDiagramProps> = ({
  diagram,
  compact = false,
}) => {
  const { columns, ask } = diagram;
  const width = compact ? COMPACT_WIDTH : WIDTH;
  const columnWidth = (width - STROKE * 2) / columns.length;
  // 4つの位を並べるときは、円ばんが小さくなりすぎないよう横3こずつにする
  const perRow = columns.length >= 4 ? 3 : 5;
  const pitch = Math.min((columnWidth - PADDING * 2) / perRow, MAX_PITCH);
  const radius = pitch * 0.41;
  const marks = columns.map(columnMarks);
  const hasTenGroup = (column: Mark[]): boolean =>
    ask === 'total' && perRow === 5 && column.length >= 10;
  const discsHeight = Math.max(
    pitch,
    ...marks.map(
      (column) =>
        Math.ceil(column.length / perRow) * pitch +
        (hasTenGroup(column) && column.length > 10 ? GROUP_GAP : 0)
    )
  );
  const bodyTop = STROKE + HEADER_HEIGHT;
  const bodyHeight = discsHeight + PADDING * 2;
  const height = bodyTop + bodyHeight + STROKE;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      style={{ display: 'block', maxWidth: `${width}px`, color: '#000' }}
      role="img"
      aria-label="place value discs"
      data-diagram="place-value"
      data-ask={ask}
    >
      {columns.map((column, c) => {
        const left = STROKE + c * columnWidth;
        const discsLeft = left + (columnWidth - perRow * pitch) / 2;
        const discsTop = bodyTop + PADDING;
        return (
          <g key={column.place} data-column={column.place}>
            <rect
              x={left}
              y={STROKE}
              width={columnWidth}
              height={HEADER_HEIGHT}
              fill="#eeeeee"
              stroke="currentColor"
              strokeWidth={1}
            />
            <text
              x={left + columnWidth / 2}
              y={STROKE + HEADER_HEIGHT - 4.5}
              textAnchor="middle"
              fontSize={FONT_SIZE}
              fontWeight={600}
              fill="currentColor"
            >
              {column.place}
            </text>
            <rect
              x={left}
              y={bodyTop}
              width={columnWidth}
              height={bodyHeight}
              fill="white"
              stroke="currentColor"
              strokeWidth={1}
            />
            {marks[c].map((mark, i) => (
              <Disc
                key={i}
                mark={mark}
                cx={discsLeft + ((i % perRow) + 0.5) * pitch}
                cy={
                  discsTop +
                  (Math.floor(i / perRow) + 0.5) * pitch +
                  (hasTenGroup(marks[c]) && i >= 10 ? GROUP_GAP : 0)
                }
                r={radius}
              />
            ))}
            {hasTenGroup(marks[c]) && (
              <rect
                x={discsLeft - 1.5}
                y={discsTop - 1.5}
                width={perRow * pitch + 3}
                height={pitch * 2 + 3}
                rx={4}
                fill="none"
                stroke="currentColor"
                strokeWidth={STROKE}
                data-ten-group
              />
            )}
          </g>
        );
      })}
    </svg>
  );
};
