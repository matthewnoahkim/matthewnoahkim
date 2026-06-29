import { Node, resetNodeIdCounter } from '../physics/Node';
import { Member, resetMemberIdCounter } from '../physics/Member';
import { getMaterial, type MaterialType } from './Material';

export class Bridge {
  nodes: Node[] = [];
  members: Member[] = [];
  private userNodeIds = new Set<number>();

  addNode(x: number, y: number, options?: { fixed?: boolean; isAnchor?: boolean }): Node {
    const node = new Node(x, y, options);
    this.nodes.push(node);
    if (!options?.fixed && !options?.isAnchor) {
      this.userNodeIds.add(node.id);
    }
    return node;
  }

  addMember(nodeA: Node, nodeB: Node, material: MaterialType): Member | null {
    if (nodeA === nodeB) return null;
    const exists = this.members.some(
      (m) =>
        !m.broken &&
        ((m.nodeA === nodeA && m.nodeB === nodeB) || (m.nodeA === nodeB && m.nodeB === nodeA))
    );
    if (exists) return null;
    const member = new Member(nodeA, nodeB, material);
    this.members.push(member);
    return member;
  }

  removeMember(member: Member): void {
    const idx = this.members.indexOf(member);
    if (idx >= 0) this.members.splice(idx, 1);
  }

  removeNode(node: Node): boolean {
    if (node.fixed || node.isAnchor) return false;
    this.members = this.members.filter((m) => m.nodeA !== node && m.nodeB !== node);
    const idx = this.nodes.indexOf(node);
    if (idx >= 0) {
      this.nodes.splice(idx, 1);
      this.userNodeIds.delete(node.id);
      return true;
    }
    return false;
  }

  getNodeById(id: number): Node | undefined {
    return this.nodes.find((n) => n.id === id);
  }

  getRoadMembers(): Member[] {
    return this.members.filter((m) => !m.broken && m.material === 'road');
  }

  /** Find a node near a grid point or click. */
  findNearestNode(x: number, y: number, maxDistance: number): Node | null {
    let best: Node | null = null;
    let bestDist = maxDistance;
    for (const node of this.nodes) {
      const dist = Math.hypot(node.position.x - x, node.position.y - y);
      if (dist < bestDist) {
        bestDist = dist;
        best = node;
      }
    }
    return best;
  }

  findNodeNear(x: number, y: number, maxDistance: number): Node | null {
    let best: Node | null = null;
    let bestDist = maxDistance;
    for (const node of this.nodes) {
      const dist = Math.hypot(node.position.x - x, node.position.y - y);
      if (dist < bestDist) {
        bestDist = dist;
        best = node;
      }
    }
    return best;
  }

  /** Get existing node at a point or create one (any angle / intersection). */
  getOrCreateNodeAt(
    x: number,
    y: number,
    tolerance: number,
    onCreated?: (node: Node) => void
  ): Node | null {
    const existing = this.findNodeNear(x, y, tolerance);
    if (existing) return existing;
    const node = this.addNode(x, y);
    onCreated?.(node);
    return node;
  }

  findNodeAtGrid(x: number, y: number, gridSize: number): Node | null {
    return this.findNodeAtExactGrid(x, y, gridSize);
  }

  /** Node at this exact grid crossing only — avoids snapping to adjacent cells. */
  findNodeAtExactGrid(gridX: number, gridY: number, gridSize: number): Node | null {
    const tol = gridSize * 0.05;
    for (const node of this.nodes) {
      if (
        Math.abs(node.position.x - gridX) < tol &&
        Math.abs(node.position.y - gridY) < tol
      ) {
        return node;
      }
    }
    return null;
  }

  /** Get existing node at grid point or create one (non-anchor). */
  getOrCreateGridNode(
    x: number,
    y: number,
    gridSize: number,
    onCreated?: (node: Node) => void
  ): Node | null {
    const snapped = {
      x: Math.round(x / gridSize) * gridSize,
      y: Math.round(y / gridSize) * gridSize,
    };
    const existing = this.findNodeAtExactGrid(snapped.x, snapped.y, gridSize);
    if (existing) return existing;
    const node = this.addNode(snapped.x, snapped.y);
    onCreated?.(node);
    return node;
  }

  /** Remove user nodes with no attached members. */
  pruneOrphanNodes(): void {
    const toRemove = this.nodes.filter(
      (n) =>
        !n.isAnchor &&
        !n.fixed &&
        !this.members.some(
          (m) => !m.broken && (m.nodeA === n || m.nodeB === n)
        )
    );
    for (const node of toRemove) {
      const idx = this.nodes.indexOf(node);
      if (idx >= 0) {
        this.nodes.splice(idx, 1);
        this.userNodeIds.delete(node.id);
      }
    }
  }

  clearUserBuilt(): void {
    this.members = this.members.filter((m) => {
      const aUser = this.userNodeIds.has(m.nodeA.id) || !m.nodeA.isAnchor;
      const bUser = this.userNodeIds.has(m.nodeB.id) || !m.nodeB.isAnchor;
      return !aUser && !bUser ? false : m.nodeA.isAnchor || m.nodeB.isAnchor || this.userNodeIds.has(m.nodeA.id) || this.userNodeIds.has(m.nodeB.id);
    });
    // Keep only anchor/fixed nodes and user nodes that still have members
    const connectedUserNodes = new Set<number>();
    for (const m of this.members) {
      if (this.userNodeIds.has(m.nodeA.id)) connectedUserNodes.add(m.nodeA.id);
      if (this.userNodeIds.has(m.nodeB.id)) connectedUserNodes.add(m.nodeB.id);
    }
    this.nodes = this.nodes.filter(
      (n) => n.isAnchor || n.fixed || connectedUserNodes.has(n.id)
    );
    this.userNodeIds = new Set([...this.userNodeIds].filter((id) => connectedUserNodes.has(id)));
  }

  clearAllUserContent(): void {
    this.members = this.members.filter((m) => m.nodeA.isAnchor && m.nodeB.isAnchor);
    this.nodes = this.nodes.filter((n) => n.isAnchor || n.fixed);
    this.userNodeIds.clear();
  }

  resetSimulation(initialPositions: Map<number, { x: number; y: number }>): void {
    for (const member of this.members) {
      member.broken = false;
      member.currentForce = 0;
      member.strain = 0;
      member.stressRatio = 0;
    }
    for (const node of this.nodes) {
      const pos = initialPositions.get(node.id);
      if (pos) {
        node.resetPosition(pos.x, pos.y);
      }
    }
  }

  /** Check if road graph connects start anchor region to finish anchor region */
  hasRoadPath(startX: number, finishX: number): boolean {
    const roadMembers = this.getRoadMembers();
    if (roadMembers.length === 0) return false;

    const roadNodes = new Set<Node>();
    for (const m of roadMembers) {
      roadNodes.add(m.nodeA);
      roadNodes.add(m.nodeB);
    }

    const adjacency = new Map<Node, Node[]>();
    for (const m of roadMembers) {
      if (!adjacency.has(m.nodeA)) adjacency.set(m.nodeA, []);
      if (!adjacency.has(m.nodeB)) adjacency.set(m.nodeB, []);
      adjacency.get(m.nodeA)!.push(m.nodeB);
      adjacency.get(m.nodeB)!.push(m.nodeA);
    }

    const startNodes = [...roadNodes].filter((n) => n.position.x <= startX + 30);
    const finishNodes = new Set([...roadNodes].filter((n) => n.position.x >= finishX - 30));

    if (startNodes.length === 0 || finishNodes.size === 0) return false;

    const visited = new Set<Node>();
    const queue = [...startNodes];
    for (const n of startNodes) visited.add(n);

    while (queue.length > 0) {
      const current = queue.shift()!;
      if (finishNodes.has(current)) return true;
      for (const neighbor of adjacency.get(current) ?? []) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          queue.push(neighbor);
        }
      }
    }
    return false;
  }

  getDisconnectedComponents(): Node[][] {
    const userNodes = this.nodes.filter((n) => !n.isAnchor && !n.fixed);
    if (userNodes.length === 0) return [];

    const adjacency = new Map<Node, Node[]>();
    for (const n of userNodes) adjacency.set(n, []);
    for (const m of this.members) {
      if (m.broken) continue;
      if (adjacency.has(m.nodeA) && adjacency.has(m.nodeB)) {
        adjacency.get(m.nodeA)!.push(m.nodeB);
        adjacency.get(m.nodeB)!.push(m.nodeA);
      } else if (adjacency.has(m.nodeA) && m.nodeB.isAnchor) {
        // connected to anchor — not floating
      } else if (adjacency.has(m.nodeB) && m.nodeA.isAnchor) {
        // connected to anchor
      }
    }

    const anchored = new Set<Node>();
    for (const m of this.members) {
      if (m.broken) continue;
      if (m.nodeA.isAnchor && adjacency.has(m.nodeB)) anchored.add(m.nodeB);
      if (m.nodeB.isAnchor && adjacency.has(m.nodeA)) anchored.add(m.nodeA);
    }

    const visited = new Set<Node>();
    const floating: Node[][] = [];

    for (const start of userNodes) {
      if (visited.has(start)) continue;
      const component: Node[] = [];
      const queue = [start];
      visited.add(start);
      let touchesAnchor = anchored.has(start);

      while (queue.length > 0) {
        const n = queue.shift()!;
        component.push(n);
        for (const neighbor of adjacency.get(n) ?? []) {
          if (!visited.has(neighbor)) {
            visited.add(neighbor);
            queue.push(neighbor);
            if (anchored.has(neighbor)) touchesAnchor = true;
          }
        }
      }

      if (!touchesAnchor && component.length > 0) {
        floating.push(component);
      }
    }
    return floating;
  }
}

export function resetBridgeIds(): void {
  resetNodeIdCounter(1000);
  resetMemberIdCounter(0);
}
