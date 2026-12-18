import React from 'react';
import type { SingaporeProblem } from '../../types';
import { BarModelDiagramComponent } from './diagrams/BarModelDiagram';
import { NumberBondDiagramComponent } from './diagrams/NumberBondDiagram';
import { ComparisonDiagramComponent } from './diagrams/ComparisonDiagram';
import { UnitBarDiagramComponent } from './diagrams/UnitBarDiagram';
import { TenFrameDiagramComponent } from './diagrams/TenFrameDiagram';
import { PlaceValueDiagramComponent } from './diagrams/PlaceValueDiagram';
import { AreaModelDiagramComponent } from './diagrams/AreaModelDiagram';
import { NumberLineDiagramComponent } from './diagrams/NumberLineDiagram';
import { EquationLine } from './EquationLine';
import {
  wordProblemAnswerRowStyle,
  wordProblemAnswerUnderlineStyle,
} from '../../config/styles';

interface SingaporeProblemComponentProps {
  problem: SingaporeProblem;
  showAnswer?: boolean;
  showEquationLine?: boolean;
  /** 列幅が狭いときに図を縮小せず、列幅に合わせて描く */
  compact?: boolean;
}

export const SingaporeProblemComponent: React.FC<
  SingaporeProblemComponentProps
> = ({
  problem,
  showAnswer = false,
  showEquationLine = false,
  compact = false,
}) => {
  const { diagram, problemText, answer, unit, category, language } = problem;
  const japanese = language === 'ja';
  // 答えのけた数が少ない教材は記入欄を短くする
  const shortAnswer =
    category === 'number-bond' ||
    category === 'ten-frame' ||
    category === 'place-value' ||
    category === 'number-line';

  return (
    <div
      style={{
        textAlign: 'left',
        fontSize: '14px',
        lineHeight: '1.3',
        color: '#000',
      }}
    >
      {/* Diagram */}
      {diagram && (
        <div style={{ marginBottom: '4px' }}>
          {diagram.diagramType === 'bar-model' && (
            <BarModelDiagramComponent
              diagram={diagram}
              showAnswer={showAnswer}
            />
          )}
          {diagram.diagramType === 'number-bond' && (
            <NumberBondDiagramComponent
              diagram={diagram}
              showAnswer={showAnswer}
            />
          )}
          {diagram.diagramType === 'comparison' && (
            <ComparisonDiagramComponent diagram={diagram} />
          )}
          {diagram.diagramType === 'ten-frame' && (
            <TenFrameDiagramComponent
              diagram={diagram}
              showAnswer={showAnswer}
            />
          )}
          {diagram.diagramType === 'place-value' && (
            <PlaceValueDiagramComponent diagram={diagram} compact={compact} />
          )}
          {diagram.diagramType === 'area-model' && (
            <AreaModelDiagramComponent
              diagram={diagram}
              showAnswer={showAnswer}
              compact={compact}
            />
          )}
          {diagram.diagramType === 'number-line' && (
            <NumberLineDiagramComponent
              diagram={diagram}
              showAnswer={showAnswer}
              compact={compact}
            />
          )}
          {diagram.diagramType === 'unit-bar' && (
            <UnitBarDiagramComponent
              diagram={diagram}
              showAnswer={showAnswer}
              compact={compact}
            />
          )}
        </div>
      )}

      {/* Problem text */}
      <div style={{ marginBottom: '2px' }}>{problemText}</div>

      {showEquationLine && (
        <EquationLine
          label={japanese ? '式:' : 'Equation:'}
          labelColor="#000"
          labelFontSize="12px"
          minWidth={shortAnswer ? '2.5rem' : '3.5rem'}
        />
      )}

      {/* Answer line — shown for all Singapore Math categories */}
      <div style={wordProblemAnswerRowStyle}>
        <span style={{ color: '#000', fontSize: '12px' }}>
          {japanese ? '答え:' : 'Answer:'}
        </span>
        <div
          // 印刷チェックで、図の赤字が答えと一致するかを確かめるために使う
          data-answer={showAnswer ? String(answer) : undefined}
          style={{
            ...wordProblemAnswerUnderlineStyle,
            flex: shortAnswer ? '0 1 4rem' : '1 1 4.5rem',
            minWidth: shortAnswer ? '2.5rem' : '3.5rem',
            maxWidth: shortAnswer ? '5rem' : '10rem',
          }}
        >
          {showAnswer && (
            <span style={{ fontWeight: 500, color: '#000' }}>
              {answer}
              {unit && !japanese && ` ${unit}`}
            </span>
          )}
        </div>
        {/* 日本語版は他の文章題と同じく、単位を記入欄の後ろに書く */}
        {japanese && unit && <span style={{ fontSize: '14px' }}>{unit}</span>}
      </div>
    </div>
  );
};
