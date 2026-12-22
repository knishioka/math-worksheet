import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { discoverySettings, schools } from '../config/discovery';
import { buildWorksheet } from '../lib/generators/worksheet';
import { useMaterialSamples } from './useMaterialSamples';

describe('見本の切り替え', () => {
  it('往復したときは乱数で生成した問題と、表示していた位置を教材ごとに保つ', () => {
    const original = buildWorksheet(discoverySettings(1, 'add-counting'));
    const { result } = renderHook(() => useMaterialSamples(original));
    const choose = (): void =>
      result.current.choose('check', 5, 'word-check-grade5-jap');
    act(choose);
    act(() => result.current.move(1));
    const check = result.current.active!;
    expect(check.position).toBe(1);
    expect(check.sheet.problems).toHaveLength(6);
    act(() => result.current.choose('grade', 0));
    expect(result.current.active?.sheet.problems).toHaveLength(10);
    act(choose);
    expect(result.current.active).toBe(check);
    act(() => result.current.goBack());
    expect(result.current.active?.sheet.settings.grade).toBe(0);
    act(() => result.current.goBack());
    expect(result.current.active).toBe(check);
    act(() => result.current.choose('grade', 1, 'add-counting'));
    expect(result.current.active?.sheet).toBe(original);
  });

  it('同じ学年の通常・受験・チェック・志望校でそれぞれの単元に戻れる', () => {
    const { result } = renderHook(() => useMaterialSamples());
    act(() => result.current.choose('check', 6, 'frac-different-denom'));
    const check = result.current.active;
    act(() => result.current.choose('grade', 6, 'frac-different-denom'));
    act(() => result.current.revisit('entrance', 6, schools[0].pattern));
    const first = result.current.active;
    act(() => result.current.revisit('entrance', 6, schools[1].pattern));
    expect(result.current.active).not.toBe(first);
    act(() => result.current.revisit('check', 6, 'word-check-grade6-jap'));
    expect(result.current.active).toBe(check);
    act(() => result.current.revisit('entrance', 6, schools[0].pattern));
    expect(result.current.active).toBe(first);
  });

  it('同じ教材の再選択や範囲外への移動で戻り先を失わない', () => {
    const { result } = renderHook(() => useMaterialSamples());
    act(() => result.current.choose('entrance', 6, schools[0].pattern));
    const first = result.current.active!;
    expect(first.sheet.settings.schoolPractice).toEqual({
      mode: 'visual',
      round: 1,
    });
    expect(first.sheet.problems).toHaveLength(4);
    act(() => result.current.choose('entrance', 6, schools[1].pattern));
    act(() => result.current.move(-1));
    expect(result.current.active?.position).toBe(0);
    act(() => result.current.move(3));
    act(() => result.current.move(1));
    act(() => result.current.choose('entrance', 6, schools[1].pattern));
    expect(result.current.active?.position).toBe(3);
    act(() => result.current.goBack());
    expect(result.current.active).toBe(first);
  });
});
