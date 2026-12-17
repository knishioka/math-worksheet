import React from 'react';
import type { TenFrame, TenFrameDiagram } from '../../../types';
import { COLORS } from '../../../config/styles';

interface TenFrameDiagramProps {
  diagram: TenFrameDiagram;
  showAnswer?: boolean;
}

// viewBox の単位。2枠を横に並べても3列の1マス（約185px）に収まる
const CELL = 17;
const FRAME_GAP = 10;
const RADIUS = 5.5;
const STROKE = 1.5;
/** ×で消した●は薄くして、白黒印刷でも残りの●と見分けられるようにする */
const CROSSED_FILL = '#bdbdbd';

type Mark = 'filled' | 'added' | 'crossed' | 'answer' | 'empty';

/** 左上から横に詰めて、●・○・×・空きの順に10マスの中身を決める */
function frameMarks(
  frame: TenFrame,
  ask: TenFrameDiagram['ask'],
  showAnswer: boolean
): Mark[] {
  const added = frame.added ?? 0;
  const crossed = frame.crossed ?? 0;
  return Array.from({ length: 10 }, (_, i) => {
    if (i < frame.filled - crossed) return 'filled';
    if (i < frame.filled) return 'crossed';
    if (i < frame.filled + added) return 'added';
    return ask === 'missing' && showAnswer ? 'answer' : 'empty';
  });
}

function Counter({
  mark,
  cx,
  cy,
}: {
  mark: Mark;
  cx: number;
  cy: number;
}): React.ReactElement | null {
  switch (mark) {
    case 'filled':
      return (
        <circle
          cx={cx}
          cy={cy}
          r={RADIUS}
          fill="currentColor"
          data-mark="filled"
        />
      );
    case 'added':
      return (
        <circle
          cx={cx}
          cy={cy}
          r={RADIUS - 0.5}
          fill="white"
          stroke="currentColor"
          strokeWidth={STROKE}
          data-mark="added"
        />
      );
    case 'crossed': {
      const d = RADIUS + 0.5;
      return (
        <g data-mark="crossed">
          <circle cx={cx} cy={cy} r={RADIUS} fill={CROSSED_FILL} />
          <path
            d={`M ${cx - d} ${cy - d} L ${cx + d} ${cy + d} M ${cx + d} ${cy - d} L ${cx - d} ${cy + d}`}
            stroke="currentColor"
            strokeWidth={STROKE * 1.2}
          />
        </g>
      );
    }
    case 'answer':
      return (
        <circle
          cx={cx}
          cy={cy}
          r={RADIUS}
          fill={COLORS.textRed}
          data-mark="answer"
        />
      );
    case 'empty':
      return null;
  }
}

/**
 * 10のわく（2段×5マス）。11以上は10のまとまりの枠と残りの枠を横に並べる。
 * 「あといくつで10」の解答用紙では、空いたマスに赤い●を描く。
 */
export const TenFrameDiagramComponent: React.FC<TenFrameDiagramProps> = ({
  diagram,
  showAnswer = false,
}) => {
  const frameWidth = CELL * 5;
  const width =
    diagram.frames.length * frameWidth +
    (diagram.frames.length - 1) * FRAME_GAP +
    STROKE * 2;
  const height = CELL * 2 + STROKE * 2;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      style={{ display: 'block', maxWidth: `${width}px`, color: '#000' }}
      role="img"
      aria-label="ten frame"
      data-diagram="ten-frame"
      data-ask={diagram.ask}
    >
      {diagram.frames.map((frame, f) => {
        const left = STROKE + f * (frameWidth + FRAME_GAP);
        const marks = frameMarks(frame, diagram.ask, showAnswer);
        return (
          <g key={f} data-frame={f}>
            {Array.from({ length: 10 }, (_, i) => {
              const x = left + (i % 5) * CELL;
              const y = STROKE + Math.floor(i / 5) * CELL;
              return (
                <g key={i}>
                  <rect
                    x={x}
                    y={y}
                    width={CELL}
                    height={CELL}
                    fill="white"
                    stroke="currentColor"
                    strokeWidth={1}
                  />
                  <Counter
                    mark={marks[i]}
                    cx={x + CELL / 2}
                    cy={y + CELL / 2}
                  />
                </g>
              );
            })}
            {/* 枠の外側を太くして、10のまとまりを見やすくする */}
            <rect
              x={left}
              y={STROKE}
              width={frameWidth}
              height={CELL * 2}
              fill="none"
              stroke="currentColor"
              strokeWidth={STROKE * 1.4}
            />
          </g>
        );
      })}
    </svg>
  );
};
