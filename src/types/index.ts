// ============================================================
// Cube Buildings (Würfelgebäude)
// ============================================================

/** Height value for a single cell (0 = empty, 1..n = stacked cubes) */
export type Cell = number;

/** 2D grid of height values: rows × cols */
export type Grid = Cell[][];

/** Boolean grid used for view projections (filled / empty) */
export type BooleanGrid = boolean[][];

// --- Difficulty ---

export type Difficulty = 'leicht' | 'mittel' | 'schwer';

export interface DifficultyConfig {
  label: string;
  rows: number;
  cols: number;
  maxHeight: number;
}

export const DIFFICULTY_CONFIG: Record<Difficulty, DifficultyConfig> = {
  leicht: { label: 'Leicht', rows: 3, cols: 3, maxHeight: 3 },
  mittel: { label: 'Mittel', rows: 4, cols: 4, maxHeight: 4 },
  schwer: { label: 'Schwer', rows: 5, cols: 5, maxHeight: 5 },
};

// --- Cube Side Views (no top view) ---

export type SideViewType =
  | 'vorderansicht'
  | 'rueckansicht'
  | 'seitenansichtRechts'
  | 'seitenansichtLinks';

export const SIDE_VIEW_TYPES: SideViewType[] = [
  'vorderansicht',
  'rueckansicht',
  'seitenansichtRechts',
  'seitenansichtLinks',
];

export const SIDE_VIEW_LABELS: Record<SideViewType, string> = {
  vorderansicht: 'vorne',
  rueckansicht: 'hinten',
  seitenansichtRechts: 'rechts',
  seitenansichtLinks: 'links',
};

/** All 5 view types (kept for internal computation, top view used in sandbox) */
export type ViewType =
  | 'draufsicht'
  | SideViewType;

export const VIEW_LABELS: Record<ViewType, string> = {
  draufsicht: 'Draufsicht',
  vorderansicht: 'vorne',
  rueckansicht: 'hinten',
  seitenansichtRechts: 'rechts',
  seitenansichtLinks: 'links',
};

export type SideViewSet = Record<SideViewType, BooleanGrid>;

// --- Side color coding (for orientation helpers) ---

/** Color assigned to each side direction for visual orientation aids */
export const SIDE_COLORS: Record<string, string> = {
  vorne: '#3b82f6',   // blue
  hinten: '#f97316',  // orange
  links: '#22c55e',   // green
  rechts: '#ef4444',  // red
};

// --- Feedback ---

export type FeedbackCell = 'correct' | 'wrong' | 'missing' | null;

export type FeedbackGrid = FeedbackCell[][];

// ============================================================
// Cuboid Buildings (Quadergebäude)
// ============================================================

/** Available cuboid colors */
export const CUBOID_COLORS = [
  'rot',
  'blau',
  'gruen',
  'gelb',
  'orange',
  'lila',
] as const;

export type CuboidColor = (typeof CUBOID_COLORS)[number];

export const CUBOID_COLOR_HEX: Record<CuboidColor, string> = {
  rot: '#ef4444',
  blau: '#3b82f6',
  gruen: '#22c55e',
  gelb: '#eab308',
  orange: '#f97316',
  lila: '#a855f7',
};

export const CUBOID_COLOR_LABELS: Record<CuboidColor, string> = {
  rot: 'Rot',
  blau: 'Blau',
  gruen: 'Grün',
  gelb: 'Gelb',
  orange: 'Orange',
  lila: 'Lila',
};

/**
 * Orientation of a 1×2×4 cuboid.
 * Expressed as (dx, dy, dz) — how many cells the cuboid spans along each axis.
 * x = columns (left-right), y = rows (front-back), z = height (up).
 */
export interface CuboidOrientation {
  dx: number;
  dy: number;
  dz: number;
}

/** All possible orientations of a 1×2×4 cuboid */
export const CUBOID_ORIENTATIONS: CuboidOrientation[] = [
  // Lying flat (dz=1)
  { dx: 4, dy: 2, dz: 1 },
  { dx: 2, dy: 4, dz: 1 },
  { dx: 4, dy: 1, dz: 2 },
  { dx: 1, dy: 4, dz: 2 },
  { dx: 2, dy: 1, dz: 4 },
  { dx: 1, dy: 2, dz: 4 },
];

/** A placed cuboid in the scene */
export interface PlacedCuboid {
  /** Grid column of bottom-left-front corner */
  x: number;
  /** Grid row of bottom-left-front corner */
  y: number;
  /** Base height (0 = on the ground) */
  z: number;
  orientation: CuboidOrientation;
  color: CuboidColor;
}

/** A cuboid building is a collection of placed cuboids on a grid */
export interface CuboidBuilding {
  gridRows: number;
  gridCols: number;
  cuboids: PlacedCuboid[];
}

/** A color grid where each cell holds a color or null */
export type ColorGrid = (CuboidColor | null)[][];

/** Cuboid difficulty config */
export interface CuboidDifficultyConfig {
  label: string;
  gridRows: number;
  gridCols: number;
  minCuboids: number;
  maxCuboids: number;
}

export const CUBOID_DIFFICULTY_CONFIG: Record<Difficulty, CuboidDifficultyConfig> = {
  leicht: { label: 'Leicht', gridRows: 6, gridCols: 6, minCuboids: 2, maxCuboids: 3 },
  mittel: { label: 'Mittel', gridRows: 6, gridCols: 6, minCuboids: 3, maxCuboids: 4 },
  schwer: { label: 'Schwer', gridRows: 8, gridCols: 8, minCuboids: 4, maxCuboids: 5 },
};
