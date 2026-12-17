import type {
  SingaporeDiagram,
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

function getUnitBarErrors(diagram: UnitBarDiagram): string[] {
  const errors: string[] = [];
  if (diagram.rows.length === 0) errors.push('unit-bar has no rows');

  diagram.rows.forEach((row, i) => {
    if (row.parts.length === 0) errors.push(`row ${i} has no parts`);
    row.parts.forEach((part, j) => {
      if (!(part.value > 0)) {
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

  const brackets = diagram.brackets ?? [];
  brackets.forEach((bracket, i) => {
    const row = diagram.rows[bracket.row];
    if (!row) {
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
      brace.fromRow < 0 ||
      brace.toRow >= diagram.rows.length ||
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

/** 図の中で伏せている値（問題用紙で `?` になる値）を返す */
export function getHiddenDiagramValues(diagram: SingaporeDiagram): string[] {
  switch (diagram.diagramType) {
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
 * - 部分の合計が全体と一致する
 * - 伏せた値の1つが正答と一致する（図から答えを読み取れる）
 */
export function getSingaporeDiagramErrors(
  diagram: SingaporeDiagram,
  answer: number | string
): string[] {
  const errors: string[] = [];
  if (diagram.diagramType === 'unit-bar') {
    errors.push(...getUnitBarErrors(diagram));
  }
  if (diagram.diagramType === 'number-bond') {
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

  const hidden = getHiddenDiagramValues(diagram);
  if (hidden.length === 0) errors.push('diagram has no hidden value');
  if (!hidden.includes(String(answer))) {
    errors.push(`no hidden value equals the answer ${answer}`);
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
