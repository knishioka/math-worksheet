import type { WordProblem } from '../../../types';
import { randomInt } from '../../utils/math';

export function newGraphSeed(): number {
  return randomInt(0, 0xffffffff);
}

export function generateLineGraphs(
  count: number,
  seed = newGraphSeed()
): WordProblem[] {
  const step = [1, 2, 5][seed % 3];
  // 共有URLから復元できるよう、この用紙の中だけで乱数の状態を進める。
  let state = seed;
  const pick = (length: number): number => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return Math.floor((state / 2 ** 32) * length);
  };
  const kinds = ['value', 'difference', 'largest', 'direction'] as const;
  let remaining = [...kinds];
  return Array.from({ length: count }, (_, i) => {
    if (!remaining.length) remaining = [...kinds];
    const [kind] = remaining.splice(pick(remaining.length), 1);
    // 4区間のうち1区間だけ向きを反転し、独立に1区間だけ変化を2目盛りにする。
    const reverse = pick(4);
    const largest = pick(4);
    const sign = pick(2) ? 1 : -1;
    const heights = [0];
    for (let j = 0; j < 4; j++) {
      const delta = sign * (j === reverse ? -1 : 1) * (j === largest ? 2 : 1);
      heights.push(heights[j] + delta);
    }
    const min = Math.min(...heights);
    const offset = 1 - min + pick(5 - (Math.max(...heights) - min));
    const start = 7 + pick(6);
    const entries = heights.map((h, j) => ({
      label: `${start + j}時`,
      value: (offset + h) * step,
    }));
    const base: Pick<WordProblem, 'id' | 'type' | 'operation' | 'dataDisplay'> =
      {
        id: `line-${seed}-${i}`,
        type: 'word',
        operation: 'subtraction',
        dataDisplay: {
          kind: 'line',
          label: '水の深さ',
          unit: 'cm',
          step,
          entries,
        },
      };
    const point = (j: number): string =>
      `${entries[j].label} ${entries[j].value}cm`;
    if (kind === 'value') {
      const a = pick(entries.length);
      return {
        ...base,
        problemText: `${entries[a].label}の水の深さは？`,
        answer: entries[a].value,
        unit: 'cm',
        solutionSteps: [point(a)],
      };
    }
    const a =
      kind === 'difference' ? pick(4) : kind === 'largest' ? largest : reverse;
    const b = kind === 'difference' ? a + 1 + pick(4 - a) : a + 1;
    const from = entries[a],
      to = entries[b];
    const solutionSteps = [`${point(a)} → ${point(b)}`];
    if (kind === 'difference') {
      return {
        ...base,
        problemText: `${from.label}と${to.label}の深さの差は？`,
        answer: Math.abs(from.value - to.value),
        unit: 'cm',
        solutionSteps,
      };
    }
    return {
      ...base,
      problemText:
        kind === 'largest'
          ? '深さの変化が一番大きい1時間は？'
          : `水が${to.value > from.value ? '増えた' : '減った'}1時間は？`,
      answer: `${from.label}〜${to.label}`,
      solutionSteps,
    };
  });
}
