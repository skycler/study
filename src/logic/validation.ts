import type { BooleanGrid, FeedbackGrid, Grid, SideViewType, ColorGrid, CuboidColor } from '@/types';
import { computeSideView } from './views';

/** Compare a user-drawn boolean grid against the correct one. */
export function validateBooleanGrid(
  userGrid: BooleanGrid,
  correctGrid: BooleanGrid,
): FeedbackGrid {
  return correctGrid.map((row, r) =>
    row.map((expected, c) => {
      const actual = userGrid[r]?.[c] ?? false;
      if (expected && actual) return 'correct';
      if (!expected && !actual) return 'correct';
      if (expected && !actual) return 'missing';
      return 'wrong';
    }),
  );
}

/** Compare a user-entered plan against the original (cell by cell). */
export function validatePlanGrid(
  userPlan: Grid,
  correctPlan: Grid,
): FeedbackGrid {
  return correctPlan.map((row, r) =>
    row.map((expected, c) => {
      const actual = userPlan[r]?.[c] ?? 0;
      return actual === expected ? 'correct' : 'wrong';
    }),
  );
}

/**
 * Validate a user plan by checking if it produces the same side views.
 * Returns true if all views match.
 */
export function validatePlanAgainstViews(
  userPlan: Grid,
  maxHeight: number,
  expectedViews: Record<SideViewType, BooleanGrid>,
): boolean {
  const viewTypes = Object.keys(expectedViews) as SideViewType[];
  for (const vt of viewTypes) {
    const userView = computeSideView(userPlan, maxHeight, vt);
    const correct = expectedViews[vt];
    for (let r = 0; r < correct.length; r++) {
      for (let c = 0; c < correct[r].length; c++) {
        if ((userView[r]?.[c] ?? false) !== correct[r][c]) return false;
      }
    }
  }
  return true;
}

/** Check if all cells in a feedback grid are correct. */
export function isAllCorrect(feedback: FeedbackGrid): boolean {
  return feedback.every((row) => row.every((cell) => cell === 'correct'));
}

/** Validate a user color grid against the correct one. */
export function validateColorGrid(
  userGrid: ColorGrid,
  correctGrid: ColorGrid,
): FeedbackGrid {
  return correctGrid.map((row, r) =>
    row.map((expected, c) => {
      const actual = userGrid[r]?.[c] ?? null;
      if (expected === actual) return 'correct';
      if (expected !== null && actual === null) return 'missing';
      return 'wrong';
    }),
  );
}

/** Create an empty color grid. */
export function createEmptyColorGrid(rows: number, cols: number): ColorGrid {
  return Array.from({ length: rows }, () => Array(cols).fill(null) as (CuboidColor | null)[]);
}
