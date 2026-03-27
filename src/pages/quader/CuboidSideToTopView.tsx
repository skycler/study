import { useState, useCallback } from 'react';
import { useDifficulty } from '@/hooks/useDifficulty';
import { DifficultySelector } from '@/components/ui/DifficultySelector';
import { Button } from '@/components/ui/Button';
import { ColorCellGrid } from '@/components/cuboid/ColorCellGrid';
import { HelpToggles } from '@/components/ui/HelpToggles';
import {
  generateCuboidBuilding,
  computeCuboidTopView,
  computeAllCuboidSideViews,
  generateCuboidTopViewDistractors,
  CUBOID_SIDE_VIEW_LABELS,
  CUBOID_SIDE_VIEW_TYPES,
} from '@/logic/cuboids';
import type { ColorGrid, CuboidBuilding, CuboidColor } from '@/types';
import { CUBOID_DIFFICULTY_CONFIG, SIDE_COLORS } from '@/types';

export function CuboidSideToTopView() {
  const { difficulty, setDifficulty } = useDifficulty();
  const cuboidConfig = CUBOID_DIFFICULTY_CONFIG[difficulty];

  const [state, setState] = useState(() => createTask(cuboidConfig));

  // Help toggles
  const [showEdgeColors, setShowEdgeColors] = useState(false);

  function createTask(cfg: typeof cuboidConfig) {
    const building = generateCuboidBuilding(cfg);
    const sideViews = computeAllCuboidSideViews(building);
    const correctTop = computeCuboidTopView(building);
    const distractors = generateCuboidTopViewDistractors(building, 3);
    const options = [correctTop, ...distractors].sort(() => Math.random() - 0.5);
    const correctIndex = options.findIndex((o) => colorGridsEqual(o, correctTop));
    const usedColors = getUsedColors(building);

    return {
      building,
      sideViews,
      correctTop,
      options,
      correctIndex,
      selected: null as number | null,
      checked: false,
      usedColors,
    };
  }

  const newTask = useCallback(() => {
    setState(createTask(cuboidConfig));
  }, [cuboidConfig]);

  if (state.building.gridRows !== cuboidConfig.gridRows) {
    setState(createTask(cuboidConfig));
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

  const optionLabel = (idx: number): string => {
    return `Draufsicht ${String.fromCharCode(65 + idx)}`;
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold">Seitenansichten &rarr; Draufsicht</h2>
        <div className="flex items-center gap-3">
          <DifficultySelector value={difficulty} onChange={setDifficulty} />
          <Button onClick={newTask} variant="secondary" size="sm">Neue Aufgabe</Button>
        </div>
      </div>

      <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
        Schau dir die farbigen Seitenansichten an. Welche Draufsicht passt dazu?
      </p>

      <HelpToggles
        showEdgeColors={showEdgeColors}
        onToggleEdgeColors={() => setShowEdgeColors((v) => !v)}
      />

      {/* Side views */}
      <div className="flex flex-wrap gap-5 items-start">
        {CUBOID_SIDE_VIEW_TYPES.map((svt) => {
          const label = CUBOID_SIDE_VIEW_LABELS[svt];
          return (
            <ColorCellGrid
              key={svt}
              grid={state.sideViews[svt]}
              editable={false}
              label={label}
              availableColors={state.usedColors}
              sideColor={showEdgeColors ? SIDE_COLORS[label] : undefined}
            />
          );
        })}
      </div>

      {/* Top view options */}
      <div>
        <p className="text-xs font-semibold mb-3 text-gray-500 dark:text-gray-400 uppercase tracking-wide">
          W&auml;hle die richtige Draufsicht:
        </p>
        <div className="grid grid-cols-2 gap-5 max-w-2xl">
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
                className={`p-4 rounded-2xl border bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm transition-all flex flex-col items-center gap-2 ${borderClass} ${!state.checked ? 'hover:shadow-lg hover:-translate-y-0.5 cursor-pointer' : 'cursor-default'}`}
              >
                <span className="text-[11px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wide">
                  {optionLabel(idx)}
                </span>
                <ColorCellGrid
                  grid={option}
                  editable={false}
                  availableColors={state.usedColors}
                  showEdgeColors={showEdgeColors}
                />
              </button>
            );
          })}
        </div>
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

function colorGridsEqual(a: ColorGrid, b: ColorGrid): boolean {
  if (a.length !== b.length) return false;
  for (let r = 0; r < a.length; r++) {
    if (a[r].length !== b[r].length) return false;
    for (let c = 0; c < a[r].length; c++) {
      if (a[r][c] !== b[r][c]) return false;
    }
  }
  return true;
}

function getUsedColors(building: CuboidBuilding): CuboidColor[] {
  const colors = new Set<CuboidColor>();
  for (const c of building.cuboids) {
    colors.add(c.color);
  }
  return [...colors];
}
