import React from 'react';
import type { StrategyProblem, StrategyWay } from '../../types';
import { nearestHundred } from '../../lib/generators/strategy-choice';
import { BORDERS, answerDisplayStyle } from '../../config/styles';
import { CheckingLayout, Choice, Fill } from './AnswerChecking';

interface ItemProps {
  problem: StrategyProblem;
  showAnswer: boolean;
}

const SIGNS = {
  addition: '＋',
  subtraction: '−',
  multiplication: '×',
} as const;

const expressionOf = (p: StrategyProblem): string =>
  `${p.operand1} ${SIGNS[p.operation]} ${p.operand2}`;

const WAY_TITLES: Record<StrategyWay, string> = {
  'round-add': '切りのいい数で たして、なおす',
  'round-sub': '切りのいい数で ひいて、なおす',
  'count-up': 'たして かぞえる',
  half: '×5は ÷2して ×10',
  quarter: '×25は ÷4して ×100',
  'near-hundred': '100で かけて、なおす',
  written: '筆算',
};

/** くふうに使う数（298＋147 なら 298）と、もう一方の数 */
function splitOperands(p: StrategyProblem): { key: number; other: number } {
  const { operand1: a, operand2: b, way } = p;
  const isKey = (n: number): boolean => {
    switch (way) {
      case 'round-add':
      case 'round-sub':
        return Math.abs(nearestHundred(n).gap) <= 3;
      case 'half':
        return n === 5;
      case 'quarter':
        return n === 25;
      case 'near-hundred':
        return n >= 98 && n <= 102;
      default:
        return false;
    }
  };
  return way !== 'round-sub' && isKey(a)
    ? { key: a, other: b }
    : { key: b, other: a };
}

/** 選んだわけ。解答用紙に示す。 */
function reasonOf(p: StrategyProblem): string {
  const { key } = splitOperands(p);
  switch (p.way) {
    case 'round-add':
    case 'round-sub':
      return `${key}は ${nearestHundred(key).round}に 近い`;
    case 'count-up':
      return `${p.operand1}は 切りのいい数。${p.operand2}から たして かぞえる`;
    case 'half':
      return '5を かける。半分にして 10倍';
    case 'quarter':
      return `25を かける。${splitOperands(p).other}は 4で わりきれる`;
    case 'near-hundred':
      return `${key}は 100に 近い`;
    case 'written':
      return p.operation === 'multiplication'
        ? '5・25や 切りのいい数に 近い数がない'
        : 'どの数も 切りのいい数から 遠い';
  }
}

/** 文字（null なら空欄）と、空欄に入る数 */
type Part = [string | null, number];

/** くふうの手順。空欄のところを子どもが書く。 */
function trickLines(p: StrategyProblem): Part[][] {
  const { key, other } = splitOperands(p);
  const text = (s: string): Part => [s, NaN];
  const fill = (n: number): Part => [null, n];
  switch (p.way) {
    case 'round-add': {
      const { round, gap } = nearestHundred(key);
      return [
        [text(`${other} ＋ ${round} ＝ `), fill(other + round)],
        [
          text(
            `${Math.abs(gap)} ${gap < 0 ? 'たしすぎた' : 'たりない'}ので ${other + round} ${gap < 0 ? '−' : '＋'} ${Math.abs(gap)} ＝ `
          ),
          fill(p.answer),
        ],
      ];
    }
    case 'round-sub': {
      const { round, gap } = nearestHundred(key);
      const a = p.operand1;
      return [
        [text(`${a} − ${round} ＝ `), fill(a - round)],
        [
          text(
            `${Math.abs(gap)} ${gap < 0 ? 'ひきすぎた' : 'ひきたりない'}ので ${a - round} ${gap < 0 ? '＋' : '−'} ${Math.abs(gap)} ＝ `
          ),
          fill(p.answer),
        ],
      ];
    }
    case 'count-up': {
      const [top, b] = [p.operand1, p.operand2];
      const next = Math.ceil(b / 100) * 100;
      return [
        [text(`${b} ＋ `), fill(next - b), text(` ＝ ${next}`)],
        [text(`${next} ＋ `), fill(top - next), text(` ＝ ${top}`)],
        [
          text('あわせて '),
          fill(next - b),
          text(' ＋ '),
          fill(top - next),
          text(' ＝ '),
          fill(p.answer),
        ],
      ];
    }
    case 'half':
      return [
        [text(`${other} ÷ 2 ＝ `), fill(other / 2)],
        [text(`${other / 2} × 10 ＝ `), fill(p.answer)],
      ];
    case 'quarter':
      return [
        [text(`${other} ÷ 4 ＝ `), fill(other / 4)],
        [text(`${other / 4} × 100 ＝ `), fill(p.answer)],
      ];
    case 'near-hundred': {
      const gap = key - 100;
      const sign = gap < 0 ? '−' : '＋';
      // 99・101 は、もう一方の数をそのままひく・たすだけなので、1×33 の式を書かない。
      if (Math.abs(gap) === 1)
        return [
          [text(`100 × ${other} ＝ `), fill(100 * other)],
          [text(`${key}は 100より 1 ${gap < 0 ? '小さい' : '大きい'}`)],
          [text(`${100 * other} ${sign} ${other} ＝ `), fill(p.answer)],
        ];
      return [
        [text(`100 × ${other} ＝ `), fill(100 * other)],
        [text(`${Math.abs(gap)} × ${other} ＝ `), fill(Math.abs(gap) * other)],
        [
          text(`${100 * other} ${sign} ${Math.abs(gap) * other} ＝ `),
          fill(p.answer),
        ],
      ];
    }
    case 'written':
      return [];
  }
}

const TrickSteps: React.FC<ItemProps> = ({ problem, showAnswer }) => (
  <>
    {trickLines(problem).map((parts, i) => (
      <div key={i} style={{ whiteSpace: 'nowrap' }}>
        {parts.map(([label, value], j) =>
          label === null ? (
            <Fill
              key={j}
              value={value}
              shown={showAnswer}
              width={value >= 1000 ? 48 : 36}
            />
          ) : (
            <React.Fragment key={j}>{label}</React.Fragment>
          )
        )}
      </div>
    ))}
  </>
);

const lineText = (parts: Part[]): string =>
  parts
    .map(([label, value]) => (label === null ? String(value) : label))
    .join('');

/** 「れい：」として解答用紙に出す、くふうの式 */
const trickText = (p: StrategyProblem): string =>
  trickLines(p).map(lineText).join('、');

/** 見本の筆算。数字を右にそろえる。 */
const Vertical: React.FC<{ rows: string[]; ruleAfter: number[] }> = ({
  rows,
  ruleAfter,
}) => (
  <div
    style={{
      fontFamily: 'monospace',
      fontSize: 17,
      lineHeight: '22px',
      textAlign: 'right',
      whiteSpace: 'pre',
      width: '6ch',
    }}
  >
    {rows.map((row, i) => (
      <div
        key={i}
        style={
          ruleAfter.includes(i) ? { borderBottom: BORDERS.standard } : undefined
        }
      >
        {row}
      </div>
    ))}
  </div>
);

function writtenRows(p: StrategyProblem): {
  rows: string[];
  ruleAfter: number[];
  note: string;
} {
  const { operand1: a, operand2: b } = p;
  if (p.operation === 'multiplication')
    return {
      rows: [
        String(a),
        `×${b}`,
        String(a * (b % 10)),
        `${a * Math.floor(b / 10)} `,
        String(p.answer),
      ],
      ruleAfter: [1, 3],
      note: 'かけ算 2回と、ずらして たす',
    };
  return {
    rows: [String(a), `${SIGNS[p.operation]}${b}`, String(p.answer)],
    ruleAfter: [1],
    note: 'くり下がりが 2回 つづく',
  };
}

const EXAMPLE_SIGNS: Record<StrategyProblem['strategy'], string[]> = {
  'add-sub': [
    '298、503 のように 切りのいい数に 近い数 → 切りのいい数で 計算して、なおす',
    'ひかれる数が 500、1000 のような 切りのいい数 → たして かぞえる',
  ],
  mult: [
    '×5 → ÷2して ×10　×25 → ÷4して ×100',
    '99、101 のように 100に 近い数 → 100で かけて、なおす',
  ],
};

const Example: React.FC<{ problem: StrategyProblem }> = ({ problem }) => {
  const written = writtenRows(problem);
  return (
    <div>
      <div style={{ fontSize: 18, lineHeight: '26px' }}>
        {expressionOf(problem)}
      </div>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          columnGap: 24,
          rowGap: 4,
          fontSize: 13,
          lineHeight: 1.7,
        }}
      >
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <strong>筆算</strong>
          <Vertical rows={written.rows} ruleAfter={written.ruleAfter} />
          <span>{written.note}</span>
        </div>
        <div style={{ flex: '1 1 220px' }}>
          <strong>くふう：{WAY_TITLES[problem.way]}</strong>
          {/* 見本の数は答えの色にせず、ふつうの文字で示す。 */}
          {trickLines(problem).map((parts, i) => (
            <div key={i}>{lineText(parts)}</div>
          ))}
          <div>
            答えは どちらも <strong>{problem.answer}</strong>。くふうが 楽
          </div>
        </div>
      </div>
      <div style={{ marginTop: 4, fontSize: 12, lineHeight: 1.6 }}>
        <div>くふうの しるし</div>
        {EXAMPLE_SIGNS[problem.strategy].map((sign) => (
          <div key={sign}>・{sign}</div>
        ))}
        <div>・しるしが なければ 筆算。どちらで 解いても 答えは 同じ</div>
      </div>
    </div>
  );
};

const WorkBox: React.FC<{
  label: string;
  height: number;
  /** 4つ並べる欄は、解答の文字を小さくする */
  small?: boolean;
  children?: React.ReactNode;
}> = ({ label, height, small = false, children }) => (
  <div
    style={{
      flex: 1,
      height,
      marginTop: 4,
      border: '1px dashed #999',
      padding: '0 4px',
      fontSize: small ? 10 : 11,
      lineHeight: small ? '13px' : '16px',
      overflow: 'hidden',
    }}
  >
    {label}
    {children && <div style={answerDisplayStyle}>{children}</div>}
  </div>
);

const Answer: React.FC<ItemProps & { compact?: boolean }> = ({
  problem,
  showAnswer,
  compact = false,
}) => (
  <div
    style={{
      fontSize: compact ? 16 : 18,
      lineHeight: '26px',
      whiteSpace: 'nowrap',
    }}
  >
    {expressionOf(problem)} ＝{' '}
    <Fill value={problem.answer} shown={showAnswer} width={compact ? 48 : 60} />
  </div>
);

const Choose: React.FC<ItemProps> = ({ problem, showAnswer }) => (
  <div style={{ fontSize: 13, lineHeight: '24px' }}>
    <Answer problem={problem} showAnswer={showAnswer} compact />
    <Choice
      options={['筆算', 'くふう']}
      first={problem.way === 'written'}
      shown={showAnswer}
    />
    <WorkBox label="計算" height={92} small>
      {showAnswer && (
        <>
          <div>{reasonOf(problem)}</div>
          {problem.way !== 'written' && <div>{trickText(problem)}</div>}
        </>
      )}
    </WorkBox>
  </div>
);

const Solo: React.FC<ItemProps> = ({ problem, showAnswer }) => (
  <div style={{ fontSize: 13, lineHeight: '24px' }}>
    <Answer problem={problem} showAnswer={showAnswer} />
    <div>
      えらんだ 方法{' '}
      <Choice
        options={['筆算', 'くふう']}
        first={problem.way === 'written'}
        shown={showAnswer}
      />
    </div>
    <div>
      わけ <Fill value={reasonOf(problem)} shown={showAnswer} width={220} />
    </div>
    <WorkBox label="計算" height={110}>
      {showAnswer && problem.way !== 'written' && `れい：${trickText(problem)}`}
    </WorkBox>
  </div>
);

/** 1問分の表示。用紙と、教材一覧の例題で使う。 */
export const StrategyItem: React.FC<ItemProps & { number: number }> = ({
  problem,
  number,
  showAnswer,
}) => (
  <>
    <div style={{ fontSize: 12, lineHeight: 1.5 }}>
      ({number}){' '}
      {problem.step === 'guided' && <strong>{WAY_TITLES[problem.way]}</strong>}
    </div>
    {problem.step === 'example' && <Example problem={problem} />}
    {problem.step === 'guided' && (
      <div style={{ fontSize: 13, lineHeight: '24px' }}>
        <Answer problem={problem} showAnswer={showAnswer} />
        <TrickSteps problem={problem} showAnswer={showAnswer} />
      </div>
    )}
    {problem.step === 'correct' && (
      <Choose problem={problem} showAnswer={showAnswer} />
    )}
    {problem.step === 'solo' && (
      <Solo problem={problem} showAnswer={showAnswer} />
    )}
  </>
);

const TITLES = {
  example: 'みほん：同じ 問題を、筆算と くふうで 解くと？',
  guided: 'くふうして 解こう',
  correct: '筆算と くふう、楽なほうに ○を つけて 解こう',
  solo: '方法を えらび、わけを 書いて 解こう',
};

export const StrategySheet: React.FC<{
  problems: StrategyProblem[];
  showAnswers: boolean;
}> = ({ problems, showAnswers }) => (
  <CheckingLayout
    problems={problems}
    titles={TITLES}
    renderItem={(problem, number) => (
      <StrategyItem
        problem={problem}
        number={number}
        showAnswer={showAnswers}
      />
    )}
  />
);
