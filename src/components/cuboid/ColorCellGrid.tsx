import type { ColorGrid, CuboidColor, FeedbackGrid } from '@/types';
import { CUBOID_COLORS, CUBOID_COLOR_HEX, SIDE_COLORS } from '@/types';

interface ColorCellGridProps {
  grid: ColorGrid;
  editable: boolean;
  onChange?: (grid: ColorGrid) => void;
  feedback?: FeedbackGrid | null;
  label?: string;
  /** Available colors for cycling (defaults to all) */
  availableColors?: CuboidColor[];
  /** Optional accent color (hex) for the label and border accent */
  sideColor?: string | null;
  /** Show colored edge indicators for orientation (used on top-view / plan grids) */
  showEdgeColors?: boolean;
  /** Use +/- buttons per column instead of direct cell clicks (for side-view grids) */
  usePlusMinus?: boolean;
}

export function ColorCellGrid({
  grid,
  editable,
  onChange,
  feedback,
  label,
  availableColors,
  sideColor,
  showEdgeColors = false,
  usePlusMinus = false,
}: ColorCellGridProps) {
  const colors = availableColors ?? [...CUBOID_COLORS];
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;

  /** Count of filled cells from the bottom in a column */
  const columnHeight = (c: number): number => {
    let h = 0;
    for (let r = rows - 1; r >= 0; r--) {
      if (grid[r][c] !== null) h++;
      else break;
    }
    return h;
  };

  const handlePlus = (c: number) => {
    if (!editable || !onChange) return;
    const h = columnHeight(c);
    if (h >= rows) return;
    const newGrid = grid.map((row) => [...row]);
    newGrid[rows - 1 - h][c] = colors[0];
    onChange(newGrid);
  };

  const handleMinus = (c: number) => {
    if (!editable || !onChange) return;
    const h = columnHeight(c);
    if (h <= 0) return;
    const newGrid = grid.map((row) => [...row]);
    newGrid[rows - h][c] = null;
    onChange(newGrid);
  };

  /** Cycle color on a filled cell (for +/- mode) */
  const handleCycleColor = (r: number, c: number) => {
    if (!editable || !onChange) return;
    const current = grid[r][c];
    if (current === null) return;
    const idx = colors.indexOf(current);
    const next = colors[(idx + 1) % colors.length];
    const newGrid = grid.map((row) => [...row]);
    newGrid[r][c] = next;
    onChange(newGrid);
  };

  /** Cycle color backward on right-click (for +/- mode) */
  const handleCycleColorBack = (e: React.MouseEvent, r: number, c: number) => {
    e.preventDefault();
    if (!editable || !onChange) return;
    const current = grid[r][c];
    if (current === null) return;
    const idx = colors.indexOf(current);
    const next = colors[(idx - 1 + colors.length) % colors.length];
    const newGrid = grid.map((row) => [...row]);
    newGrid[r][c] = next;
    onChange(newGrid);
  };

  /** Direct click: cycle through colors + null (for top-view grids) */
  const handleClick = (r: number, c: number) => {
    if (!editable || !onChange) return;
    const newGrid = grid.map((row) => [...row]);
    const current = newGrid[r][c];

    if (current === null) {
      newGrid[r][c] = colors[0];
    } else {
      const idx = colors.indexOf(current);
      if (idx === colors.length - 1) {
        newGrid[r][c] = null;
      } else {
        newGrid[r][c] = colors[idx + 1];
      }
    }
    onChange(newGrid);
  };

  const handleContextMenu = (e: React.MouseEvent, r: number, c: number) => {
    e.preventDefault();
    if (!editable || !onChange) return;
    const newGrid = grid.map((row) => [...row]);
    const current = newGrid[r][c];

    if (current === null) {
      newGrid[r][c] = colors[colors.length - 1];
    } else {
      const idx = colors.indexOf(current);
      if (idx === 0) {
        newGrid[r][c] = null;
      } else {
        newGrid[r][c] = colors[idx - 1];
      }
    }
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

  const edgeThickness = 4;

  const labelEl = label ? (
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
  ) : null;

  // ─── Side-view mode (+/- buttons, no grid lines) ───
  if (usePlusMinus) {
    return (
      <div>
        {labelEl}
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
                {row.map((color, c) => {
                  const isFilled = color !== null;
                  const canClick = editable && isFilled;

                  return (
                    <div
                      key={c}
                      role={canClick ? 'button' : undefined}
                      tabIndex={canClick ? 0 : undefined}
                      onClick={canClick ? () => handleCycleColor(r, c) : undefined}
                      onContextMenu={canClick ? (e) => handleCycleColorBack(e, r, c) : undefined}
                      onKeyDown={canClick ? (e) => { if (e.key === 'Enter' || e.key === ' ') handleCycleColor(r, c); } : undefined}
                      className={`
                        w-7 h-7 sm:w-9 sm:h-9 select-none
                        ${canClick ? 'cursor-pointer hover:brightness-110 active:scale-95' : 'cursor-default'}
                        ${!color ? 'bg-transparent' : ''}
                        ${feedbackBorder(r, c)}
                      `}
                      style={{
                        backgroundColor: color ? CUBOID_COLOR_HEX[color] : undefined,
                      }}
                    />
                  );
                })}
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
                  className="w-7 sm:w-9 flex justify-center"
                >
                  <div className="flex flex-col items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => handlePlus(c)}
                      disabled={columnHeight(c) >= rows}
                      className="w-5 h-4 sm:w-6 sm:h-5 flex items-center justify-center rounded text-[10px] sm:text-[11px] font-bold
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
                      className="w-5 h-4 sm:w-6 sm:h-5 flex items-center justify-center rounded text-[10px] sm:text-[11px] font-bold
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

  // ─── Top-view / plan mode (grid with gaps, click-to-cycle) ───
  const theGrid = (
    <div
      className="relative inline-grid gap-[2px] p-[2px] overflow-hidden"
      style={{
        backgroundColor: sideColor ? `${sideColor}30` : undefined,
      }}
    >
      {!sideColor && (
        <div className="absolute inset-0 bg-gray-200 dark:bg-gray-600" />
      )}
      {sideColor && (
        <div
           className="absolute inset-0 border-2"
          style={{ borderColor: sideColor }}
        />
      )}
      {grid.map((row, r) => (
        <div key={r} className="relative flex gap-[2px]">
          {row.map((color, c) => (
            <button
              key={c}
              type="button"
              disabled={!editable}
              onClick={() => handleClick(r, c)}
              onContextMenu={(e) => handleContextMenu(e, r, c)}
              className={`
                w-7 h-7 sm:w-9 sm:h-9 transition-all duration-100 select-none relative
                
                
                ${editable ? 'cursor-pointer hover:brightness-110 active:scale-95' : 'cursor-default pointer-events-none'}
                ${!color ? 'bg-white dark:bg-gray-800' : ''}
                ${feedbackBorder(r, c)}
              `}
              style={{
                backgroundColor: color ? CUBOID_COLOR_HEX[color] : undefined,
              }}
            />
          ))}
        </div>
      ))}
    </div>
  );

  if (!showEdgeColors) {
    return (
      <div>
        {labelEl}
        {theGrid}
      </div>
    );
  }

  return (
    <div>
      {labelEl}
      <div className="relative inline-block">
        {theGrid}
        {/* Top = hinten (orange) */}
        <div
          className="absolute top-0 left-0 right-0 z-20"
          style={{ height: edgeThickness, backgroundColor: SIDE_COLORS.hinten }}
        />
        {/* Bottom = vorne (blue) */}
        <div
          className="absolute bottom-0 left-0 right-0 z-20"
          style={{ height: edgeThickness, backgroundColor: SIDE_COLORS.vorne }}
        />
        {/* Left = links (green) */}
        <div
          className="absolute top-0 bottom-0 left-0 z-20"
          style={{ width: edgeThickness, backgroundColor: SIDE_COLORS.links }}
        />
        {/* Right = rechts (red) */}
        <div
          className="absolute top-0 bottom-0 right-0 z-20"
          style={{ width: edgeThickness, backgroundColor: SIDE_COLORS.rechts }}
        />
        {/* Edge labels */}
        <span
          className="absolute -top-5 left-1/2 -translate-x-1/2 text-[10px] font-bold uppercase tracking-wide"
          style={{ color: SIDE_COLORS.hinten }}
        >
          hinten
        </span>
        <span
          className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[10px] font-bold uppercase tracking-wide"
          style={{ color: SIDE_COLORS.vorne }}
        >
          vorne
        </span>
        <span
          className="absolute top-1/2 -left-1 -translate-y-1/2 -translate-x-full text-[10px] font-bold uppercase tracking-wide"
          style={{ color: SIDE_COLORS.links }}
        >
          links
        </span>
        <span
          className="absolute top-1/2 -right-1 -translate-y-1/2 translate-x-full text-[10px] font-bold uppercase tracking-wide"
          style={{ color: SIDE_COLORS.rechts }}
        >
          rechts
        </span>
      </div>
    </div>
  );
}
