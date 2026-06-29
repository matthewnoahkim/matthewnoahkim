import { Node, resetNodeIdCounter } from '../physics/Node';
import { Member, resetMemberIdCounter, projectOntoSegment } from '../physics/Member';
import { getMaterial, type MaterialType } from './Material';
import { nearPoint, segmentIntersect } from '../physics/geometry';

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

  /** Remove a member and drop any non-anchor nodes no longer attached to structure. */
  deleteMember(member: Member): void {
    this.removeMember(member);
    this.pruneOrphanNodes();
  }

  countMemberConnections(node: Node): number {
    let count = 0;
    for (const m of this.members) {
      if (m.broken) continue;
      if (m.nodeA === node || m.nodeB === node) count++;
    }
    return count;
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
    return this.getOrCreateJunctionAt(x, y, tolerance, onCreated);
  }

  /**
   * Get or create a node at (x, y) and split any members that pass through it.
   * Use when placing endpoints on existing segments or at crossings.
   */
  getOrCreateJunctionAt(
    x: number,
    y: number,
    tolerance: number,
    onCreated?: (node: Node) => void
  ): Node | null {
    let node = this.findNodeNear(x, y, tolerance);
    if (!node) {
      node = this.addNode(x, y);
      onCreated?.(node);
    }
    this.splitMembersThroughNode(node, tolerance);
    return node;
  }

  /** Split a member into two at an interior junction node. */
  splitMemberAtNode(member: Member, node: Node, tolerance = 4): boolean {
    if (member.broken || member.nodeA === node || member.nodeB === node) return false;

    const proj = projectOntoSegment(node.position, member.nodeA.position, member.nodeB.position);
    if (proj.distance > tolerance || proj.t <= 0.02 || proj.t >= 0.98) return false;

    const { nodeA, nodeB, material } = member;
    this.removeMember(member);
    this.addMember(nodeA, node, material);
    this.addMember(node, nodeB, material);
    return true;
  }

  /** Split every member whose interior passes through this node. */
  splitMembersThroughNode(node: Node, tolerance = 4): void {
    for (const member of [...this.members]) {
      if (member.broken || member.nodeA === node || member.nodeB === node) continue;
      const proj = projectOntoSegment(node.position, member.nodeA.position, member.nodeB.position);
      if (proj.distance <= tolerance && proj.t > 0.02 && proj.t < 0.98) {
        this.splitMemberAtNode(member, node, tolerance);
      }
    }
  }

  /**
   * After adding a member, resolve interior crossings by creating shared junction nodes.
   */
  resolveCrossings(tolerance: number, onNodeCreated?: (node: Node) => void): void {
    let changed = true;
    let guard = 0;

    while (changed && guard++ < 40) {
      changed = false;
      const members = this.members.filter((m) => !m.broken);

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
          if (!hit) continue;

          if (this.isMemberEndpoint(hit.x, hit.y, m1, tolerance)) continue;
          if (this.isMemberEndpoint(hit.x, hit.y, m2, tolerance)) continue;

          this.getOrCreateJunctionAt(hit.x, hit.y, tolerance, onNodeCreated);
          changed = true;
          break;
        }
        if (changed) break;
      }
    }
  }

  private isMemberEndpoint(
    x: number,
    y: number,
    member: Member,
    tolerance: number
  ): boolean {
    return (
      nearPoint(x, y, member.nodeA.position.x, member.nodeA.position.y, tolerance) ||
      nearPoint(x, y, member.nodeB.position.x, member.nodeB.position.y, tolerance)
    );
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

  /** Remove user nodes with no attached members (repeat until stable). */
  pruneOrphanNodes(): void {
    let changed = true;
    while (changed) {
      changed = false;
      const toRemove = this.nodes.filter(
        (n) =>
          !n.isAnchor &&
          !n.fixed &&
          this.countMemberConnections(n) === 0
      );
      for (const node of toRemove) {
        const idx = this.nodes.indexOf(node);
        if (idx >= 0) {
          this.nodes.splice(idx, 1);
          this.userNodeIds.delete(node.id);
          changed = true;
        }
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
