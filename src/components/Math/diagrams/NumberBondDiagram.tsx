import React from 'react';
import type { NumberBondDiagram } from '../../../types';
import { COLORS } from '../../../config/styles';

interface NumberBondDiagramProps {
  diagram: NumberBondDiagram;
  /** 解答用紙では伏せた値を赤字で書き入れる */
  showAnswer?: boolean;
}

const CIRCLE_R = 18;
const CIRCLE_STROKE = 1.5;
const FONT_SIZE = 12;

export const NumberBondDiagramComponent: React.FC<NumberBondDiagramProps> = ({
  diagram,
  showAnswer = false,
}) => {
  const { whole, parts, hidden } = diagram;
  const partCount = parts.length;
  const hideWhole = hidden === 'whole';

  // Layout calculations: 3つ以上の部分でもはみ出さないよう、全体の円を中央に置く
  const wholeY = CIRCLE_R + 4;
  const partY = wholeY + 50;
  const partSpacing = partCount > 2 ? 44 : 50;
  const totalPartWidth = (partCount - 1) * partSpacing;
  const svgWidth = Math.max(140, totalPartWidth + CIRCLE_R * 2 + 20);
  const svgHeight = partY + CIRCLE_R + 6;
  const cx = svgWidth / 2; // center x for whole circle
  const startX = cx - totalPartWidth / 2;

  return (
    <svg
      width="100%"
      viewBox={`0 0 ${svgWidth} ${svgHeight}`}
      style={{ display: 'block', overflow: 'visible', maxWidth: svgWidth }}
    >
      {/* Lines from whole to parts */}
      {parts.map((_, i) => {
        const partX = startX + i * partSpacing;
        return (
          <line
            key={`line-${i}`}
            x1={cx}
            y1={wholeY + CIRCLE_R}
            x2={partX}
            y2={partY - CIRCLE_R}
            stroke="currentColor"
            strokeWidth={CIRCLE_STROKE}
          />
        );
      })}

      {/* Whole circle */}
      <circle
        cx={cx}
        cy={wholeY}
        r={CIRCLE_R}
        stroke="currentColor"
        strokeWidth={CIRCLE_STROKE}
        fill="white"
      />
      <text
        x={cx}
        y={wholeY + FONT_SIZE / 3}
        textAnchor="middle"
        fontSize={FONT_SIZE}
        fontWeight={hideWhole && showAnswer ? 700 : 500}
        fill={hideWhole && showAnswer ? COLORS.textRed : 'currentColor'}
      >
        {hideWhole && !showAnswer ? '?' : whole}
      </text>

      {/* Part circles */}
      {parts.map((part, i) => {
        const partX = startX + i * partSpacing;
        const isHidden = typeof hidden === 'number' && hidden === i;
        return (
          <g key={`part-${i}`}>
            <circle
              cx={partX}
              cy={partY}
              r={CIRCLE_R}
              stroke="currentColor"
              strokeWidth={CIRCLE_STROKE}
              fill="white"
            />
            <text
              x={partX}
              y={partY + FONT_SIZE / 3}
              textAnchor="middle"
              fontSize={FONT_SIZE}
              fontWeight={isHidden && showAnswer ? 700 : 500}
              fill={isHidden && showAnswer ? COLORS.textRed : 'currentColor'}
            >
              {isHidden && !showAnswer ? '?' : part}
            </text>
          </g>
        );
      })}
    </svg>
  );
};
