import type { ColorGrid, CuboidColor, FeedbackGrid } from '@/types';
import { CUBOID_COLORS, CUBOID_COLOR_HEX } from '@/types';

interface ColorCellGridProps {
  grid: ColorGrid;
  editable: boolean;
  onChange?: (grid: ColorGrid) => void;
  feedback?: FeedbackGrid | null;
  label?: string;
  /** Available colors for cycling (defaults to all) */
  availableColors?: CuboidColor[];
}

export function ColorCellGrid({
  grid,
  editable,
  onChange,
  feedback,
  label,
  availableColors,
}: ColorCellGridProps) {
  const colors = availableColors ?? [...CUBOID_COLORS];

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

  return (
    <div>
      {label && (
        <p className="text-xs font-semibold mb-1.5 text-gray-500 dark:text-gray-400 uppercase tracking-wide">
          {label}
        </p>
      )}
      <div className="inline-grid gap-[2px] bg-gray-200 dark:bg-gray-600 p-[2px] rounded-xl overflow-hidden">
        {grid.map((row, r) => (
          <div key={r} className="flex gap-[2px]">
            {row.map((color, c) => (
              <button
                key={c}
                type="button"
                disabled={!editable}
                onClick={() => handleClick(r, c)}
                onContextMenu={(e) => handleContextMenu(e, r, c)}
                className={`
                  w-7 h-7 sm:w-9 sm:h-9 transition-all duration-100 select-none
                  ${r === 0 && c === 0 ? 'rounded-tl-lg' : ''} ${r === 0 && c === row.length - 1 ? 'rounded-tr-lg' : ''}
                  ${r === grid.length - 1 && c === 0 ? 'rounded-bl-lg' : ''} ${r === grid.length - 1 && c === row.length - 1 ? 'rounded-br-lg' : ''}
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
    </div>
  );
}
