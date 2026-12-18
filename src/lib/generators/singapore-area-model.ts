/**
 * Singapore Math の面積図（Area Model）。かけ算を位ごとの長方形に分け、
 * 3年は1けたをかける計算、4年は2けたどうし、5年は3けた×2けたと小数を扱う。
 */
import type { AreaModelDiagram, Grade, SingaporeProblem } from '../../types';
import { randomInt } from '../utils/math';
import {
  getAreaModelCell,
  getAreaModelValue,
  roundDecimal,
} from '../utils/singapore-diagram';
import {
  buildSequencedSheet,
  type BuiltProblem,
  type SequencedKind,
} from './singapore-sequenced';

/** 位ごとに分けた数。×1 は部分の積の練習にならないため、一の位以下は2以上にする */
function splitFactor(places: number[]): number[] {
  return places.map((place) =>
    roundDecimal(randomInt(place > 1 ? 1 : 2, 9) * place)
  );
}

function factorOf(parts: number[]): number {
  return roundDecimal(parts.reduce((sum, part) => sum + part, 0));
}

function areaKind(
  columnPlaces: number[],
  rowPlaces: number[],
  ask: 'total' | 'part'
): SequencedKind {
  return {
    operation: 'multiplication',
    build: (language): BuiltProblem => {
      const columns = splitFactor(columnPlaces);
      const rows = splitFactor(rowPlaces);
      const diagram: AreaModelDiagram = {
        diagramType: 'area-model',
        columns,
        rows,
        ask:
          ask === 'total'
            ? 'total'
            : {
                row: randomInt(0, rows.length - 1),
                column: randomInt(0, columns.length - 1),
              },
      };
      const a = factorOf(columns);
      const b = factorOf(rows);
      const problemText =
        language === 'en'
          ? ask === 'total'
            ? `${a} × ${b} = ? Fill in each part, then add.`
            : `${a} × ${b} is split into parts. Find the missing part.`
          : ask === 'total'
            ? `${a}×${b}はいくつですか。マスに積を書いて、たしましょう。`
            : `${a}×${b}を位ごとに分けました。?に入る数はいくつですか。`;
      return {
        problemText,
        answer:
          diagram.ask === 'total'
            ? getAreaModelValue(diagram)
            : getAreaModelCell(diagram, diagram.ask.row, diagram.ask.column),
        diagram,
      };
    },
  };
}

function kindsForGrade(grade: Grade): SequencedKind[] {
  if (grade <= 3) {
    return [
      areaKind([10, 1], [1], 'part'),
      areaKind([10, 1], [1], 'total'),
      areaKind([100, 10, 1], [1], 'total'),
    ];
  }
  if (grade === 4) {
    return [
      areaKind([100, 10, 1], [1], 'total'),
      areaKind([10, 1], [10, 1], 'part'),
      areaKind([10, 1], [10, 1], 'total'),
    ];
  }
  return [
    areaKind([10, 1], [10, 1], 'total'),
    areaKind([100, 10, 1], [10, 1], 'total'),
    areaKind([1, 0.1], [1, 0.1], 'part'),
    areaKind([1, 0.1], [1, 0.1], 'total'),
  ];
}

/** Area Model（英語版） */
export function generateSingaporeAreaModel(
  grade: Grade,
  count: number
): SingaporeProblem[] {
  return buildSequencedSheet(kindsForGrade(grade), {
    category: 'area-model',
    language: 'en',
    count,
    pattern: 'singapore-area-model',
  });
}

/** 面積図でかけ算（日本語版） */
export function generateSingaporeAreaModelJa(
  grade: Grade,
  count: number
): SingaporeProblem[] {
  return buildSequencedSheet(kindsForGrade(grade), {
    category: 'area-model',
    language: 'ja',
    count,
    pattern: 'singapore-area-model-jap',
  });
}
