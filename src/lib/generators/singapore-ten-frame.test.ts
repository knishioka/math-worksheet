import { describe, expect, it } from 'vitest';
import type { TenFrameDiagram } from '../../types';
import { getTenFrameValue } from '../utils/singapore-diagram';
import {
  generateSingaporeTenFrame,
  generateSingaporeTenFrameJa,
} from './singapore-ten-frame';

const generators = [
  ['英語版', generateSingaporeTenFrame],
  ['日本語版', generateSingaporeTenFrameJa],
] as const;

function frameOf(diagram: unknown): TenFrameDiagram {
  const frame = diagram as TenFrameDiagram;
  expect(frame.diagramType).toBe('ten-frame');
  return frame;
}

describe.each(generators)('Ten Frame（%s）', (_, generate) => {
  it('すべての問題に10のわくがあり、図から読み取れる数が正答になる', () => {
    for (let run = 0; run < 50; run++) {
      for (const problem of generate(18)) {
        const diagram = frameOf(problem.diagram);
        expect(getTenFrameValue(diagram)).toBe(problem.answer);
        expect(problem.answer).toBeGreaterThanOrEqual(1);
        expect(problem.answer).toBeLessThanOrEqual(19);
      }
    }
  });

  it('6つの題型を易しい順に同じくらいずつ並べる', () => {
    const asks = generate(12).map((p) => {
      const diagram = frameOf(p.diagram);
      return `${diagram.ask}:${diagram.frames.length}:${p.operation}`;
    });
    // 数える → 10をつくる → 10までのたし算 → ひき算 → くり上がり → くり下がり
    expect(asks[2]).toBe('missing:1:subtraction');
    expect(asks[4]).toMatch(/^total:1:addition$/);
    expect(asks[6]).toBe('remaining:1:subtraction');
    expect(asks[8]).toBe('total:2:addition');
    expect(asks[10]).toBe('remaining:2:subtraction');
  });

  it('くり上がりでは1枠目を10にしてから2枠目に置き、答えは11以上になる', () => {
    for (let run = 0; run < 50; run++) {
      const problem = generate(6)[4];
      const diagram = frameOf(problem.diagram);
      const [first, second] = diagram.frames;
      expect(first.filled + (first.added ?? 0)).toBe(10);
      expect(second.added).toBeGreaterThan(0);
      expect(problem.answer).toBeGreaterThanOrEqual(11);
    }
  });

  it('くり下がりでは10のまとまりから引き、答えは10より小さい', () => {
    for (let run = 0; run < 50; run++) {
      const problem = generate(6)[5];
      const diagram = frameOf(problem.diagram);
      const [ten, ones] = diagram.frames;
      expect(ten.filled).toBe(10);
      expect(ten.crossed).toBeGreaterThan(ones.filled);
      expect(problem.answer).toBeLessThan(10);
    }
  });
});

describe('Ten Frame の文章', () => {
  it('日本語版は1年生向けにひらがなと数字だけで書く', () => {
    for (const problem of generateSingaporeTenFrameJa(12)) {
      expect(problem.language).toBe('ja');
      expect(problem.problemText).not.toMatch(/[\u4e00-\u9fff]/);
    }
  });

  it('英語版は式の題型で問題文に式を示す', () => {
    const problems = generateSingaporeTenFrame(6);
    expect(problems[4].problemText).toMatch(
      /^\d+ \+ \d+ = \? Make 10 first\.$/
    );
    expect(problems[5].problemText).toMatch(
      /^\d+ − \d+ = \? Take away from the 10\.$/
    );
  });
});
