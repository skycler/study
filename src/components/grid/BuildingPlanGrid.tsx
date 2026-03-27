import type { Grid, FeedbackGrid } from '@/types';
import { SIDE_COLORS } from '@/types';

const HEIGHT_COLORS = [
  'bg-gray-50 dark:bg-gray-700/50 text-gray-400',       // 0
  'bg-sky-100 dark:bg-sky-900/60 text-sky-700 dark:text-sky-200',   // 1
  'bg-sky-200 dark:bg-sky-800/70 text-sky-800 dark:text-sky-100',   // 2
  'bg-sky-300 dark:bg-sky-700 text-sky-900 dark:text-sky-100',      // 3
  'bg-sky-400 dark:bg-sky-600 text-white',                          // 4
  'bg-sky-600 dark:bg-sky-500 text-white',                          // 5
];

interface BuildingPlanGridProps {
  grid: Grid;
  maxHeight: number;
  editable: boolean;
  onChange?: (grid: Grid) => void;
  feedback?: FeedbackGrid | null;
  /** Show colored edge indicators for orientation */
  showEdgeColors?: boolean;
}

export function BuildingPlanGrid({
  grid,
  maxHeight,
  editable,
  onChange,
  feedback,
  showEdgeColors = false,
}: BuildingPlanGridProps) {
  const handleClick = (r: number, c: number) => {
    if (!editable || !onChange) return;
    const newGrid = grid.map((row) => [...row]);
    newGrid[r][c] = (newGrid[r][c] + 1) % (maxHeight + 1);
    onChange(newGrid);
  };

  const handleContextMenu = (e: React.MouseEvent, r: number, c: number) => {
    e.preventDefault();
    if (!editable || !onChange) return;
    const newGrid = grid.map((row) => [...row]);
    newGrid[r][c] = (newGrid[r][c] - 1 + maxHeight + 1) % (maxHeight + 1);
    onChange(newGrid);
  };

  const feedbackBorder = (r: number, c: number): string => {
    if (!feedback) return 'border-gray-200 dark:border-gray-600';
    const fb = feedback[r]?.[c];
    if (fb === 'correct') return 'border-emerald-400 ring-2 ring-emerald-400/30';
    if (fb === 'wrong') return 'border-rose-400 ring-2 ring-rose-400/30';
    if (fb === 'missing') return 'border-amber-400 ring-2 ring-amber-400/30';
    return 'border-gray-200 dark:border-gray-600';
  };

  // Grid: row 0 = hinten (top), last row = vorne (bottom)
  // col 0 = links (left), last col = rechts (right)
  const edgeThickness = 4;

  const theGrid = (
     <div className="inline-grid gap-[2px] bg-gray-200 dark:bg-gray-600 p-[2px] overflow-hidden">
      {grid.map((row, r) => (
        <div key={r} className="flex gap-[2px]">
          {row.map((cell, c) => (
            <button
              key={c}
              type="button"
              disabled={!editable}
              onClick={() => handleClick(r, c)}
              onContextMenu={(e) => handleContextMenu(e, r, c)}
              className={`
                w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center
                text-base font-bold transition-all duration-100 select-none
                
                ${editable ? 'cursor-pointer hover:brightness-110 active:scale-95' : 'cursor-default pointer-events-none'}
                ${HEIGHT_COLORS[Math.min(cell, HEIGHT_COLORS.length - 1)]}
                ${feedback ? feedbackBorder(r, c) : ''}
              `}
            >
              {cell > 0 ? cell : ''}
            </button>
          ))}
        </div>
      ))}
    </div>
  );

  if (!showEdgeColors) return theGrid;

  return (
    <div className="relative inline-block">
      {theGrid}
      {/* Top = hinten (orange) */}
      <div
        className="absolute top-0 left-0 right-0"
        style={{ height: edgeThickness, backgroundColor: SIDE_COLORS.hinten }}
      />
      {/* Bottom = vorne (blue) */}
      <div
        className="absolute bottom-0 left-0 right-0"
        style={{ height: edgeThickness, backgroundColor: SIDE_COLORS.vorne }}
      />
      {/* Left = links (green) */}
      <div
        className="absolute top-0 bottom-0 left-0"
        style={{ width: edgeThickness, backgroundColor: SIDE_COLORS.links }}
      />
      {/* Right = rechts (red) */}
      <div
        className="absolute top-0 bottom-0 right-0"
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
  );
}
