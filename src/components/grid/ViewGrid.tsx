import type { BooleanGrid, FeedbackGrid } from '@/types';

interface ViewGridProps {
  grid: BooleanGrid;
  editable: boolean;
  onChange?: (grid: BooleanGrid) => void;
  feedback?: FeedbackGrid | null;
  label?: string;
}

export function ViewGrid({
  grid,
  editable,
  onChange,
  feedback,
  label,
}: ViewGridProps) {
  const handleClick = (r: number, c: number) => {
    if (!editable || !onChange) return;
    const newGrid = grid.map((row) => [...row]);
    newGrid[r][c] = !newGrid[r][c];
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
            {row.map((filled, c) => (
              <button
                key={c}
                type="button"
                disabled={!editable}
                onClick={() => handleClick(r, c)}
                className={`
                  w-9 h-9 sm:w-11 sm:h-11 transition-all duration-100 select-none
                  ${r === 0 && c === 0 ? 'rounded-tl-lg' : ''} ${r === 0 && c === row.length - 1 ? 'rounded-tr-lg' : ''}
                  ${r === grid.length - 1 && c === 0 ? 'rounded-bl-lg' : ''} ${r === grid.length - 1 && c === row.length - 1 ? 'rounded-br-lg' : ''}
                  ${editable ? 'cursor-pointer hover:brightness-110 active:scale-95' : 'cursor-default pointer-events-none'}
                  ${filled
                    ? 'bg-slate-600 dark:bg-slate-400'
                    : 'bg-white dark:bg-gray-800'
                  }
                  ${feedbackBorder(r, c)}
                `}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
