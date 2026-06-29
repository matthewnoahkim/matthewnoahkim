import { Node } from './Node';
import { Member, type FailureInfo } from './Member';
import { getMaterial, type MaterialType } from '../bridge/Material';

export class PhysicsEngine {
  /** Game-scaled gravity (px/s²). Represents real g ≈ 9.8 m/s² scaled to screen units. */
  gravity = 900;
  fixedTimeStep = 1 / 120;
  velocityDamping = 0.995;
  maxSubSteps = 4;

  firstFailure: FailureInfo | null = null;

  step(
    nodes: Node[],
    members: Member[],
    accumulator: number,
    dt: number
  ): { accumulator: number; failures: FailureInfo[] } {
    accumulator += dt;
    const failures: FailureInfo[] = [];
    let steps = 0;

    while (accumulator >= this.fixedTimeStep && steps < this.maxSubSteps) {
      this.applyPhysicsSubstep(nodes, members, failures);
      accumulator -= this.fixedTimeStep;
      steps++;
    }

    return { accumulator, failures };
  }

  private applyPhysicsSubstep(nodes: Node[], members: Member[], failures: FailureInfo[]): void {
    for (const node of nodes) {
      node.resetForce();
    }

    for (const member of members) {
      if (!member.broken) {
        member.applyForces();
      }
    }

    for (const node of nodes) {
      node.integrate(this.fixedTimeStep, this.gravity, this.velocityDamping);
    }

    for (const member of members) {
      const failure = member.checkFailure();
      if (failure) {
        failures.push(failure);
        if (!this.firstFailure) {
          this.firstFailure = failure;
        }
      }
    }
  }

  resetFailures(): void {
    this.firstFailure = null;
  }
}

/** Recalculate node masses from connected members */
export function updateNodeMasses(nodes: Node[], members: Member[], baseMass = 2): void {
  for (const node of nodes) {
    if (node.fixed) {
      node.mass = Infinity;
      continue;
    }
    let mass = baseMass;
    for (const member of members) {
      if (member.broken) continue;
      if (member.nodeA === node || member.nodeB === node) {
        mass += getMaterial(member.material).nodeMassContribution * 0.5;
      }
    }
    node.mass = mass;
  }
}
