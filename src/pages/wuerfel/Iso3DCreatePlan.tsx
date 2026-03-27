import { useState, useCallback } from 'react';
import { useDifficulty } from '@/hooks/useDifficulty';
import { DifficultySelector } from '@/components/ui/DifficultySelector';
import { Button } from '@/components/ui/Button';
import { BuildingPlanGrid } from '@/components/grid/BuildingPlanGrid';
import { IsometricView } from '@/components/isometric/IsometricView';
import { FeedbackOverlay } from '@/components/feedback/FeedbackOverlay';
import { HelpToggles } from '@/components/ui/HelpToggles';
import { generatePlan, createEmptyGrid } from '@/logic/generator';
import { validatePlanGrid, isAllCorrect } from '@/logic/validation';
import type { Grid, FeedbackGrid } from '@/types';

export function Iso3DCreatePlan() {
  const { difficulty, setDifficulty, config } = useDifficulty();
  const [plan, setPlan] = useState<Grid>(() => generatePlan(config));
  const [userPlan, setUserPlan] = useState<Grid>(() =>
    createEmptyGrid(config.rows, config.cols),
  );
  const [feedback, setFeedback] = useState<FeedbackGrid | null>(null);
  const [checked, setChecked] = useState(false);
  const [allCorrect, setAllCorrect] = useState(false);
  const [showSolution, setShowSolution] = useState(false);

  // Help toggles
  const [showEdgeColors, setShowEdgeColors] = useState(false);

  const newTask = useCallback(() => {
    const np = generatePlan(config);
    setPlan(np);
    setUserPlan(createEmptyGrid(config.rows, config.cols));
    setFeedback(null);
    setChecked(false);
    setAllCorrect(false);
    setShowSolution(false);
  }, [config]);

  if (plan.length !== config.rows || plan[0]?.length !== config.cols) {
    const np = generatePlan(config);
    setPlan(np);
    setUserPlan(createEmptyGrid(config.rows, config.cols));
    setFeedback(null);
    setChecked(false);
    setAllCorrect(false);
    setShowSolution(false);
  }

  const handleCheck = () => {
    const fb = validatePlanGrid(userPlan, plan);
    setFeedback(fb);
    setChecked(true);
    setAllCorrect(isAllCorrect(fb));
  };

  const handleRetry = () => {
    setFeedback(null);
    setChecked(false);
    setAllCorrect(false);
    setShowSolution(false);
  };

  const handleShowSolution = () => {
    setShowSolution(true);
    setUserPlan(plan.map((r) => [...r]));
    setFeedback(null);
    setChecked(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold">3D &rarr; Plan erstellen</h2>
        <div className="flex items-center gap-3">
          <DifficultySelector value={difficulty} onChange={setDifficulty} />
          <Button onClick={newTask} variant="secondary" size="sm">Neue Aufgabe</Button>
        </div>
      </div>

      <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
        Erstelle den Bauplan zu dieser 3D-Ansicht. Klicke auf ein Feld, um die H&ouml;he zu erh&ouml;hen
        (Rechtsklick zum Verringern).
      </p>

      <HelpToggles
        showEdgeColors={showEdgeColors}
        onToggleEdgeColors={() => setShowEdgeColors((v) => !v)}
      />

      <div className="flex flex-wrap gap-8 items-start">
        <div>
          <p className="text-xs font-semibold mb-2 text-gray-500 dark:text-gray-400 uppercase tracking-wide">3D-Ansicht</p>
          <div className="rounded-2xl bg-white/60 dark:bg-gray-800/60 border border-gray-200/80 dark:border-gray-700/50 p-4 backdrop-blur-sm">
            <IsometricView plan={plan} cellSize={32} />
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold mb-2 text-gray-500 dark:text-gray-400 uppercase tracking-wide">Dein Bauplan</p>
          <div className={showEdgeColors ? 'mt-4 mx-8 mb-4' : ''}>
            <BuildingPlanGrid
              grid={showSolution ? plan : userPlan}
              maxHeight={config.maxHeight}
              editable={!checked && !showSolution}
              onChange={setUserPlan}
              feedback={feedback}
              showEdgeColors={showEdgeColors}
            />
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
