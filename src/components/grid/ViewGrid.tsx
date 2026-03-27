import type { BooleanGrid, FeedbackGrid } from '@/types';

interface ViewGridProps {
  grid: BooleanGrid;
  editable: boolean;
  onChange?: (grid: BooleanGrid) => void;
  feedback?: FeedbackGrid | null;
  label?: string;
  /** Optional accent color (hex) for the whole grid background when help is active */
  sideColor?: string | null;
}

export function ViewGrid({
  grid,
  editable,
  onChange,
  feedback,
  label,
  sideColor,
}: ViewGridProps) {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;

  /** Count of filled cells from the bottom in a column */
  const columnHeight = (c: number): number => {
    let h = 0;
    for (let r = rows - 1; r >= 0; r--) {
      if (grid[r][c]) h++;
      else break;
    }
    return h;
  };

  const handlePlus = (c: number) => {
    if (!editable || !onChange) return;
    const h = columnHeight(c);
    if (h >= rows) return;
    const newGrid = grid.map((row) => [...row]);
    newGrid[rows - 1 - h][c] = true;
    onChange(newGrid);
  };

  const handleMinus = (c: number) => {
    if (!editable || !onChange) return;
    const h = columnHeight(c);
    if (h <= 0) return;
    const newGrid = grid.map((row) => [...row]);
    newGrid[rows - h][c] = false;
    onChange(newGrid);
  };

  const feedbackBorder = (r: number, c: number): string => {
    if (!feedback) return '';
    const fb = feedback[r]?.[c];
    if (fb === 'correct') return 'ring-2 ring-emerald-400/40';
    if (fb === 'wrong') return 'ring-2 ring-rose-400/40';
    if (fb === 'missing') return 'ring-2 ring-amber-400/40';
    return '';
  };

  return (
    <div>
      {label && (
        <p
          className="text-xs font-semibold mb-1.5 uppercase tracking-wide flex items-center gap-1.5"
          style={sideColor ? { color: sideColor } : undefined}
        >
          {sideColor && (
            <span
              className="inline-block w-2.5 h-2.5 rounded-sm"
              style={{ backgroundColor: sideColor }}
            />
          )}
          <span className={sideColor ? '' : 'text-gray-500 dark:text-gray-400'}>{label}</span>
        </p>
      )}
      <div className="inline-flex flex-col">
        {/* Grid area — no gaps, no grid lines, cells touch each other */}
        <div
          className="relative inline-grid overflow-hidden"
          style={{
            backgroundColor: sideColor ? `${sideColor}30` : undefined,
            border: sideColor ? `2px solid ${sideColor}` : undefined,
          }}
        >
          {grid.map((row, r) => (
            <div key={r} className="flex">
              {row.map((filled, c) => (
                <div
                  key={c}
                  className={`
                    w-9 h-9 sm:w-11 sm:h-11 select-none
                    ${filled
                      ? 'bg-slate-600 dark:bg-slate-400'
                      : 'bg-transparent'
                    }
                    ${feedbackBorder(r, c)}
                  `}
                />
              ))}
            </div>
          ))}
        </div>
        {/* Ground line — always visible */}
        <div
          className="h-[2px] rounded-full"
          style={{
            backgroundColor: sideColor ?? '#9ca3af',
          }}
        />
        {/* +/- buttons below each column, stacked vertically */}
        {editable && (
          <div className="inline-flex mt-1">
            {Array.from({ length: cols }, (_, c) => (
              <div
                key={c}
                className="w-9 sm:w-11 flex justify-center"
              >
                <div className="flex flex-col items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => handlePlus(c)}
                    disabled={columnHeight(c) >= rows}
                    className="w-5 h-4 sm:w-6 sm:h-5 flex items-center justify-center rounded text-[11px] font-bold
                      bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300
                      hover:bg-gray-200 dark:hover:bg-gray-600 active:scale-90
                      disabled:opacity-30 disabled:cursor-not-allowed
                      transition-all select-none"
                  >
                    +
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMinus(c)}
                    disabled={columnHeight(c) <= 0}
                    className="w-5 h-4 sm:w-6 sm:h-5 flex items-center justify-center rounded text-[11px] font-bold
                      bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300
                      hover:bg-gray-200 dark:hover:bg-gray-600 active:scale-90
                      disabled:opacity-30 disabled:cursor-not-allowed
                      transition-all select-none"
                  >
                    &minus;
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
