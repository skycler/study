import { useMemo, useRef, useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import * as THREE from 'three';
import type { Grid } from '@/types';

/**
 * Isometric 3D viewer for cube building plans using React Three Fiber.
 *
 * Uses an OrthographicCamera with isometric angles and WebGL depth buffering
 * for correct occlusion. Drag to rotate around the vertical axis.
 */

interface IsometricViewProps {
  plan: Grid;
  cellSize?: number;
  showLabels?: boolean;
}

// ── Layer colors (by height) ──

const LAYER_COLORS = [
  { top: '#93c5fd', side: '#3b82f6', dark: '#2563eb' },
  { top: '#86efac', side: '#22c55e', dark: '#16a34a' },
  { top: '#fde68a', side: '#f59e0b', dark: '#d97706' },
  { top: '#fca5a5', side: '#ef4444', dark: '#dc2626' },
  { top: '#c4b5fd', side: '#8b5cf6', dark: '#7c3aed' },
];

function getLayerColor(h: number) {
  return LAYER_COLORS[(h - 1) % LAYER_COLORS.length];
}

const EDGE_COLOR = '#1e293b';

// ── Single cube with colored faces and dark edges ──

interface CubeProps {
  position: [number, number, number];
  layer: number;
}

const _boxGeo = new THREE.BoxGeometry(1, 1, 1);

function Cube({ position, layer }: CubeProps) {
  const colors = getLayerColor(layer);

  // Create materials: [+x, -x, +y, -y, +z, -z]
  // Three.js box face order: +x, -x, +y, -y, +z, -z
  const materials = useMemo(() => {
    const top = new THREE.MeshStandardMaterial({ color: colors.top });
    const side = new THREE.MeshStandardMaterial({ color: colors.side });
    const dark = new THREE.MeshStandardMaterial({ color: colors.dark });
    // +x = right side (dark), -x = left side (lighter), +y = top, -y = bottom, +z = front, -z = back
    return [side, dark, top, dark, side, dark];
  }, [colors.top, colors.side, colors.dark]);

  const edgesGeo = useMemo(() => new THREE.EdgesGeometry(_boxGeo), []);

  return (
    <group position={position}>
      <mesh geometry={_boxGeo} material={materials} />
      <lineSegments geometry={edgesGeo}>
        <lineBasicMaterial color={EDGE_COLOR} linewidth={1} />
      </lineSegments>
    </group>
  );
}

// ── Ground grid ──

interface GroundGridProps {
  rows: number;
  cols: number;
}

function GroundGrid({ rows, cols }: GroundGridProps) {
  const linesGeo = useMemo(() => {
    const points: number[] = [];
    // Lines along X (for each row boundary)
    for (let r = 0; r <= rows; r++) {
      points.push(0, 0, r, cols, 0, r);
    }
    // Lines along Z (for each col boundary)
    for (let c = 0; c <= cols; c++) {
      points.push(c, 0, 0, c, 0, rows);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
    return geo;
  }, [rows, cols]);

  const planeGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(cols, rows);
    return geo;
  }, [rows, cols]);

  return (
    <group position={[cols / 2, 0, rows / 2]}>
      {/* Solid ground plane */}
      <mesh geometry={planeGeo} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, 0]}>
        <meshStandardMaterial color="#cbd5e1" opacity={0.35} transparent side={THREE.DoubleSide} />
      </mesh>
      {/* Grid lines */}
      <group position={[-cols / 2, 0, -rows / 2]}>
        <lineSegments geometry={linesGeo}>
          <lineBasicMaterial color="#94a3b8" opacity={0.4} transparent />
        </lineSegments>
      </group>
    </group>
  );
}

// ── Direction labels ──

interface LabelsProps {
  rows: number;
  cols: number;
}

function DirectionLabels({ rows, cols }: LabelsProps) {
  const offset = 0.8;
  const fontSize = Math.max(0.35, Math.min(0.55, cols * 0.1));
  const color = '#64748b';

  // Grid convention: row 0 = back (hinten), last row = front (vorne)
  // col 0 = left (links), last col = right (rechts)
  // In Three.js: x = col, z = row (increasing z = increasing row = front)
  const labels: { text: string; pos: [number, number, number]; }[] = [
    { text: 'vorne', pos: [cols / 2, 0, rows + offset] },
    { text: 'hinten', pos: [cols / 2, 0, -offset] },
    { text: 'links', pos: [-offset, 0, rows / 2] },
    { text: 'rechts', pos: [cols + offset, 0, rows / 2] },
  ];

  return (
    <>
      {labels.map((l) => (
        <Text
          key={l.text}
          position={l.pos}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={fontSize}
          color={color}
          fontWeight={700}
          anchorX="center"
          anchorY="middle"
        >
          {l.text}
        </Text>
      ))}
    </>
  );
}

// ── Camera setup (isometric angle) ──

interface CameraSetupProps {
  rows: number;
  cols: number;
  maxH: number;
}

function CameraSetup({ rows, cols, maxH }: CameraSetupProps) {
  const { camera } = useThree();

  useEffect(() => {
    if (camera instanceof THREE.OrthographicCamera) {
      // Position camera at isometric angle looking at center of grid
      const cx = cols / 2;
      const cz = rows / 2;
      const cy = maxH / 2;

      // Isometric: camera from upper-right-front, looking at center
      const dist = Math.max(cols, rows, maxH) * 2;
      camera.position.set(cx + dist, cy + dist, cz + dist);
      camera.lookAt(cx, cy, cz);
      camera.updateProjectionMatrix();
    }
  }, [camera, rows, cols, maxH]);

  return null;
}

// ── Main component ──

export function IsometricView({ plan, cellSize: _cellSize = 32, showLabels = true }: IsometricViewProps) {
  const rows = plan.length;
  const cols = plan[0]?.length ?? 0;
  const controlsRef = useRef(null);

  // Collect cubes from the plan (must be before any early return — hooks rule)
  const cubes = useMemo(() => {
    const result: { col: number; row: number; layer: number }[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const h = plan[r][c];
        for (let layer = 1; layer <= h; layer++) {
          result.push({ col: c, row: r, layer });
        }
      }
    }
    return result;
  }, [plan, rows, cols]);

  // Compute max height
  let maxH = 0;
  for (const row of plan) for (const c of row) maxH = Math.max(maxH, c);

  if (rows === 0 || cols === 0 || maxH === 0) {
    return (
      <div className="text-gray-400 dark:text-gray-600 italic text-sm p-4">
        Leerer Bauplan
      </div>
    );
  }

  // Camera frustum size based on grid dimensions
  const frustumSize = Math.max(cols, rows, maxH) * 1.4 + (showLabels ? 2 : 0.5);
  // Container size scales with cellSize but has reasonable bounds
  const containerH = Math.min(500, Math.max(250, Math.max(rows, cols) * _cellSize * 1.2));

  return (
    <div className="select-none" style={{ touchAction: 'none' }}>
      <div
        style={{ width: '100%', height: containerH }}
        className="cursor-grab active:cursor-grabbing"
      >
        <Canvas
          orthographic
          camera={{
            zoom: Math.min(containerH, 500) / frustumSize,
            position: [10, 10, 10],
            near: -1000,
            far: 1000,
          }}
          gl={{ alpha: true, antialias: true }}
          style={{ background: 'transparent' }}
        >
          <CameraSetup rows={rows} cols={cols} maxH={maxH} />

          {/* Lighting */}
          <ambientLight intensity={0.6} />
          <directionalLight position={[5, 10, 5]} intensity={0.8} />
          <directionalLight position={[-3, 8, -2]} intensity={0.3} />

          {/* Ground grid */}
          <GroundGrid rows={rows} cols={cols} />

          {/* Direction labels */}
          {showLabels && <DirectionLabels rows={rows} cols={cols} />}

          {/* Cubes: position in Three.js space where x=col, y=height, z=row */}
          {cubes.map((cube) => (
            <Cube
              key={`${cube.col}-${cube.row}-${cube.layer}`}
              position={[cube.col + 0.5, cube.layer - 0.5, cube.row + 0.5]}
              layer={cube.layer}
            />
          ))}

          {/* Orbit controls: azimuthal rotation only, no pan, limited polar */}
          <OrbitControls
            ref={controlsRef}
            enablePan={false}
            enableZoom={false}
            minPolarAngle={Math.PI / 6}
            maxPolarAngle={Math.PI / 3}
            target={[cols / 2, maxH / 2, rows / 2]}
            rotateSpeed={0.8}
          />
        </Canvas>
      </div>
      <p className="text-[10px] text-gray-400 dark:text-gray-600 text-center mt-1 select-none">
        Ziehen zum Drehen
      </p>
    </div>
  );
}
