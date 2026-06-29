import { Vec2 } from '../physics/Vec2';
import { Node } from '../physics/Node';
import { Member, projectOntoSegment } from '../physics/Member';
import type { Bridge } from '../bridge/Bridge';

export type CarState = 'waiting' | 'driving' | 'fallen' | 'finished' | 'stuck';

export class Car {
  position: Vec2;
  velocity = new Vec2(0, 0);
  bodyWidth = 44;
  bodyHeight = 18;
  wheelRadius = 10;
  wheelBase = 36;
  mass = 80;
  speed = 70;
  wheelAngle = 0;
  state: CarState = 'waiting';
  stuckTimer = 0;

  /** Per-wheel support state */
  wheelSupported = [false, false];
  wheelY = [0, 0];

  constructor(startX: number, startY: number) {
    this.position = new Vec2(startX, startY);
    this.wheelY = [startY, startY];
  }

  reset(startX: number, startY: number): void {
    this.position.set(startX, startY);
    this.velocity.set(0, 0);
    this.wheelAngle = 0;
    this.state = 'waiting';
    this.stuckTimer = 0;
    this.wheelSupported = [false, false];
    this.wheelY = [startY, startY];
  }

  startDriving(): void {
    this.state = 'driving';
  }

  getWheelPositions(): [Vec2, Vec2] {
    const halfBase = this.wheelBase / 2;
    return [
      new Vec2(this.position.x - halfBase, this.wheelY[0]),
      new Vec2(this.position.x + halfBase, this.wheelY[1]),
    ];
  }

  /**
   * Apply wheel loads to road nodes.
   * Load distribution: wheelLoad = (carMass * g) / 2
   * Interpolate between segment endpoints based on wheel position along road.
   */
  applyLoadsToRoad(bridge: Bridge, gravity: number): void {
    const wheelLoad = (this.mass * gravity) / 2;
    const roadMembers = bridge.getRoadMembers();
    const wheels = this.getWheelPositions();

    for (let i = 0; i < 2; i++) {
      const wheel = wheels[i];
      let best: { member: Member; proj: ReturnType<typeof projectOntoSegment> } | null = null;

      for (const member of roadMembers) {
        const proj = projectOntoSegment(
          wheel,
          member.nodeA.position,
          member.nodeB.position
        );
        if (proj.distance < this.wheelRadius + 8 && proj.onSegment) {
          if (!best || proj.distance < best.proj.distance) {
            best = { member, proj };
          }
        }
      }

      if (best) {
        this.wheelSupported[i] = true;
        const { member, proj } = best;
        this.wheelY[i] = proj.closest.y - this.wheelRadius;

        // Distribute load: farther endpoint gets less load
        const t = proj.t;
        const loadA = wheelLoad * (1 - t);
        const loadB = wheelLoad * t;

        if (!member.nodeA.fixed) member.nodeA.force.y += loadA;
        if (!member.nodeB.fixed) member.nodeB.force.y += loadB;
      } else {
        this.wheelSupported[i] = false;
        this.wheelY[i] += this.velocity.y * (1 / 60);
      }
    }

    // Body follows wheels when supported
    if (this.wheelSupported[0] && this.wheelSupported[1]) {
      this.position.y = Math.min(this.wheelY[0], this.wheelY[1]) - this.bodyHeight + 4;
    } else if (this.wheelSupported[0]) {
      this.position.y = this.wheelY[0] - this.bodyHeight + 4;
    } else if (this.wheelSupported[1]) {
      this.position.y = this.wheelY[1] - this.bodyHeight + 4;
    } else {
      // Fall under gravity
      this.velocity.y += gravity * (1 / 60);
      this.position.y += this.velocity.y * (1 / 60);
    }
  }

  update(dt: number, finishX: number, fallY: number, slowMotion: number): void {
    if (this.state !== 'driving') return;

    const timeScale = slowMotion;
    const effectiveDt = dt * timeScale;

    if (this.wheelSupported[0] && this.wheelSupported[1]) {
      this.position.x += this.speed * effectiveDt;
      this.wheelAngle += (this.speed / this.wheelRadius) * effectiveDt;
      this.stuckTimer = 0;
    } else if (this.wheelSupported[0] || this.wheelSupported[1]) {
      this.position.x += this.speed * 0.3 * effectiveDt;
      this.stuckTimer += effectiveDt;
    } else {
      this.stuckTimer += effectiveDt;
    }

    if (this.position.x >= finishX) {
      this.state = 'finished';
    }

    if (this.position.y > fallY) {
      this.state = 'fallen';
    }

    if (this.stuckTimer > 4) {
      this.state = 'stuck';
    }
  }
}
