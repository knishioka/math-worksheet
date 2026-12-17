import React from 'react';
import type { BarModelDiagram } from '../../../types';
import { answerDisplayStyle } from '../../../config/styles';

interface BarModelDiagramProps {
  diagram: BarModelDiagram;
  /** 解答用紙では伏せた値を赤字で書き入れる */
  showAnswer?: boolean;
}

/** 伏せた値は問題用紙で `?`、解答用紙で赤字の値にする */
function HiddenValue({
  hidden,
  value,
  showAnswer,
}: {
  hidden: boolean;
  value: number;
  showAnswer: boolean;
}): React.ReactElement {
  if (!hidden) return <>{value}</>;
  return showAnswer ? <span style={answerDisplayStyle}>{value}</span> : <>?</>;
}

const BAR_HEIGHT = 28;
const LABEL_HEIGHT = 16;
const BRACKET_WIDTH = 8;
const LABEL_WIDTH = 48;
const MAX_BAR_WIDTH = 180;

const barStyle: React.CSSProperties = {
  height: `${BAR_HEIGHT}px`,
  border: '1.5px solid #000',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '12px',
  fontWeight: 500,
  boxSizing: 'border-box',
};

const labelStyle: React.CSSProperties = {
  fontSize: '11px',
  textAlign: 'center',
  lineHeight: `${LABEL_HEIGHT}px`,
  color: '#333',
};

function PartWholeDiagram({
  diagram,
  showAnswer,
}: {
  diagram: Extract<BarModelDiagram, { variant: 'part-whole' }>;
  showAnswer: boolean;
}): React.ReactElement {
  const { totalValue, segments, hidden } = diagram;
  const hideTotal = hidden === 'total';

  return (
    <div
      style={{
        width: '100%',
        maxWidth: `${MAX_BAR_WIDTH + BRACKET_WIDTH + 4}px`,
      }}
    >
      {/* Total bracket + label */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          marginBottom: '2px',
        }}
      >
        <svg
          width={BRACKET_WIDTH}
          height={BAR_HEIGHT + 4}
          style={{ flexShrink: 0, marginRight: '4px' }}
        >
          <path
            d={`M ${BRACKET_WIDTH - 2} 2 L 2 2 L 2 ${BAR_HEIGHT + 2} L ${BRACKET_WIDTH - 2} ${BAR_HEIGHT + 2}`}
            stroke="currentColor"
            strokeWidth="1.5"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
        <div style={{ ...barStyle, flex: 1, background: '#f0f0f0' }}>
          <HiddenValue
            hidden={hideTotal}
            value={totalValue}
            showAnswer={showAnswer}
          />
        </div>
      </div>

      {/* Segments */}
      <div style={{ display: 'flex', marginLeft: `${BRACKET_WIDTH + 4}px` }}>
        {segments.map((seg, i) => {
          const proportion = seg.value / totalValue;
          const isHidden = typeof hidden === 'number' && hidden === i;
          return (
            <div
              key={i}
              style={{
                flex: `${proportion} 0 0`,
                minWidth: '30px',
              }}
            >
              <div
                style={{
                  ...barStyle,
                  borderLeft: i === 0 ? '1.5px solid #000' : 'none',
                }}
              >
                <HiddenValue
                  hidden={isHidden}
                  value={seg.value}
                  showAnswer={showAnswer}
                />
              </div>
              {seg.label && <div style={labelStyle}>{seg.label}</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ComparisonBarDiagram({
  diagram,
  showAnswer,
}: {
  diagram: Extract<BarModelDiagram, { variant: 'comparison' }>;
  showAnswer: boolean;
}): React.ReactElement {
  const { bars, differenceValue, hidden } = diagram;
  const maxValue = Math.max(...bars.map((b) => b.value));
  const minValue = Math.min(...bars.map((b) => b.value));
  const hideDifference = hidden === 'difference';
  const ratio = maxValue > 0 ? minValue / maxValue : 1;

  return (
    <div
      style={{
        width: '100%',
        maxWidth: `${LABEL_WIDTH + 6 + MAX_BAR_WIDTH}px`,
      }}
    >
      {bars.map((bar, i) => {
        const isHidden = typeof hidden === 'number' && hidden === i;
        const isMax = bar.value === maxValue;
        const barWidth = isMax
          ? MAX_BAR_WIDTH
          : Math.max(40, MAX_BAR_WIDTH * ratio);
        return (
          <div
            key={i}
            style={{
              display: 'flex',
              alignItems: 'center',
              marginBottom: i < bars.length - 1 ? '4px' : '0',
              gap: '6px',
            }}
          >
            <div
              style={{
                width: `${LABEL_WIDTH}px`,
                fontSize: '11px',
                textAlign: 'right',
                flexShrink: 0,
              }}
            >
              {bar.label}
            </div>
            <div
              style={{
                ...barStyle,
                width: `${barWidth}px`,
                flex: 'none',
              }}
            >
              <HiddenValue
                hidden={isHidden}
                value={bar.value}
                showAnswer={showAnswer}
              />
            </div>
          </div>
        );
      })}

      {/* Difference bracket */}
      {differenceValue > 0 && bars.length === 2 && (
        <div
          style={{
            marginLeft: `${LABEL_WIDTH + 6}px`,
            marginTop: '2px',
          }}
        >
          <div
            style={{
              width: `${Math.max(30, MAX_BAR_WIDTH * (1 - ratio))}px`,
              marginLeft: `${Math.max(40, MAX_BAR_WIDTH * ratio)}px`,
              textAlign: 'center',
              fontSize: '11px',
              borderTop: '1.5px solid #666',
              paddingTop: '1px',
            }}
          >
            <HiddenValue
              hidden={hideDifference}
              value={differenceValue}
              showAnswer={showAnswer}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export const BarModelDiagramComponent: React.FC<BarModelDiagramProps> = ({
  diagram,
  showAnswer = false,
}) => {
  if (diagram.variant === 'part-whole') {
    return <PartWholeDiagram diagram={diagram} showAnswer={showAnswer} />;
  }
  return <ComparisonBarDiagram diagram={diagram} showAnswer={showAnswer} />;
};
