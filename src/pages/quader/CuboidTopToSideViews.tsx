import { useState, useCallback } from 'react';
import { useDifficulty } from '@/hooks/useDifficulty';
import { DifficultySelector } from '@/components/ui/DifficultySelector';
import { Button } from '@/components/ui/Button';
import { ColorCellGrid } from '@/components/cuboid/ColorCellGrid';
import { FeedbackOverlay } from '@/components/feedback/FeedbackOverlay';
import { HelpToggles } from '@/components/ui/HelpToggles';
import {
  generateCuboidBuilding,
  computeCuboidTopView,
  computeAllCuboidSideViews,
  computeCuboidSideView,
  CUBOID_SIDE_VIEW_LABELS,
  CUBOID_SIDE_VIEW_TYPES,
  type CuboidSideViewType,
} from '@/logic/cuboids';
import { validateColorGrid, isAllCorrect, createEmptyColorGrid } from '@/logic/validation';
import type { ColorGrid, CuboidBuilding, CuboidColor, FeedbackGrid } from '@/types';
import { CUBOID_DIFFICULTY_CONFIG, SIDE_COLORS } from '@/types';

export function CuboidTopToSideViews() {
  const { difficulty, setDifficulty } = useDifficulty();
  const cuboidConfig = CUBOID_DIFFICULTY_CONFIG[difficulty];

  const [building, setBuilding] = useState<CuboidBuilding>(() =>
    generateCuboidBuilding(cuboidConfig),
  );
  const [topView, setTopView] = useState<ColorGrid>(() =>
    computeCuboidTopView(building),
  );
  const [correctSides, setCorrectSides] = useState(() =>
    computeAllCuboidSideViews(building),
  );
  const [userSides, setUserSides] = useState<Record<CuboidSideViewType, ColorGrid>>(() =>
    createEmptyUserSides(building),
  );
  const [feedbacks, setFeedbacks] = useState<Record<string, FeedbackGrid> | null>(null);
  const [checked, setChecked] = useState(false);
  const [allCorrect, setAllCorrect] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [usedColors, setUsedColors] = useState<CuboidColor[]>(() => getUsedColors(building));

  // Help toggles
  const [showEdgeColors, setShowEdgeColors] = useState(false);

  const newTask = useCallback(() => {
    const b = generateCuboidBuilding(cuboidConfig);
    setBuilding(b);
    setTopView(computeCuboidTopView(b));
    setCorrectSides(computeAllCuboidSideViews(b));
    setUserSides(createEmptyUserSides(b));
    setFeedbacks(null);
    setChecked(false);
    setAllCorrect(false);
    setShowSolution(false);
    setUsedColors(getUsedColors(b));
  }, [cuboidConfig]);

  // Regenerate on difficulty change
  if (building.gridRows !== cuboidConfig.gridRows) {
    newTask();
  }

  const handleCheck = () => {
    const fbs: Record<string, FeedbackGrid> = {};
    let allOk = true;
    for (const svt of CUBOID_SIDE_VIEW_TYPES) {
      const fb = validateColorGrid(userSides[svt], correctSides[svt]);
      fbs[svt] = fb;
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
    const solved: Record<CuboidSideViewType, ColorGrid> = {} as Record<CuboidSideViewType, ColorGrid>;
    for (const svt of CUBOID_SIDE_VIEW_TYPES) {
      solved[svt] = correctSides[svt].map((row) => [...row]);
    }
    setUserSides(solved);
    setFeedbacks(null);
    setChecked(false);
  };

  const updateUserSide = (svt: CuboidSideViewType, grid: ColorGrid) => {
    setUserSides((prev) => ({ ...prev, [svt]: grid }));
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold">Draufsicht &rarr; Seitenansichten</h2>
        <div className="flex items-center gap-3">
          <DifficultySelector value={difficulty} onChange={setDifficulty} />
          <Button onClick={newTask} variant="secondary" size="sm">Neue Aufgabe</Button>
        </div>
      </div>

      <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
        Schau dir die Draufsicht an und zeichne die 4 farbigen Seitenansichten.
        Klicke auf ein Feld, um die Farbe zu w&auml;hlen (Rechtsklick = zur&uuml;ck).
      </p>

      <HelpToggles
        showEdgeColors={showEdgeColors}
        onToggleEdgeColors={() => setShowEdgeColors((v) => !v)}
      />

      {/* Color legend */}
      <div className="flex gap-2 items-center flex-wrap">
        <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Farben:</span>
        {usedColors.map((color) => (
          <div key={color} className="flex items-center gap-1">
            <div
              className="w-4 h-4 rounded border border-gray-300 dark:border-gray-600"
              style={{ backgroundColor: getColorHex(color) }}
            />
            <span className="text-xs text-gray-600 dark:text-gray-400">{colorLabel(color)}</span>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-8 items-start">
        <div>
          <p className="text-xs font-semibold mb-3 text-gray-500 dark:text-gray-400 uppercase tracking-wide">Draufsicht</p>
          <div className={showEdgeColors ? 'mt-4 mx-8 mb-4' : ''}>
            <ColorCellGrid grid={topView} editable={false} availableColors={usedColors} showEdgeColors={showEdgeColors} />
          </div>
        </div>

        <div className="flex flex-wrap gap-5">
          {CUBOID_SIDE_VIEW_TYPES.map((svt) => {
            const label = CUBOID_SIDE_VIEW_LABELS[svt];
            return (
              <ColorCellGrid
                key={svt}
                grid={showSolution ? correctSides[svt] : userSides[svt]}
                editable={!checked && !showSolution}
                onChange={(g) => updateUserSide(svt, g)}
                label={label}
                feedback={feedbacks?.[svt] ?? null}
                availableColors={usedColors}
                sideColor={showEdgeColors ? SIDE_COLORS[label] : undefined}
                usePlusMinus
              />
            );
          })}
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

function createEmptyUserSides(
  building: CuboidBuilding,
): Record<CuboidSideViewType, ColorGrid> {
  const result = {} as Record<CuboidSideViewType, ColorGrid>;
  for (const svt of CUBOID_SIDE_VIEW_TYPES) {
    const correct = computeCuboidSideView(building, svt);
    result[svt] = createEmptyColorGrid(correct.length, correct[0]?.length ?? 0);
  }
  return result;
}

function getUsedColors(building: CuboidBuilding): CuboidColor[] {
  const colors = new Set<CuboidColor>();
  for (const c of building.cuboids) {
    colors.add(c.color);
  }
  return [...colors];
}

function getColorHex(color: CuboidColor): string {
  const map: Record<CuboidColor, string> = {
    rot: '#ef4444', blau: '#3b82f6', gruen: '#22c55e',
    gelb: '#eab308', orange: '#f97316', lila: '#a855f7',
  };
  return map[color];
}

function colorLabel(color: CuboidColor): string {
  const map: Record<CuboidColor, string> = {
    rot: 'Rot', blau: 'Blau', gruen: 'Gr\u00fcn',
    gelb: 'Gelb', orange: 'Orange', lila: 'Lila',
  };
  return map[color];
}
