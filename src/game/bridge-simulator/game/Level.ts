import { Node } from '../physics/Node';

export interface TerrainPolygon {
  points: { x: number; y: number }[];
  color: string;
}

export interface AnchorZone {
  x: number;
  y: number;
  width: number;
  height: number;
  label: 'start' | 'finish';
}

export interface LevelDef {
  id: number;
  name: string;
  carMass: number;
  gravity: number;
  width: number;
  height: number;
  buildBounds: { x: number; y: number; width: number; height: number };
  gridSize: number;
  startX: number;
  startY: number;
  finishX: number;
  finishY: number;
  fallY: number;
  terrain: TerrainPolygon[];
  waterY: number;
  anchorZones: AnchorZone[];
}

/** Single flat side-view level: left bank, gap, right bank. */
export const LEVEL: LevelDef = {
  id: 1,
  name: 'Gap',
  carMass: 80,
  gravity: 900,
  width: 1200,
  height: 320,
  buildBounds: { x: 40, y: 20, width: 1120, height: 300 },
  gridSize: 20,
  startX: 150,
  startY: 220,
  finishX: 1050,
  finishY: 220,
  fallY: 310,
  waterY: 230,
  terrain: [
    {
      color: '#8d6e63',
      points: [
        { x: 0, y: 220 },
        { x: 180, y: 220 },
        { x: 180, y: 320 },
        { x: 0, y: 320 },
      ],
    },
    {
      color: '#8d6e63',
      points: [
        { x: 1020, y: 220 },
        { x: 1200, y: 220 },
        { x: 1200, y: 320 },
        { x: 1020, y: 320 },
      ],
    },
  ],
  anchorZones: [
    { x: 0, y: 220, width: 180, height: 100, label: 'start' },
    { x: 1020, y: 220, width: 180, height: 100, label: 'finish' },
  ],
};

/** @deprecated use LEVEL */
export const LEVELS = [LEVEL];

/** Every grid intersection inside an anchor zone — full bank blocks are attachable. */
export function generateAnchorPoints(level: LevelDef): { x: number; y: number }[] {
  const { gridSize, anchorZones } = level;
  const seen = new Set<string>();
  const points: { x: number; y: number }[] = [];

  for (const zone of anchorZones) {
    const xEnd = zone.x + zone.width;
    const yEnd = zone.y + zone.height;
    for (let x = zone.x; x <= xEnd + 0.01; x += gridSize) {
      for (let y = zone.y; y <= yEnd + 0.01; y += gridSize) {
        const gx = Math.round(x / gridSize) * gridSize;
        const gy = Math.round(y / gridSize) * gridSize;
        const key = `${gx},${gy}`;
        if (seen.has(key)) continue;
        seen.add(key);
        points.push({ x: gx, y: gy });
      }
    }
  }

  return points;
}

export function isInAnchorZone(level: LevelDef, x: number, y: number): boolean {
  for (const zone of level.anchorZones) {
    if (
      x >= zone.x &&
      x <= zone.x + zone.width &&
      y >= zone.y &&
      y <= zone.y + zone.height
    ) {
      return true;
    }
  }
  return false;
}

/** Flat ground surface Y at world X (bank tops), or null over open water. */
export function getGroundYAtX(level: LevelDef, x: number): number | null {
  for (const poly of level.terrain) {
    const pts = poly.points;
    for (let i = 0; i < pts.length; i++) {
      const p1 = pts[i];
      const p2 = pts[(i + 1) % pts.length];
      if (Math.abs(p1.y - p2.y) > 0.5) continue;
      const y = p1.y;
      const minX = Math.min(p1.x, p2.x);
      const maxX = Math.max(p1.x, p2.x);
      if (x >= minX - 1 && x <= maxX + 1) return y;
    }
  }
  return null;
}

export function buildLevelAnchors(level: LevelDef): Node[] {
  return generateAnchorPoints(level).map((a) => {
    return new Node(a.x, a.y, { fixed: true, isAnchor: true, mass: Infinity });
  });
}
