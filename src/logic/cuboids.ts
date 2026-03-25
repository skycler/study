import type {
  CuboidBuilding,
  CuboidColor,
  CuboidDifficultyConfig,
  CuboidOrientation,
  ColorGrid,
  PlacedCuboid,
} from '@/types';
import { CUBOID_COLORS, CUBOID_ORIENTATIONS } from '@/types';

/**
 * Generate a random cuboid building.
 * Places 1x2x4 cuboids on a grid without overlapping.
 */
export function generateCuboidBuilding(config: CuboidDifficultyConfig): CuboidBuilding {
  const { gridRows, gridCols, minCuboids, maxCuboids } = config;
  const numCuboids = minCuboids + Math.floor(Math.random() * (maxCuboids - minCuboids + 1));

  // 3D occupancy grid: [row][col][height] -> occupied?
  const maxZ = 8;
  const occupied: boolean[][][] = Array.from({ length: gridRows }, () =>
    Array.from({ length: gridCols }, () => Array(maxZ).fill(false)),
  );

  const cuboids: PlacedCuboid[] = [];
  const usedColors = [...CUBOID_COLORS].sort(() => Math.random() - 0.5);

  for (let i = 0; i < numCuboids; i++) {
    const color = usedColors[i % usedColors.length];
    const placed = tryPlaceCuboid(occupied, gridRows, gridCols, maxZ, color);
    if (placed) {
      cuboids.push(placed);
      markOccupied(occupied, placed);
    }
  }

  // Fallback: if we placed nothing, create a guaranteed placement
  if (cuboids.length === 0) {
    const fallback: PlacedCuboid = {
      x: 0, y: 0, z: 0,
      orientation: { dx: 4, dy: 2, dz: 1 },
      color: 'rot',
    };
    cuboids.push(fallback);
  }

  return { gridRows, gridCols, cuboids };
}

function tryPlaceCuboid(
  occupied: boolean[][][],
  gridRows: number,
  gridCols: number,
  maxZ: number,
  color: CuboidColor,
): PlacedCuboid | null {
  // Try random orientations and positions
  const shuffledOrientations = [...CUBOID_ORIENTATIONS].sort(() => Math.random() - 0.5);

  for (const ori of shuffledOrientations) {
    const candidates: { x: number; y: number; z: number }[] = [];

    for (let y = 0; y <= gridRows - ori.dy; y++) {
      for (let x = 0; x <= gridCols - ori.dx; x++) {
        // Find the lowest z where this cuboid can rest
        const z = findRestingZ(occupied, x, y, ori, maxZ);
        if (z !== null && z + ori.dz <= maxZ) {
          candidates.push({ x, y, z });
        }
      }
    }

    if (candidates.length > 0) {
      // Prefer ground-level placements (more realistic)
      candidates.sort((a, b) => a.z - b.z);
      const pick = candidates[Math.floor(Math.random() * Math.min(candidates.length, 5))];
      return { x: pick.x, y: pick.y, z: pick.z, orientation: ori, color };
    }
  }

  return null;
}

function findRestingZ(
  occupied: boolean[][][],
  x: number,
  y: number,
  ori: CuboidOrientation,
  maxZ: number,
): number | null {
  // Find the highest occupied z in the footprint, then place on top
  let highestOccupied = -1;

  for (let dy = 0; dy < ori.dy; dy++) {
    for (let dx = 0; dx < ori.dx; dx++) {
      for (let dz = maxZ - 1; dz >= 0; dz--) {
        if (occupied[y + dy][x + dx][dz]) {
          highestOccupied = Math.max(highestOccupied, dz);
          break;
        }
      }
    }
  }

  const restZ = highestOccupied + 1;

  // Check the full volume is free
  for (let dy = 0; dy < ori.dy; dy++) {
    for (let dx = 0; dx < ori.dx; dx++) {
      for (let dz = 0; dz < ori.dz; dz++) {
        if (restZ + dz >= maxZ) return null;
        if (occupied[y + dy][x + dx][restZ + dz]) return null;
      }
    }
  }

  return restZ;
}

function markOccupied(occupied: boolean[][][], cuboid: PlacedCuboid): void {
  const { x, y, z, orientation: ori } = cuboid;
  for (let dy = 0; dy < ori.dy; dy++) {
    for (let dx = 0; dx < ori.dx; dx++) {
      for (let dz = 0; dz < ori.dz; dz++) {
        occupied[y + dy][x + dx][z + dz] = true;
      }
    }
  }
}

// ============================================================
// View computation for cuboid buildings
// ============================================================

/**
 * Compute the top view: for each grid cell, find the color of the topmost cuboid.
 */
export function computeCuboidTopView(building: CuboidBuilding): ColorGrid {
  const { gridRows, gridCols, cuboids } = building;
  const grid: ColorGrid = Array.from({ length: gridRows }, () =>
    Array(gridCols).fill(null),
  );

  // For each cell, find which cuboid has the highest z occupancy
  const heightMap: number[][] = Array.from({ length: gridRows }, () =>
    Array(gridCols).fill(-1),
  );

  for (const cuboid of cuboids) {
    const { x, y, z, orientation: ori, color } = cuboid;
    const topZ = z + ori.dz - 1;
    for (let dy = 0; dy < ori.dy; dy++) {
      for (let dx = 0; dx < ori.dx; dx++) {
        const gy = y + dy;
        const gx = x + dx;
        if (topZ > heightMap[gy][gx]) {
          heightMap[gy][gx] = topZ;
          grid[gy][gx] = color;
        }
      }
    }
  }

  return grid;
}

/**
 * Compute a side view of a cuboid building.
 * Returns a ColorGrid where each cell has the color of the first visible cuboid.
 *
 * Side views:
 * - front: observer at max y, looking toward y=0. Cols = x left-to-right, rows = z top-to-bottom.
 * - back: observer at y=0, looking toward max y. Cols = x right-to-left, rows = z top-to-bottom.
 * - right: observer at max x, looking toward x=0. Cols = y front-to-back (max y first), rows = z top-to-bottom.
 * - left: observer at x=0, looking toward max x. Cols = y back-to-front (y=0 first), rows = z top-to-bottom.
 */
export type CuboidSideViewType = 'front' | 'back' | 'right' | 'left';

export const CUBOID_SIDE_VIEW_LABELS: Record<CuboidSideViewType, string> = {
  front: 'vorne',
  back: 'hinten',
  right: 'rechts',
  left: 'links',
};

export const CUBOID_SIDE_VIEW_TYPES: CuboidSideViewType[] = ['front', 'back', 'right', 'left'];

export function computeCuboidSideView(
  building: CuboidBuilding,
  side: CuboidSideViewType,
): ColorGrid {
  const { gridRows, gridCols, cuboids } = building;

  // Determine max height
  let maxZ = 0;
  for (const c of cuboids) {
    maxZ = Math.max(maxZ, c.z + c.orientation.dz);
  }
  if (maxZ === 0) maxZ = 1;

  // Build a 3D color volume
  const volume: (CuboidColor | null)[][][] = Array.from({ length: gridRows }, () =>
    Array.from({ length: gridCols }, () => Array(maxZ).fill(null)),
  );

  for (const cuboid of cuboids) {
    const { x, y, z, orientation: ori, color } = cuboid;
    for (let dy = 0; dy < ori.dy; dy++) {
      for (let dx = 0; dx < ori.dx; dx++) {
        for (let dz = 0; dz < ori.dz; dz++) {
          volume[y + dy][x + dx][z + dz] = color;
        }
      }
    }
  }

  // Project onto the side view
  let viewWidth: number;
  let viewHeight: number = maxZ;

  if (side === 'front' || side === 'back') {
    viewWidth = gridCols;
  } else {
    viewWidth = gridRows;
  }

  const result: ColorGrid = Array.from({ length: viewHeight }, () =>
    Array(viewWidth).fill(null),
  );

  for (let vCol = 0; vCol < viewWidth; vCol++) {
    for (let vRow = 0; vRow < viewHeight; vRow++) {
      const z = maxZ - 1 - vRow; // top row = highest z

      let color: CuboidColor | null = null;

      if (side === 'front') {
        // Looking from front (high y toward low y). First visible = highest y.
        for (let row = gridRows - 1; row >= 0; row--) {
          if (volume[row][vCol][z] !== null) {
            color = volume[row][vCol][z];
            break;
          }
        }
      } else if (side === 'back') {
        // Looking from back (low y toward high y). Cols mirrored.
        const col = gridCols - 1 - vCol;
        for (let row = 0; row < gridRows; row++) {
          if (volume[row][col][z] !== null) {
            color = volume[row][col][z];
            break;
          }
        }
      } else if (side === 'right') {
        // Looking from right (high x toward low x). Cols = rows front-to-back.
        const row = gridRows - 1 - vCol;
        for (let col = gridCols - 1; col >= 0; col--) {
          if (volume[row][col][z] !== null) {
            color = volume[row][col][z];
            break;
          }
        }
      } else {
        // left: Looking from left (low x toward high x). Cols = rows back-to-front.
        const row = vCol;
        for (let col = 0; col < gridCols; col++) {
          if (volume[row][col][z] !== null) {
            color = volume[row][col][z];
            break;
          }
        }
      }

      result[vRow][vCol] = color;
    }
  }

  return result;
}

/** Compute all four cuboid side views. */
export function computeAllCuboidSideViews(
  building: CuboidBuilding,
): Record<CuboidSideViewType, ColorGrid> {
  return {
    front: computeCuboidSideView(building, 'front'),
    back: computeCuboidSideView(building, 'back'),
    right: computeCuboidSideView(building, 'right'),
    left: computeCuboidSideView(building, 'left'),
  };
}

/**
 * Generate distractor top views by swapping colors or shifting cuboids.
 */
export function generateCuboidTopViewDistractors(
  building: CuboidBuilding,
  count: number,
): ColorGrid[] {
  const results: ColorGrid[] = [];

  for (let i = 0; i < count; i++) {
    // Strategy: swap two random cuboid colors, or shift one cuboid
    const modified = {
      ...building,
      cuboids: building.cuboids.map((c) => ({ ...c })),
    };

    if (Math.random() < 0.5 && modified.cuboids.length >= 2) {
      // Swap two colors
      const a = Math.floor(Math.random() * modified.cuboids.length);
      let b = Math.floor(Math.random() * modified.cuboids.length);
      while (b === a && modified.cuboids.length > 1) {
        b = Math.floor(Math.random() * modified.cuboids.length);
      }
      const tmp = modified.cuboids[a].color;
      modified.cuboids[a] = { ...modified.cuboids[a], color: modified.cuboids[b].color };
      modified.cuboids[b] = { ...modified.cuboids[b], color: tmp };
    } else {
      // Mirror the top view horizontally
      const topView = computeCuboidTopView(modified);
      const mirrored: ColorGrid = topView.map((row) => [...row].reverse());
      results.push(mirrored);
      continue;
    }

    results.push(computeCuboidTopView(modified));
  }

  return results;
}
