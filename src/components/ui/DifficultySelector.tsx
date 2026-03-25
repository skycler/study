import type { Difficulty } from '@/types';
import { DIFFICULTY_CONFIG } from '@/types';

interface DifficultySelectorProps {
  value: Difficulty;
  onChange: (d: Difficulty) => void;
}

const difficulties: Difficulty[] = ['leicht', 'mittel', 'schwer'];

const activeColors: Record<Difficulty, string> = {
  leicht: 'bg-emerald-500 text-white shadow-sm shadow-emerald-200 dark:shadow-emerald-900/30',
  mittel: 'bg-amber-500 text-white shadow-sm shadow-amber-200 dark:shadow-amber-900/30',
  schwer: 'bg-rose-500 text-white shadow-sm shadow-rose-200 dark:shadow-rose-900/30',
};

export function DifficultySelector({
  value,
  onChange,
}: DifficultySelectorProps) {
  return (
    <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
      {difficulties.map((d) => (
        <button
          key={d}
          onClick={() => onChange(d)}
          className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-all duration-150 ${
            value === d
              ? activeColors[d]
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
          }`}
        >
          {DIFFICULTY_CONFIG[d].label}
        </button>
      ))}
    </div>
  );
}
