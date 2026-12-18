#!/usr/bin/env node
/**
 * Singapore Math の図付きプリントの印刷レイアウトチェック。
 *
 *   node scripts/check-singapore-layout.mjs [url] [samples] [screenshotDir] [教材IDの一部]
 *   node scripts/check-singapore-layout.mjs http://127.0.0.1:4173/math-worksheet/ 2
 *
 * 英語版・日本語版の線分図とナンバーボンドを、1〜6年・1〜3列・式欄の有無の
 * すべての組み合わせと、対象学年の決まっている10のわく・位取りの円ばん・面積図・
 * 数直線で、上限の問題数（getEffectiveCounts の maxCounts）にして開く。問題を作り直しながら samples 回ずつ、同じプリントの問題用紙と
 * 解答用紙を @media print で調べる。
 *
 * - 用紙の高さと幅が A4 を超えない（clientHeight と scrollHeight の大きいほう）
 * - 内容が下の余白（7.5mm）に入らない
 * - 問題の内容が自分の列からはみ出さない（印刷前のガードと同じ scrollWidth も見る）
 * - 問題数が上限と一致し、図のある学年では全問に図がある
 * - 図の文字が縮小されても MIN_FONT_PX 以上で、同じ図の文字どうしが重ならない
 * - 問題用紙の図には `?` があり、赤字も答えもない
 * - 解答用紙では `?` だった文字がすべて赤字の答えになり、`?` が残らない
 * - 10のわくは、「あといくつで10」の解答用紙だけに答えの数の赤い●がある
 * - 位取りの円ばん・面積図・数直線は、図に描かれた印と数だけから答えを求め、正答と
 *   一致する。自分で書き込む空欄は問題用紙で空き、解答用紙で正しい数が赤字になる
 * - ページのエラーが起きない
 *
 * 失敗した用紙は印刷時の見た目のまま screenshotDir に保存する。
 */
import { chromium } from '@playwright/test';
import { mkdir } from 'fs/promises';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { createServer } from 'vite';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BASE_URL =
  process.argv[2] ?? 'https://knishioka.github.io/math-worksheet/';
const SAMPLES = Number(process.argv[3] ?? 2);
const SCREENSHOT_DIR =
  process.argv[4] || join(ROOT, '.playwright-cli', 'singapore-layout');
/** 調べる教材を ID の一部で絞り込む（省略するとすべて） */
const PATTERN_FILTER = process.argv[5] ?? '';

// 期待する問題数はアプリの URL ではなく、設定から直接読む
const vite = await createServer({
  root: ROOT,
  server: { middlewareMode: true },
  appType: 'custom',
});
const { getEffectiveCounts } = await vite.ssrLoadModule(
  '/src/config/print-templates.ts'
);
await vite.close();

const MM = 96 / 25.4;
const A4_HEIGHT = 297 * MM;
const A4_WIDTH = 210 * MM;
const BOTTOM_MARGIN = 7.5 * MM;
const TOLERANCE = 1;
const MIN_FONT_PX = 10;

const ALL_GRADES = [1, 2, 3, 4, 5, 6];
/** 教材と対象学年 */
const PATTERNS = [
  ['singapore-bar-model', ALL_GRADES],
  ['singapore-bar-model-jap', ALL_GRADES],
  ['singapore-number-bond', ALL_GRADES],
  ['singapore-number-bond-jap', ALL_GRADES],
  ['singapore-ten-frame', [1]],
  ['singapore-ten-frame-jap', [1]],
  ['singapore-place-value', [2, 3, 4]],
  ['singapore-place-value-jap', [2, 3, 4]],
  ['singapore-area-model', [3, 4, 5]],
  ['singapore-area-model-jap', [3, 4, 5]],
  ['singapore-number-line', [1, 2, 3]],
  ['singapore-number-line-jap', [1, 2, 3]],
];

/** 5・6年の Number Bond は大きな数や分数を文章だけで扱う */
function hasDiagram(pattern, grade) {
  return !(pattern.includes('number-bond') && grade >= 5);
}

/** 解答表示のチェックボックスを切り替える（印刷時は隠れるため DOM で操作する） */
async function setShowAnswers(page, on) {
  await page.evaluate((want) => {
    const input = [...document.querySelectorAll('label')]
      .find((l) => l.textContent.trim().startsWith('解答表示'))
      ?.querySelector('input');
    if (!input) throw new Error('解答表示のチェックボックスがありません');
    if (input.checked !== want) input.click();
  }, on);
  await page.waitForFunction(
    (want) =>
      [...document.querySelectorAll('label')]
        .find((l) => l.textContent.trim().startsWith('解答表示'))
        ?.querySelector('input')?.checked === want,
    on
  );
}

/** 印刷時の見た目で1枚目の用紙を調べ、用紙の問題点と問題ごとの図の文字を返す */
async function inspectSheet(page) {
  return page.evaluate(
    ({ limits }) => {
      const problems = [];
      const sheet = document.querySelector('[data-a4-sheet]');
      if (!sheet) return { problems: ['用紙がありません'], items: [] };
      const sheetRect = sheet.getBoundingClientRect();
      const height = Math.max(sheet.clientHeight, sheet.scrollHeight);
      const width = Math.max(sheet.clientWidth, sheet.scrollWidth);
      if (height > limits.a4Height + limits.tolerance) {
        problems.push(`用紙の高さ ${Math.round(height)}px が A4 を超える`);
      }
      if (width > limits.a4Width + limits.tolerance) {
        problems.push(`用紙の幅 ${Math.round(width)}px が A4 を超える`);
      }

      const visible = (el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      };
      // 問題の枠や記入欄も含め、用紙の中のすべての要素の下端を見る
      let bottom = 0;
      for (const el of sheet.querySelectorAll('*')) {
        if (visible(el))
          bottom = Math.max(bottom, el.getBoundingClientRect().bottom);
      }
      const limit = limits.a4Height - limits.bottomMargin + limits.tolerance;
      if (bottom - sheetRect.top > limit) {
        problems.push(
          `内容の下端 ${Math.round(bottom - sheetRect.top)}px が下の余白に入る（上限 ${Math.round(limit)}px）`
        );
      }

      const items = [];
      for (const item of sheet.querySelectorAll(
        '[data-problem-grid] .problem-item'
      )) {
        const cell = item.closest('[data-problem-number]');
        const no = cell?.getAttribute('data-problem-number') ?? '?';
        const cellRect = (cell ?? item).getBoundingClientRect();
        // 印刷前のガード（a4-overflow.ts）と同じく、セルの中で切れた内容も見る
        let overflow = cell
          ? cell.scrollWidth > cell.clientWidth + limits.tolerance
          : false;
        for (const el of item.querySelectorAll('*')) {
          if (overflow) break;
          if (!visible(el)) continue;
          const r = el.getBoundingClientRect();
          overflow =
            r.left < cellRect.left - limits.tolerance ||
            r.right > cellRect.right + limits.tolerance;
        }
        if (overflow) problems.push(`(${no}) の内容が列からはみ出す`);

        const svg = item.querySelector('svg[viewBox]');
        const answer =
          item.querySelector('[data-answer]')?.getAttribute('data-answer') ??
          null;
        if (!svg) {
          items.push({ no, svg: false, texts: [], answer });
          continue;
        }
        const scale =
          svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
        const elements = [...svg.querySelectorAll('text')];
        const texts = elements.map((t) => ({
          text: t.textContent.trim(),
          red: getComputedStyle(t).fill === 'rgb(255, 0, 0)',
          visible: visible(t),
          // 自分で書き込む欄の答え（面積図の部分の積・数直線の途中の数）
          blank: t.hasAttribute('data-blank'),
          font: parseFloat(getComputedStyle(t).fontSize) * scale,
        }));
        const boxes = elements.map((t) => t.getBoundingClientRect());
        for (let i = 0; i < boxes.length; i++) {
          for (let j = i + 1; j < boxes.length; j++) {
            const a = boxes[i];
            const b = boxes[j];
            const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
            const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
            // 字形の外側の余白どうしが少し接するのは許す
            if (w > 1 && h > 3) {
              problems.push(
                `(${no}) の図で「${texts[i].text}」と「${texts[j].text}」が重なる`
              );
            }
          }
        }
        const read = (selector, root = svg) =>
          [...root.querySelectorAll(selector)].map((el) => {
            const r = el.getBoundingClientRect();
            return { text: el.textContent.trim(), x: (r.left + r.right) / 2 };
          });
        const countMarks = (root) =>
          Object.fromEntries(
            ['filled', 'added', 'crossed', 'traded', 'answer'].map((mark) => [
              mark,
              [...root.querySelectorAll(`[data-mark="${mark}"]`)].filter(
                visible
              ).length,
            ])
          );
        items.push({
          no,
          svg: true,
          texts: texts.filter((t) => !t.blank),
          blanks: texts.filter((t) => t.blank),
          answer,
          columns: [...svg.querySelectorAll('[data-column]')].map((column) => ({
            place: Number(column.querySelector('text').textContent),
            marks: countMarks(column),
          })),
          factors: {
            columns: read('[data-factor="column"]'),
            rows: read('[data-factor="row"]'),
          },
          cells: [...svg.querySelectorAll('[data-cell]')].map((cell) =>
            (cell.querySelector('text')?.textContent ?? '').trim()
          ),
          line: {
            labels: read('[data-tick-label]'),
            marks: read('[data-mark-label]'),
            jumps: read('[data-jump]').map((t) => t.text),
            blankBoxes: svg.querySelectorAll('[data-blank-box]').length,
          },
          diagram: svg.getAttribute('data-diagram'),
          ask: svg.getAttribute('data-ask'),
          frames: svg.querySelectorAll('[data-frame]').length,
          // 見えている印だけを数え、図から答えを独立に求められるようにする
          marks: countMarks(svg),
          redShapes: [...svg.querySelectorAll('circle, rect, path')].filter(
            (shape) =>
              visible(shape) &&
              getComputedStyle(shape).fill === 'rgb(255, 0, 0)'
          ).length,
        });
      }
      return { problems, items };
    },
    {
      limits: {
        a4Height: A4_HEIGHT,
        a4Width: A4_WIDTH,
        bottomMargin: BOTTOM_MARGIN,
        tolerance: TOLERANCE,
      },
    }
  );
}

/** 「3/5」も小数も数にする */
function toValue(text) {
  const [n, d = '1'] = text.split('/');
  return Number(n) / Number(d);
}

const same = (a, b) => Math.abs(a - b) < 1e-6;
const total = (values) => values.reduce((sum, value) => sum + value, 0);

/** 位取りの円ばんの印を位ごとに数え、答えと比べる */
function checkPlaceValue(q, a) {
  const problems = [];
  const value = total(
    q.columns.map(({ place, marks }) => place * (marks.filled + marks.added))
  );
  if (q.columns.length < 2 || !same(value, Number(a.answer))) {
    problems.push(`の円ばんから求めた数 ${value} が答え ${a.answer} と違う`);
  }
  const { added, crossed, traded } = q.marks;
  if ((q.ask === 'remaining') !== crossed > 0) {
    problems.push(`の×の有無が問い（${q.ask}）と合わない`);
  }
  if (q.ask === 'remaining' ? added > 0 : traded > 0) {
    problems.push(`の○の有無が問い（${q.ask}）と合わない`);
  }
  if (JSON.stringify(q.columns) !== JSON.stringify(a.columns)) {
    problems.push('の円ばんが問題用紙と解答用紙で違う');
  }
  if ([...q.texts, ...a.texts].some((t) => t.red) || q.redShapes > 0) {
    problems.push('の円ばんに赤い文字か図形がある');
  }
  return problems;
}

/** 面積図の辺の数から部分の積と全体の積を求め、マスの数・答えと比べる */
function checkAreaModel(q, a) {
  const problems = [];
  const columns = q.factors.columns.map((t) => Number(t.text));
  const rows = q.factors.rows.map((t) => Number(t.text));
  const products = rows.flatMap((row) => columns.map((c) => row * c));
  if (products.length < 2 || products.length !== a.cells.length) {
    problems.push('の面積図のマスの数が辺と合わない');
    return problems;
  }
  products.forEach((product, i) => {
    if (!same(product, Number(a.cells[i]))) {
      problems.push(`の面積図の部分の積 ${a.cells[i]} が ${product} と違う`);
    }
  });
  if (q.ask === 'total') {
    if (!same(total(columns) * total(rows), Number(a.answer))) {
      problems.push(`の面積図から求めた積が答え ${a.answer} と違う`);
    }
    if (q.cells.some((text) => text !== '')) {
      problems.push('の問題用紙の面積図が空欄でない');
    }
    if (a.blanks.length !== products.length || a.blanks.some((t) => !t.red)) {
      problems.push('の解答用紙の面積図で部分の積が赤字でない');
    }
  } else if (q.cells.filter((text) => text === '?').length !== 1) {
    problems.push('の問題用紙の面積図の ? が1つでない');
  }
  return problems;
}

/** 数直線の目もりの位置ととんだ数から `?` の値を求め、答えと比べる */
function checkNumberLine(q, a) {
  const problems = [];
  const answer = toValue(a.answer);
  const { labels, marks, jumps, blankBoxes } = q.line;
  const hidden = marks.find((t) => t.text === '?');
  if (!hidden) return ['の数直線に ? がない'];
  if (labels.length > 0) {
    const [first] = labels;
    const last = labels[labels.length - 1];
    const from = toValue(first.text);
    const to = toValue(last.text);
    const value =
      from + ((hidden.x - first.x) / (last.x - first.x)) * (to - from);
    if (Math.abs(value - answer) > (to - from) / 200) {
      problems.push(
        `の目もりの位置 ${value.toFixed(3)} が答え ${a.answer} と違う`
      );
    }
  }
  if (jumps.length > 0) {
    const start = marks.find((t) => t.text !== '?');
    const steps = jumps.map((text) => Number(text.replace('−', '-')));
    const end = Number(start?.text) + total(steps);
    if (!same(end, answer)) {
      problems.push(`の数直線でとんだ先 ${end} が答え ${a.answer} と違う`);
    }
    if (blankBoxes > 0) {
      const middle = Number(start?.text) + steps[0];
      const [blank] = a.blanks;
      if (
        a.blanks.length !== 1 ||
        !blank.red ||
        Number(blank.text) !== middle
      ) {
        problems.push(`の解答用紙の途中の数が赤字の ${middle} でない`);
      }
    }
  }
  return problems;
}

/** 問題用紙と解答用紙の図を比べ、`?` が赤字の答えに置き換わっているかを調べる */
function compareSheets(question, answer, expectDiagram) {
  const problems = [];
  let minFont = Infinity;
  const answers = new Map(answer.items.map((item) => [item.no, item]));
  for (const q of question.items) {
    const a = answers.get(q.no);
    if (!a) {
      problems.push(`(${q.no}) が解答用紙にない`);
      continue;
    }
    if (q.answer !== null) problems.push(`(${q.no}) の問題用紙に答えがある`);
    if (!a.answer) problems.push(`(${q.no}) の解答用紙に答えがない`);
    if (!q.svg) {
      if (expectDiagram) problems.push(`(${q.no}) に図がない`);
      continue;
    }
    // 10のわくは文字を使わない。印を数えて図から答えを求め、正答と比べる
    if (q.diagram === 'ten-frame') {
      const { filled, added, crossed, answer: marked } = q.marks;
      const fromDiagram =
        q.ask === 'missing'
          ? q.frames * 10 - filled - added
          : q.ask === 'remaining'
            ? filled
            : filled + added;
      if (q.frames < 1 || String(fromDiagram) !== a.answer) {
        problems.push(
          `(${q.no}) の10のわくから求めた数 ${fromDiagram} が答え ${a.answer} と違う`
        );
      }
      if ((q.ask === 'remaining') !== crossed > 0) {
        problems.push(`(${q.no}) の×の有無が問い（${q.ask}）と合わない`);
      }
      if (q.redShapes > 0 || marked > 0) {
        problems.push(`(${q.no}) の問題用紙に赤い●がある`);
      }
      const want = q.ask === 'missing' ? Number(a.answer) : 0;
      if (a.marks.answer !== want || a.redShapes !== want) {
        problems.push(
          `(${q.no}) の解答用紙の赤い●が ${a.marks.answer}こ（期待 ${want}こ）`
        );
      }
      continue;
    }
    for (const t of [...q.texts, ...a.texts, ...a.blanks]) {
      if (t.visible) minFont = Math.min(minFont, t.font);
    }
    if (q.blanks.length > 0) {
      problems.push(`(${q.no}) の問題用紙の空欄に答えがある`);
    }
    const checkDiagram = {
      'place-value': checkPlaceValue,
      'area-model': checkAreaModel,
      'number-line': checkNumberLine,
    }[q.diagram];
    if (checkDiagram) {
      problems.push(...checkDiagram(q, a).map((p) => `(${q.no}) ${p}`));
    }
    // 円ばんと、全体の積を求める面積図には `?` を書かない
    if (
      q.diagram === 'place-value' ||
      (q.diagram === 'area-model' && q.ask === 'total')
    ) {
      continue;
    }
    if (q.texts.length === 0 || q.texts.some((t) => !t.visible)) {
      problems.push(`(${q.no}) の図の文字が見えない`);
    }
    if (q.texts.some((t) => t.red)) {
      problems.push(`(${q.no}) の問題用紙の図に赤字がある`);
    }
    const hidden = q.texts.flatMap((t, i) => (t.text === '?' ? [i] : []));
    if (hidden.length === 0)
      problems.push(`(${q.no}) の問題用紙の図に ? がない`);
    if (a.texts.length !== q.texts.length) {
      problems.push(`(${q.no}) の図の文字の数が問題用紙と解答用紙で違う`);
      continue;
    }
    if (a.texts.some((t) => t.text === '?')) {
      problems.push(`(${q.no}) の解答用紙の図に ? が残る`);
    }
    for (const i of hidden) {
      const t = a.texts[i];
      if (!t.red || t.text !== a.answer) {
        problems.push(
          `(${q.no}) の解答用紙の図で ? の場所が「${t.text}」（赤字 ${t.red}、答え ${a.answer}）`
        );
      }
    }
    const extraRed = a.texts.filter((t, i) => t.red && !hidden.includes(i));
    if (extraRed.length > 0) {
      problems.push(`(${q.no}) の解答用紙で ? 以外の文字が赤い`);
    }
  }
  if (minFont < MIN_FONT_PX) {
    problems.push(
      `図の文字が ${minFont.toFixed(1)}px まで小さくなる（${MIN_FONT_PX}px 以上）`
    );
  }
  return { problems, minFont };
}

async function main() {
  await mkdir(SCREENSHOT_DIR, { recursive: true });
  console.log('\n📐 Singapore Math 図付きプリントの印刷チェック');
  console.log(`   URL: ${BASE_URL}  サンプル数: ${SAMPLES}\n`);

  const browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: 1280, height: 900 },
  });
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  const failures = [];
  let checked = 0;
  const targets = PATTERNS.filter(([id]) => id.includes(PATTERN_FILTER));
  if (targets.length === 0) throw new Error(`教材がない: ${PATTERN_FILTER}`);
  for (const [pattern, grades] of targets) {
    for (const grade of grades) {
      for (const cols of [1, 2, 3]) {
        for (const eq of [0, 1]) {
          const name = `${pattern}-g${grade}-${cols}col${eq ? '-eq' : ''}`;
          const expected = getEffectiveCounts(
            'singapore',
            pattern,
            grade,
            eq === 1
          ).maxCounts[cols];
          const url = `${BASE_URL}?grade=${grade}&type=basic&pattern=${pattern}&cols=${cols}&count=${expected}&eq=${eq}`;
          await page.goto(url, { waitUntil: 'networkidle' });
          await page.waitForSelector('[data-problem-grid] .problem-item');
          await page.evaluate(() => document.fonts.ready);
          const found = new Set();
          const params = await page.evaluate(() =>
            Object.fromEntries(new URLSearchParams(location.search))
          );
          const want = {
            grade: String(grade),
            pattern,
            cols: String(cols),
            count: String(expected),
            eq: String(eq),
          };
          // 式欄なし（eq=0）は URL から省かれる
          params.eq ??= '0';
          for (const [key, value] of Object.entries(want)) {
            if (params[key] !== value) {
              found.add(
                `${name}: URL の ${key} が ${params[key]}（期待 ${value}）`
              );
            }
          }
          let minFont = Infinity;
          for (let sample = 1; sample <= SAMPLES; sample++) {
            if (sample > 1) {
              await setShowAnswers(page, false);
              await page.click('button:has-text("同じ教材で問題を作り直す")');
              await page.waitForTimeout(80);
            }
            const sheets = {};
            for (const answers of [false, true]) {
              await setShowAnswers(page, answers);
              await page.addStyleTag({
                content: '.no-print { display: block !important; }',
              });
              await page.emulateMedia({ media: 'print' });
              const result = await inspectSheet(page);
              const sheetName = `${name}-${sample}${answers ? 'a' : 'q'}`;
              if (result.items.length !== expected) {
                result.problems.push(
                  `問題数 ${result.items.length}（上限 ${expected}）`
                );
              }
              if (result.problems.length > 0) {
                result.problems.forEach((p) => found.add(`${sheetName}: ${p}`));
                await page
                  .locator('[data-a4-sheet]')
                  .first()
                  .screenshot({
                    path: join(SCREENSHOT_DIR, `${sheetName}.png`),
                  })
                  .catch(() => {});
              }
              await page.emulateMedia({ media: null });
              sheets[answers ? 'answer' : 'question'] = result;
              checked++;
            }
            const compared = compareSheets(
              sheets.question,
              sheets.answer,
              hasDiagram(pattern, grade)
            );
            compared.problems.forEach((p) =>
              found.add(`${name}-${sample}: ${p}`)
            );
            minFont = Math.min(minFont, compared.minFont);
          }
          if (pageErrors.length > 0) {
            found.add(
              `${name}: ページエラー ${pageErrors.splice(0).join(' / ')}`
            );
          }
          const font =
            minFont === Infinity
              ? '文字のない図'
              : `文字 ${minFont.toFixed(1)}px`;
          if (found.size > 0) {
            failures.push(...found);
            console.log(`  ❌ ${name}`);
            for (const message of found) console.log(`     ${message}`);
          } else {
            console.log(`  ✅ ${name}: ${expected}問 ${font}`);
          }
        }
      }
    }
  }
  await browser.close();

  console.log('\n--- 結果 ---');
  console.log(`${checked} 枚の用紙を調べました`);
  if (failures.length > 0) {
    console.log(
      `❌ ${failures.length} 件の問題（スクリーンショット: ${SCREENSHOT_DIR}）\n`
    );
    process.exit(1);
  }
  console.log(
    '✅ すべて A4 1ページに収まり、図の文字と答えも正しく表示されています\n'
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
