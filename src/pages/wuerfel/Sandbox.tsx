import { useState } from 'react';
import { useDifficulty } from '@/hooks/useDifficulty';
import { DifficultySelector } from '@/components/ui/DifficultySelector';
import { Button } from '@/components/ui/Button';
import { BuildingPlanGrid } from '@/components/grid/BuildingPlanGrid';
import { ViewGrid } from '@/components/grid/ViewGrid';
import { IsometricView } from '@/components/isometric/IsometricView';
import { createEmptyGrid } from '@/logic/generator';
import { computeAllSideViews } from '@/logic/views';
import type { Grid } from '@/types';
import { SIDE_VIEW_LABELS, SIDE_VIEW_TYPES } from '@/types';

export function Sandbox() {
  const { difficulty, setDifficulty, config } = useDifficulty();
  const [plan, setPlan] = useState<Grid>(() =>
    createEmptyGrid(config.rows, config.cols),
  );

  if (plan.length !== config.rows || plan[0]?.length !== config.cols) {
    setPlan(createEmptyGrid(config.rows, config.cols));
  }

  const views = computeAllSideViews(plan, config.maxHeight);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold">Freies Bauen</h2>
        <div className="flex items-center gap-3">
          <DifficultySelector value={difficulty} onChange={setDifficulty} />
          <Button onClick={() => setPlan(createEmptyGrid(config.rows, config.cols))} variant="secondary" size="sm">
            Leeren
          </Button>
        </div>
      </div>

      <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
        Erstelle deinen eigenen Bauplan. Die Seitenansichten und die 3D-Ansicht werden live aktualisiert.
      </p>

      <div className="flex flex-wrap gap-8 items-start">
        <div>
          <p className="text-xs font-semibold mb-2 text-gray-500 dark:text-gray-400 uppercase tracking-wide">Dein Bauplan</p>
          <BuildingPlanGrid
            grid={plan}
            maxHeight={config.maxHeight}
            editable={true}
            onChange={setPlan}
          />
        </div>

        <div>
          <p className="text-xs font-semibold mb-2 text-gray-500 dark:text-gray-400 uppercase tracking-wide">3D-Ansicht</p>
          <div className="rounded-2xl bg-white/60 dark:bg-gray-800/60 border border-gray-200/80 dark:border-gray-700/50 p-4 backdrop-blur-sm">
            <IsometricView plan={plan} cellSize={28} />
          </div>
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold mb-3 text-gray-500 dark:text-gray-400 uppercase tracking-wide">Seitenansichten</p>
        <div className="flex flex-wrap gap-5">
          {SIDE_VIEW_TYPES.map((vt) => (
            <ViewGrid
              key={vt}
              grid={views[vt]}
              editable={false}
              label={SIDE_VIEW_LABELS[vt]}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
