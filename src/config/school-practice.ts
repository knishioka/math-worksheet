import { SCHOOL_DRILLS, type SchoolTopic } from './entrance-challenges';

export const SCHOOL_SKILLS: Record<SchoolTopic, [string, string]> = {
  'challenge-kaisei': ['倍数の重なり', '斜めに切った柱'],
  'challenge-azabu': ['余りと逆算', '混合と蒸発'],
  'challenge-musashi': ['面積のつり合い', '仕事量の比較'],
  'challenge-nada': ['桁の反転', '対角線と立方体'],
  'challenge-oin': ['値引きの境目', '給水と排水の周期'],
  'challenge-shibumaku': ['水位の記録と容積', '条件つきの順番'],
};

export const SCHOOL_REVIEW: Record<SchoolTopic, string> = {
  'challenge-kaisei':
    '二度数えた部分や数え落とした部分がないか、全体に戻して確かめよう。',
  'challenge-azabu':
    '操作の前後で変わらない量を探そう。逆にたどった答えは元の順で確かめよう。',
  'challenge-musashi':
    'どの2つを比べると、知りたい量が分かるかな。式を選んだ理由を説明しよう。',
  'challenge-nada':
    '同時に起きることや条件の重なりを、小さい数の例で確かめよう。',
  'challenge-oin':
    '条件が切り替わる直前と直後を比べて、境目の値をどちらに入れるか考えよう。',
  'challenge-shibumaku':
    '記録や並びを区切り、各部分から分かることを図や表にしてみよう。',
};

export function schoolTopic(pattern?: string): SchoolTopic | undefined {
  if (
    !pattern ||
    !Object.prototype.hasOwnProperty.call(
      SCHOOL_DRILLS,
      pattern.replace(/-en$/, '-jap')
    )
  )
    return;
  return pattern.slice(
    'entrance-'.length,
    pattern.lastIndexOf('-')
  ) as SchoolTopic;
}

export const CASES_PER_SKILL = 256;
// 問題数を減らしたときも同じ回の先頭から出す。1回に4問分を確保する。
export const ROUND_LIMITS = {
  first: CASES_PER_SKILL / 2,
  second: CASES_PER_SKILL / 2,
  pair: CASES_PER_SKILL,
  check: 24,
  visual: 24,
};
export type SchoolPractice = { mode: keyof typeof ROUND_LIMITS; round: number };

export function parsePractice(
  mode: string | null,
  round: number
): SchoolPractice | undefined {
  if (
    mode !== 'first' &&
    mode !== 'second' &&
    mode !== 'pair' &&
    mode !== 'check' &&
    mode !== 'visual'
  )
    return;
  if (!Number.isInteger(round) || round < 1 || round > ROUND_LIMITS[mode])
    return;
  return { mode, round };
}

export function advancePractice(
  { mode, round }: SchoolPractice,
  offset = 1
): SchoolPractice {
  const max = ROUND_LIMITS[mode];
  return { mode, round: ((round - 1 + offset + max) % max) + 1 };
}
