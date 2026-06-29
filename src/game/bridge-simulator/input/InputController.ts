import { Bridge } from '../bridge/Bridge';
import { Node } from '../physics/Node';
import { Member, projectOntoSegment } from '../physics/Member';
import { Vec2 } from '../physics/Vec2';
import type { LevelDef } from '../game/Level';
import type { MaterialType } from '../bridge/Material';
import type { GameMode, BuildTool } from '../game/Game';
import { Renderer } from '../render/Renderer';

export function snapToGrid(x: number, y: number, gridSize: number): { x: number; y: number } {
  return {
    x: Math.round(x / gridSize) * gridSize,
    y: Math.round(y / gridSize) * gridSize,
  };
}

/** Snap to grid, preferring an existing node/anchor when the click is nearby. */
export function resolveGridPoint(
  x: number,
  y: number,
  gridSize: number,
  bridge: Bridge,
  level: LevelDef
): { x: number; y: number } | null {
  const snapRadius = gridSize * 0.55;
  for (const node of bridge.nodes) {
    const dist = Math.hypot(x - node.position.x, y - node.position.y);
    if (dist < snapRadius) {
      return { x: node.position.x, y: node.position.y };
    }
  }

  const grid = snapToGrid(x, y, gridSize);
  const b = level.buildBounds;
  if (grid.x < b.x || grid.x > b.x + b.width || grid.y < b.y || grid.y > b.y + b.height) {
    return null;
  }
  return grid;
}

export class InputController {
  dragStartNode: Node | null = null;
  isDragging = false;
  mouseWorld = { x: 0, y: 0 };
  mouseScreen = { x: 0, y: 0 };
  hoveredMember: Member | null = null;

  constructor(
    private canvas: HTMLCanvasElement,
    private renderer: Renderer,
    private getState: () => {
      bridge: Bridge;
      level: LevelDef;
      mode: GameMode;
      material: MaterialType;
      tool: BuildTool;
    },
    private callbacks: {
      onNodeCreated: (node: Node) => void;
      onMemberCreated: (member: Member) => void;
      onMemberRemoved: (member: Member) => void;
      onPruneNodes: () => void;
    }
  ) {
    canvas.addEventListener('mousedown', this.onMouseDown);
    canvas.addEventListener('mousemove', this.onMouseMove);
    canvas.addEventListener('mouseup', this.onMouseUp);
    canvas.addEventListener('mouseleave', this.onMouseUp);
  }

  destroy(): void {
    this.canvas.removeEventListener('mousedown', this.onMouseDown);
    this.canvas.removeEventListener('mousemove', this.onMouseMove);
    this.canvas.removeEventListener('mouseup', this.onMouseUp);
    this.canvas.removeEventListener('mouseleave', this.onMouseUp);
  }

  private onMouseDown = (e: MouseEvent): void => {
    const { bridge, level, mode, tool } = this.getState();
    if (mode !== 'build') return;

    const rect = this.canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const world = this.renderer.screenToWorld(sx, sy);
    this.mouseWorld = world;
    this.mouseScreen = { x: sx, y: sy };

    const grid = resolveGridPoint(world.x, world.y, level.gridSize, bridge, level);
    if (!grid) return;

    const hitMember = this.findMemberAt(bridge, world.x, world.y);

    if (tool === 'delete') {
      if (hitMember) {
        this.callbacks.onMemberRemoved(hitMember);
        this.callbacks.onPruneNodes();
      }
      return;
    }

    const startNode = bridge.findNodeAtGrid(grid.x, grid.y, level.gridSize);
    if (startNode) {
      this.dragStartNode = startNode;
      this.isDragging = true;
    }
  };

  private onMouseMove = (e: MouseEvent): void => {
    const { bridge } = this.getState();
    const rect = this.canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    this.mouseWorld = this.renderer.screenToWorld(sx, sy);
    this.mouseScreen = { x: sx, y: sy };

    this.hoveredMember = this.findMemberAt(bridge, this.mouseWorld.x, this.mouseWorld.y);
  };

  private onMouseUp = (): void => {
    if (!this.isDragging || !this.dragStartNode) {
      this.isDragging = false;
      return;
    }

    const { bridge, material, level } = this.getState();
    const grid = resolveGridPoint(this.mouseWorld.x, this.mouseWorld.y, level.gridSize, bridge, level);

    if (!grid) {
      this.isDragging = false;
      this.dragStartNode = null;
      return;
    }

    const endNode = bridge.getOrCreateGridNode(
      grid.x,
      grid.y,
      level.gridSize,
      (node) => this.callbacks.onNodeCreated(node)
    );

    if (endNode && endNode !== this.dragStartNode) {
      const member = bridge.addMember(this.dragStartNode, endNode, material);
      if (member) this.callbacks.onMemberCreated(member);
    }

    this.isDragging = false;
    this.dragStartNode = null;
  };

  private findNodeAt(bridge: Bridge, x: number, y: number, gridSize: number): Node | null {
    const grid = snapToGrid(x, y, gridSize);
    return bridge.findNodeAtGrid(grid.x, grid.y, gridSize);
  }

  private findMemberAt(bridge: Bridge, x: number, y: number): Member | null {
    const scale = this.renderer.getScale();
    const threshold = 8 / scale;
    const point = new Vec2(x, y);
    for (const member of bridge.members) {
      if (member.broken) continue;
      const proj = projectOntoSegment(point, member.nodeA.position, member.nodeB.position);
      if (proj.distance < threshold) return member;
    }
    return null;
  }

  private inBuildBounds(x: number, y: number, level: LevelDef): boolean {
    const b = level.buildBounds;
    return x >= b.x && x <= b.x + b.width && y >= b.y && y <= b.y + b.height;
  }

  getPreviewLine(): {
    from: Node;
    toX: number;
    toY: number;
    material: MaterialType;
    valid: boolean;
  } | null {
    const { mode, tool, material, level, bridge } = this.getState();
    if (mode !== 'build' || tool !== 'draw' || !this.isDragging || !this.dragStartNode) return null;

    const grid = resolveGridPoint(this.mouseWorld.x, this.mouseWorld.y, level.gridSize, bridge, level);
    if (!grid) return null;

    const inBounds = true;
    const endNode = bridge.findNodeAtGrid(grid.x, grid.y, level.gridSize);
    const duplicate =
      endNode &&
      bridge.members.some(
        (m) =>
          !m.broken &&
          ((m.nodeA === this.dragStartNode && m.nodeB === endNode) ||
            (m.nodeA === endNode && m.nodeB === this.dragStartNode))
      );

    return {
      from: this.dragStartNode,
      toX: grid.x,
      toY: grid.y,
      material,
      valid: inBounds && !duplicate && !(endNode === this.dragStartNode),
    };
  }
}
