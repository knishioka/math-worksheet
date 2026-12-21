import type { ReactNode } from 'react';
import { GRADES } from '../config/grades';
import {
  entranceGrades,
  guides,
  schoolGrades,
  schools,
  worksheetLink,
} from '../config/discovery';
import { LEVEL_CHECKS } from '../config/level-checks';
import { getLearningStages } from '../config/learning-paths';
import { buildWorksheetCatalog } from '../config/worksheet-catalog';
import {
  ROUND_LIMITS,
  SCHOOL_REVIEW,
  SCHOOL_SKILLS,
  type SchoolPractice,
} from '../config/school-practice';
import type { SchoolTopic } from '../config/entrance-challenges';
import { generateSchoolPractice } from '../lib/generators/challenges';
import {
  PATTERN_LABELS,
  PATTERN_DESCRIPTIONS,
  type Grade,
  type CalculationPattern,
} from '../types';
import { WorksheetFigure } from '../components/Math/WorksheetFigure';

export interface Guide {
  path: string;
  title: string;
  summary: string;
  content: ReactNode;
  grade?: Grade;
  school?: boolean;
}

const base = import.meta.env.BASE_URL;
const catalog = buildWorksheetCatalog();
const gradeTips: Record<Grade, string> = {
  0: '数字の0から9までをなぞって書く練習です。線をなぞるたびに声に出し、身近な物の数と数字を結び付けてみましょう。',
  1: '数を数えるところから始め、たし算とひき算を対にして練習します。くり上がりで迷ったら、あといくつで10になるかを確かめましょう。',
  2: '2けたのたし算・ひき算と九九を練習します。文章題では「1つ分の数」と「いくつ分」を区別してから式を選びましょう。',
  3: 'かけ算の筆算、わり算、あまりのある問題を練習します。あまりを足して元の数に戻るか、答えを自分で確かめられます。',
  4: '大きな数や筆算を練習し、面積と倍の関係を文章題で確かめます。中学受験の準備には、合計と差を線分図で整理する和差算から取り組めます。',
  5: '小数・分数の計算を復習し、割合や速さ、平均を使う問題に進みます。割合で迷ったら、何を1とするかに印を付けてみましょう。',
  6: '分数の四則計算、比や比例、円、データの読み取りを練習します。解法を選ぶ力はレベルチェックや学校別の図表問題で確かめられます。',
};

const focus: Record<SchoolTopic, string> = {
  'challenge-kaisei':
    '欠けた長方形と方眼の道順を毎回扱います。全体からどの部分を引いたか、図を指しながら説明してみましょう。',
  'challenge-azabu':
    '穴埋め式と重さの表が毎回出ます。何を先に戻すか、同じ個数にそろえると何を消せるかを考えます。',
  'challenge-musashi':
    '重さの表と欠けた長方形が重点です。差が何を表すのか、比べた二つの量を言葉にして確かめます。',
  'challenge-nada':
    '立方体の段数と方眼の道順が重点です。隠れた面や必ず通る点を確認してから、数え方を決めましょう。',
  'challenge-oin':
    '水深グラフと重さの表が重点です。グラフの傾きが変わる点を探し、どの区間で計算するかを説明します。',
  'challenge-shibumaku':
    '方眼の道順と水深グラフを毎回扱います。経由点や変化の境目の前後を分けて考えましょう。',
};

function lessons(grade: Grade, patterns: CalculationPattern[]): ReactNode {
  return (
    <ul>
      {patterns.map((p) => (
        <li key={p}>
          <a href={worksheetLink(grade, p)}>{PATTERN_LABELS[p]}</a>
          {PATTERN_DESCRIPTIONS[p] && <p>{PATTERN_DESCRIPTIONS[p]}</p>}
        </li>
      ))}
    </ul>
  );
}

function gradeGuide(grade: Grade): Guide {
  const stages = getLearningStages(grade);
  return {
    path: `learn/grade-${grade}/`,
    title: grade ? `小学${grade}年生の算数プリント` : '幼児の数字なぞり書き',
    grade,
    summary: gradeTips[grade],
    content: (
      <>
        {grade === 0 ? (
          <section>
            <h2>0〜4、5〜9の順で書こう</h2>
            <a href={worksheetLink(0)}>数字のなぞり書きを開く</a>
          </section>
        ) : (
          <>
            <section>
              <h2>まず試すなら</h2>
              <a href={worksheetLink(grade, stages[0].patterns[0])}>
                {PATTERN_LABELS[stages[0].patterns[0]]}を開く
              </a>
              <p>
                復習する単元を決めたいときは、
                <a href={base + 'learn/checks/#grade-' + grade}>
                  この学年のレベルチェック
                </a>
                で、式を選ぶところと計算するところを分けて確認できます。
              </p>
              {grade >= 4 && (
                <p>
                  <a href={base + 'learn/entrance/#grade-' + grade}>
                    小{grade}の中学受験算数に進む
                  </a>
                </p>
              )}
            </section>
            {stages.map((stage, i) => (
              <section key={stage.title}>
                <h2>
                  {i + 1}. {stage.title}
                </h2>
                <p>{stage.goal}</p>
                {lessons(grade, stage.patterns)}
                <p>確認ポイント {stage.check}</p>
              </section>
            ))}
          </>
        )}
        <p>
          <a href={base + '#catalog?grade=' + grade}>
            この学年の全教材を絞り込む
          </a>
        </p>
      </>
    ),
  };
}

function schoolGuide({
  path,
  name,
  pattern,
  topic,
}: (typeof schools)[number]): Guide {
  const schoolName =
    name === '渋幕' ? '渋谷教育学園幕張中学校（渋幕）' : name + '中学校';
  const [a, b] = SCHOOL_SKILLS[topic];
  const sample = generateSchoolPractice(
    topic,
    false,
    { mode: 'visual', round: 1 },
    1
  )[0];
  const modes: [SchoolPractice['mode'], string][] = [
    ['visual', '実力確認 · 図・表・式'],
    ['first', '集中A · ' + a],
    ['second', '集中B · ' + b],
    ['pair', '反復 · AとB'],
    ['check', '総復習 · 基本と集中'],
  ];
  return {
    path,
    grade: 6,
    school: true,
    title: schoolName + 'の算数対策と独自問題',
    summary: `${schoolName}を目指す小6向けに、${a}と${b}を集中して練習できます。${focus[topic]}`,
    content: (
      <>
        <section>
          <h2>図・表・式の実力確認</h2>
          <p>
            <a href={worksheetLink(6, pattern)}>第1回の4問を開く</a>
            <a href={worksheetLink(6, `entrance-${topic}-en`)}>英語版で開く</a>
          </p>
          <p>
            4問ずつ奇数回と次の偶数回を解くと、面積、道順、立方体、重さ、水深、穴埋め式の全6題型に取り組めます。
          </p>
        </section>
        <section>
          <h2>例題と解き方</h2>
          <p>実力確認 第1回の1問目</p>
          <p>{sample.problemText}</p>
          {sample.figure && <WorksheetFigure figure={sample.figure} />}
          <details>
            <summary>解き方と答えを見る</summary>
            <ol>
              {sample.solutionSteps?.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <p>
              答え {String(sample.answer)}
              {sample.unit}
            </p>
          </details>
        </section>
        <section>
          <h2>出題傾向を踏まえた練習</h2>
          <p>
            {PATTERN_DESCRIPTIONS[pattern]} {SCHOOL_REVIEW[topic]}
          </p>
          <p>
            1つの解き方を練習するときは集中A・B、解き方を自分で選ぶ練習には反復を使います。総復習は基本と集中の問題を再利用します。実力確認では別の問題に取り組めます。
          </p>
          <ul>
            {modes.map(([mode, label]) => (
              <li key={mode}>
                <a href={worksheetLink(6, pattern, { mode, round: 1 })}>
                  {label}
                </a>
                全{ROUND_LIMITS[mode]}回
              </li>
            ))}
          </ul>
          <p>
            2017〜2026年度の公開問題・解説・講評を参考に作成したオリジナル教材です。学校公式の過去問や合格判定用の模試ではありません。
          </p>
          <p>
            <a href="https://github.com/knishioka/math-worksheet/blob/main/docs/entrance-school-analysis.md">
              年度別の分析と参照資料
            </a>

            <a href="https://github.com/knishioka/math-worksheet/blob/main/docs/entrance-quality-review.md">
              問題の検算と限界
            </a>
          </p>
        </section>
      </>
    ),
  };
}

function languageGuide(english: boolean): Guide {
  const definition = guides[english ? 2 : 3];
  const materials = catalog.filter((m) =>
    english
      ? m.versions.some((v) => v.language === 'en')
      : m.category === 'singapore'
  );
  return {
    path: definition.path,
    title: english
      ? '英語で算数を学ぶプリント'
      : 'Singapore Math の図で学ぶ算数',
    summary: english
      ? '小学生向けの英語の算数教材を学年から選べます。問題の数字と、何を求めるかを示す英語を見つけてから式を書きましょう。'
      : '10のわく、ナンバーボンド、線分図などで数の関係を整理します。図を指しながら、同じ関係を日本語と英語で表してみましょう。',
    content: (
      <>
        {schoolGrades.map((grade) => {
          const versions = materials.flatMap((m) =>
            m.versions.filter(
              (v) =>
                (!english || v.language === 'en') && v.grades.includes(grade)
            )
          );
          return versions.length ? (
            <section key={grade}>
              <h2>小学{grade}年生</h2>
              <ul>
                {versions.map((v) => (
                  <li key={v.pattern}>
                    <a
                      href={worksheetLink(grade, v.pattern)}
                      lang={v.language === 'en' ? 'en' : 'ja'}
                    >
                      {v.title}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null;
        })}
      </>
    ),
  };
}

export function guidePages(): Guide[] {
  const grades = GRADES.map(gradeGuide);
  const entrance: Guide = {
    path: guides[0].path,
    title: '中学受験の算数プリントと志望校別演習',
    summary:
      '小4は和差算、小5は比の分配、小6は仕事算から始められます。志望校別には、開成・麻布・武蔵・灘・桜蔭・渋幕の6校で重点を変えた独自問題を用意しています。',
    content: (
      <>
        <section id="schools">
          <h2>志望校別の例題と解き方</h2>
          <p>
            学校名から出題の傾向と練習方法を確認できます。灘は算数2日目、渋幕は第1次の入試を参考にしています。
          </p>
          <ul>
            {schools.map((s) => (
              <li key={s.topic}>
                <a href={base + s.path}>{s.name}中の算数対策</a>
                <p>{focus[s.topic]}</p>
                <a href={worksheetLink(6, s.pattern)}>図・表・式を4問解く</a>
              </li>
            ))}
          </ul>
        </section>
        {entranceGrades.map((grade) => (
          <section key={grade} id={'grade-' + grade}>
            <h2>小{grade}の中学受験算数</h2>
            {getLearningStages(grade, 'entrance').map((stage) => (
              <div key={stage.title}>
                <h3>{stage.title}</h3>
                <p>{stage.goal}</p>
                {lessons(grade, stage.patterns)}
              </div>
            ))}
          </section>
        ))}
      </>
    ),
  };
  const checks: Guide = {
    path: guides[1].path,
    title: '小学1〜6年の算数レベルチェック',
    summary:
      '足し算と引き算などを混ぜた計算と、場面から式を選ぶ文章題を学年別に練習できます。文章題は3つの場面を2通りずつ、合計6問で確認します。',
    content: (
      <>
        {schoolGrades.map((grade) => (
          <section key={grade} id={'grade-' + grade}>
            <h2>小学{grade}年生の力だめし</h2>
            {lessons(grade, LEVEL_CHECKS[grade])}
          </section>
        ))}
        <section>
          <h2>丸つけの後は？</h2>
          <p>
            計算の間違いは同じ単元に戻って練習します。式を選べなかったときは、図で関係を整理し、別の数でも解けるかを確認しましょう。自動採点や学力判定は行いません。
          </p>
        </section>
      </>
    ),
  };
  const all = [
    ...grades,
    entrance,
    checks,
    languageGuide(true),
    languageGuide(false),
    ...schools.map(schoolGuide),
  ];
  const index: Guide = {
    path: 'learn/',
    title: '学年・目的別の算数プリントガイド',
    summary:
      'まいにち算数は、幼児から小学6年生までの算数と中学受験向けのプリントを作れるサイトです。学年や練習の目的から教材を選び、ブラウザでA4印刷できます。',
    content: (
      <>
        {(
          [
            ['学年別の練習', grades],
            ['目的別の練習', all.filter((g) => g.grade === undefined)],
            ['志望校別の練習', all.filter((g) => g.school)],
          ] as [string, Guide[]][]
        ).map(([title, list]) => (
          <section key={title}>
            <h2>{title}</h2>
            <ul>
              {list.map((g) => (
                <li key={g.path}>
                  <a href={base + g.path}>{g.title}</a>
                  <p>{g.summary}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </>
    ),
  };
  return [index, ...all];
}
