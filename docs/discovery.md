# 教材への入口と検索向けの公開ページ

## 教材を探す人の操作

トップの学年ボタンは学習の道すじに移動します。受験の学年・学校名・文章題のレベルチェックからは、目的のプリントを直接開けます。用紙の下に、各教材の単元や学年に応じた復習・受験演習へのリンクがあります。教材一覧では従来どおりキーワードや学年で絞り込めます。

前回の教材は `math-worksheet-last-material-v1` に共有URLと同じ設定項目を保存します。保存するのはこのブラウザの1件分です。問題本文や児童の解答は保存しません。ストレージが利用できない場合も、学年や教材を選んで使えます。

## 検索とAIから参照できるページ

公開時は [ビルド処理](../scripts/build-guides.mjs) が [ガイドの本文](../src/guides/content.tsx) と [HTML生成処理](../src/guides/render.tsx) を使います。

- トップはアプリと同じ入口をHTMLに含めます。プリント作成と動的な教材一覧はJavaScriptで動きます。個々の設定や乱数で変わる問題は検索向けの別ページにしません。
- `learn/` 以下に案内の目次、幼児・小1〜6、受験・レベルチェック・英語・Singapore Math、学校別6校のガイドがあります。各校の例題・図表・解き方には、実力確認の第1回と同じ生成処理を使います。
- ガイドごとにタイトル、説明、正規URL、共有用メタデータ、JSON-LDを出力します。`sitemap.xml` はトップとガイドの正規URLを列挙し、`llms.txt` はガイドの概要とリンクをまとめた補助資料です。ホスト名や公開パスの変更時は正規URLと Vite の `VITE_BASE_PATH` を合わせてください。

[Googleの生成AI検索向けガイド](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide?hl=ja)に沿って、教材への通常のリンクと読者に役立つ例題・解説を用意します。検索結果への掲載やAIの引用は保証されません。

[OpenAIのクローラーの説明](https://developers.openai.com/api/docs/bots/)では、検索の OAI-SearchBot と学習用の GPTBot の扱いを分けています。このプロジェクトは GitHub Pages のサブパスにあり、[robots.txt の有効な配置場所](https://developers.google.com/search/docs/crawling-indexing/robots/create-robots-txt?hl=ja)はホストの直下です。このリポジトリからホスト共通の許可設定は変更しません。

## 検証手順

1. `npm test -- --run src/config/discovery.test.ts` で学校や演習回、ガイドと関連教材のリンク、前回の教材の復元を確認します。
2. `npm run build` の後、`npm run preview -- --host 127.0.0.1 --port 4173` で起動します。
3. `npm run check:discovery -- http://127.0.0.1:4173/math-worksheet/` で、JavaScript無効時の全ページ、サイトマップ、ガイド間のリンク先、構造化データ、スマートフォンでの選択と再訪を確認します。ガイドを追加した場合は、テストの期待ページ数も更新してください。
