import type { Grid, BooleanGrid, SideViewType, SideViewSet } from '@/types';

/**
 * Compute side views from a building plan.
 *
 * Convention:
 * - Grid row 0 = back row, last row = front row.
 * - Grid col 0 = left column, last col = right column.
 */

/**
 * Vorderansicht: observer looks from the front (last row).
 * For each column: max height across all rows.
 * Columns left-to-right = grid cols left-to-right.
 */
export function computeFrontView(plan: Grid, maxHeight: number): BooleanGrid {
  const cols = plan[0].length;
  const profile: number[] = [];
  for (let c = 0; c < cols; c++) {
    let mx = 0;
    for (const row of plan) {
      mx = Math.max(mx, row[c]);
    }
    profile.push(mx);
  }
  return profileToGrid(profile, maxHeight);
}

/**
 * Rückansicht: observer looks from the back (row 0).
 * Same max-per-column, but columns mirrored.
 */
export function computeBackView(plan: Grid, maxHeight: number): BooleanGrid {
  const cols = plan[0].length;
  const profile: number[] = [];
  for (let c = cols - 1; c >= 0; c--) {
    let mx = 0;
    for (const row of plan) {
      mx = Math.max(mx, row[c]);
    }
    profile.push(mx);
  }
  return profileToGrid(profile, maxHeight);
}

/**
 * Seitenansicht rechts: observer looks from the right.
 * For each row: max height across all columns.
 * View columns left-to-right = grid rows from front (last) to back (first).
 */
export function computeRightView(plan: Grid, maxHeight: number): BooleanGrid {
  const rows = plan.length;
  const profile: number[] = [];
  for (let r = rows - 1; r >= 0; r--) {
    let mx = 0;
    for (const cell of plan[r]) {
      mx = Math.max(mx, cell);
    }
    profile.push(mx);
  }
  return profileToGrid(profile, maxHeight);
}

/**
 * Seitenansicht links: observer looks from the left.
 * View columns left-to-right = grid rows from back (0) to front (last).
 */
export function computeLeftView(plan: Grid, maxHeight: number): BooleanGrid {
  const rows = plan.length;
  const profile: number[] = [];
  for (let r = 0; r < rows; r++) {
    let mx = 0;
    for (const cell of plan[r]) {
      mx = Math.max(mx, cell);
    }
    profile.push(mx);
  }
  return profileToGrid(profile, maxHeight);
}

/** Convert a 1D height-profile into a 2D boolean grid (rows = height top-down). */
function profileToGrid(profile: number[], maxHeight: number): BooleanGrid {
  const grid: BooleanGrid = [];
  for (let h = maxHeight; h >= 1; h--) {
    grid.push(profile.map((p) => p >= h));
  }
  return grid;
}

/** Compute a single side view by type. */
export function computeSideView(
  plan: Grid,
  maxHeight: number,
  viewType: SideViewType,
): BooleanGrid {
  const fns: Record<SideViewType, () => BooleanGrid> = {
    vorderansicht: () => computeFrontView(plan, maxHeight),
    rueckansicht: () => computeBackView(plan, maxHeight),
    seitenansichtRechts: () => computeRightView(plan, maxHeight),
    seitenansichtLinks: () => computeLeftView(plan, maxHeight),
  };
  return fns[viewType]();
}

/** Compute all four side views. */
export function computeAllSideViews(plan: Grid, maxHeight: number): SideViewSet {
  return {
    vorderansicht: computeFrontView(plan, maxHeight),
    rueckansicht: computeBackView(plan, maxHeight),
    seitenansichtRechts: computeRightView(plan, maxHeight),
    seitenansichtLinks: computeLeftView(plan, maxHeight),
  };
}
