import { Vec2 } from '../physics/Vec2';
import { Member } from '../physics/Member';
import type { Bridge } from '../bridge/Bridge';
import { getGroundYAtX, type LevelDef } from '../game/Level';

export type CarState = 'waiting' | 'driving' | 'fallen' | 'finished' | 'stuck';

interface SurfaceContact {
  surfaceY: number;
  member: Member | null;
  t: number;
}

export class Car {
  position: Vec2;
  velocity = new Vec2(0, 0);
  bodyWidth = 44;
  bodyHeight = 18;
  wheelRadius = 10;
  wheelBase = 36;
  mass = 10;
  speed = 70;
  wheelAngle = 0;
  state: CarState = 'waiting';
  stuckTimer = 0;

  wheelSupported = [false, false];
  wheelY = [0, 0];

  constructor(startX: number, roadY: number) {
    const wheelCenterY = roadY - this.wheelRadius;
    const bodyY = wheelCenterY - this.bodyHeight + 4;
    this.position = new Vec2(startX, bodyY);
    this.wheelY = [wheelCenterY, wheelCenterY];
  }

  reset(startX: number, roadY: number): void {
    const wheelCenterY = roadY - this.wheelRadius;
    const bodyY = wheelCenterY - this.bodyHeight + 4;
    this.position.set(startX, bodyY);
    this.velocity.set(0, 0);
    this.wheelAngle = 0;
    this.state = 'waiting';
    this.stuckTimer = 0;
    this.wheelSupported = [false, false];
    this.wheelY = [wheelCenterY, wheelCenterY];
  }

  startDriving(): void {
    this.state = 'driving';
  }

  /** Place both wheels on road or bank terrain before physics runs. */
  alignToSurface(bridge: Bridge, level: LevelDef): void {
    const halfBase = this.wheelBase / 2;
    for (let i = 0; i < 2; i++) {
      const wheelX = this.position.x + (i === 0 ? -halfBase : halfBase);
      const contact = this.findSurfaceAtX(bridge, level, wheelX, this.wheelY[i]);
      if (contact) {
        this.wheelSupported[i] = true;
        this.wheelY[i] = contact.surfaceY - this.wheelRadius;
      } else {
        this.wheelSupported[i] = false;
      }
    }
    this.syncBodyToWheels(0);
  }

  getWheelPositions(): [Vec2, Vec2] {
    const halfBase = this.wheelBase / 2;
    return [
      new Vec2(this.position.x - halfBase, this.wheelY[0]),
      new Vec2(this.position.x + halfBase, this.wheelY[1]),
    ];
  }

  private findSurfaceAtX(
    bridge: Bridge,
    level: LevelDef,
    wheelX: number,
    wheelCenterY: number
  ): SurfaceContact | null {
    const road = this.findRoadAtX(bridge, wheelX, wheelCenterY);
    if (road) return road;

    const groundY = getGroundYAtX(level, wheelX);
    if (groundY !== null) {
      const wheelBottom = wheelCenterY + this.wheelRadius;
      const gap = wheelBottom - groundY;
      if (gap >= -12 && gap <= 50) {
        return { surfaceY: groundY, member: null, t: 0 };
      }
    }
    return null;
  }

  private findRoadAtX(bridge: Bridge, wheelX: number, wheelCenterY: number): SurfaceContact | null {
    const roadMembers = bridge.getRoadMembers();
    let best: SurfaceContact | null = null;
    let bestGap = Infinity;

    for (const member of roadMembers) {
      const ax = member.nodeA.position.x;
      const ay = member.nodeA.position.y;
      const bx = member.nodeB.position.x;
      const by = member.nodeB.position.y;
      const dx = bx - ax;
      const dy = by - ay;

      let t: number;
      let roadY: number;

      if (Math.abs(dx) < 1e-6) {
        if (Math.abs(wheelX - ax) > 6) continue;
        t = 0;
        roadY = ay;
      } else {
        t = (wheelX - ax) / dx;
        if (t < -0.02 || t > 1.02) continue;
        roadY = ay + t * dy;
      }

      const wheelBottom = wheelCenterY + this.wheelRadius;
      const gap = wheelBottom - roadY;
      if (gap < -12 || gap > 50) continue;

      const score = Math.abs(gap);
      if (score < bestGap) {
        bestGap = score;
        best = {
          surfaceY: roadY,
          member,
          t: Math.max(0, Math.min(1, t)),
        };
      }
    }

    return best;
  }

  applyLoadsToRoad(bridge: Bridge, level: LevelDef, gravity: number, dt: number): void {
    const wheelLoad = (this.mass * gravity) / 2;
    const halfBase = this.wheelBase / 2;

    for (const member of bridge.members) {
      member.resetWheelLoads();
    }

    for (let i = 0; i < 2; i++) {
      const wheelX = this.position.x + (i === 0 ? -halfBase : halfBase);
      const contact = this.findSurfaceAtX(bridge, level, wheelX, this.wheelY[i]);

      if (contact) {
        this.wheelSupported[i] = true;
        this.wheelY[i] = contact.surfaceY - this.wheelRadius;

        if (contact.member) {
          const { member, t } = contact;
          member.accumulateWheelLoad(wheelLoad, t);
          const loadA = wheelLoad * (1 - t);
          const loadB = wheelLoad * t;
          if (!member.nodeA.fixed) member.nodeA.force.y += loadA;
          if (!member.nodeB.fixed) member.nodeB.force.y += loadB;
        }
      } else {
        this.wheelSupported[i] = false;
        this.velocity.y += gravity * dt;
        this.wheelY[i] += this.velocity.y * dt;
      }
    }

    this.syncBodyToWheels(dt);
  }

  private syncBodyToWheels(dt: number): void {
    if (this.wheelSupported[0] && this.wheelSupported[1]) {
      this.position.y = Math.min(this.wheelY[0], this.wheelY[1]) - this.bodyHeight + 4;
      this.velocity.y = 0;
    } else if (this.wheelSupported[0]) {
      this.position.y = this.wheelY[0] - this.bodyHeight + 4;
      this.velocity.y *= 0.5;
    } else if (this.wheelSupported[1]) {
      this.position.y = this.wheelY[1] - this.bodyHeight + 4;
      this.velocity.y *= 0.5;
    } else {
      this.position.y += this.velocity.y * dt;
    }
  }

  update(dt: number, finishX: number, fallY: number): void {
    if (this.state !== 'driving') return;

    if (this.wheelSupported[0] && this.wheelSupported[1]) {
      this.position.x += this.speed * dt;
      this.wheelAngle += (this.speed / this.wheelRadius) * dt;
      this.stuckTimer = 0;
    } else if (this.wheelSupported[0] || this.wheelSupported[1]) {
      this.position.x += this.speed * 0.25 * dt;
      this.stuckTimer += dt;
    } else {
      this.stuckTimer += dt;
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
