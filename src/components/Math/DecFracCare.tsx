import React from 'react';
import type { DecFracAnswer, DecFracProblem, Fraction } from '../../types';
import {
  formatDecimal,
  gcd,
  improper,
  parseDecimal,
  reduce,
} from '../../lib/generators/care-decimal-fraction';
import { answerDisplayStyle } from '../../config/styles';
import { CheckingLayout, Fill } from './AnswerChecking';

interface ItemProps {
  problem: DecFracProblem;
  showAnswer: boolean;
}

/** blank は記入欄、answer は解答（赤）、plain は見本の数（黒） */
type Mode = 'blank' | 'answer' | 'plain';
const modeOf = (showAnswer: boolean): Mode => (showAnswer ? 'answer' : 'blank');

interface StepProps {
  problem: DecFracProblem;
  mode: Mode;
}

/** 数の記入欄。見本では、ふつうの数として示す。 */
const Blank: React.FC<{
  value: React.ReactNode;
  mode: Mode;
  width?: number;
}> = ({ value, mode, width = 44 }) =>
  mode === 'plain' ? (
    <strong>{value}</strong>
  ) : (
    <Fill value={value} shown={mode === 'answer'} width={width} />
  );

const SIGNS = {
  addition: '＋',
  subtraction: '−',
  multiplication: '×',
  division: '÷',
} as const;

/* ---------- 分数の表示 ---------- */

// 分子・分母は div にする。印刷される式を検算するテストで、数字どうしがつながらない。
const stackStyle: React.CSSProperties = {
  display: 'inline-flex',
  flexDirection: 'column',
  alignItems: 'center',
  verticalAlign: 'middle',
  lineHeight: 1.15,
  margin: '0 2px',
};
const barStyle: React.CSSProperties = {
  borderTop: '1.5px solid currentColor',
  alignSelf: 'stretch',
};

const Stack: React.FC<{ top: React.ReactNode; bottom: React.ReactNode }> = ({
  top,
  bottom,
}) => (
  <div style={stackStyle}>
    <div style={{ padding: '0 3px' }}>{top}</div>
    <div style={barStyle} />
    <div style={{ padding: '0 3px' }}>{bottom}</div>
  </div>
);

export const FractionView: React.FC<{ value: Fraction }> = ({ value }) => (
  <>
    {value.whole ? <span>{value.whole}</span> : null}
    <Stack top={value.n} bottom={value.d} />
  </>
);

/** 仮分数の答えには、帯分数も添える */
const mixedOf = ({ n, d }: Fraction): Fraction | undefined =>
  n > d && n % d !== 0 ? { whole: Math.floor(n / d), n: n % d, d } : undefined;

const ValueView: React.FC<{ value: DecFracAnswer; withMixed?: boolean }> = ({
  value,
  withMixed = false,
}) => {
  if (typeof value === 'string') return <span>{value}</span>;
  if (!value.whole && value.n % value.d === 0)
    return <span>{value.n / value.d}</span>;
  const mixed = withMixed && !value.whole && mixedOf(value);
  return (
    <>
      <FractionView value={value} />
      {mixed && (
        <span style={{ fontSize: '0.75em' }}>
          （<FractionView value={mixed} />）
        </span>
      )}
    </>
  );
};

const boxStyle: React.CSSProperties = {
  minWidth: 24,
  height: 19,
  lineHeight: '19px',
  border: '1px solid #999',
  textAlign: 'center',
  margin: '1px 0',
};

/** 分数の記入欄。分子・分母の□に書く */
const FractionFill: React.FC<{ value: Fraction; mode: Mode }> = ({
  value,
  mode,
}) => {
  if (mode === 'plain')
    return (
      <strong>
        <FractionView value={value} />
      </strong>
    );
  const box = (n: number): React.ReactNode => (
    <div style={{ ...boxStyle, ...(mode === 'answer' && answerDisplayStyle) }}>
      {mode === 'answer' ? n : ''}
    </div>
  );
  return <Stack top={box(value.n)} bottom={box(value.d)} />;
};

/** 答えの欄。小数は下線、分数は分子・分母の空欄 */
const AnswerFill: React.FC<{
  problem: DecFracProblem;
  shown: boolean;
  /** 4つ並べる自力の欄は幅がせまいので、帯分数を添えない */
  narrow?: boolean;
}> = ({ problem, shown, narrow = false }) => {
  const { answer, remainder } = problem;
  if (remainder !== undefined)
    return (
      <span style={{ whiteSpace: 'nowrap' }}>
        商 <Fill value={answer as string} shown={shown} width={36} /> あまり{' '}
        <Fill value={remainder} shown={shown} width={36} />
      </span>
    );
  if (typeof answer === 'string')
    return <Fill value={answer} shown={shown} width={narrow ? 44 : 56} />;
  return shown ? (
    <span style={answerDisplayStyle}>
      <ValueView value={answer} withMixed={!narrow} />
    </span>
  ) : (
    <FractionFill value={answer} mode="blank" />
  );
};

const Expression: React.FC<{
  problem: DecFracProblem;
  result?: React.ReactNode;
}> = ({ problem, result }) => (
  <div
    style={{
      fontSize: 18,
      // 分数は上下に高いので、行を高くする
      lineHeight: typeof problem.left === 'string' ? '30px' : '46px',
      whiteSpace: 'nowrap',
      display: 'flex',
      alignItems: 'center',
      gap: 4,
    }}
  >
    <ValueView value={problem.left} /> {SIGNS[problem.operation]}{' '}
    <ValueView value={problem.right} /> ＝ {result}
  </div>
);

/* ---------- 穴うめの手順 ---------- */

const Line: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 3,
      minHeight: 24,
    }}
  >
    {children}
  </div>
);

function DecimalMultSteps({ problem, mode }: StepProps): React.ReactNode {
  const [a, b] = [problem.left, problem.right].map((x) =>
    parseDecimal(x as string)
  );
  const product = a.int * b.int;
  const places = a.places + b.places;
  return (
    <>
      <Line>
        小数点を とって {a.int} × {b.int} ＝{' '}
        <Blank value={product} mode={mode} />
      </Line>
      <Line>
        小数点の下は {a.places} ＋ {b.places} ＝{' '}
        <Blank value={places} mode={mode} width={28} /> けた
      </Line>
      {problem.variant === 'trailing-zero' && (
        <Line>小数点を うってから、いちばん下の 0を 消す</Line>
      )}
      {problem.variant === 'small' && (
        <Line>けたが たりない ところは、0を 書き足す</Line>
      )}
    </>
  );
}

function DecimalDivSteps({ problem, mode }: StepProps): React.ReactNode {
  // 小数のわり算では、数はすべて小数の文字列
  const [left, right, answer] = [
    problem.left,
    problem.right,
    problem.answer,
  ] as string[];
  const divisor = parseDecimal(right).int;
  const dividend = parseDecimal(left);
  // 10倍すると、小数点の下のけた数が1つへる。
  const movedText = formatDecimal({ ...dividend, places: dividend.places - 1 });
  const remainder =
    problem.remainder === undefined
      ? undefined
      : parseDecimal(problem.remainder).int;
  return (
    <>
      <Line>
        わる数を 整数に {right} →{' '}
        <Blank value={divisor} mode={mode} width={32} />
      </Line>
      <Line>
        わられる数も 10倍 {left} →{' '}
        <Blank value={movedText} mode={mode} width={44} />
      </Line>
      {problem.variant === 'decimal-quotient' && (
        <Line>商の 小数点は、うつした あとの 小数点に そろえる</Line>
      )}
      {remainder !== undefined && (
        <>
          <Line>
            {movedText} ÷ {divisor} ＝ {answer} あまり{' '}
            <Blank value={remainder} mode={mode} width={28} />
          </Line>
          <Line>
            あまりは もとの 小数点で →{' '}
            <Blank value={problem.remainder} mode={mode} width={40} />
          </Line>
          <Line>
            たしかめ {right} × {answer} ＋ {problem.remainder} ＝{' '}
            <Blank value={left} mode={mode} width={44} />
          </Line>
        </>
      )}
    </>
  );
}

function FractionAddSubSteps({ problem, mode }: StepProps): React.ReactNode {
  const [a, b] = [problem.left, problem.right] as Fraction[];
  const common = (a.d * b.d) / gcd(a.d, b.d);
  const [x, y] = [(a.n * common) / a.d, (b.n * common) / b.d];
  const top = problem.operation === 'addition' ? x + y : x - y;
  return (
    <>
      <Line>
        分母を <Blank value={common} mode={mode} width={28} /> に そろえる
      </Line>
      <Line>
        <FractionView value={a} /> ＝{' '}
        <FractionFill value={{ n: x, d: common }} mode={mode} />
        、
        <FractionView value={b} /> ＝{' '}
        <FractionFill value={{ n: y, d: common }} mode={mode} />
      </Line>
      <Line>
        分子を {SIGNS[problem.operation] === '＋' ? 'たす' : 'ひく'}{' '}
        <FractionFill value={{ n: top, d: common }} mode={mode} />
        {problem.variant === 'reduce' ? ' → 約分する' : ' → 約分できるか 見る'}
      </Line>
    </>
  );
}

function FractionMultDivSteps({ problem, mode }: StepProps): React.ReactNode {
  const left = problem.left as Fraction;
  const right = problem.right as Fraction;
  const a = improper(left);
  const b =
    problem.operation === 'division' ? { n: right.d, d: right.n } : right;
  return (
    <>
      {problem.variant === 'mixed' && (
        <Line>
          帯分数を 仮分数に <FractionView value={left} /> ＝{' '}
          <FractionFill value={a} mode={mode} />
        </Line>
      )}
      {problem.operation === 'division' && (
        <Line>
          わる数を 逆数に <FractionView value={right} /> →{' '}
          <FractionFill value={b} mode={mode} />
        </Line>
      )}
      <Line>
        <Stack top={`${a.n} × ${b.n}`} bottom={`${a.d} × ${b.d}`} />の
        とちゅうで 約分 →{' '}
        <FractionFill
          value={reduce({ n: a.n * b.n, d: a.d * b.d })}
          mode={mode}
        />
      </Line>
    </>
  );
}

const Steps: React.FC<StepProps> = (props) => {
  switch (props.problem.topic) {
    case 'dec-mult':
      return <>{DecimalMultSteps(props)}</>;
    case 'dec-div':
      return <>{DecimalDivSteps(props)}</>;
    case 'frac-add-sub':
      return <>{FractionAddSubSteps(props)}</>;
    case 'frac-mult-div':
      return <>{FractionMultDivSteps(props)}</>;
  }
};

/* ---------- 見本 ---------- */

const TIPS: Record<DecFracProblem['topic'], string[]> = {
  'dec-mult': [
    '小数点を そろえるのは たし算・ひき算。かけ算は 小数点の下の けた数を たす',
    '0.3×0.2 は 6 → 0.06。けたが たりなければ 0を 書き足す',
    '2.5×1.4 は 350 → 3.50 → 3.5。0を 消すのは 小数点を うってから',
  ],
  'dec-div': [
    'わる数と わられる数を、同じだけ 10倍する',
    '商の 小数点は、うつした あとの わられる数の 小数点に そろえる',
    'あまりの 小数点は、もとの わられる数の 小数点に そろえる',
  ],
  'frac-add-sub': [
    '分母どうしは たさない。通分して、分母を そろえてから 分子を 計算する',
    '通分では、分母に かけた数を 分子にも かける',
    '答えは 約分できるか 見る',
  ],
  'frac-mult-div': [
    'わり算は、わる数（うしろの数）を 逆数にして かける',
    '帯分数は、先に 仮分数に なおす',
    'かける前に 約分すると、計算が 楽で まちがえにくい',
  ],
};

const Example: React.FC<{ problem: DecFracProblem }> = ({ problem }) => (
  <div>
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        columnGap: 24,
        alignItems: 'center',
      }}
    >
      <Expression
        problem={problem}
        result={
          <>
            <ValueView value={problem.answer} />
            {problem.remainder !== undefined && ` あまり ${problem.remainder}`}
          </>
        }
      />
      <div style={{ flex: '1 1 260px', fontSize: 13, lineHeight: 1.6 }}>
        <Steps problem={problem} mode="plain" />
      </div>
    </div>
    <div style={{ marginTop: 4, fontSize: 12, lineHeight: 1.6 }}>
      <div>よくある まちがい</div>
      {TIPS[problem.topic].map((tip) => (
        <div key={tip}>・{tip}</div>
      ))}
    </div>
  </div>
);

/* ---------- まちがい直し・自力 ---------- */

const WorkBox: React.FC<{
  height: number;
  children?: React.ReactNode;
}> = ({ height, children }) => (
  <div
    style={{
      height,
      marginTop: 4,
      border: '1px dashed #999',
      padding: '0 4px',
      fontSize: 11,
      lineHeight: '16px',
      overflow: 'hidden',
    }}
  >
    計算
    {children && <div style={answerDisplayStyle}>{children}</div>}
  </div>
);

const Correction: React.FC<ItemProps> = ({ problem, showAnswer }) => {
  const mistake = problem.shownMistake!;
  return (
    <div style={{ fontSize: 13, lineHeight: '22px' }}>
      <div style={{ fontSize: 12 }}>✕ まちがい</div>
      <Expression
        problem={problem}
        result={
          <>
            <ValueView value={mistake.answer} />
            {mistake.remainder !== undefined && ` あまり ${mistake.remainder}`}
          </>
        }
      />
      <div>
        わけ{' '}
        <Blank value={mistake.reason} mode={modeOf(showAnswer)} width={240} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        ○ 正しい答え <AnswerFill problem={problem} shown={showAnswer} />
      </div>
      <WorkBox height={52} />
    </div>
  );
};

/** 解答用紙に出す、自力の問題の手がかり */
function hint(problem: DecFracProblem): string {
  switch (problem.topic) {
    case 'dec-mult': {
      const [a, b] = [problem.left, problem.right].map((x) =>
        parseDecimal(x as string)
      );
      return `${a.int}×${b.int}＝${a.int * b.int}、小数点の下 ${a.places + b.places}けた`;
    }
    case 'dec-div':
      return problem.remainder === undefined
        ? 'わる数と わられる数を 10倍'
        : `たしかめ ${problem.right}×${problem.answer as string}＋${problem.remainder}＝${problem.left}`;
    case 'frac-add-sub': {
      const [a, b] = [problem.left, problem.right] as Fraction[];
      return `分母を ${(a.d * b.d) / gcd(a.d, b.d)}に そろえる`;
    }
    case 'frac-mult-div':
      return problem.variant === 'mixed'
        ? '帯分数を 仮分数に'
        : problem.operation === 'division'
          ? 'わる数を 逆数に'
          : 'とちゅうで 約分';
  }
}

const Solo: React.FC<ItemProps> = ({ problem, showAnswer }) => (
  <div style={{ fontSize: 13, lineHeight: '22px' }}>
    <Expression
      problem={problem}
      result={
        problem.remainder === undefined ? (
          <AnswerFill problem={problem} shown={showAnswer} narrow />
        ) : undefined
      }
    />
    {problem.remainder !== undefined && (
      <>
        <div style={{ fontSize: 11 }}>商は 整数で、あまりも 出す</div>
        <AnswerFill problem={problem} shown={showAnswer} narrow />
      </>
    )}
    <WorkBox height={problem.remainder !== undefined ? 64 : 96}>
      {showAnswer && hint(problem)}
    </WorkBox>
  </div>
);

/** 1問分の表示。用紙と、教材一覧の例題で使う。 */
export const DecFracItem: React.FC<ItemProps & { number: number }> = ({
  problem,
  number,
  showAnswer,
}) => (
  <>
    <div style={{ fontSize: 12, lineHeight: 1.5 }}>({number})</div>
    {problem.step === 'example' && <Example problem={problem} />}
    {problem.step === 'guided' && (
      <div style={{ fontSize: 13, lineHeight: '22px' }}>
        <Expression
          problem={problem}
          result={
            problem.remainder === undefined ? (
              <AnswerFill problem={problem} shown={showAnswer} />
            ) : undefined
          }
        />
        {problem.remainder !== undefined && (
          <AnswerFill problem={problem} shown={showAnswer} />
        )}
        <Steps problem={problem} mode={modeOf(showAnswer)} />
      </div>
    )}
    {problem.step === 'correct' && (
      <Correction problem={problem} showAnswer={showAnswer} />
    )}
    {problem.step === 'solo' && (
      <Solo problem={problem} showAnswer={showAnswer} />
    )}
  </>
);

const TITLES = {
  example: 'みほんを みよう',
  guided: '□に 数を 書いて 計算しよう',
  correct: 'まちがいを 見つけて なおそう',
  solo: 'じぶんで やってみよう',
};

export const DecFracCareSheet: React.FC<{
  problems: DecFracProblem[];
  showAnswers: boolean;
}> = ({ problems, showAnswers }) => (
  <CheckingLayout
    problems={problems}
    titles={TITLES}
    renderItem={(problem, number) => (
      <DecFracItem problem={problem} number={number} showAnswer={showAnswers} />
    )}
  />
);
