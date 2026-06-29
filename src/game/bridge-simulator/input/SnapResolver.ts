import { Bridge } from '../bridge/Bridge';
import type { LevelDef } from '../game/Level';

const EPS = 1e-6;

function inBuildBounds(x: number, y: number, level: LevelDef): boolean {
  const b = level.buildBounds;
  return x >= b.x && x <= b.x + b.width && y >= b.y && y <= b.y + b.height;
}

function segmentIntersect(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  cx: number,
  cy: number,
  dx: number,
  dy: number
): { x: number; y: number } | null {
  const d1x = bx - ax;
  const d1y = by - ay;
  const d2x = dx - cx;
  const d2y = dy - cy;
  const denom = d1x * d2y - d1y * d2x;
  if (Math.abs(denom) < EPS) return null;
  const t = ((cx - ax) * d2y - (cy - ay) * d2x) / denom;
  const u = ((cx - ax) * d1y - (cy - ay) * d1x) / denom;
  if (t < -0.002 || t > 1.002 || u < -0.002 || u > 1.002) return null;
  return { x: ax + t * d1x, y: ay + t * d1y };
}

function dedupePoints(points: { x: number; y: number }[], minDist = 2): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  for (const p of points) {
    if (out.some((q) => Math.hypot(p.x - q.x, p.y - q.y) < minDist)) continue;
    out.push(p);
  }
  return out;
}

/** Grid crossings, member–grid-line crossings, and member–member crossings in build bounds. */
export function collectSnapCandidates(bridge: Bridge, level: LevelDef): { x: number; y: number }[] {
  const { buildBounds: b, gridSize } = level;
  const candidates: { x: number; y: number }[] = [];

  for (let x = b.x; x <= b.x + b.width; x += gridSize) {
    for (let y = b.y; y <= b.y + b.height; y += gridSize) {
      candidates.push({ x, y });
    }
  }

  const members = bridge.members.filter((m) => !m.broken);

  for (const member of members) {
    const ax = member.nodeA.position.x;
    const ay = member.nodeA.position.y;
    const bx = member.nodeB.position.x;
    const by = member.nodeB.position.y;

    for (let gx = b.x; gx <= b.x + b.width; gx += gridSize) {
      const hit = segmentIntersect(ax, ay, bx, by, gx, b.y, gx, b.y + b.height);
      if (hit && inBuildBounds(hit.x, hit.y, level)) candidates.push(hit);
    }
    for (let gy = b.y; gy <= b.y + b.height; gy += gridSize) {
      const hit = segmentIntersect(ax, ay, bx, by, b.x, gy, b.x + b.width, gy);
      if (hit && inBuildBounds(hit.x, hit.y, level)) candidates.push(hit);
    }
  }

  for (let i = 0; i < members.length; i++) {
    for (let j = i + 1; j < members.length; j++) {
      const m1 = members[i];
      const m2 = members[j];
      const hit = segmentIntersect(
        m1.nodeA.position.x,
        m1.nodeA.position.y,
        m1.nodeB.position.x,
        m1.nodeB.position.y,
        m2.nodeA.position.x,
        m2.nodeA.position.y,
        m2.nodeB.position.x,
        m2.nodeB.position.y
      );
      if (hit && inBuildBounds(hit.x, hit.y, level)) candidates.push(hit);
    }
  }

  for (const node of bridge.nodes) {
    if (inBuildBounds(node.position.x, node.position.y, level)) {
      candidates.push({ x: node.position.x, y: node.position.y });
    }
  }

  return dedupePoints(candidates);
}

export function snapToGrid(x: number, y: number, gridSize: number): { x: number; y: number } {
  return {
    x: Math.round(x / gridSize) * gridSize,
    y: Math.round(y / gridSize) * gridSize,
  };
}

/**
 * Snap mouse world position to the nearest valid placement point.
 * Prefers existing nodes, then intersections, then grid crossings.
 */
export function resolveSnapPoint(
  mouseX: number,
  mouseY: number,
  bridge: Bridge,
  level: LevelDef,
  viewportScale: number
): { x: number; y: number } | null {
  const snapWorld = 14 / Math.max(viewportScale, 0.01);

  let closestNode: { x: number; y: number } | null = null;
  let closestNodeDist = snapWorld;
  for (const node of bridge.nodes) {
    const dist = Math.hypot(mouseX - node.position.x, mouseY - node.position.y);
    if (dist < closestNodeDist) {
      closestNodeDist = dist;
      closestNode = { x: node.position.x, y: node.position.y };
    }
  }
  if (closestNode) return closestNode;

  const candidates = collectSnapCandidates(bridge, level);
  let best: { x: number; y: number } | null = null;
  let bestDist = snapWorld;

  for (const p of candidates) {
    const dist = Math.hypot(mouseX - p.x, mouseY - p.y);
    if (dist < bestDist) {
      bestDist = dist;
      best = p;
    }
  }
  if (best) return best;

  const grid = snapToGrid(mouseX, mouseY, level.gridSize);
  if (inBuildBounds(grid.x, grid.y, level)) return grid;

  return null;
}

export function findNodeAtPoint(bridge: Bridge, x: number, y: number, tolerance: number): import('../physics/Node').Node | null {
  return bridge.findNodeNear(x, y, tolerance);
}
