import React from 'react';
import type { CareProblem, CareStep } from '../../types';
import {
  asAddition,
  digitRoot,
  digitSums,
  givenAnswer,
  ninesAgree,
  onesAgree,
  roundToLeading,
  splitAddition,
} from '../../lib/generators/answer-checking';
import { BORDERS, answerDisplayStyle } from '../../config/styles';
import { WrittenCalculation } from './CalculationCare';

interface ItemProps {
  problem: CareProblem;
  showAnswer: boolean;
}

const operatorOf = (p: CareProblem): '+' | '−' =>
  p.operation === 'addition' ? '+' : '−';

/** 下線の記入欄。解答表示では値を赤で示す。 */
export const Fill: React.FC<{
  value: React.ReactNode;
  shown: boolean;
  width?: number;
}> = ({ value, shown, width = 44 }) => (
  <span
    style={{
      display: 'inline-block',
      minWidth: width,
      height: 20,
      lineHeight: '20px',
      borderBottom: BORDERS.standard,
      textAlign: 'center',
      verticalAlign: 'bottom',
      ...(shown && answerDisplayStyle),
    }}
  >
    {shown ? value : ''}
  </span>
);

/** 2つの言葉から選んで囲む欄 */
export const Choice: React.FC<{
  options: readonly [string, string];
  first: boolean;
  shown: boolean;
}> = ({ options, first, shown }) => (
  <span style={{ whiteSpace: 'nowrap' }}>
    （
    {options.map((option, i) => (
      <React.Fragment key={option}>
        {i > 0 && '・'}
        <span
          style={
            shown && first === (i === 0)
              ? {
                  ...answerDisplayStyle,
                  border: '1.5px solid currentColor',
                  borderRadius: 10,
                  padding: '0 4px',
                }
              : undefined
          }
        >
          {option}
        </span>
      </React.Fragment>
    ))}
    ）
  </span>
);

const GivenCalculation: React.FC<{ problem: CareProblem }> = ({ problem }) => (
  <WrittenCalculation
    digits={problem.grade}
    operator={operatorOf(problem)}
    top={problem.operand1}
    bottom={problem.operand2}
    result={givenAnswer(problem)}
  />
);

/** brief は、1桁にした数だけを書く短い形 */
const NinesSteps: React.FC<ItemProps & { answer: number; brief?: boolean }> = ({
  problem,
  showAnswer,
  answer,
  brief = false,
}) => {
  const [x, y, z] = asAddition(problem, answer);
  const add = problem.operation === 'addition';
  const names = add
    ? ['たされる数', 'たす数', '答え']
    : ['答え', 'ひいた数', 'もとの数'];
  return (
    <div style={{ fontSize: 13, lineHeight: '24px', whiteSpace: 'nowrap' }}>
      {!brief &&
        [x, y, z].map((n, i) => (
          <div key={names[i]}>
            {names[i]}{' '}
            <Fill
              value={digitSums(n).slice(1).join('→')}
              shown={showAnswer}
              width={84}
            />
          </div>
        ))}
      <div>
        <Fill value={digitRoot(x)} shown={showAnswer} width={24} />＋
        <Fill value={digitRoot(y)} shown={showAnswer} width={24} />→
        <Fill
          value={digitRoot(digitRoot(x) + digitRoot(y))}
          shown={showAnswer}
          width={24}
        />{' '}
        と <Fill value={digitRoot(z)} shown={showAnswer} width={24} />
      </div>
      {!brief && (
        <Choice
          options={['同じ', 'ちがう']}
          first={ninesAgree(problem, answer)}
          shown={showAnswer}
        />
      )}
    </div>
  );
};

const MethodSteps: React.FC<ItemProps> = ({ problem, showAnswer }) => {
  const { operand1: a, operand2: b, checkMethod } = problem;
  const given = givenAnswer(problem);
  if (checkMethod === 'nines')
    return (
      <NinesSteps problem={problem} showAnswer={showAnswer} answer={given} />
    );
  if (checkMethod === 'estimate') {
    const [x, y] = [roundToLeading(a), roundToLeading(b)];
    return (
      <>
        <div>
          <Fill value={x} shown={showAnswer} />＋
          <Fill value={y} shown={showAnswer} />＝
          <Fill value={x + y} shown={showAnswer} />
        </div>
        <div>
          {given} は{' '}
          <Choice options={['近い', '遠い']} first={false} shown={showAnswer} />
        </div>
      </>
    );
  }
  if (checkMethod === 'ones') {
    const [x, y, z] = asAddition(problem, given);
    return (
      <>
        <div>答え＋ひいた数の 一のくらい</div>
        <div>
          <Fill value={x % 10} shown={showAnswer} width={28} />＋
          <Fill value={y % 10} shown={showAnswer} width={28} />＝
          <Fill value={(x % 10) + (y % 10)} shown={showAnswer} width={28} />
        </div>
        <div>
          もとの数の 一のくらい{' '}
          <Fill value={z % 10} shown={showAnswer} width={24} />
        </div>
        <Choice
          options={['合う', '合わない']}
          first={onesAgree(problem, given)}
          shown={showAnswer}
        />
      </>
    );
  }
  return (
    <>
      {splitAddition(a, b).map(([x, y, sum]) => (
        <div key={`${x}-${y}`}>
          {x}＋{y}＝<Fill value={sum} shown={showAnswer} />
        </div>
      ))}
      <div>
        ぜんぶ たすと <Fill value={a + b} shown={showAnswer} />
      </div>
    </>
  );
};

const METHOD_TITLES = {
  estimate: 'だいたい',
  ones: '一のくらい',
  another: 'ちがう道（くらいごとに たす）',
  nines: '九去法',
} as const;

const Example: React.FC<{ problem: CareProblem }> = ({ problem }) => {
  const { operand1: a, operand2: b, answer, checking } = problem;
  const given = givenAnswer(problem);
  const [x, y] = [roundToLeading(a), roundToLeading(b)];
  const rows: [string, string, string][] =
    checking === 'nines'
      ? [
          ['答え', digitSums(given).join(' → '), ''],
          ['ひいた数', digitSums(b).join(' → '), ''],
          ['もとの数', digitSums(a).join(' → '), ''],
          [
            'くらべる',
            `答え＋ひいた数：${digitRoot(given)}＋${digitRoot(b)} → ${digitRoot(digitRoot(given) + digitRoot(b))}。もとの数：${digitRoot(a)}`,
            '✕ ちがう',
          ],
        ]
      : [
          ['だいたい', `${x}−${y}＝${x - y}。${given}は 近い`, '見つからない'],
          [
            '一のくらい',
            `答え＋ひいた数：${given % 10}＋${b % 10}＝${(given % 10) + (b % 10)}。もとの数の ${a % 10} と 合う`,
            '見つからない',
          ],
          [
            'ちがう道',
            `答え＋ひいた数：${given}＋${b}＝${given + b}。もとは${a}`,
            '✕ 見つかった',
          ],
        ];
  return (
    <div>
      {/* 教材一覧をスマートフォンで見るときは、説明を筆算の下に折り返す。 */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          columnGap: 24,
          alignItems: 'center',
        }}
      >
        <GivenCalculation problem={problem} />
        <div style={{ flex: '1 1 260px', fontSize: 13, lineHeight: 1.7 }}>
          {checking === 'nines' && (
            <div>それぞれの数を、1けたに なるまで 1つずつの数字を たす</div>
          )}
          {rows.map(([name, how, result]) => (
            <div
              key={name}
              style={{
                display: 'grid',
                gridTemplateColumns: '72px 1fr 84px',
                borderBottom: BORDERS.gray,
              }}
            >
              <strong>{name}</strong>
              <span>{how}</span>
              <strong>{result}</strong>
            </div>
          ))}
          <div>
            くり下がりで 十のくらいを 1へらし忘れた。正しい答えは{' '}
            <strong>{answer}</strong>
          </div>
        </div>
      </div>
      <div style={{ marginTop: 4, fontSize: 12, lineHeight: 1.6 }}>
        {checking === 'nines' ? (
          <>
            <div>
              わけ：10＝9＋1、100＝99＋1 なので、数字を たした数は「9でわった
              あまり」と つながっている
            </div>
            <div>
              ちがえば、かならず どこかが まちがい。同じでも、45と54のような
              入れちがいは 見つからない
            </div>
          </>
        ) : (
          <div>
            1つでも おかしければ、計算しなおす。「見つからない」は「正しい」とは
            かぎらないので、さいごは ちがう道で たしかめる
          </div>
        )}
      </div>
    </div>
  );
};

const Judge: React.FC<ItemProps> = ({ problem, showAnswer }) => {
  const wrong = problem.shownMistake;
  return (
    <div style={{ fontSize: 13, lineHeight: '24px' }}>
      <GivenCalculation problem={problem} />
      {problem.checking === 'nines' ? (
        <NinesSteps
          problem={problem}
          showAnswer={showAnswer}
          answer={givenAnswer(problem)}
          brief
        />
      ) : (
        <div
          style={{
            height: 78,
            marginTop: 4,
            border: '1px dashed #999',
            padding: '0 4px',
            fontSize: 11,
            lineHeight: '18px',
          }}
        >
          たしかめ
          {showAnswer && (
            <div style={answerDisplayStyle}>
              <AnotherWay problem={problem} answer={givenAnswer(problem)} />
            </div>
          )}
        </div>
      )}
      <div>
        ○か✕ <Fill value={wrong ? '✕' : '○'} shown={showAnswer} width={28} />
      </div>
      <div>
        ✕なら 正しい答え{' '}
        <Fill value={wrong ? problem.answer : '−'} shown={showAnswer} />
      </div>
      {showAnswer && (
        <div
          style={{ ...answerDisplayStyle, fontSize: 10, lineHeight: '14px' }}
        >
          {wrong?.reason}
        </div>
      )}
    </div>
  );
};

/** 「ちがう道」の解答例 */
const AnotherWay: React.FC<{ problem: CareProblem; answer: number }> = ({
  problem: { operation, operand1: a, operand2: b },
  answer,
}) =>
  operation === 'addition' ? (
    <>
      {splitAddition(a, b)
        .map(([, , sum]) => sum)
        .join('＋')}
      ＝{a + b}
    </>
  ) : (
    <>
      {answer}＋{b}＝{answer + b}
    </>
  );

const Solo: React.FC<ItemProps> = ({ problem, showAnswer }) => (
  <div
    className="written-steps"
    style={{ display: 'flex', columnGap: 14, alignItems: 'flex-end' }}
  >
    <WrittenCalculation
      digits={problem.grade}
      operator={operatorOf(problem)}
      top={problem.operand1}
      bottom={problem.operand2}
      result={showAnswer ? problem.answer : undefined}
      memo="space"
      answerResult={showAnswer}
      answerMemo={showAnswer}
    />
    {problem.checking === 'nines' ? (
      <NinesSteps
        problem={problem}
        showAnswer={showAnswer}
        answer={problem.answer}
      />
    ) : (
      <div
        style={{
          flex: 1,
          height: 116,
          border: '1px dashed #999',
          padding: '0 6px',
          fontSize: 12,
          lineHeight: '20px',
        }}
      >
        えらんだ たしかめ
        {showAnswer && (
          <div style={answerDisplayStyle}>
            れい：
            <AnotherWay problem={problem} answer={problem.answer} />
          </div>
        )}
      </div>
    )}
  </div>
);

const SECTIONS: {
  step: CareStep;
  title: Record<NonNullable<CareProblem['checking']>, string>;
}[] = [
  {
    step: 'example',
    title: {
      basic: 'みほん：この答え、3つの方法で たしかめると？',
      nines: 'みほん：九去法（きゅうきょほう）で たしかめると？',
    },
  },
  {
    step: 'guided',
    title: {
      basic: 'どれも まちがいの答え。それぞれの方法で 見つけて、なおそう',
      nines: '九去法で たしかめよう。ちがうときは 計算しなおそう',
    },
  },
  {
    step: 'correct',
    title: {
      basic: '正しい答えと まちがいの答えを 見分けよう',
      nines: '正しい答えと まちがいの答えを 見分けよう',
    },
  },
  {
    step: 'solo',
    title: {
      basic: '計算して、じぶんで えらんだ方法で たしかめよう',
      nines: '計算して、九去法で たしかめよう',
    },
  },
];

/** 1問分の表示。用紙と、教材一覧の例題で使う。 */
export const CheckingItem: React.FC<ItemProps & { number: number }> = ({
  problem,
  number,
  showAnswer,
}) => (
  <>
    <div style={{ fontSize: 12, lineHeight: 1.5 }}>
      ({number}){' '}
      {problem.checkMethod && problem.checkMethod !== 'nines' && (
        <strong>{METHOD_TITLES[problem.checkMethod]}</strong>
      )}
    </div>
    {problem.step === 'example' && <Example problem={problem} />}
    {problem.step === 'guided' && (
      <div style={{ fontSize: 13, lineHeight: '24px' }}>
        <GivenCalculation problem={problem} />
        <MethodSteps problem={problem} showAnswer={showAnswer} />
        <div>
          {problem.checkMethod === 'nines' && 'ちがうなら '}
          正しい答え{' '}
          <Fill
            value={problem.shownMistake ? problem.answer : '−'}
            shown={showAnswer}
          />
        </div>
      </div>
    )}
    {problem.step === 'correct' && (
      <Judge problem={problem} showAnswer={showAnswer} />
    )}
    {problem.step === 'solo' && (
      <Solo problem={problem} showAnswer={showAnswer} />
    )}
  </>
);

/** 見本→方法を1つずつ→○✕の見分け→自力の順に並べる、A4固定レイアウト */
export function CheckingLayout<T extends { id: string; step: CareStep }>({
  problems,
  kind = 'basic',
  titles,
  renderItem,
}: {
  problems: T[];
  kind?: NonNullable<CareProblem['checking']>;
  /** 検算以外の用紙で、段ごとの見出しを差しかえる */
  titles?: Partial<Record<CareStep, string>>;
  renderItem: (problem: T, number: number) => React.ReactNode;
}): React.ReactElement {
  return (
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
              {index + 1}. {titles?.[step] ?? title[kind]}
            </h3>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))`,
                columnGap: 12,
              }}
            >
              {items.map(({ problem, number }) => (
                <div key={problem.id} data-problem-number={number}>
                  {renderItem(problem, number)}
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export const AnswerCheckingSheet: React.FC<{
  problems: CareProblem[];
  showAnswers: boolean;
}> = ({ problems, showAnswers }) => (
  <CheckingLayout
    problems={problems}
    kind={problems[0]?.checking ?? 'basic'}
    renderItem={(problem, number) => (
      <CheckingItem
        problem={problem}
        number={number}
        showAnswer={showAnswers}
      />
    )}
  />
);
