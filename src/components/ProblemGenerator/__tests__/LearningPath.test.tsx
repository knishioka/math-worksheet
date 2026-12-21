import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LearningPath } from '../LearningPath';

beforeEach(() => localStorage.clear());
describe('学習の道すじ', () => {
  it('個別練習からレベルチェックに切り替え、チェック後にひき算を練習できる', () => {
    const onSelect = vi.fn();
    const { rerender } = render(
      <LearningPath grade={1} pattern="add-plus-one" onSelect={onSelect} />
    );
    fireEvent.click(screen.getByRole('button', { name: 'レベルチェック' }));
    expect(onSelect).not.toHaveBeenCalled();
    const checks = within(
      screen.getByRole('group', { name: 'レベルチェック' })
    );
    fireEvent.click(checks.getByRole('button', { name: /ミックス（20まで）/ }));
    expect(onSelect).toHaveBeenCalledWith('add-sub-mixed-carry');
    rerender(
      <LearningPath
        grade={1}
        pattern="add-sub-mixed-carry"
        onSelect={onSelect}
      />
    );
    expect(
      screen.getByRole('button', { name: 'レベルチェック' })
    ).toHaveAttribute('aria-pressed', 'true');
    const review = within(
      screen.getByRole('group', { name: '苦手なところを練習' })
    );
    fireEvent.click(review.getByRole('button', { name: /ひき算/ }));
    expect(onSelect).toHaveBeenCalledWith('sub-single-digit-borrow');
    expect(screen.getByRole('button', { name: '学校算数' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(localStorage.getItem('math-worksheet-practice-v1')).toBeNull();
  });

  it('わり算の各段階で難易度を示し、あまりの計算から場面判断へ進める', () => {
    const onSelect = vi.fn();
    render(
      <LearningPath
        grade={3}
        pattern="div-remainder-intro"
        onSelect={onSelect}
      />
    );
    const stage = within(screen.getByRole('group', { name: '分け方とあまり' }));
    for (const [label, difficulty] of [
      [/同じ数ずつ分ける/, 'やさしい'],
      [/はじめてのあまり/, 'ふつう'],
      [/あまりをどうする/, 'チャレンジ'],
    ] as const) {
      const button = stage.getByRole('button', { name: label });
      expect(
        within(button).getByLabelText('難易度: ' + difficulty)
      ).toBeInTheDocument();
    }
    fireEvent.click(screen.getByRole('button', { name: /次の教材/ }));
    expect(onSelect).toHaveBeenCalledWith('word-remainder-jap');
  });

  it.each([
    [5, 'entrance-ratio-sharing-jap', '比の分配', 'entrance-multiples-jap'],
    [6, 'entrance-work-jap', '仕事算', 'entrance-newton-jap'],
  ] as const)(
    '%i年生でも受験コースを選択し、次の単元へ進める',
    (grade, pattern, label, next) => {
      const onSelect = vi.fn();
      const { rerender } = render(
        <LearningPath grade={grade} pattern={pattern} onSelect={onSelect} />
      );
      expect(
        screen.getByRole('heading', { name: `${grade}年生の中学受験の道すじ` })
      ).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: new RegExp(`未記録 ${label}`) })
      ).toHaveAttribute('aria-pressed', 'true');
      fireEvent.click(screen.getByRole('button', { name: /次の教材/ }));
      expect(onSelect).toHaveBeenCalledWith(next);
      fireEvent.click(screen.getByRole('button', { name: '学校算数' }));
      expect(
        screen.getByRole('heading', { name: `${grade}年生の学習の道すじ` })
      ).toBeInTheDocument();
      rerender(
        <LearningPath grade={grade} pattern={next} onSelect={onSelect} />
      );
      expect(screen.getByRole('button', { name: '中学受験' })).toHaveAttribute(
        'aria-pressed',
        'true'
      );
    }
  );

  it('中学受験を押すと最初の教材を表示し、同じ段階の別教材に変更できる', () => {
    const onSelect = vi.fn();
    render(
      <LearningPath grade={4} pattern="add-large-numbers" onSelect={onSelect} />
    );
    fireEvent.click(screen.getByRole('button', { name: '中学受験' }));
    expect(
      screen.getByRole('heading', { name: '4年生の中学受験の道すじ' })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'この教材を「練習した」にする' })
    ).not.toBeInTheDocument();
    expect(onSelect).toHaveBeenCalledWith('entrance-sum-difference-jap');
    fireEvent.click(screen.getByRole('button', { name: /植木算/ }));
    expect(onSelect).toHaveBeenLastCalledWith('entrance-tree-planting-jap');
  });

  it('受験の段階だけで教材を切り替え、同じ段階は選択中の教材を保つ', () => {
    const onSelect = vi.fn();
    render(
      <LearningPath
        grade={6}
        pattern="entrance-newton-en"
        onSelect={onSelect}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: /仕事と増減する量/ }));
    fireEvent.click(screen.getByRole('button', { name: '中学受験' }));
    expect(onSelect).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: /学校別演習/ }));
    expect(onSelect).toHaveBeenCalledWith('entrance-challenge-kaisei-en');
    expect(localStorage.getItem('math-worksheet-practice-v1')).toBeNull();
  });

  it('受験教材を外から選ぶとコースと段階が切り替わり、次へ進める', () => {
    const onSelect = vi.fn();
    const { rerender } = render(
      <LearningPath grade={4} pattern="add-large-numbers" onSelect={onSelect} />
    );
    rerender(
      <LearningPath
        grade={4}
        pattern="entrance-crane-turtle-jap"
        onSelect={onSelect}
      />
    );
    expect(screen.getByRole('button', { name: '中学受験' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(
      screen.getByRole('button', { name: /1つあたりの差を使う/ })
    ).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: /次の教材/ }));
    expect(onSelect).toHaveBeenCalledWith('entrance-difference-gathering-jap');
    fireEvent.click(
      screen.getByRole('button', { name: 'この教材を「練習した」にする' })
    );
    expect(
      JSON.parse(localStorage.getItem('math-worksheet-practice-v1')!)
    ).toEqual(['4:entrance-crane-turtle-jap']);
    rerender(
      <LearningPath grade={3} pattern="div-basic" onSelect={onSelect} />
    );
    expect(
      screen.queryByRole('button', { name: '中学受験' })
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: '3年生の学習の道すじ' })
    ).toBeInTheDocument();
  });

  it('英語の受験教材では英語の道すじをたどれる', () => {
    const onSelect = vi.fn();
    render(
      <LearningPath grade={4} pattern="entrance-cycle-en" onSelect={onSelect} />
    );
    expect(
      screen.getByRole('button', { name: /Repeating Patterns/ })
    ).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: /次の教材/ }));
    expect(onSelect).toHaveBeenCalledWith('entrance-sequence-en');
  });

  it('前の教材に戻れる', () => {
    const onSelect = vi.fn();
    render(
      <LearningPath grade={1} pattern="sub-minus-three" onSelect={onSelect} />
    );
    fireEvent.click(screen.getByRole('button', { name: /前の教材/ }));
    expect(onSelect).toHaveBeenCalledWith('add-plus-three');
  });

  it('サイドバーから別の教材を選ぶと対応する段階へ戻る', () => {
    const { rerender } = render(
      <LearningPath grade={1} pattern="add-plus-three" onSelect={vi.fn()} />
    );
    fireEvent.click(screen.getByRole('button', { name: /数と計算の入り口/ }));
    rerender(
      <LearningPath
        grade={1}
        pattern="sub-single-digit-borrow"
        onSelect={vi.fn()}
      />
    );
    expect(
      screen.getByRole('button', { name: /使い分けて考える/ })
    ).toHaveAttribute('aria-pressed', 'true');
  });
  it('加減を対に選べて、選択しただけでは練習済みにならない', () => {
    const onSelect = vi.fn();
    render(
      <LearningPath grade={1} pattern="add-plus-three" onSelect={onSelect} />
    );
    const stage = screen.getByRole('group', { name: 'たす・ひくを対に' });
    fireEvent.click(within(stage).getByRole('button', { name: /−3のひき算/ }));
    expect(onSelect).toHaveBeenCalledWith('sub-minus-three');
    expect(localStorage.getItem('math-worksheet-practice-v1')).toBeNull();
  });
  it('練習の記録を保存・復元・取り消しできる', () => {
    const props = {
      grade: 1 as const,
      pattern: 'sub-minus-three' as const,
      onSelect: vi.fn(),
    };
    const first = render(<LearningPath {...props} />);
    fireEvent.click(
      screen.getByRole('button', { name: 'この教材を「練習した」にする' })
    );
    expect(
      JSON.parse(localStorage.getItem('math-worksheet-practice-v1')!)
    ).toEqual(['1:sub-minus-three']);
    first.unmount();
    render(<LearningPath {...props} />);
    fireEvent.click(
      screen.getByRole('button', { name: '✓ 練習済み（取り消す）' })
    );
    expect(
      JSON.parse(localStorage.getItem('math-worksheet-practice-v1')!)
    ).toEqual([]);
  });
  it('次の教材に進んでも習得判定を自動で付けない', () => {
    const onSelect = vi.fn();
    render(
      <LearningPath grade={1} pattern="add-plus-three" onSelect={onSelect} />
    );
    fireEvent.click(screen.getByRole('button', { name: /次の教材/ }));
    expect(onSelect).toHaveBeenCalledWith('sub-minus-three');
    expect(localStorage.getItem('math-worksheet-practice-v1')).toBeNull();
  });
  it('別の段階を閲覧中に、前の教材を誤って記録させない', () => {
    render(
      <LearningPath grade={1} pattern="add-plus-three" onSelect={vi.fn()} />
    );
    fireEvent.click(screen.getByRole('button', { name: /数と計算の入り口/ }));
    expect(
      screen.queryByRole('button', { name: 'この教材を「練習した」にする' })
    ).not.toBeInTheDocument();
  });
  it('壊れた保存データでも表示できる', () => {
    localStorage.setItem('math-worksheet-practice-v1', '{invalid');
    render(<LearningPath grade={3} pattern="div-basic" onSelect={vi.fn()} />);
    expect(
      screen.getByRole('heading', { name: '3年生の学習の道すじ' })
    ).toBeInTheDocument();
  });
});
