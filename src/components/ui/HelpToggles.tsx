interface HelpTogglesProps {
  showEdgeColors: boolean;
  onToggleEdgeColors: () => void;
}

export function HelpToggles({
  showEdgeColors,
  onToggleEdgeColors,
}: HelpTogglesProps) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <span className="text-[11px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wide select-none">
        Hilfe:
      </span>
      <TogglePill active={showEdgeColors} onClick={onToggleEdgeColors}>
        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="2" />
        </svg>
        Kanten
      </TogglePill>
    </div>
  );
}

function TogglePill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium
        transition-all select-none border
        ${active
          ? 'bg-violet-100 dark:bg-violet-900/30 border-violet-300 dark:border-violet-700 text-violet-700 dark:text-violet-300'
          : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-600'
        }
      `}
    >
      {children}
    </button>
  );
}
