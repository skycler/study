import { useState, useCallback } from 'react';
import { useDifficulty } from '@/hooks/useDifficulty';
import { DifficultySelector } from '@/components/ui/DifficultySelector';
import { Button } from '@/components/ui/Button';
import { BuildingPlanGrid } from '@/components/grid/BuildingPlanGrid';
import { IsometricView } from '@/components/isometric/IsometricView';
import { HelpToggles } from '@/components/ui/HelpToggles';
import { generatePlan, generateDistractors } from '@/logic/generator';
import type { Grid } from '@/types';

export function Iso3DChoosePlan() {
  const { difficulty, setDifficulty, config } = useDifficulty();

  const [state, setState] = useState(() => createTask(config));

  // Help toggles
  const [showEdgeColors, setShowEdgeColors] = useState(false);

  function createTask(cfg: typeof config) {
    const plan = generatePlan(cfg);
    const distractors = generateDistractors(plan, 3, cfg.maxHeight);
    const options = [plan, ...distractors].sort(() => Math.random() - 0.5);
    const correctIndex = options.findIndex((o) => gridsEqual(o, plan));
    return { plan, options, correctIndex, selected: null as number | null, checked: false };
  }

  const newTask = useCallback(() => {
    setState(createTask(config));
  }, [config]);

  if (state.plan.length !== config.rows || state.plan[0]?.length !== config.cols) {
    setState(createTask(config));
  }

  const handleSelect = (idx: number) => {
    if (state.checked) return;
    setState((s) => ({ ...s, selected: idx }));
  };

  const handleCheck = () => {
    if (state.selected === null) return;
    setState((s) => ({ ...s, checked: true }));
  };

  const isCorrect = state.checked && state.selected === state.correctIndex;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold">3D &rarr; Plan ausw&auml;hlen</h2>
        <div className="flex items-center gap-3">
          <DifficultySelector value={difficulty} onChange={setDifficulty} />
          <Button onClick={newTask} variant="secondary" size="sm">Neue Aufgabe</Button>
        </div>
      </div>

      <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
        Welcher Bauplan geh&ouml;rt zu dieser 3D-Ansicht? W&auml;hle den richtigen aus.
      </p>

      <HelpToggles
        showEdgeColors={showEdgeColors}
        onToggleEdgeColors={() => setShowEdgeColors((v) => !v)}
      />

      <div className="flex flex-wrap gap-8 items-start justify-center">
        <div className="rounded-2xl bg-white/60 dark:bg-gray-800/60 border border-gray-200/80 dark:border-gray-700/50 p-4 backdrop-blur-sm">
          <IsometricView plan={state.plan} cellSize={32} />
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {state.options.map((option, idx) => {
          let borderClass = 'border-gray-200/80 dark:border-gray-700/50';
          if (state.selected === idx && !state.checked) {
            borderClass = 'border-violet-400 ring-2 ring-violet-400/30';
          }
          if (state.checked && idx === state.correctIndex) {
            borderClass = 'border-emerald-400 ring-2 ring-emerald-400/30';
          }
          if (state.checked && state.selected === idx && idx !== state.correctIndex) {
            borderClass = 'border-rose-400 ring-2 ring-rose-400/30';
          }

          return (
            <button
              key={idx}
              onClick={() => handleSelect(idx)}
              className={`p-3 rounded-2xl border bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm transition-all ${borderClass} ${!state.checked ? 'hover:shadow-lg hover:-translate-y-0.5 cursor-pointer' : 'cursor-default'}`}
            >
              <BuildingPlanGrid
                grid={option}
                maxHeight={config.maxHeight}
                editable={false}
                showEdgeColors={showEdgeColors}
              />
            </button>
          );
        })}
      </div>

      {!state.checked && (
        <Button onClick={handleCheck} disabled={state.selected === null}>
          Pr&uuml;fen
        </Button>
      )}

      {state.checked && (
        <div className={`p-5 rounded-2xl border text-center space-y-4 ${isCorrect ? 'border-emerald-200 bg-emerald-50/80 dark:border-emerald-800 dark:bg-emerald-900/20' : 'border-rose-200 bg-rose-50/80 dark:border-rose-800 dark:bg-rose-900/20'}`}>
          <p className={`text-lg font-bold ${isCorrect ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}`}>
            {isCorrect ? 'Richtig!' : 'Leider falsch. Die richtige Antwort ist gr\u00fcn markiert.'}
          </p>
          <Button onClick={newTask}>N&auml;chste Aufgabe</Button>
        </div>
      )}
    </div>
  );
}

function gridsEqual(a: Grid, b: Grid): boolean {
  if (a.length !== b.length) return false;
  for (let r = 0; r < a.length; r++) {
    for (let c = 0; c < a[r].length; c++) {
      if (a[r][c] !== b[r][c]) return false;
    }
  }
  return true;
}
