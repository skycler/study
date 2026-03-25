import type { Grid, DifficultyConfig } from '@/types';

/**
 * Generate a random building plan for the given difficulty.
 *
 * Constraints:
 * 1. >= 30% cells have height > 0.
 * 2. At least one cell at max height.
 * 3. All non-zero cells connected (4-adjacency).
 */
export function generatePlan(config: DifficultyConfig): Grid {
  const { rows, cols, maxHeight } = config;
  const totalCells = rows * cols;
  const minFilled = Math.ceil(totalCells * 0.3);

  for (let attempt = 0; attempt < 100; attempt++) {
    const grid: Grid = [];
    for (let r = 0; r < rows; r++) {
      const row: number[] = [];
      for (let c = 0; c < cols; c++) {
        row.push(Math.floor(Math.random() * (maxHeight + 1)));
      }
      grid.push(row);
    }

    let filledCount = 0;
    for (const row of grid) {
      for (const cell of row) {
        if (cell > 0) filledCount++;
      }
    }
    if (filledCount < minFilled) continue;

    let hasMax = false;
    for (const row of grid) {
      for (const cell of row) {
        if (cell === maxHeight) { hasMax = true; break; }
      }
      if (hasMax) break;
    }
    if (!hasMax) {
      const filledCells: [number, number][] = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (grid[r][c] > 0) filledCells.push([r, c]);
        }
      }
      if (filledCells.length === 0) continue;
      const [mr, mc] = filledCells[Math.floor(Math.random() * filledCells.length)];
      grid[mr][mc] = maxHeight;
    }

    if (isConnected(grid)) return grid;
  }

  return createFallbackPlan(rows, cols, maxHeight);
}

/**
 * Generate distractor plans that differ from the original.
 * Each distractor modifies 1-3 cells by +/-1.
 */
export function generateDistractors(original: Grid, count: number, maxHeight: number): Grid[] {
  const results: Grid[] = [];
  const rows = original.length;
  const cols = original[0].length;

  for (let i = 0; i < count; i++) {
    const copy: Grid = original.map((r) => [...r]);
    const numChanges = 1 + Math.floor(Math.random() * 3);

    for (let j = 0; j < numChanges; j++) {
      const r = Math.floor(Math.random() * rows);
      const c = Math.floor(Math.random() * cols);
      const delta = Math.random() < 0.5 ? 1 : -1;
      copy[r][c] = Math.max(0, Math.min(maxHeight, copy[r][c] + delta));
    }

    // Make sure it's actually different from original
    let isDifferent = false;
    for (let r = 0; r < rows && !isDifferent; r++) {
      for (let c = 0; c < cols && !isDifferent; c++) {
        if (copy[r][c] !== original[r][c]) isDifferent = true;
      }
    }

    if (isDifferent) {
      results.push(copy);
    } else {
      // Force a difference
      const r = Math.floor(Math.random() * rows);
      const c = Math.floor(Math.random() * cols);
      copy[r][c] = (copy[r][c] + 1) % (maxHeight + 1);
      results.push(copy);
    }
  }

  return results;
}

function isConnected(grid: Grid): boolean {
  const rows = grid.length;
  const cols = grid[0].length;
  const visited: boolean[][] = Array.from({ length: rows }, () => Array(cols).fill(false));

  let startR = -1, startC = -1;
  for (let r = 0; r < rows && startR === -1; r++) {
    for (let c = 0; c < cols && startR === -1; c++) {
      if (grid[r][c] > 0) { startR = r; startC = c; }
    }
  }
  if (startR === -1) return false;

  const queue: [number, number][] = [[startR, startC]];
  visited[startR][startC] = true;
  let count = 1;
  const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];

  while (queue.length > 0) {
    const [r, c] = queue.shift()!;
    for (const [dr, dc] of dirs) {
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !visited[nr][nc] && grid[nr][nc] > 0) {
        visited[nr][nc] = true;
        count++;
        queue.push([nr, nc]);
      }
    }
  }

  let total = 0;
  for (const row of grid) for (const cell of row) if (cell > 0) total++;
  return count === total;
}

function createFallbackPlan(rows: number, cols: number, maxHeight: number): Grid {
  const grid: Grid = Array.from({ length: rows }, () => Array(cols).fill(0));
  for (let c = 0; c < cols; c++) {
    grid[rows - 1][c] = Math.max(1, ((c + 1) % maxHeight) + 1);
  }
  for (let r = 0; r < rows; r++) {
    grid[r][0] = Math.max(1, ((r + 1) % maxHeight) + 1);
  }
  grid[rows - 1][0] = maxHeight;
  return grid;
}

/** Create an empty grid of given dimensions. */
export function createEmptyGrid(rows: number, cols: number): Grid {
  return Array.from({ length: rows }, () => Array(cols).fill(0));
}

/** Create an empty boolean grid. */
export function createEmptyBooleanGrid(rows: number, cols: number): boolean[][] {
  return Array.from({ length: rows }, () => Array(cols).fill(false));
}
