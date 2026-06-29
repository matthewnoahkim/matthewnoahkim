import { Vec2 } from './Vec2';
import { Node } from './Node';
import { getMaterial, type MaterialType } from '../bridge/Material';

let nextMemberId = 0;

export interface FailureInfo {
  memberId: number;
  material: MaterialType;
  isInTension: boolean;
  stressRatio: number;
  strain: number;
  length: number;
  bucklingApplied: boolean;
  explanation: string;
}

export class Member {
  readonly id: number;
  nodeA: Node;
  nodeB: Node;
  restLength: number;
  material: MaterialType;
  broken = false;
  currentForce = 0;
  strain = 0;
  stressRatio = 0;
  isInTension = false;
  bucklingApplied = false;

  constructor(nodeA: Node, nodeB: Node, material: MaterialType) {
    this.id = nextMemberId++;
    this.nodeA = nodeA;
    this.nodeB = nodeB;
    this.material = material;
    this.restLength = nodeA.position.distance(nodeB.position);
  }

  getCost(): number {
    return getMaterial(this.material).costPerPixel * this.restLength;
  }

  /**
   * Hooke's Law: F = -k·x
   * x = currentLength - restLength
   * Positive x → tension (pulls nodes together)
   * Negative x → compression (pushes nodes apart)
   */
  applyForces(): void {
    if (this.broken) return;

    const mat = getMaterial(this.material);
    const delta = this.nodeB.position.subtract(this.nodeA.position);
    const currentLength = delta.length();
    if (currentLength < 1e-4) return;

    const direction = delta.multiply(1 / currentLength);
    const displacement = currentLength - this.restLength;

    this.isInTension = displacement > 0;
    this.strain = displacement / this.restLength;

    // Cables only work in tension — go slack under compression
    if (!mat.canTakeCompression && displacement <= 0) {
      this.currentForce = 0;
      this.stressRatio = 0;
      return;
    }

    // Spring force magnitude
    let forceMagnitude = mat.stiffness * displacement;

    // Member damping: resists relative velocity along member axis
    const relVel = this.nodeB.velocity.subtract(this.nodeA.velocity);
    const relVelAlong = relVel.dot(direction);
    forceMagnitude += mat.damping * relVelAlong;

    // Clamp extreme forces for stability
    forceMagnitude = Math.max(-500000, Math.min(500000, forceMagnitude));

    const force = direction.multiply(forceMagnitude);
    this.currentForce = forceMagnitude;

    if (!this.nodeA.fixed) {
      this.nodeA.force.x += force.x;
      this.nodeA.force.y += force.y;
    }
    if (!this.nodeB.fixed) {
      this.nodeB.force.x -= force.x;
      this.nodeB.force.y -= force.y;
    }

    this.updateStressRatio(currentLength);
  }

  /** Read-only stress update for rendering (does not apply forces to nodes). */
  updateDisplayStress(): void {
    if (this.broken) return;
    const mat = getMaterial(this.material);
    const currentLength = this.nodeA.position.distance(this.nodeB.position);
    if (currentLength < 1e-4) return;

    const displacement = currentLength - this.restLength;
    this.isInTension = displacement > 0;
    this.strain = displacement / this.restLength;

    if (!mat.canTakeCompression && displacement <= 0) {
      this.stressRatio = 0;
      return;
    }

    this.updateStressRatio(currentLength);
  }

  /**
   * stressRatio = |strain| / failureStrain
   * Compression members fail more easily when long (buckling approximation).
   */
  updateStressRatio(currentLength: number): void {
    const mat = getMaterial(this.material);
    this.bucklingApplied = false;

    let failureStrain: number;
    if (this.isInTension) {
      failureStrain = mat.tensionFailureStrain;
    } else {
      // Buckling: long compression members fail more easily.
      // Compression members fail more easily when long because they can buckle.
      // This is why truss bridges use triangles and bracing to shorten unsupported compression members.
      const referenceLength = 120;
      const bucklingFactor = Math.max(0.35, Math.min(1.0, referenceLength / this.restLength));
      failureStrain = mat.compressionFailureStrain * bucklingFactor;
      if (bucklingFactor < 1.0) this.bucklingApplied = true;
    }

    this.stressRatio = Math.abs(this.strain) / failureStrain;
  }

  checkFailure(): FailureInfo | null {
    if (this.broken) return null;

    const mat = getMaterial(this.material);

    // Cable compressed beyond tiny slack tolerance
    if (!mat.canTakeCompression && this.strain < -0.02) {
      return this.breakWithInfo('compression', true);
    }

    if (this.stressRatio > 1.0) {
      return this.breakWithInfo(this.isInTension ? 'tension' : 'compression', false);
    }

    return null;
  }

  private breakWithInfo(mode: 'tension' | 'compression', cableSlack: boolean): FailureInfo {
    this.broken = true;
    const mat = getMaterial(this.material);
    const explanation = this.buildFailureExplanation(mode, cableSlack);

    return {
      memberId: this.id,
      material: this.material,
      isInTension: mode === 'tension',
      stressRatio: this.stressRatio,
      strain: this.strain,
      length: this.restLength,
      bucklingApplied: this.bucklingApplied,
      explanation,
    };
  }

  private buildFailureExplanation(mode: 'tension' | 'compression', cableSlack: boolean): string {
    const matName = getMaterial(this.material).name;
    const pct = Math.round(this.stressRatio * 100);

    if (cableSlack) {
      return `First failure: a ${matName.toLowerCase()} went slack in compression. Cables only help when pulled, not pushed.`;
    }
    if (this.bucklingApplied && mode === 'compression') {
      return `First failure: a long ${matName.toLowerCase()} failed in compression due to buckling (${pct}% stress). Try adding diagonal bracing or making the member shorter.`;
    }
    if (mode === 'tension') {
      return `First failure: a ${matName.toLowerCase()} failed in tension (${pct}% stress). Try adding a truss below the deck or shortening the span.`;
    }
    return `First failure: a ${matName.toLowerCase()} failed in compression (${pct}% stress). Add triangular bracing to shorten unsupported lengths.`;
  }
}

export function resetMemberIdCounter(start: number): void {
  nextMemberId = start;
}

/** Project point onto segment; returns t in [0,1] if on segment */
export function projectOntoSegment(
  point: Vec2,
  a: Vec2,
  b: Vec2
): { t: number; closest: Vec2; distance: number; onSegment: boolean } {
  const ab = b.subtract(a);
  const lenSq = ab.lengthSq();
  if (lenSq < 1e-8) {
    const dist = point.distance(a);
    return { t: 0, closest: a.clone(), distance: dist, onSegment: true };
  }
  let t = point.subtract(a).dot(ab) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const closest = Vec2.lerp(a, b, t);
  const distance = point.distance(closest);
  return { t, closest, distance, onSegment: t > 0 && t < 1 || t === 0 || t === 1 };
}
