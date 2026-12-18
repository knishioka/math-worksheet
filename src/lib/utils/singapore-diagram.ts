import type {
  AreaModelDiagram,
  NumberLineDiagram,
  PlaceValueDiagram,
  SingaporeDiagram,
  TenFrameDiagram,
  UnitBarDiagram,
  UnitBarLabel,
  UnitBarRow,
} from '../../types';

/** 行の始まりと終わり（値の単位） */
export function getUnitBarRowRange(row: UnitBarRow): {
  start: number;
  end: number;
} {
  const start = row.offset ?? 0;
  return {
    start,
    end: start + row.parts.reduce((sum, part) => sum + part.value, 0),
  };
}

/** 図全体の右端（値の単位）。すべての行を同じ縮尺で描くために使う */
export function getUnitBarExtent(diagram: UnitBarDiagram): number {
  return Math.max(...diagram.rows.map((row) => getUnitBarRowRange(row).end));
}

function collectUnitBarLabels(diagram: UnitBarDiagram): UnitBarLabel[] {
  return [
    ...diagram.rows.flatMap((row) =>
      row.parts.flatMap((part) => (part.label ? [part.label] : []))
    ),
    ...(diagram.brackets ?? []).map((bracket) => bracket.label),
    ...(diagram.sideBraces ?? []).map((brace) => brace.label),
  ];
}

function isNumericLabel(label: UnitBarLabel): boolean {
  return /^\d+(\.\d+)?$/.test(label.text);
}

/** 浮動小数の誤差を無視して値を比べる */
function sameValue(a: number, b: number): boolean {
  return Math.abs(a - b) < 1e-9;
}

function isPositive(value: number): boolean {
  return Number.isFinite(value) && value > 0;
}

/** 行の番号が整数で、図の行の範囲にあるか */
function isRowIndex(diagram: UnitBarDiagram, row: number): boolean {
  return Number.isInteger(row) && row >= 0 && row < diagram.rows.length;
}

function getUnitBarErrors(diagram: UnitBarDiagram): string[] {
  const errors: string[] = [];
  if (diagram.rows.length === 0) {
    errors.push('unit-bar has no rows');
    return errors;
  }

  diagram.rows.forEach((row, i) => {
    if (row.parts.length === 0) errors.push(`row ${i} has no parts`);
    if (
      row.offset !== undefined &&
      !(Number.isFinite(row.offset) && row.offset >= 0)
    ) {
      errors.push(`row ${i} has an invalid offset ${row.offset}`);
    }
    row.parts.forEach((part, j) => {
      if (!isPositive(part.value)) {
        errors.push(`row ${i} part ${j} has non-positive value`);
      }
      // 区間の中の数は、その区間の長さと一致させる
      if (
        part.label &&
        isNumericLabel(part.label) &&
        !sameValue(Number(part.label.text), part.value)
      ) {
        errors.push(
          `row ${i} part ${j} label ${part.label.text} != ${part.value}`
        );
      }
    });
  });

  if (!isPositive(getUnitBarExtent(diagram))) {
    errors.push('unit-bar has no length');
  }

  const brackets = diagram.brackets ?? [];
  brackets.forEach((bracket, i) => {
    if (!isRowIndex(diagram, bracket.row)) {
      errors.push(`bracket ${i} points to missing row ${bracket.row}`);
      return;
    }
    // 括弧は行の外でもよい（短い棒の先から長い棒の端までの「違い」など）
    const extent = getUnitBarExtent(diagram);
    if (
      !(bracket.from < bracket.to) ||
      bracket.from < -1e-9 ||
      bracket.to > extent + 1e-9
    ) {
      errors.push(
        `bracket ${i} [${bracket.from}, ${bracket.to}] is outside the diagram`
      );
    }
    if (
      isNumericLabel(bracket.label) &&
      !sameValue(Number(bracket.label.text), bracket.to - bracket.from)
    ) {
      errors.push(
        `bracket ${i} label ${bracket.label.text} != ${bracket.to - bracket.from}`
      );
    }
  });

  // 同じ行の同じ側の括弧は重ならないようにする（文字がぶつかるため）
  brackets.forEach((a, i) => {
    brackets.slice(i + 1).forEach((b, k) => {
      if (
        a.row === b.row &&
        a.side === b.side &&
        a.from < b.to - 1e-9 &&
        b.from < a.to - 1e-9
      ) {
        errors.push(`brackets ${i} and ${i + 1 + k} overlap`);
      }
    });
  });

  (diagram.sideBraces ?? []).forEach((brace, i) => {
    if (
      !isRowIndex(diagram, brace.fromRow) ||
      !isRowIndex(diagram, brace.toRow) ||
      brace.fromRow > brace.toRow
    ) {
      errors.push(`side brace ${i} has invalid rows`);
      return;
    }
    if (isNumericLabel(brace.label)) {
      const total = diagram.rows
        .slice(brace.fromRow, brace.toRow + 1)
        .reduce((sum, row) => {
          const { start, end } = getUnitBarRowRange(row);
          return sum + end - start;
        }, 0);
      if (!sameValue(Number(brace.label.text), total)) {
        errors.push(`side brace ${i} label ${brace.label.text} != ${total}`);
      }
    }
  });

  return errors;
}

/** 10のわくで問われている数（数える・足りない・残り） */
export function getTenFrameValue(diagram: TenFrameDiagram): number {
  const sum = (
    pick: (frame: TenFrameDiagram['frames'][number]) => number
  ): number => diagram.frames.reduce((total, frame) => total + pick(frame), 0);
  switch (diagram.ask) {
    case 'total':
      return sum((frame) => frame.filled + (frame.added ?? 0));
    case 'missing':
      return sum((frame) => 10 - frame.filled - (frame.added ?? 0));
    case 'remaining':
      return sum((frame) => frame.filled - (frame.crossed ?? 0));
  }
}

function isCount(value: number | undefined): boolean {
  return value === undefined || (Number.isInteger(value) && value >= 0);
}

function getTenFrameErrors(diagram: TenFrameDiagram): string[] {
  const errors: string[] = [];
  if (diagram.frames.length < 1 || diagram.frames.length > 2) {
    errors.push('ten frame needs 1 or 2 frames');
  }
  diagram.frames.forEach((frame, i) => {
    if (![frame.filled, frame.added, frame.crossed].every(isCount)) {
      errors.push(`frame ${i} counts must be whole numbers`);
    }
    if (frame.filled + (frame.added ?? 0) > 10) {
      errors.push(`frame ${i} has more than 10 counters`);
    }
    if ((frame.crossed ?? 0) > frame.filled) {
      errors.push(`frame ${i} crosses out more than it has`);
    }
    if (frame.added && frame.crossed) {
      errors.push(`frame ${i} both adds and crosses out`);
    }
  });
  // 2枠目を使うのは1枠目が10でいっぱいのときだけ（10のまとまりを見せる）
  const [first, second] = diagram.frames;
  if (second && first.filled + (first.added ?? 0) !== 10) {
    errors.push('the first frame must be full before the second');
  }
  if (diagram.ask === 'missing' && diagram.frames.length !== 1) {
    errors.push('missing asks about a single frame');
  }
  // ○は「あわせて」、×は「のこり」の問題だけで使う（図と問いを食い違わせない）
  if (diagram.ask !== 'total' && diagram.frames.some((f) => f.added)) {
    errors.push(`${diagram.ask} must not add counters`);
  }
  if (diagram.ask !== 'remaining' && diagram.frames.some((f) => f.crossed)) {
    errors.push(`${diagram.ask} must not cross out counters`);
  }
  return errors;
}

/** 小数の計算で出る誤差を落とす（この教材の値は小数第2位まで） */
export function roundDecimal(value: number): number {
  return Number(value.toFixed(4));
}

/** 位取りの円ばんで問われている数 */
export function getPlaceValueValue(diagram: PlaceValueDiagram): number {
  return roundDecimal(
    diagram.columns.reduce(
      (sum, { place, filled, added = 0, crossed = 0 }) =>
        sum +
        place * (diagram.ask === 'total' ? filled + added : filled - crossed),
      0
    )
  );
}

function getPlaceValueErrors(diagram: PlaceValueDiagram): string[] {
  const errors: string[] = [];
  const { columns, ask } = diagram;
  if (columns.length < 2 || columns.length > 4) {
    errors.push('place value chart needs 2 to 4 places');
  }
  columns.forEach((column, i) => {
    const { place, filled, added, crossed, traded } = column;
    const next = columns[i + 1];
    if (![filled, added, crossed, traded].every(isCount)) {
      errors.push(`place ${place} counts must be whole numbers`);
    }
    if ((crossed ?? 0) > filled) {
      errors.push(`place ${place} crosses out more than it has`);
    }
    if (next && !sameValue(place, next.place * 10)) {
      errors.push(`place ${next.place} must be a tenth of ${place}`);
    }
    if (ask === 'total' && (crossed || traded)) {
      errors.push('total must not cross out or trade discs');
    }
    if (ask === 'remaining') {
      if (added) errors.push('remaining must not add discs');
      // 1つくずしたら、すぐ下の位に10こ増えている（逆も同じ）
      const tens = next ? Math.floor(next.filled / 10) : 0;
      if ((traded ?? 0) !== tens) {
        errors.push(`place ${place} trades do not match the next place`);
      }
      if (i === 0 && filled > 9) {
        errors.push('the largest place has more than 9 discs');
      }
    }
  });
  return errors;
}

/** 面積図の1マスの積 */
export function getAreaModelCell(
  diagram: AreaModelDiagram,
  row: number,
  column: number
): number {
  return roundDecimal(diagram.rows[row] * diagram.columns[column]);
}

/** 面積図全体の積 */
export function getAreaModelValue(diagram: AreaModelDiagram): number {
  const sum = (values: number[]): number =>
    values.reduce((total, value) => total + value, 0);
  return roundDecimal(sum(diagram.columns) * sum(diagram.rows));
}

function getAreaModelErrors(diagram: AreaModelDiagram): string[] {
  const errors: string[] = [];
  const { columns, rows, ask } = diagram;
  if (columns.length < 2 || columns.length > 3) {
    errors.push('area model needs 2 or 3 columns');
  }
  if (rows.length < 1 || rows.length > 2) {
    errors.push('area model needs 1 or 2 rows');
  }
  if (![...columns, ...rows].every(isPositive)) {
    errors.push('area model sides must be positive');
  }
  if (
    ask !== 'total' &&
    (rows[ask.row] === undefined || columns[ask.column] === undefined)
  ) {
    errors.push('area model asks about a missing part');
  }
  return errors;
}

/** 数直線の値を、図に書く文字にする */
export function formatNumberLineValue(
  diagram: NumberLineDiagram,
  value: number
): string {
  const { divisor = 1, fraction } = diagram;
  return fraction && value % divisor !== 0
    ? `${value}/${divisor}`
    : String(roundDecimal(value / divisor));
}

/** 数直線の `?` の値。整数・小数は数、分数は文字列で返す */
export function getNumberLineAnswer(
  diagram: NumberLineDiagram
): number | string {
  const mark = diagram.marks.find((m) => m.hidden);
  if (!mark) throw new Error('number line has no hidden mark');
  const text = formatNumberLineValue(diagram, mark.value);
  return text.includes('/') ? text : Number(text);
}

function getNumberLineErrors(diagram: NumberLineDiagram): string[] {
  const errors: string[] = [];
  const { scale, marks, jumps = [], divisor = 1 } = diagram;
  const values = [...marks.map((m) => m.value), ...jumps.map((j) => j.to)];
  if (!values.every((v) => Number.isInteger(v) && v >= 0)) {
    errors.push('number line values must be whole numbers');
  }
  if (!Number.isInteger(divisor) || divisor < 1) {
    errors.push('number line divisor must be a whole number');
  }
  if (marks.filter((m) => m.hidden).length !== 1) {
    errors.push('number line needs exactly one hidden mark');
  }
  if (new Set(marks.map((m) => m.value)).size !== marks.length) {
    errors.push('number line marks must differ');
  }
  if (scale) {
    const { start, step, count, labelEvery } = scale;
    if (![step, count, labelEvery].every((n) => Number.isInteger(n) && n > 0)) {
      errors.push('number line scale must be positive whole numbers');
    }
    values.forEach((value) => {
      const index = (value - start) / step;
      if (!Number.isInteger(index) || index < 0 || index > count) {
        errors.push(`value ${value} is not on a tick`);
      }
    });
    if (marks.some((m) => ((m.value - start) / step) % labelEvery === 0)) {
      errors.push('a mark is already labelled on the scale');
    }
  } else if (jumps.length === 0) {
    errors.push('an open number line needs jumps');
  }
  jumps.forEach((jump, i) => {
    if (jump.from === jump.to) errors.push(`jump ${i} does not move`);
    const start = i === 0 ? marks[0]?.value : jumps[i - 1].to;
    if (jump.from !== start) errors.push(`jump ${i} does not continue`);
    // 目もりのない数直線では、とぶ先が印になっていないと位置が決まらない
    if (!scale && !marks.some((m) => m.value === jump.to)) {
      errors.push(`jump ${i} lands on an unmarked value`);
    }
  });
  if (
    jumps.length > 0 &&
    marks.find((m) => m.hidden)?.value !== jumps[jumps.length - 1].to
  ) {
    errors.push('the last jump must land on the hidden mark');
  }
  return errors;
}

/** 図の中で伏せている値（問題用紙で `?` になる値）を返す */
export function getHiddenDiagramValues(diagram: SingaporeDiagram): string[] {
  switch (diagram.diagramType) {
    case 'ten-frame':
      return [String(getTenFrameValue(diagram))];
    case 'place-value':
      return [String(getPlaceValueValue(diagram))];
    case 'area-model':
      return [
        String(
          diagram.ask === 'total'
            ? getAreaModelValue(diagram)
            : getAreaModelCell(diagram, diagram.ask.row, diagram.ask.column)
        ),
      ];
    case 'number-line':
      return diagram.marks
        .filter((mark) => mark.hidden)
        .map((mark) => formatNumberLineValue(diagram, mark.value));
    case 'unit-bar':
      return collectUnitBarLabels(diagram)
        .filter((label) => label.hidden)
        .map((label) => label.text);
    case 'number-bond':
      return [
        String(
          diagram.hidden === 'whole'
            ? diagram.whole
            : diagram.parts[diagram.hidden]
        ),
      ];
    case 'bar-model':
      if (diagram.variant === 'part-whole') {
        return [
          String(
            diagram.hidden === 'total'
              ? diagram.totalValue
              : diagram.segments[diagram.hidden].value
          ),
        ];
      }
      return [
        String(
          diagram.hidden === 'difference'
            ? diagram.differenceValue
            : diagram.bars[diagram.hidden].value
        ),
      ];
    case 'comparison':
      return [
        String(
          diagram.hidden === 'difference'
            ? diagram.differenceValue
            : diagram.bars[diagram.hidden].value
        ),
      ];
  }
}

/**
 * 図の数の整合性を調べる。
 * - 値は正の有限数で、行・部分の番号は図の範囲にある
 * - 部分の合計が全体と一致する
 * - 伏せた値は正答と一致する（図から答えを読み取れる）
 */
export function getSingaporeDiagramErrors(
  diagram: SingaporeDiagram,
  answer: number | string
): string[] {
  const errors: string[] = [];
  if (diagram.diagramType === 'unit-bar') {
    errors.push(...getUnitBarErrors(diagram));
  }
  if (diagram.diagramType === 'ten-frame') {
    errors.push(...getTenFrameErrors(diagram));
  }
  if (diagram.diagramType === 'place-value') {
    errors.push(...getPlaceValueErrors(diagram));
  }
  if (diagram.diagramType === 'area-model') {
    errors.push(...getAreaModelErrors(diagram));
  }
  if (diagram.diagramType === 'number-line') {
    errors.push(...getNumberLineErrors(diagram));
  }
  if (diagram.diagramType === 'number-bond') {
    if (diagram.parts.length < 2) {
      errors.push('number bond needs at least 2 parts');
    }
    if (!isPositive(diagram.whole) || !diagram.parts.every(isPositive)) {
      errors.push('number bond values must be positive');
    }
    if (
      diagram.hidden !== 'whole' &&
      !(
        Number.isInteger(diagram.hidden) &&
        diagram.hidden >= 0 &&
        diagram.hidden < diagram.parts.length
      )
    ) {
      errors.push(`number bond hides missing part ${diagram.hidden}`);
    }
    const sum = diagram.parts.reduce((a, b) => a + b, 0);
    if (!sameValue(sum, diagram.whole)) {
      errors.push(`number bond parts sum ${sum} != whole ${diagram.whole}`);
    }
  }
  if (diagram.diagramType === 'bar-model' && diagram.variant === 'part-whole') {
    const sum = diagram.segments.reduce((a, s) => a + s.value, 0);
    if (!sameValue(sum, diagram.totalValue)) {
      errors.push(`bar segments sum ${sum} != total ${diagram.totalValue}`);
    }
  }

  // 伏せた値は答えだけにする（`?` が2種類あると何を答えるか分からない）
  const hidden = getHiddenDiagramValues(diagram);
  if (hidden.length === 0) errors.push('diagram has no hidden value');
  if (!hidden.includes(String(answer))) {
    errors.push(`no hidden value equals the answer ${answer}`);
  }
  const others = hidden.filter((value) => value !== String(answer));
  if (others.length > 0) {
    errors.push(`hidden values ${others.join(', ')} differ from the answer`);
  }
  return errors;
}

/** 生成時に図の不整合を見つけたら例外を投げる */
export function assertValidSingaporeDiagram(
  diagram: SingaporeDiagram | undefined,
  answer: number | string,
  context: string
): void {
  if (!diagram) return;
  const errors = getSingaporeDiagramErrors(diagram, answer);
  if (errors.length > 0) {
    throw new Error(`Invalid diagram (${context}): ${errors.join('; ')}`);
  }
}

/** 同じ段に並ぶ文字どうしの最小のすき間 */
const LABEL_GAP = 4;

/**
 * 同じ段に並ぶ文字が重ならないよう、左から順に中心をずらし、
 * 右端を越えたぶんは右から押し戻す。全体の幅が足りなければ中央にそろえる。
 */
export function spreadLabelCenters(
  labels: { center: number; width: number }[],
  left: number,
  right: number
): number[] {
  const order = labels
    .map((label, index) => ({ ...label, index }))
    .sort((a, b) => a.center - b.center);
  const total =
    order.reduce((sum, label) => sum + label.width, 0) +
    LABEL_GAP * Math.max(order.length - 1, 0);
  // 幅が足りないときは、はみ出しを左右に分けて中央に並べる
  if (total > right - left) {
    let x = (left + right) / 2 - total / 2;
    const result: number[] = [];
    order.forEach((label) => {
      result[label.index] = x + label.width / 2;
      x += label.width + LABEL_GAP;
    });
    return result;
  }
  const centers = order.map((label) => label.center);
  order.forEach((label, i) => {
    const min =
      i === 0
        ? left + label.width / 2
        : centers[i - 1] + order[i - 1].width / 2 + LABEL_GAP + label.width / 2;
    centers[i] = Math.max(centers[i], min);
  });
  for (let i = order.length - 1; i >= 0; i--) {
    const max =
      i === order.length - 1
        ? right - order[i].width / 2
        : centers[i + 1] -
          order[i + 1].width / 2 -
          LABEL_GAP -
          order[i].width / 2;
    centers[i] = Math.min(centers[i], max);
  }
  const result: number[] = [];
  order.forEach((label, i) => {
    result[label.index] = centers[i];
  });
  return result;
}
