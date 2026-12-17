# リリース履歴

## 未リリース

- Singapore Math の線分図を全学年で同じ長さのユニットで描くようにし、図のなかった3〜6年の倍・比・分数・やりとりの問題と2〜4年の Number Bond に図を付けた。解答用紙では図の伏せた値を赤字で示す。
- Singapore Math の線分図とナンバーボンドに日本語版を追加した。
- 4年生の「大きな数と筆算」に、わり切れる問題とあまりのある問題を混ぜた「2けたでわるわり算の筆算」を追加した。

## 2.0.0（2025年10月1日）

- GitHub Pages のベースパスと、問題数・列数などの初期設定を環境変数から読み込むようにした。
- 演算名・記号の整形と虫食い算の計算を共通化し、混合問題のプリント見出しを修正した。
- React 19・TypeScript 5.9・Vite 7 に更新し、Prettier と EditorConfig で書式を統一した。

[2.0.0 のソース](https://github.com/knishioka/math-worksheet/tree/v2.0.0) · [2.0.0 以降の変更](https://github.com/knishioka/math-worksheet/compare/v2.0.0...main)

## 初期の機能

学年別の四則演算、分数・小数の MathML 表示、虫食い算、筆算、A4の1〜3列印刷に対応した。
