import React from 'react';
import type { CareProblem, CareStep } from '../../types';
import {
  PLACE_NAMES,
  explainCareColumns,
  firstWrongPlace,
  getCareColumns,
  getCareEstimate,
} from '../../lib/generators/calculation-care';
import { BORDERS, COLORS, answerDisplayStyle } from '../../config/styles';

const CELL = 30;
const MEMO_HEIGHT = 26;
const DIGIT_HEIGHT = 31;

const cellStyle: React.CSSProperties = {
  width: CELL,
  height: DIGIT_HEIGHT,
  boxSizing: 'border-box',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};
const writeBoxStyle: React.CSSProperties = { border: '1px solid #999' };
const memoStyle: React.CSSProperties = {
  ...cellStyle,
  height: MEMO_HEIGHT,
  fontSize: 15,
};
const rowStyle: React.CSSProperties = { display: 'flex' };

type MemoMode = 'none' | 'shown' | 'boxes' | 'space';

/** 位をそろえた筆算。top・result を省くと記入欄になる。 */
export const WrittenCalculation: React.FC<{
  digits: number;
  operator: '+' | '−';
  top?: number;
  bottom: number;
  result?: number;
  memo?: MemoMode;
  /** 解答として赤で示す値 */
  answerTop?: boolean;
  answerResult?: boolean;
  answerMemo?: boolean;
}> = ({
  digits,
  operator,
  top,
  bottom,
  result,
  memo = 'none',
  answerTop = false,
  answerResult = false,
  answerMemo = false,
}) => {
  const add = operator === '+';
  const columns =
    top === undefined
      ? []
      : getCareColumns(top, bottom, add ? 'addition' : 'subtraction');
  const places = Array.from({ length: digits + 1 }, (_, i) => digits - i);
  const digitAt = (value: number | undefined, place: number): string =>
    value === undefined ? '' : (String(value).split('').reverse()[place] ?? '');
  const changed = (place: number): boolean => {
    const column = columns[place];
    return !!column && !!(column.incoming || (!add && column.outgoing));
  };
  const memoValue = (place: number): number =>
    add ? columns[place].incoming : columns[place].value;

  return (
    <div
      style={{
        display: 'inline-block',
        fontFamily: "'Courier New', monospace",
        fontSize: 22,
        lineHeight: 1,
      }}
    >
      {memo !== 'none' && (
        <div style={rowStyle} data-care-memo={memo}>
          {places.map((place) => {
            const isChanged = changed(place);
            const visible =
              isChanged && (memo === 'shown' || answerMemo)
                ? memoValue(place)
                : '';
            const box =
              memo === 'boxes'
                ? isChanged
                : memo === 'space' && place < digits && (!add || place > 0);
            return (
              <span
                key={place}
                style={{
                  ...memoStyle,
                  ...(box && { border: '1px dashed #999' }),
                  ...(answerMemo && answerDisplayStyle),
                }}
              >
                {visible}
              </span>
            );
          })}
        </div>
      )}
      <div style={rowStyle}>
        {places.map((place) => (
          <span
            key={place}
            style={{
              ...cellStyle,
              ...(top === undefined && place < digits && writeBoxStyle),
              ...(answerTop && answerDisplayStyle),
            }}
          >
            {!add && memo === 'shown' && changed(place) ? (
              <s>{digitAt(top, place)}</s>
            ) : (
              digitAt(top, place)
            )}
          </span>
        ))}
      </div>
      <div style={{ ...rowStyle, borderBottom: BORDERS.thick }}>
        {places.map((place) => (
          <span key={place} style={cellStyle}>
            {place === digits ? operator : digitAt(bottom, place)}
          </span>
        ))}
      </div>
      <div style={{ ...rowStyle, marginTop: 2 }}>
        {places.map((place) => (
          <span
            key={place}
            style={{
              ...cellStyle,
              ...(result === undefined && place < digits && writeBoxStyle),
              ...(answerResult && answerDisplayStyle),
            }}
          >
            {digitAt(result, place)}
          </span>
        ))}
      </div>
    </div>
  );
};

const Blank: React.FC<{ value: number; shown: boolean; answer: boolean }> = ({
  value,
  shown,
  answer,
}) =>
  shown ? (
    <strong style={answer ? answerDisplayStyle : undefined}>{value}</strong>
  ) : (
    <span
      style={{
        ...writeBoxStyle,
        display: 'inline-block',
        boxSizing: 'border-box',
        width: 46,
        height: 36,
        verticalAlign: 'middle',
      }}
    />
  );

/** 1年生向け。10のまとまりを作る・10からひく考え方を3行で示す。 */
const MakeTenSteps: React.FC<{
  problem: CareProblem;
  shown: boolean;
  answer: boolean;
}> = ({
  problem: { operand1: a, operand2: b, operation, answer: total },
  shown,
  answer,
}) => {
  const blank = (value: number): React.ReactElement => (
    <Blank value={value} shown={shown} answer={answer} />
  );
  return (
    <div style={{ fontSize: 18, lineHeight: '40px' }}>
      {operation === 'addition' ? (
        <>
          <div>
            {a} に {blank(10 - a)} を たすと 10
          </div>
          <div>
            {b} を {10 - a} と {blank(b - (10 - a))} に わける
          </div>
          <div>
            10 と {b - (10 - a)} で {blank(total)}
          </div>
        </>
      ) : (
        <>
          <div>
            {a} を 10 と {blank(a - 10)} に わける
          </div>
          <div>
            10 − {b} ＝ {blank(10 - b)}
          </div>
          <div>
            {10 - b} と {a - 10} で {blank(total)}
          </div>
        </>
      )}
    </div>
  );
};

/** 10のまとまりを5個ずつ区切った図。見本だけ、動かす数・ひく数も示す。 */
const TenCircles: React.FC<{ problem: CareProblem; example: boolean }> = ({
  problem: { operand1: a, operand2: b, operation },
  example,
}) => {
  const add = operation === 'addition';
  const total = add ? (example ? a + b : 10) : a;
  return (
    <div
      role="img"
      aria-label={`${a}${add ? 'に' : 'から'}${b}を${add ? 'たす' : 'ひく'}図`}
      style={{ display: 'flex', margin: '4px 0' }}
    >
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          style={{
            width: 14,
            height: 14,
            boxSizing: 'border-box',
            flexShrink: 0,
            border: '1.5px solid #333',
            borderRadius: '50%',
            marginRight: i === 9 ? 14 : i % 5 === 4 ? 6 : 2,
            fontSize: 14,
            lineHeight: '11px',
            textAlign: 'center',
            background: add && i < a ? '#999' : undefined,
          }}
        >
          {!add && example && i < b ? '×' : ''}
        </span>
      ))}
    </div>
  );
};

/** 1を10こにくずす・10こを1にまとめる様子を、位ごとの○の数で示す。 */
const PlaceValueDiagram: React.FC<{ problem: CareProblem }> = ({ problem }) => {
  const add = problem.operation === 'addition';
  const columns = getCareColumns(
    problem.operand1,
    problem.operand2,
    problem.operation
  );
  const rows = add
    ? [{ label: 'あわせると', count: (i: number): number => columns[i].value }]
    : [
        { label: 'はじめ', count: (i: number): number => columns[i].top },
        {
          label: 'くずすと',
          count: (i: number): number => columns[i].value,
        },
      ];
  const places = columns.map((_, i) => columns.length - 1 - i);
  const circle = places.length === 4 ? 9 : 12;
  return (
    <div data-care-place-values style={{ marginTop: 4, fontSize: 11 }}>
      <div style={{ lineHeight: 1.4 }}>
        {add
          ? '●が10こ あつまると、1つ左の くらいの 1こに なる（1くり上がる）'
          : '1こを くずすと、1つ右の くらいの ●10こに なる'}
        {!add &&
          columns.some((column) => column.top === 0 && column.incoming) &&
          '。0の くらいは 10こ もらって 1こ わたすので 9こ'}
      </div>
      {rows.map(({ label, count }, row) => (
        <div
          key={label}
          style={{
            display: 'grid',
            gridTemplateColumns: `var(--place-value-columns, 58px repeat(${places.length}, ${circle * 10 + 50}px))`,
            alignItems: 'center',
            borderTop: BORDERS.gray,
            minHeight: 20,
          }}
        >
          <span>{label}</span>
          {places.map((place) => {
            const total = count(place);
            const moved = row === rows.length - 1 && columns[place].outgoing;
            return (
              <div
                key={place}
                role="img"
                aria-label={`${label} ${10 ** place}が${total}こ`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  borderLeft: BORDERS.gray,
                  padding: '1px 3px',
                }}
              >
                <span style={{ width: 28, fontSize: 10 }}>{10 ** place}</span>
                <span
                  style={{
                    display: 'grid',
                    gridTemplateColumns: `repeat(10, ${circle}px)`,
                    gap: 1,
                  }}
                >
                  {Array.from({ length: total }, (_, i) => (
                    <span
                      key={i}
                      style={{
                        width: circle,
                        height: circle,
                        boxSizing: 'border-box',
                        border: '1px solid #333',
                        borderRadius: '50%',
                        background: moved && i < 10 ? '#777' : undefined,
                      }}
                    />
                  ))}
                </span>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};

const Estimate: React.FC<{ problem: CareProblem; showAnswer: boolean }> = ({
  problem,
  showAnswer,
}) => {
  const [a, b, total] = getCareEstimate(problem);
  const value = (n: number): React.ReactElement => (
    <span
      style={{
        display: 'inline-block',
        width: 52,
        height: 20,
        lineHeight: '20px',
        borderBottom: BORDERS.standard,
        textAlign: 'center',
        verticalAlign: 'bottom',
        ...(showAnswer && answerDisplayStyle),
      }}
    >
      {showAnswer ? n : ''}
    </span>
  );
  return (
    <div style={{ fontSize: 13, lineHeight: '22px', paddingBottom: 6 }}>
      だいたい（何{PLACE_NAMES[problem.grade - 1]}）{value(a)}{' '}
      {operatorOf(problem)} {value(b)} ＝ {value(total)}
    </div>
  );
};

const operatorOf = (problem: CareProblem): '+' | '−' =>
  problem.operation === 'addition' ? '+' : '−';

const Mistakes: React.FC<{ problem: CareProblem }> = ({ problem }) => (
  <div style={{ fontSize: 10, lineHeight: 1.3, color: COLORS.textDarkRed }}>
    {problem.mistakes.map((mistake) => (
      <div key={mistake.answer}>
        {mistake.answer} → {mistake.reason}
      </div>
    ))}
  </div>
);

/** 1年生の横書きの式 */
const Equation: React.FC<{
  problem: CareProblem;
  shown: boolean;
  answer?: boolean;
}> = ({ problem, shown, answer = false }) => (
  <div style={{ fontSize: 22, lineHeight: '40px', whiteSpace: 'nowrap' }}>
    {problem.operand1} {operatorOf(problem)} {problem.operand2} ＝{' '}
    <Blank value={problem.answer} shown={shown} answer={answer} />
  </div>
);

const CheckCalculation: React.FC<{
  problem: CareProblem;
  showAnswer: boolean;
}> = ({ problem, showAnswer }) => {
  // たし算は順番を入れかえ、ひき算は答えにひいた数をたして確かめる。
  const add = problem.operation === 'addition';
  const top = add ? problem.operand2 : problem.answer;
  const bottom = add ? problem.operand1 : problem.operand2;
  const result = add ? problem.answer : problem.operand1;
  return (
    <div>
      <div style={{ fontSize: 12, lineHeight: 1.5, whiteSpace: 'nowrap' }}>
        {add ? '入れかえて たしかめ' : 'たして たしかめ'}
      </div>
      {problem.grade === 1 ? (
        <div style={{ fontSize: 22, lineHeight: '40px', whiteSpace: 'nowrap' }}>
          <Blank value={top} shown={showAnswer} answer /> + {bottom} ＝{' '}
          <Blank value={result} shown={showAnswer} answer />
        </div>
      ) : (
        <WrittenCalculation
          digits={problem.grade}
          operator="+"
          top={showAnswer ? top : undefined}
          bottom={bottom}
          result={showAnswer ? result : undefined}
          answerTop={showAnswer}
          answerResult={showAnswer}
        />
      )}
    </div>
  );
};

export const CareItem: React.FC<{
  problem: CareProblem;
  number: number;
  showAnswer: boolean;
}> = ({ problem, number, showAnswer }) => {
  const { step, grade, operand1, operand2, answer, shownMistake } = problem;
  const example = step === 'example';
  const label = (
    <div
      style={{
        fontSize: 12,
        lineHeight: 1.5,
        color: COLORS.textGray,
        // 筆算はメモ行の左端が空くので、番号をそこに重ねて高さを節約する。
        ...(grade > 1 && step !== 'correct' && { position: 'absolute' }),
      }}
    >
      ({number})
    </div>
  );
  const solved = showAnswer || example;
  const written = (memo: MemoMode): React.ReactElement => (
    <WrittenCalculation
      digits={grade}
      operator={operatorOf(problem)}
      top={operand1}
      bottom={operand2}
      result={solved ? answer : undefined}
      memo={memo}
      answerResult={showAnswer && !example}
      answerMemo={showAnswer && !example}
    />
  );

  if (step === 'correct' && shownMistake) {
    return (
      <div>
        {label}
        <div
          className="written-steps"
          style={{ display: 'flex', columnGap: 36, alignItems: 'flex-end' }}
        >
          <div>
            <div style={{ fontSize: 12 }}>✕ まちがい</div>
            {grade === 1 ? (
              <div style={{ fontSize: 22, lineHeight: '40px' }}>
                {operand1} {operatorOf(problem)} {operand2} ＝{' '}
                {shownMistake.answer}
              </div>
            ) : (
              <WrittenCalculation
                digits={grade}
                operator={operatorOf(problem)}
                top={operand1}
                bottom={operand2}
                result={shownMistake.answer}
              />
            )}
          </div>
          <div>
            <div style={{ fontSize: 12 }}>○ ただしく</div>
            {grade === 1 ? (
              <Equation problem={problem} shown={showAnswer} answer />
            ) : (
              written('space')
            )}
          </div>
          <div style={{ fontSize: 13, lineHeight: 1.6, flex: 1 }}>
            {grade > 1 && (
              <div>
                はじめに まちがえたのは{' '}
                {showAnswer ? (
                  <strong style={answerDisplayStyle}>
                    {PLACE_NAMES[firstWrongPlace(answer, shownMistake.answer)]}
                  </strong>
                ) : (
                  '（　　）'
                )}{' '}
                のくらい
              </div>
            )}
            <div>
              {grade === 1 ? 'どうして まちがえたのかな？' : 'わけを 書こう'}
            </div>
            <div
              style={{
                minHeight: 28,
                borderBottom: BORDERS.gray,
                ...(showAnswer && answerDisplayStyle),
              }}
            >
              {showAnswer && shownMistake.reason}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (grade === 1) {
    return (
      <div>
        {label}
        <Equation problem={problem} shown={solved} answer={!example} />
        {(example || step === 'guided') && (
          <>
            <TenCircles problem={problem} example={example} />
            <MakeTenSteps problem={problem} shown={solved} answer={!example} />
          </>
        )}
        {step === 'solo' && showAnswer && <Mistakes problem={problem} />}
      </div>
    );
  }

  if (example) {
    return (
      <div>
        {label}
        <div
          className="written-steps"
          style={{ display: 'flex', columnGap: 28, alignItems: 'center' }}
        >
          {written('shown')}
          <ol
            aria-label="考え方"
            style={{ margin: 0, padding: 0, listStyle: 'none', flex: 1 }}
          >
            {explainCareColumns(problem).map((text) => (
              <li key={text} style={{ fontSize: 13, lineHeight: 1.5 }}>
                {text}
              </li>
            ))}
          </ol>
        </div>
        <PlaceValueDiagram problem={problem} />
      </div>
    );
  }

  return (
    <div>
      {label}
      {written(step === 'guided' ? 'boxes' : 'space')}
      {step === 'solo' && showAnswer && <Mistakes problem={problem} />}
    </div>
  );
};

const SECTIONS: { step: CareStep; title: (p: CareProblem) => string }[] = [
  { step: 'example', title: () => 'みほんを みよう' },
  {
    step: 'guided',
    title: (p) =>
      p.grade === 1
        ? '□に はいる かずを かこう'
        : p.operation === 'addition'
          ? '点線の□に くり上がりを書いて 計算しよう'
          : '点線の□に くずしたあとの数を書いて 計算しよう',
  },
  { step: 'correct', title: () => 'まちがいを みつけて なおそう' },
  { step: 'solo', title: () => 'じぶんで やってみよう' },
  {
    step: 'check',
    title: (p) =>
      `${p.operation === 'addition' ? 'くり上がり' : 'くり下がり'}が あるか みわけて、たしかめよう${p.grade > 1 ? '（先に だいたいの答えを 考える）' : ''}`,
  },
];

/** 見本→穴うめ→まちがい直し→自力→たしかめの順に並べる、A4固定レイアウト */
export const CalculationCareSheet: React.FC<{
  problems: CareProblem[];
  showAnswers: boolean;
}> = ({ problems, showAnswers }) => (
  <div
    data-problem-grid
    style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      gap: 6,
    }}
  >
    {SECTIONS.map(({ step, title }, index) => {
      const items = problems.flatMap((problem, i) =>
        problem.step === step ? [{ problem, number: i + 1 }] : []
      );
      if (items.length === 0) return null;
      return (
        <div
          key={step}
          className="avoid-break"
          style={
            step === 'example'
              ? { border: BORDERS.box, borderRadius: 6, padding: '6px 10px' }
              : undefined
          }
        >
          <h3 style={{ fontSize: 14, fontWeight: 700, margin: '0 0 2px' }}>
            {index + 1}. {title(items[0].problem)}
          </h3>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))`,
              columnGap: 12,
            }}
          >
            {items.map(({ problem, number }) => (
              <div
                key={problem.id}
                data-problem-number={number}
                style={
                  step === 'check'
                    ? {
                        display: 'flex',
                        flexWrap: 'wrap',
                        columnGap: 20,
                        alignItems: 'flex-end',
                      }
                    : undefined
                }
              >
                {step === 'check' && problem.grade > 1 && (
                  <div style={{ width: '100%' }}>
                    <Estimate problem={problem} showAnswer={showAnswers} />
                  </div>
                )}
                <CareItem
                  problem={problem}
                  number={number}
                  showAnswer={showAnswers}
                />
                {step === 'check' && (
                  <CheckCalculation
                    problem={problem}
                    showAnswer={showAnswers}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      );
    })}
  </div>
);
