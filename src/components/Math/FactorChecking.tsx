import React from 'react';
import type { FactorCheckProblem } from '../../types';
import { digitRoot, digitSums } from '../../lib/generators/answer-checking';
import {
  estimateFactors,
  factorNinesAgree,
  formatResult,
  givenResult,
  restore,
  splitMultiplication,
} from '../../lib/generators/factor-checking';
import { BORDERS, answerDisplayStyle } from '../../config/styles';
import { CheckingLayout, Choice, Fill } from './AnswerChecking';

interface ItemProps {
  problem: FactorCheckProblem;
  showAnswer: boolean;
}

const expressionOf = (p: FactorCheckProblem): string =>
  `${p.operand1} ${p.operation === 'division' ? '÷' : '×'} ${p.operand2}`;

const GivenExpression: React.FC<{ problem: FactorCheckProblem }> = ({
  problem,
}) => (
  <div style={{ fontSize: 18, lineHeight: '26px', whiteSpace: 'nowrap' }}>
    <div>{expressionOf(problem)}</div>
    <div>＝ {formatResult(givenResult(problem))}</div>
  </div>
);

/** brief は、1桁にした数だけを書く短い形 */
const NinesSteps: React.FC<ItemProps & { answer: number; brief?: boolean }> = ({
  problem,
  showAnswer,
  answer,
  brief = false,
}) => {
  const { operand1: x, operand2: y } = problem;
  const rows: [string, number][] = [
    ['かけられる数', x],
    ['かける数', y],
    ['答え', answer],
  ];
  return (
    <div style={{ fontSize: 13, lineHeight: '24px', whiteSpace: 'nowrap' }}>
      {!brief &&
        rows.map(([name, n]) => (
          <div key={name}>
            {name}{' '}
            <Fill
              value={digitSums(n).slice(1).join('→')}
              shown={showAnswer}
              width={76}
            />
          </div>
        ))}
      <div>
        <Fill value={digitRoot(x)} shown={showAnswer} width={24} />×
        <Fill value={digitRoot(y)} shown={showAnswer} width={24} />→
        <Fill
          value={digitRoot(digitRoot(x) * digitRoot(y))}
          shown={showAnswer}
          width={24}
        />{' '}
        と <Fill value={digitRoot(answer)} shown={showAnswer} width={24} />
      </div>
      {!brief && (
        <Choice
          options={['同じ', 'ちがう']}
          first={factorNinesAgree(problem, answer)}
          shown={showAnswer}
        />
      )}
    </div>
  );
};

const METHOD_TITLES = {
  estimate: 'だいたい',
  ones: '一のくらい',
  parts: 'ちがう道（くらいごとに かける）',
  remainder: 'あまりを 見る',
  restore: 'もどす',
  nines: '',
} as const;

const MethodSteps: React.FC<ItemProps> = ({ problem, showAnswer }) => {
  const { operand1: a, operand2: b, checkMethod } = problem;
  const given = givenResult(problem);
  switch (checkMethod) {
    case 'nines':
      return (
        <NinesSteps
          problem={problem}
          showAnswer={showAnswer}
          answer={given.answer}
        />
      );
    case 'estimate': {
      const [x, y, estimate] = estimateFactors(problem);
      const division = problem.operation === 'division';
      return (
        <>
          {division && <div>百のくらいだけで 考える</div>}
          <div>
            <Fill value={x} shown={showAnswer} />
            {division ? '÷' : '×'}
            <Fill value={y} shown={showAnswer} width={32} />＝
            <Fill value={estimate} shown={showAnswer} />
          </div>
          <div>
            {given.answer} は{' '}
            <Choice
              options={['近い', '遠い']}
              first={false}
              shown={showAnswer}
            />
          </div>
        </>
      );
    }
    case 'ones': {
      const product = (a % 10) * (b % 10);
      return (
        <>
          <div>一のくらいどうしを かける</div>
          <div>
            <Fill value={a % 10} shown={showAnswer} width={28} />×
            <Fill value={b % 10} shown={showAnswer} width={28} />＝
            <Fill value={product} shown={showAnswer} width={32} />
          </div>
          <div>
            答えの 一のくらい{' '}
            <Fill value={given.answer % 10} shown={showAnswer} width={24} />
          </div>
          <Choice
            options={['合う', '合わない']}
            first={product % 10 === given.answer % 10}
            shown={showAnswer}
          />
        </>
      );
    }
    case 'parts':
      return (
        <>
          {splitMultiplication(a, b).map(([x, y, product]) => (
            <div key={`${x}-${y}`}>
              {x}×{y}＝<Fill value={product} shown={showAnswer} />
            </div>
          ))}
          <div>
            ぜんぶ たすと <Fill value={a * b} shown={showAnswer} />
          </div>
        </>
      );
    case 'remainder':
      return (
        <>
          <div>
            あまり{' '}
            <Fill value={given.remainder} shown={showAnswer} width={28} /> と
            わる数 <Fill value={b} shown={showAnswer} width={28} />
          </div>
          <div>あまりは わる数より</div>
          <Choice
            options={['小さい', '小さくない']}
            first={given.remainder < b}
            shown={showAnswer}
          />
        </>
      );
    default:
      return (
        <>
          <div>わる数×商＋あまり</div>
          <div>
            <Fill value={b} shown={showAnswer} width={24} />×
            <Fill value={given.answer} shown={showAnswer} width={36} />＋
            <Fill value={given.remainder} shown={showAnswer} width={24} />＝
            <Fill
              value={restore(problem, given)}
              shown={showAnswer}
              width={40}
            />
          </div>
          <div>もとの数 {a} に</div>
          <Choice
            options={['もどる', 'もどらない']}
            first={restore(problem, given) === a}
            shown={showAnswer}
          />
        </>
      );
  }
};

/** 「ちがう道」「もどす」の解答例 */
const checkText = (
  problem: FactorCheckProblem,
  result: { answer: number; remainder: number }
): string =>
  problem.operation === 'division'
    ? `${problem.operand2}×${result.answer}＋${result.remainder}＝${restore(problem, result)}`
    : `${splitMultiplication(problem.operand1, problem.operand2)
        .map(([, , product]) => product)
        .join('＋')}＝${problem.operand1 * problem.operand2}`;

function exampleRows(problem: FactorCheckProblem): [string, string, string][] {
  const { operand1: a, operand2: b, checking } = problem;
  const given = givenResult(problem);
  const [x, y, estimate] = estimateFactors(problem);
  if (checking === 'mult-nines') {
    const [rootA, rootB] = [digitRoot(a), digitRoot(b)];
    return [
      ['かけられる数', digitSums(a).join(' → '), ''],
      ['かける数', digitSums(b).join(' → '), ''],
      ['答え', digitSums(given.answer).join(' → '), ''],
      [
        'くらべる',
        `${digitSums(rootA * rootB).reduce((text, n) => `${text} → ${n}`, `${rootA}×${rootB}`)}。答えは ${digitRoot(given.answer)}`,
        '✕ ちがう',
      ],
    ];
  }
  if (checking === 'div')
    return [
      [
        'だいたい',
        `${x}÷${y}＝${estimate}。${given.answer}は 近い`,
        '見つからない',
      ],
      [
        'あまりを見る',
        `あまり${given.remainder}は わる数${b}より 小さい`,
        '見つからない',
      ],
      ['もどす', `${checkText(problem, given)}。もとは${a}`, '✕ 見つかった'],
    ];
  return [
    [
      'だいたい',
      `${x}×${y}＝${estimate}。${given.answer}は 近い`,
      '見つからない',
    ],
    [
      '一のくらい',
      `${a % 10}×${b % 10}＝${(a % 10) * (b % 10)}。答えの ${given.answer % 10} と 合う`,
      '見つからない',
    ],
    ['ちがう道', checkText(problem, given), '✕ 見つかった'],
  ];
}

const Example: React.FC<{ problem: FactorCheckProblem }> = ({ problem }) => {
  const { operand1: a, operand2: b, checking } = problem;
  return (
    <div>
      {/* 教材一覧をスマートフォンで見るときは、説明を式の下に折り返す。 */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          columnGap: 24,
          alignItems: 'center',
        }}
      >
        <GivenExpression problem={problem} />
        <div style={{ flex: '1 1 260px', fontSize: 13, lineHeight: 1.7 }}>
          {checking === 'mult-nines' && (
            <div>それぞれの数を、1けたに なるまで 1つずつの数字を たす</div>
          )}
          {exampleRows(problem).map(([name, how, result]) => (
            <div
              key={name}
              style={{
                display: 'grid',
                gridTemplateColumns: '84px 1fr 84px',
                borderBottom: BORDERS.gray,
              }}
            >
              <strong>{name}</strong>
              <span>{how}</span>
              <strong>{result}</strong>
            </div>
          ))}
          <div>
            {problem.shown?.reason}。正しい答えは{' '}
            <strong>{formatResult(problem)}</strong>
          </div>
        </div>
      </div>
      <div style={{ marginTop: 4, fontSize: 12, lineHeight: 1.6 }}>
        {checking === 'mult-nines' ? (
          <>
            <div>ちがえば、かならず どこかが まちがい</div>
            <div>
              同じでも、数字の入れちがいや、かけ算の段の ずらし忘れは
              見つからない。「だいたい」も いっしょに 使う
            </div>
          </>
        ) : checking === 'mult' ? (
          <div>
            ちがう道：{a}を {a - (a % 10)}と{a % 10}、{b}を {b - (b % 10)}と
            {b % 10}に 分けて、4つの かけ算を たす
          </div>
        ) : (
          <div>
            もどす：わる数×商＋あまり が もとの数に なり、あまりが わる数より
            小さければ よい。どちらも たしかめる
          </div>
        )}
        {checking !== 'mult-nines' && (
          <div>「見つからない」は「正しい」とは かぎらない</div>
        )}
      </div>
    </div>
  );
};

const WorkBox: React.FC<{
  label: string;
  height: number;
  children?: React.ReactNode;
}> = ({ label, height, children }) => (
  <div
    style={{
      flex: 1,
      height,
      marginTop: 4,
      border: '1px dashed #999',
      padding: '0 4px',
      fontSize: 11,
      lineHeight: '18px',
    }}
  >
    {label}
    {children && <div style={answerDisplayStyle}>{children}</div>}
  </div>
);

const Judge: React.FC<ItemProps> = ({ problem, showAnswer }) => {
  const nines = problem.checking === 'mult-nines';
  const given = givenResult(problem);
  return (
    <div style={{ fontSize: 13, lineHeight: '24px' }}>
      <GivenExpression problem={problem} />
      {nines && (
        <NinesSteps
          problem={problem}
          showAnswer={showAnswer}
          answer={given.answer}
          brief
        />
      )}
      <WorkBox label={nines ? '計算' : 'たしかめ・計算'} height={100}>
        {showAnswer && !nines && (
          <>
            {checkText(problem, given)}
            {problem.operation === 'division' && (
              <div>
                あまり{given.remainder}は {problem.operand2}より
                {given.remainder < problem.operand2 ? '小さい' : '大きい'}
              </div>
            )}
          </>
        )}
      </WorkBox>
      <div>
        ○か✕{' '}
        <Fill value={problem.shown ? '✕' : '○'} shown={showAnswer} width={28} />
      </div>
      <div>
        ✕なら 正しい答え {problem.operation === 'division' && <br />}
        <Fill
          value={problem.shown ? formatResult(problem) : '−'}
          shown={showAnswer}
          width={problem.operation === 'division' ? 120 : 44}
        />
      </div>
      {showAnswer && (
        <div
          style={{ ...answerDisplayStyle, fontSize: 10, lineHeight: '14px' }}
        >
          {problem.shown?.reason}
        </div>
      )}
    </div>
  );
};

const Solo: React.FC<ItemProps> = ({ problem, showAnswer }) => (
  <div>
    <div style={{ fontSize: 18, lineHeight: '26px', whiteSpace: 'nowrap' }}>
      {expressionOf(problem)} ＝{' '}
      <Fill value={formatResult(problem)} shown={showAnswer} width={120} />
    </div>
    <div style={{ display: 'flex', gap: 8 }}>
      <WorkBox label="計算" height={130} />
      {problem.checking === 'mult-nines' ? (
        <NinesSteps
          problem={problem}
          showAnswer={showAnswer}
          answer={problem.answer}
        />
      ) : (
        <WorkBox label="えらんだ たしかめ" height={130}>
          {showAnswer && `れい：${checkText(problem, problem)}`}
        </WorkBox>
      )}
    </div>
  </div>
);

/** 1問分の表示。用紙と、教材一覧の例題で使う。 */
export const FactorCheckingItem: React.FC<ItemProps & { number: number }> = ({
  problem,
  number,
  showAnswer,
}) => (
  <>
    <div style={{ fontSize: 12, lineHeight: 1.5 }}>
      ({number}){' '}
      {problem.checkMethod && (
        <strong>{METHOD_TITLES[problem.checkMethod]}</strong>
      )}
    </div>
    {problem.step === 'example' && <Example problem={problem} />}
    {problem.step === 'guided' && (
      <div style={{ fontSize: 13, lineHeight: '24px' }}>
        <GivenExpression problem={problem} />
        <MethodSteps problem={problem} showAnswer={showAnswer} />
        <div>
          {problem.checkMethod === 'nines' && 'ちがうなら '}
          正しい答え{' '}
          <Fill
            value={problem.shown ? formatResult(problem) : '−'}
            shown={showAnswer}
            width={problem.operation === 'division' ? 100 : 44}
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

export const FactorCheckingSheet: React.FC<{
  problems: FactorCheckProblem[];
  showAnswers: boolean;
}> = ({ problems, showAnswers }) => (
  <CheckingLayout
    problems={problems}
    kind={problems[0]?.checking === 'mult-nines' ? 'nines' : 'basic'}
    renderItem={(problem, number) => (
      <FactorCheckingItem
        problem={problem}
        number={number}
        showAnswer={showAnswers}
      />
    )}
  />
);
