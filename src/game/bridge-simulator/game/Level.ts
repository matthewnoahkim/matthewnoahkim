import { Node } from '../physics/Node';

export interface TerrainPolygon {
  points: { x: number; y: number }[];
  color: string;
}

export interface LevelDef {
  id: number;
  name: string;
  budget: number;
  carMass: number;
  gravity: number;
  /** World dimensions (fixed aspect — renderer scales uniformly) */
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
  anchors: { x: number; y: number }[];
}

/** Single flat side-view level: left bank, gap, right bank. */
export const LEVEL: LevelDef = {
  id: 1,
  name: 'Gap',
  budget: 150,
  carMass: 80,
  gravity: 900,
  width: 1200,
  height: 320,
  buildBounds: { x: 120, y: 80, width: 960, height: 180 },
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
  anchors: [
    { x: 180, y: 200 },
    { x: 180, y: 240 },
    { x: 1020, y: 200 },
    { x: 1020, y: 240 },
  ],
};

/** @deprecated use LEVEL */
export const LEVELS = [LEVEL];

export function buildLevelAnchors(level: LevelDef): Node[] {
  return level.anchors.map((a) => {
    const node = new Node(a.x, a.y, { fixed: true, isAnchor: true, mass: Infinity });
    return node;
  });
}
