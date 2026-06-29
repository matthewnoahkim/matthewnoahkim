import { Bridge } from '../bridge/Bridge';
import { Node } from '../physics/Node';
import { Member, projectOntoSegment } from '../physics/Member';
import { Vec2 } from '../physics/Vec2';
import { getMaterial } from '../bridge/Material';
import type { LevelDef } from '../game/Level';
import type { MaterialType } from '../bridge/Material';
import type { GameMode, BuildTool } from '../game/Game';
import { Renderer } from '../render/Renderer';
import { resolveSnapPoint, findNodeAtPoint } from './SnapResolver';

const NODE_MERGE_TOLERANCE = 4;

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
    const { level } = this.getState();
    const { world, screen } = this.renderer.clientToWorld(
      this.canvas,
      level,
      e.clientX,
      e.clientY
    );
    this.mouseWorld = world;
    this.mouseScreen = screen;
  }

  private resolveSnap(): { x: number; y: number } | null {
    const { bridge, level } = this.getState();
    this.renderer.syncViewport(this.canvas, level);
    return resolveSnapPoint(
      this.mouseWorld.x,
      this.mouseWorld.y,
      bridge,
      level,
      this.renderer.getScale()
    );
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

    if (tool === 'delete') {
      const hitMember = this.findMemberAt(bridge, this.mouseWorld.x, this.mouseWorld.y);
      if (hitMember) {
        this.callbacks.onMemberRemoved(hitMember);
      }
      return;
    }

    const snap = this.resolveSnap();
    if (!snap) return;

    let startNode = findNodeAtPoint(bridge, snap.x, snap.y, NODE_MERGE_TOLERANCE);
    if (!startNode) {
      startNode = bridge.getOrCreateJunctionAt(snap.x, snap.y, NODE_MERGE_TOLERANCE, (node) =>
        this.callbacks.onNodeCreated(node)
      );
      this.createdStartNode = startNode;
    } else {
      bridge.splitMembersThroughNode(startNode, NODE_MERGE_TOLERANCE);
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

    const { bridge, material } = this.getState();
    const snap = this.resolveSnap();

    if (snap) {
      const onNodeCreated = (node: Node) => this.callbacks.onNodeCreated(node);
      const endNode = bridge.getOrCreateJunctionAt(
        snap.x,
        snap.y,
        NODE_MERGE_TOLERANCE,
        onNodeCreated
      );

      if (endNode && endNode !== this.dragStartNode) {
        const member = bridge.addMember(this.dragStartNode, endNode, material);
        if (member) {
          bridge.resolveCrossings(NODE_MERGE_TOLERANCE, onNodeCreated);
          this.callbacks.onMemberCreated(member);
          this.callbacks.onPruneNodes();
        }
      }
    }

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
    const { level } = this.getState();
    this.renderer.syncViewport(this.canvas, level);
    const scale = this.renderer.getScale();
    const point = new Vec2(x, y);
    let best: Member | null = null;
    let bestDist = Infinity;

    for (const member of bridge.members) {
      const mat = getMaterial(member.material);
      const screenHit = 20 / scale;
      const threshold = Math.max(screenHit, (mat.lineWidth * 5 + 12) / scale);
      const proj = projectOntoSegment(point, member.nodeA.position, member.nodeB.position);
      if (!proj.onSegment && proj.distance > threshold * 0.5) continue;
      if (proj.distance < threshold && proj.distance < bestDist) {
        bestDist = proj.distance;
        best = member;
      }
    }
    return best;
  }

  getPreviewLine(): {
    from: Node;
    toX: number;
    toY: number;
    material: MaterialType;
    valid: boolean;
  } | null {
    const { mode, tool, material, bridge } = this.getState();
    if (mode !== 'build' || tool !== 'draw' || !this.isDragging || !this.dragStartNode) return null;

    const snap = this.resolveSnap();
    if (!snap) return null;

    const endNode = findNodeAtPoint(bridge, snap.x, snap.y, NODE_MERGE_TOLERANCE);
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
      toX: snap.x,
      toY: snap.y,
      material,
      valid: !duplicate && !(endNode === this.dragStartNode),
    };
  }
}
