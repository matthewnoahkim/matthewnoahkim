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

function inBuildBounds(x: number, y: number, level: LevelDef): boolean {
  const b = level.buildBounds;
  return x >= b.x && x <= b.x + b.width && y >= b.y && y <= b.y + b.height;
}

/** Snap click to nearest node, or to a grid point inside the build area. */
export function resolveGridPoint(
  x: number,
  y: number,
  gridSize: number,
  bridge: Bridge,
  level: LevelDef
): { x: number; y: number } | null {
  const nearest = bridge.findNearestNode(x, y, gridSize * 0.75);
  if (nearest) {
    return { x: nearest.position.x, y: nearest.position.y };
  }

  const grid = snapToGrid(x, y, gridSize);
  if (!inBuildBounds(grid.x, grid.y, level)) {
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
  private createdStartNode: Node | null = null;

  private onWindowMouseMove = (e: MouseEvent): void => {
    this.updateMouseFromEvent(e);
  };

  private onWindowMouseUp = (e: MouseEvent): void => {
    this.finishDrag(e);
  };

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
    this.canvas.addEventListener('mousedown', this.onMouseDown);
    this.canvas.addEventListener('mousemove', this.onMouseMove);
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  destroy(): void {
    this.endDragListeners();
    this.canvas.removeEventListener('mousedown', this.onMouseDown);
    this.canvas.removeEventListener('mousemove', this.onMouseMove);
  }

  private updateMouseFromEvent(e: MouseEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    this.mouseWorld = this.renderer.screenToWorld(sx, sy);
    this.mouseScreen = { x: sx, y: sy };
  }

  private beginDragListeners(): void {
    window.addEventListener('mousemove', this.onWindowMouseMove);
    window.addEventListener('mouseup', this.onWindowMouseUp);
  }

  private endDragListeners(): void {
    window.removeEventListener('mousemove', this.onWindowMouseMove);
    window.removeEventListener('mouseup', this.onWindowMouseUp);
  }

  private onMouseDown = (e: MouseEvent): void => {
    if (e.button !== 0) return;

    const { bridge, level, mode, tool } = this.getState();
    if (mode !== 'build') return;

    e.preventDefault();
    this.updateMouseFromEvent(e);

    const grid = resolveGridPoint(
      this.mouseWorld.x,
      this.mouseWorld.y,
      level.gridSize,
      bridge,
      level
    );
    if (!grid) return;

    const hitMember = this.findMemberAt(bridge, this.mouseWorld.x, this.mouseWorld.y);

    if (tool === 'delete') {
      if (hitMember) {
        this.callbacks.onMemberRemoved(hitMember);
        this.callbacks.onPruneNodes();
      }
      return;
    }

    // Draw: start from existing junction/anchor, or create one on the grid
    let startNode = bridge.findNearestNode(grid.x, grid.y, level.gridSize * 0.75);
    if (!startNode) {
      startNode = bridge.getOrCreateGridNode(
        grid.x,
        grid.y,
        level.gridSize,
        (node) => this.callbacks.onNodeCreated(node)
      );
      this.createdStartNode = startNode;
    } else {
      this.createdStartNode = null;
    }

    if (startNode) {
      this.dragStartNode = startNode;
      this.isDragging = true;
      this.beginDragListeners();
    }
  };

  private onMouseMove = (e: MouseEvent): void => {
    const { bridge } = this.getState();
    this.updateMouseFromEvent(e);
    this.hoveredMember = this.findMemberAt(bridge, this.mouseWorld.x, this.mouseWorld.y);
  };

  private finishDrag(e: MouseEvent): void {
    if (!this.isDragging || !this.dragStartNode) {
      this.isDragging = false;
      this.endDragListeners();
      return;
    }

    this.updateMouseFromEvent(e);

    const { bridge, material, level } = this.getState();
    const grid = resolveGridPoint(
      this.mouseWorld.x,
      this.mouseWorld.y,
      level.gridSize,
      bridge,
      level
    );

    if (grid) {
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
    }

    // Remove junction created on mousedown if the drag did not place a member
    if (this.createdStartNode) {
      const start = this.createdStartNode;
      const hasMember = bridge.members.some(
        (m) => !m.broken && (m.nodeA === start || m.nodeB === start)
      );
      if (!hasMember && !start.isAnchor) {
        bridge.removeNode(start);
      }
      this.callbacks.onPruneNodes();
    }

    this.dragStartNode = null;
    this.createdStartNode = null;
    this.isDragging = false;
    this.endDragListeners();
  }

  private findMemberAt(bridge: Bridge, x: number, y: number): Member | null {
    const scale = this.renderer.getScale();
    const threshold = 10 / scale;
    const point = new Vec2(x, y);
    for (const member of bridge.members) {
      if (member.broken) continue;
      const proj = projectOntoSegment(point, member.nodeA.position, member.nodeB.position);
      if (proj.distance < threshold) return member;
    }
    return null;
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

    const grid = resolveGridPoint(
      this.mouseWorld.x,
      this.mouseWorld.y,
      level.gridSize,
      bridge,
      level
    );
    if (!grid) return null;

    const endNode = bridge.findNearestNode(grid.x, grid.y, level.gridSize * 0.75);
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
      valid: !duplicate && !(endNode === this.dragStartNode),
    };
  }
}
