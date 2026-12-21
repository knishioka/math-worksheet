import type { ReactElement } from 'react';
import type { EntranceFigure } from '../../../types';

export function EntranceDiagram({
  figure: f,
  english: en,
}: {
  figure: EntranceFigure;
  english: boolean;
}): ReactElement {
  if (f.kind === 'bar-pair') {
    const diff = f.difference;
    const unit = 125 / Math.max(f.a, f.b);
    const first = en ? 'Aoi' : 'あおい',
      second = en ? 'Ken' : 'けん';
    const label =
      diff !== undefined
        ? en
          ? `Aoi has ${diff} more than Ken.`
          : `あおいはけんより${diff}個多い。`
        : en
          ? `Equal blocks. Aoi has ${f.a}, Ken has ${f.b}.`
          : `同じ大きさの区画があおいは${f.a}個、けんは${f.b}個。`;
    return (
      <svg
        role="img"
        aria-label={label}
        viewBox="0 0 210 40"
        style={{ maxWidth: '100%', height: 40, display: 'block' }}
        fontSize="12"
      >
        {[f.a, f.b].map((n, i) => (
          <g key={i} transform={`translate(0 ${2 + 19 * i})`}>
            <text x="42" y="12" textAnchor="end">
              {i ? second : first}
            </text>
            {Array.from({ length: n }, (_, k) => (
              <rect
                key={k}
                x={48 + k * unit}
                width={unit}
                height="15"
                fill="#e1e8ec"
                stroke="black"
              />
            ))}
          </g>
        ))}
        {diff !== undefined && (
          <>
            <rect
              x="173"
              y="2"
              width="34"
              height="15"
              stroke="black"
              fill="white"
            />
            <text x="190" y="14" textAnchor="middle">
              {diff}
            </text>
          </>
        )}
      </svg>
    );
  }

  if (f.kind === 'notch') {
    const { width: w, height: h, top, right } = f;
    const scale = 54 / h;
    const left = 95 - (w * scale) / 2,
      end = left + w * scale,
      x = left + top * scale,
      y = 70 - right * scale;
    return (
      <svg
        role="img"
        aria-label={
          en
            ? `Rectangle with the top right corner removed. Bottom ${w}, left ${h}, top ${top}, right ${right} cm.`
            : `右上を切り取った長方形。下辺${w}、左辺${h}、上辺${top}、右辺${right}cm。`
        }
        viewBox="0 0 190 88"
        style={{ display: 'block', height: 88, maxWidth: '100%' }}
        textAnchor="middle"
        fontSize="12"
      >
        <path
          d={`M${left} 16 H${x} V${y} H${end} V70 H${left} Z`}
          stroke="black"
          strokeWidth="1.5"
          fill="#dde6ea"
        />
        <text x={(left + x) / 2} y="12">
          {top}
        </text>
        <text x="95" y="84">
          {w}
        </text>
        <text x={left - 14} y="48">
          {h}
        </text>
        <text x={end + 13} y={(70 + y) / 2 + 4}>
          {right}
        </text>
      </svg>
    );
  }
  if (f.kind === 'route-grid') {
    const { width: w, height: h, x, y } = f;
    const dx = 108 / w,
      dy = 68 / h;
    return (
      <svg
        role="img"
        aria-label={
          en
            ? `Grid from S to G, ${w} right and ${h} up. P is ${x} right and ${y} up from S.`
            : `Sから右に${w}、上に${h}進むとG。PはSから右に${x}、上に${y}の交点。`
        }
        viewBox="0 0 160 94"
        style={{ display: 'block', height: 94, maxWidth: '100%' }}
        fontSize="12"
        fontWeight="bold"
      >
        <g stroke="#454545">
          {Array.from({ length: w + 1 }, (_, i) => (
            <path
              key={i}
              d={`M24 13 v68`}
              transform={`translate(${i * dx} 0)`}
            />
          ))}
          {Array.from({ length: h + 1 }, (_, i) => (
            <path key={i} d={`M24 ${13 + i * dy} h108`} />
          ))}
        </g>
        <text x="10" y="89">
          S
        </text>
        <text x="136" y="13">
          G
        </text>
        <g transform={`translate(${24 + x * dx} ${81 - y * dy})`}>
          <circle r="3.3" />
          <text
            x="4"
            y="-2"
            stroke="white"
            strokeWidth="2.5"
            paintOrder="stroke"
          >
            P
          </text>
        </g>
      </svg>
    );
  }
  const tower = f.kind === 'tower-grid';
  const headers =
    f.kind === 'weighing'
      ? [
          en ? 'A count' : 'Aの個数',
          en ? 'B count' : 'Bの個数',
          en ? 'Total (g)' : '合計 (g)',
        ]
      : tower
        ? []
        : en
          ? ['A alone', 'B alone', 'Together']
          : ['Aだけ', 'Bだけ', 'AとB'];
  const rows = f.kind === 'work-table' ? [[f.daysA, f.daysB, null]] : f.rows;
  const label = tower
    ? en
      ? 'Stack heights viewed from above'
      : '上から見た各マスの段数'
    : f.kind === 'weighing'
      ? en
        ? 'Weights'
        : '重さの記録'
      : en
        ? 'Days to finish'
        : '完成までの日数';
  const cell = {
    border: '1px solid #444',
    padding: tower ? '3px 10px' : '1px 4px',
    minWidth: tower ? 28 : 55,
  };
  return (
    <table
      aria-label={label}
      style={{
        fontSize: 13,
        lineHeight: 1.25,
        color: 'black',
        textAlign: 'center',
        borderCollapse: 'collapse',
        maxWidth: '100%',
        margin: '3px 0',
      }}
    >
      {headers.length > 0 && (
        <thead>
          <tr>
            {headers.map((title) => (
              <th
                key={title}
                scope="col"
                style={{ ...cell, background: '#e7edef' }}
              >
                {title}
              </th>
            ))}
          </tr>
        </thead>
      )}
      <tbody>
        {rows.map((row, i) => (
          <tr key={i}>
            {row.map((value, k) => (
              <td key={k} style={cell}>
                {value ?? '□'}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
