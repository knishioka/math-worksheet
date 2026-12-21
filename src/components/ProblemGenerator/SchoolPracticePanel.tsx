import type { ReactNode } from 'react';
import type { SchoolTopic } from '../../config/entrance-challenges';
import {
  advancePractice,
  parsePractice,
  ROUND_LIMITS,
  SCHOOL_SKILLS,
  SCHOOL_REVIEW,
  type SchoolPractice,
} from '../../config/school-practice';

interface Props {
  topic: SchoolTopic;
  practice?: SchoolPractice;
  onChange: (practice?: SchoolPractice) => void;
}

export function SchoolPracticePanel({
  topic,
  practice,
  onChange,
}: Props): ReactNode {
  const [first, second] = SCHOOL_SKILLS[topic];
  return (
    <fieldset className="rounded-xl border border-teal-200 bg-teal-50 p-4 space-y-3 text-sm text-slate-800">
      <legend className="px-1 font-bold text-teal-900">
        学校別演習の進め方
      </legend>
      <label className="block font-medium">
        出題の組み合わせ
        <select
          className="mt-1 block w-full rounded-lg border border-teal-200 p-2 bg-white"
          value={practice?.mode ?? 'standard'}
          onChange={(e) => onChange(parsePractice(e.target.value, 1))}
        >
          <option value="visual">実力確認 · 図・表・式</option>
          <option value="standard">基本の4題型を混ぜる</option>
          <option value="first">集中A · {first}</option>
          <option value="second">集中B · {second}</option>
          <option value="pair">反復 · AとBを混ぜる</option>
          <option value="check">総復習 · 全6題型から出題</option>
        </select>
      </label>
      <p className="text-xs leading-relaxed">
        {practice?.mode === 'visual'
          ? '練習とは別の問題です。図や表のどこに注目したか、式と一緒に書きましょう。'
          : practice?.mode === 'check'
            ? '4問なら基本から2問、AとBから各1問。解き方を自分で選び、条件を使った理由を説明しよう。'
            : practice?.mode === 'pair'
              ? `${first}と${second}を4問で2問ずつ。聞かれることの違いに注目しよう。`
              : practice
                ? SCHOOL_REVIEW[topic]
                : `4問で基本の4題型を1問ずつ。集中演習では「${first}」「${second}」に取り組めます。`}
      </p>
      {practice && (
        <>
          <div className="flex items-center justify-between gap-1">
            <button
              type="button"
              className="secondary-button"
              onClick={() => onChange(advancePractice(practice, -1))}
            >
              前の回
            </button>
            <select
              className="rounded-lg border border-teal-200 bg-white p-2"
              aria-label="演習の回"
              value={practice.round}
              onChange={(e) =>
                onChange({ ...practice, round: Number(e.target.value) })
              }
            >
              {Array.from({ length: ROUND_LIMITS[practice.mode] }, (_, i) => (
                <option key={i} value={i + 1}>
                  第{i + 1}回
                </option>
              ))}
            </select>
            <button
              type="button"
              className="secondary-button"
              onClick={() => onChange(advancePractice(practice))}
            >
              次の回
            </button>
          </div>
          <p className="text-xs leading-relaxed">
            全{ROUND_LIMITS[practice.mode]}
            回。同じ回はURLから解き直せます。まとめて印刷すると次の回に進み、最後は第1回に戻ります。
          </p>
        </>
      )}
    </fieldset>
  );
}
