import type { ReactNode } from 'react';
import type { WordProblem } from '../../types';

type LineData = Extract<
  NonNullable<WordProblem['dataDisplay']>,
  { kind: 'line' }
>;

export function LineGraph({ entries, step, label, unit }: LineData): ReactNode {
  const x = (i: number): number => 32 + i * 35;
  const y = (tick: number): number => 88 - tick * 12;
  const points = entries.map(({ value }, i) => [x(i), y(value / step)]);
  return (
    <svg
      role="img"
      aria-label={`${label}。1目盛り${step}${unit}。${entries.map((e) => e.label + e.value + unit).join('、')}`}
      viewBox="0 0 210 106"
      style={{
        width: '100%',
        maxWidth: 210,
        display: 'block',
        margin: '4px auto',
      }}
      fontSize="11"
      fill="#111827"
    >
      <text x="24" y="11">
        {label}（{unit}）
      </text>
      <text x="209" y="102" textAnchor="end">
        時刻
      </text>
      {Array.from({ length: 7 }, (_, i) => (
        <g key={i}>
          <line
            x1="22"
            x2="182"
            y1={y(i)}
            y2={y(i)}
            stroke={i ? '#adb5bd' : '#374151'}
          />
          <text x="18" y={y(i) + 4} textAnchor="end">
            {step * i}
          </text>
        </g>
      ))}
      <path d="M22 16V88" stroke="#374151" />
      {entries.map((e, i) => (
        <g key={e.label}>
          <line x1={x(i)} x2={x(i)} y1="16" y2="88" stroke="#adb5bd" />
          <text x={x(i)} y="102" textAnchor="middle">
            {e.label}
          </text>
        </g>
      ))}
      <polyline
        points={points.map((p) => p.join(',')).join(' ')}
        fill="none"
        stroke="#134e4a"
        strokeWidth="2"
      />
      {points.map(([cx, cy]) => (
        <circle key={cx} cx={cx} cy={cy} r="3" />
      ))}
    </svg>
  );
}
