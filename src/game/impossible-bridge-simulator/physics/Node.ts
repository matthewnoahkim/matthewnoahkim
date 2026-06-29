import { Vec2 } from './Vec2';

let nextNodeId = 0;

export class Node {
  readonly id: number;
  position: Vec2;
  previousPosition: Vec2;
  velocity: Vec2;
  force: Vec2;
  mass: number;
  fixed: boolean;
  selected = false;
  isAnchor = false;

  constructor(x: number, y: number, options: { fixed?: boolean; mass?: number; isAnchor?: boolean } = {}) {
    this.id = nextNodeId++;
    this.position = new Vec2(x, y);
    this.previousPosition = new Vec2(x, y);
    this.velocity = new Vec2(0, 0);
    this.force = new Vec2(0, 0);
    this.fixed = options.fixed ?? false;
    this.isAnchor = options.isAnchor ?? false;
    this.mass = options.mass ?? (this.fixed ? Infinity : 3);
  }

  resetForce(): void {
    this.force.set(0, 0);
  }

  /** Newton's Second Law: a = F / m */
  integrate(dt: number, gravity: number, velocityDamping: number): void {
    if (this.fixed || !isFinite(this.mass)) return;

    // F_g = m·g — gravitational force (downward)
    this.force.y += this.mass * gravity;

    const ax = this.force.x / this.mass;
    const ay = this.force.y / this.mass;

    // Semi-implicit Euler integration
    this.velocity.x += ax * dt;
    this.velocity.y += ay * dt;
    this.velocity.x *= velocityDamping;
    this.velocity.y *= velocityDamping;

    // Clamp velocity for stability
    const maxSpeed = 800;
    const speed = this.velocity.length();
    if (speed > maxSpeed) {
      const scale = maxSpeed / speed;
      this.velocity.x *= scale;
      this.velocity.y *= scale;
    }

    this.position.x += this.velocity.x * dt;
    this.position.y += this.velocity.y * dt;
  }

  /** Verlet-style position reset for simulation restart */
  resetPosition(x: number, y: number): void {
    this.position.set(x, y);
    this.previousPosition.set(x, y);
    this.velocity.set(0, 0);
    this.force.set(0, 0);
  }
}

export function resetNodeIdCounter(start: number): void {
  nextNodeId = start;
}
