interface CardProps {
  title: string;
  description: string;
  onClick: () => void;
  icon?: React.ReactNode;
  accentColor?: string;
}

export function Card({ title, description, onClick, icon, accentColor = 'violet' }: CardProps) {
  const accentMap: Record<string, string> = {
    violet: 'from-violet-500 to-purple-600 group-hover:from-violet-600 group-hover:to-purple-700',
    sky: 'from-sky-500 to-blue-600 group-hover:from-sky-600 group-hover:to-blue-700',
    emerald: 'from-emerald-500 to-teal-600 group-hover:from-emerald-600 group-hover:to-teal-700',
    amber: 'from-amber-500 to-orange-600 group-hover:from-amber-600 group-hover:to-orange-700',
    rose: 'from-rose-500 to-pink-600 group-hover:from-rose-600 group-hover:to-pink-700',
    indigo: 'from-indigo-500 to-blue-600 group-hover:from-indigo-600 group-hover:to-blue-700',
  };

  const gradientClass = accentMap[accentColor] ?? accentMap.violet;

  return (
    <button
      onClick={onClick}
      className="group relative overflow-hidden rounded-2xl bg-white dark:bg-gray-800/80 border border-gray-200/80 dark:border-gray-700/50 hover:shadow-xl hover:shadow-gray-200/50 dark:hover:shadow-black/30 hover:-translate-y-0.5 transition-all duration-200 text-left w-full"
    >
      {/* Accent strip */}
      <div className={`h-1 bg-gradient-to-r ${gradientClass} transition-all duration-200`} />

      <div className="p-5">
        {icon && (
          <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradientClass} flex items-center justify-center text-white mb-3 shadow-sm transition-all duration-200`}>
            {icon}
          </div>
        )}
        <h3 className="font-semibold text-[15px] text-gray-900 dark:text-gray-100 mb-1">
          {title}
        </h3>
        <p className="text-[13px] leading-relaxed text-gray-500 dark:text-gray-400">
          {description}
        </p>
      </div>
    </button>
  );
}
