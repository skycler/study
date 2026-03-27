import { useState, useCallback } from 'react';
import { useDifficulty } from '@/hooks/useDifficulty';
import { DifficultySelector } from '@/components/ui/DifficultySelector';
import { Button } from '@/components/ui/Button';
import { BuildingPlanGrid } from '@/components/grid/BuildingPlanGrid';
import { ViewGrid } from '@/components/grid/ViewGrid';
import { FeedbackOverlay } from '@/components/feedback/FeedbackOverlay';
import { HelpToggles } from '@/components/ui/HelpToggles';
import { generatePlan, createEmptyBooleanGrid } from '@/logic/generator';
import { computeAllSideViews, computeSideView } from '@/logic/views';
import { validateBooleanGrid, isAllCorrect } from '@/logic/validation';
import type { Grid, BooleanGrid, SideViewType, SideViewSet, FeedbackGrid } from '@/types';
import { SIDE_VIEW_TYPES, SIDE_VIEW_LABELS, SIDE_COLORS } from '@/types';

export function PlanToViews() {
  const { difficulty, setDifficulty, config } = useDifficulty();
  const [plan, setPlan] = useState<Grid>(() => generatePlan(config));
  const [correctViews, setCorrectViews] = useState<SideViewSet>(() =>
    computeAllSideViews(plan, config.maxHeight),
  );
  const [userViews, setUserViews] = useState<Record<SideViewType, BooleanGrid>>(
    () => createEmptyUserViews(config, plan),
  );
  const [feedbacks, setFeedbacks] = useState<Record<string, FeedbackGrid> | null>(null);
  const [checked, setChecked] = useState(false);
  const [allCorrect, setAllCorrect] = useState(false);
  const [showSolution, setShowSolution] = useState(false);

  // Help toggles
  const [showEdgeColors, setShowEdgeColors] = useState(false);

  const newTask = useCallback(() => {
    const newPlan = generatePlan(config);
    setPlan(newPlan);
    setCorrectViews(computeAllSideViews(newPlan, config.maxHeight));
    setUserViews(createEmptyUserViews(config, newPlan));
    setFeedbacks(null);
    setChecked(false);
    setAllCorrect(false);
    setShowSolution(false);
  }, [config]);

  if (plan.length !== config.rows || plan[0]?.length !== config.cols) {
    const np = generatePlan(config);
    setPlan(np);
    setCorrectViews(computeAllSideViews(np, config.maxHeight));
    setUserViews(createEmptyUserViews(config, np));
    setFeedbacks(null);
    setChecked(false);
    setAllCorrect(false);
    setShowSolution(false);
  }

  const handleCheck = () => {
    const fbs: Record<string, FeedbackGrid> = {};
    let allOk = true;
    for (const vt of SIDE_VIEW_TYPES) {
      const fb = validateBooleanGrid(userViews[vt], correctViews[vt]);
      fbs[vt] = fb;
      if (!isAllCorrect(fb)) allOk = false;
    }
    setFeedbacks(fbs);
    setChecked(true);
    setAllCorrect(allOk);
  };

  const handleRetry = () => {
    setFeedbacks(null);
    setChecked(false);
    setAllCorrect(false);
    setShowSolution(false);
  };

  const handleShowSolution = () => {
    setShowSolution(true);
    const solved: Record<SideViewType, BooleanGrid> = {} as Record<SideViewType, BooleanGrid>;
    for (const vt of SIDE_VIEW_TYPES) {
      solved[vt] = correctViews[vt].map((row) => [...row]);
    }
    setUserViews(solved);
    setFeedbacks(null);
  };

  const updateUserView = (vt: SideViewType, grid: BooleanGrid) => {
    setUserViews((prev) => ({ ...prev, [vt]: grid }));
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold">Plan &rarr; Seitenansichten</h2>
        <div className="flex items-center gap-3">
          <DifficultySelector value={difficulty} onChange={setDifficulty} />
          <Button onClick={newTask} variant="secondary" size="sm">Neue Aufgabe</Button>
        </div>
      </div>

      <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
        Schau dir den Bauplan an und zeichne die 4 Seitenansichten.
        Klicke auf die Felder, um sie zu f&uuml;llen oder zu leeren.
      </p>

      <HelpToggles
        showEdgeColors={showEdgeColors}
        onToggleEdgeColors={() => setShowEdgeColors((v) => !v)}
      />

      <div className="flex flex-wrap gap-8 items-start">
        <div>
          <p className="text-xs font-semibold mb-2 text-gray-500 dark:text-gray-400 uppercase tracking-wide">Bauplan</p>
          <div className={showEdgeColors ? 'mt-4 mx-8 mb-4' : ''}>
            <BuildingPlanGrid grid={plan} maxHeight={config.maxHeight} editable={false} showEdgeColors={showEdgeColors} />
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold mb-3 text-gray-500 dark:text-gray-400 uppercase tracking-wide">Seitenansichten</p>
          <div className="flex flex-wrap gap-5">
            {SIDE_VIEW_TYPES.map((vt) => {
              const label = SIDE_VIEW_LABELS[vt];
              return (
                <ViewGrid
                  key={vt}
                  grid={showSolution ? correctViews[vt] : userViews[vt]}
                  editable={!checked && !showSolution}
                  onChange={(g) => updateUserView(vt, g)}
                  label={label}
                  feedback={feedbacks?.[vt] ?? null}
                  sideColor={showEdgeColors ? SIDE_COLORS[label] : undefined}
                />
              );
            })}
          </div>
        </div>
      </div>

      {!checked && !showSolution && (
        <Button onClick={handleCheck}>Pr&uuml;fen</Button>
      )}

      {checked && (
        <FeedbackOverlay
          isCorrect={allCorrect}
          onNextTask={newTask}
          onRetry={handleRetry}
          onShowSolution={handleShowSolution}
        />
      )}
    </div>
  );
}

function createEmptyUserViews(
  config: { rows: number; cols: number; maxHeight: number },
  plan: Grid,
): Record<SideViewType, BooleanGrid> {
  const result = {} as Record<SideViewType, BooleanGrid>;
  for (const vt of SIDE_VIEW_TYPES) {
    const correct = computeSideView(plan, config.maxHeight, vt);
    result[vt] = createEmptyBooleanGrid(correct.length, correct[0]?.length ?? 0);
  }
  return result;
}
