const categories = [
  'Flood', 'Crop Stress', 'Disease', 'Grid', 'Conflict', 'Migration', 'Heat', 'Financial'
];

// Correlation matrix data (symmetric) — values from -1 to 1
const correlationData: number[][] = [
  [ 1.00,  0.42,  0.67,  0.38, -0.12,  0.55,  0.31,  0.18],
  [ 0.42,  1.00,  0.35,  0.15,  0.28,  0.72,  0.87,  0.45],
  [ 0.67,  0.35,  1.00,  0.22,  0.31,  0.48,  0.52,  0.12],
  [ 0.38,  0.15,  0.22,  1.00,  0.41,  0.19,  0.33,  0.65],
  [-0.12,  0.28,  0.31,  0.41,  1.00,  0.73,  0.15,  0.52],
  [ 0.55,  0.72,  0.48,  0.19,  0.73,  1.00,  0.44,  0.38],
  [ 0.31,  0.87,  0.52,  0.33,  0.15,  0.44,  1.00,  0.29],
  [ 0.18,  0.45,  0.12,  0.65,  0.52,  0.38,  0.29,  1.00],
];

function getColor(val: number): string {
  if (val >= 0.7) return 'hsl(0, 80%, 55%)';
  if (val >= 0.5) return 'hsl(25, 90%, 52%)';
  if (val >= 0.3) return 'hsl(45, 90%, 52%)';
  if (val >= 0) return 'hsl(185, 70%, 45%)';
  return 'hsl(220, 15%, 25%)';
}

function getOpacity(val: number): number {
  return Math.max(0.15, Math.abs(val));
}

export default function CorrelationMatrix() {
  const cellSize = 36;
  const labelWidth = 60;
  const w = labelWidth + categories.length * cellSize;
  const h = labelWidth + categories.length * cellSize;

  return (
    <div className="bg-surface-1 border border-border rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">Signal Correlation Matrix</span>
        <span className="text-[9px] text-muted-foreground/60 font-mono">Pearson r, 30d window</span>
      </div>

      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full" style={{ minHeight: 200, maxHeight: 320 }}>
          {/* Column labels (top) */}
          {categories.map((cat, i) => (
            <text
              key={`col-${i}`}
              x={labelWidth + i * cellSize + cellSize / 2}
              y={labelWidth - 6}
              textAnchor="end"
              transform={`rotate(-45, ${labelWidth + i * cellSize + cellSize / 2}, ${labelWidth - 6})`}
              fill="hsl(215, 15%, 50%)"
              fontSize="7"
              fontFamily="Inter"
            >
              {cat}
            </text>
          ))}

          {/* Rows */}
          {categories.map((rowCat, row) => (
            <g key={`row-${row}`}>
              {/* Row label */}
              <text
                x={labelWidth - 6}
                y={labelWidth + row * cellSize + cellSize / 2 + 3}
                textAnchor="end"
                fill="hsl(215, 15%, 50%)"
                fontSize="7"
                fontFamily="Inter"
              >
                {rowCat}
              </text>

              {/* Cells */}
              {correlationData[row].map((val, col) => (
                <g key={`cell-${row}-${col}`}>
                  <rect
                    x={labelWidth + col * cellSize}
                    y={labelWidth + row * cellSize}
                    width={cellSize - 1}
                    height={cellSize - 1}
                    rx={3}
                    fill={getColor(val)}
                    opacity={getOpacity(val)}
                  />
                  <text
                    x={labelWidth + col * cellSize + cellSize / 2}
                    y={labelWidth + row * cellSize + cellSize / 2 + 3}
                    textAnchor="middle"
                    fill={Math.abs(val) > 0.5 ? 'hsl(210, 20%, 90%)' : 'hsl(215, 15%, 50%)'}
                    fontSize="7"
                    fontFamily="JetBrains Mono"
                    fontWeight={Math.abs(val) > 0.6 ? 700 : 400}
                  >
                    {val === 1 ? '1.0' : val.toFixed(2)}
                  </text>
                </g>
              ))}
            </g>
          ))}
        </svg>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-2 sm:gap-4 mt-3 justify-center flex-wrap">
        {[
          { label: 'Strong', color: 'hsl(0, 80%, 55%)' },
          { label: 'Moderate', color: 'hsl(25, 90%, 52%)' },
          { label: 'Weak', color: 'hsl(45, 90%, 52%)' },
          { label: 'Minimal', color: 'hsl(185, 70%, 45%)' },
          { label: 'Negative', color: 'hsl(220, 15%, 25%)' },
        ].map(item => (
          <div key={item.label} className="flex items-center gap-1 sm:gap-1.5 text-[8px] sm:text-[9px] text-muted-foreground">
            <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-sm" style={{ backgroundColor: item.color, opacity: 0.7 }} />
            {item.label}
          </div>
        ))}
      </div>
    </div>
  );
}
