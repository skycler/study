interface FeedbackOverlayProps {
  isCorrect: boolean;
  onNextTask: () => void;
  onRetry: () => void;
  onShowSolution?: () => void;
}

export function FeedbackOverlay({
  isCorrect,
  onNextTask,
  onRetry,
  onShowSolution,
}: FeedbackOverlayProps) {
  return (
    <div
      className={`mt-6 p-5 rounded-2xl border text-center space-y-4 ${
        isCorrect
          ? 'border-emerald-200 bg-emerald-50/80 dark:border-emerald-800 dark:bg-emerald-900/20'
          : 'border-rose-200 bg-rose-50/80 dark:border-rose-800 dark:bg-rose-900/20'
      }`}
    >
      <div className="flex items-center justify-center gap-2">
        {isCorrect ? (
          <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-emerald-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-rose-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
        )}
        <p
          className={`text-lg font-bold ${
            isCorrect
              ? 'text-emerald-700 dark:text-emerald-300'
              : 'text-rose-700 dark:text-rose-300'
          }`}
        >
          {isCorrect
            ? 'Perfekt! Alles richtig!'
            : 'Noch nicht ganz richtig. Schau dir die markierten Felder an.'}
        </p>
      </div>
      <div className="flex gap-3 justify-center flex-wrap">
        {!isCorrect && (
          <button
            onClick={onRetry}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-semibold transition-colors text-sm"
          >
            Nochmal versuchen
          </button>
        )}
        {!isCorrect && onShowSolution && (
          <button
            onClick={onShowSolution}
            className="px-4 py-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-750 text-gray-700 dark:text-gray-200 font-semibold transition-colors text-sm"
          >
            L&ouml;sung anzeigen
          </button>
        )}
        <button
          onClick={onNextTask}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 text-white font-semibold transition-all text-sm shadow-sm shadow-violet-200 dark:shadow-violet-900/30"
        >
          N&auml;chste Aufgabe
        </button>
      </div>
    </div>
  );
}
