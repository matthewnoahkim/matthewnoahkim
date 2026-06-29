import { Bridge, resetBridgeIds } from '../bridge/Bridge';
import type { MaterialType } from '../bridge/Material';
import { Car, type CarState } from '../entities/Car';
import { LEVEL, type LevelDef } from './Level';
import { PhysicsEngine, updateNodeMasses } from '../physics/PhysicsEngine';
import { Renderer, type HoverInfo } from '../render/Renderer';
import { InputController } from '../input/InputController';
import { spawnBreakParticles, updateParticles, type Particle } from '../render/Particles';
import { getMaterial } from '../bridge/Material';
import { Node } from '../physics/Node';
import { Member } from '../physics/Member';

export type GameMode = 'build' | 'simulation';
export type BuildTool = 'draw' | 'delete';

export type ResultState = 'none' | 'success' | 'partial' | 'failed';

export interface GameCallbacks {
  onStateChange?: (game: Game) => void;
  onResult?: (result: ResultState, message: string) => void;
}

interface UndoAction {
  type: 'addNode' | 'addMember' | 'removeNode' | 'removeMember';
  node?: Node;
  member?: Member;
}

export class Game {
  mode: GameMode = 'build';
  tool: BuildTool = 'draw';
  material: MaterialType = 'beam';
  currentLevelIndex = 0;
  result: ResultState = 'none';
  resultMessage = '';
  paused = false;
  slowMotion = false;

  bridge: Bridge;
  car: Car;
  level: LevelDef;
  physics: PhysicsEngine;
  renderer: Renderer;
  input: InputController | null = null;

  particles: Particle[] = [];
  private physicsAccumulator = 0;
  private initialPositions = new Map<number, { x: number; y: number }>();
  private undoStack: UndoAction[] = [];
  private anchorNodes: Node[] = [];
  private animationId = 0;
  private lastTime = 0;
  private brokenCount = 0;

  constructor(
    private canvas: HTMLCanvasElement,
    private callbacks: GameCallbacks = {}
  ) {
    resetBridgeIds();
    this.level = LEVEL;
    this.bridge = new Bridge();
    this.car = new Car(this.level.startX, this.level.startY - 30);
    this.physics = new PhysicsEngine();
    this.renderer = new Renderer();
    this.setupAnchors();
  }

  init(): void {
    this.renderer.resize(this.canvas, this.level);
    this.input = new InputController(
      this.canvas,
      this.renderer,
      () => ({
        bridge: this.bridge,
        level: this.level,
        mode: this.mode,
        material: this.material,
        tool: this.tool,
      }),
      {
        onNodeCreated: () => {
          updateNodeMasses(this.bridge.nodes, this.bridge.members);
          this.notify();
        },
        onMemberCreated: (member) => {
          this.undoStack.push({ type: 'addMember', member });
          updateNodeMasses(this.bridge.nodes, this.bridge.members);
          this.notify();
        },
        onMemberRemoved: (member) => {
          this.undoStack.push({ type: 'removeMember', member });
          updateNodeMasses(this.bridge.nodes, this.bridge.members);
          this.notify();
        },
        onPruneNodes: () => {
          this.bridge.pruneOrphanNodes();
          this.notify();
        },
      }
    );
    this.lastTime = performance.now();
    this.loop();
  }

  private setupAnchors(): void {
    this.physics.gravity = this.level.gravity;
    this.anchorNodes = [];
    for (const a of this.level.anchors) {
      const gx = Math.round(a.x / this.level.gridSize) * this.level.gridSize;
      const gy = Math.round(a.y / this.level.gridSize) * this.level.gridSize;
      const node = this.bridge.addNode(gx, gy, { fixed: true, isAnchor: true });
      this.anchorNodes.push(node);
    }
    this.car.mass = this.level.carMass;
    this.storeInitialPositions();
  }

  resetLevel(): void {
    this.bridge = new Bridge();
    this.setupAnchors();
    this.car = new Car(this.level.startX, this.level.startY - 30);
    this.car.mass = this.level.carMass;
    this.undoStack = [];
    this.particles = [];
    this.result = 'none';
    this.resultMessage = '';
    this.mode = 'build';
    this.brokenCount = 0;
    this.physics.resetFailures();
    this.renderer.resize(this.canvas, this.level);
    this.notify();
  }

  /** @deprecated use resetLevel */
  loadLevel(_index = 0): void {
    this.resetLevel();
  }

  destroy(): void {
    cancelAnimationFrame(this.animationId);
    this.input?.destroy();
  }

  private storeInitialPositions(): void {
    this.initialPositions.clear();
    for (const node of this.bridge.nodes) {
      this.initialPositions.set(node.id, {
        x: node.position.x,
        y: node.position.y,
      });
    }
  }

  setTool(tool: BuildTool): void {
    this.tool = tool;
    this.notify();
  }

  setMaterial(material: MaterialType): void {
    this.material = material;
    this.notify();
  }

  setMode(mode: GameMode): void {
    this.mode = mode;
    this.notify();
  }

  undo(): void {
    const action = this.undoStack.pop();
    if (!action) return;
    switch (action.type) {
      case 'addNode':
        if (action.node) this.bridge.removeNode(action.node);
        break;
      case 'addMember':
        if (action.member) this.bridge.removeMember(action.member);
        break;
      case 'removeNode':
        // Can't easily restore removed nodes in this simple undo
        break;
      case 'removeMember':
        break;
    }
    updateNodeMasses(this.bridge.nodes, this.bridge.members);
    this.notify();
  }

  clearBridge(): void {
    const userMembers = [...this.bridge.members].filter(
      (m) => !m.nodeA.isAnchor || !m.nodeB.isAnchor
    );
    for (const m of userMembers) this.bridge.removeMember(m);
    this.bridge.nodes = this.bridge.nodes.filter((n) => n.isAnchor);
    this.undoStack = [];
    updateNodeMasses(this.bridge.nodes, this.bridge.members);
    this.notify();
  }

  validateBeforeSimulate(): { ok: boolean; warnings: string[] } {
    const warnings: string[] = [];
    const cost = this.bridge.calculateCost();

    if (!this.bridge.hasRoadPath(this.level.startX, this.level.finishX)) {
      warnings.push('No continuous road path from start to finish.');
    }
    if (cost > this.level.budget) {
      warnings.push(`Over budget ($${cost.toFixed(0)} / $${this.level.budget}).`);
    }
    const floating = this.bridge.getDisconnectedComponents();
    if (floating.length > 0) {
      warnings.push(`${floating.length} disconnected structure(s) not anchored.`);
    }

    return { ok: warnings.length === 0, warnings };
  }

  startSimulation(): void {
    const validation = this.validateBeforeSimulate();
    if (validation.warnings.length > 0 && !validation.warnings.every((w) => w.includes('Over budget'))) {
      if (!this.bridge.hasRoadPath(this.level.startX, this.level.finishX)) {
        this.result = 'failed';
        this.resultMessage = validation.warnings[0];
        this.notify();
        return;
      }
    }

    this.bridge.resetSimulation(this.initialPositions);
    this.car.reset(this.level.startX, this.level.startY - 30);
    this.car.mass = this.level.carMass;
    this.car.startDriving();
    this.particles = [];
    this.physics.resetFailures();
    this.physicsAccumulator = 0;
    this.brokenCount = 0;
    this.result = 'none';
    this.resultMessage = '';
    this.mode = 'simulation';
    this.paused = false;
    updateNodeMasses(this.bridge.nodes, this.bridge.members);
    this.notify();
  }

  resetSimulation(): void {
    this.bridge.resetSimulation(this.initialPositions);
    for (const member of this.bridge.members) member.broken = false;
    this.car.reset(this.level.startX, this.level.startY - 30);
    this.particles = [];
    this.physics.resetFailures();
    this.physicsAccumulator = 0;
    this.brokenCount = 0;
    this.result = 'none';
    this.resultMessage = '';
    this.mode = 'build';
    this.paused = false;
    this.notify();
  }

  togglePause(): void {
    if (this.mode === 'simulation') {
      this.paused = !this.paused;
      this.notify();
    }
  }

  toggleSlowMotion(): void {
    this.slowMotion = !this.slowMotion;
    this.notify();
  }

  getCost(): number {
    return this.bridge.calculateCost();
  }

  getCarState(): CarState {
    return this.car.state;
  }

  getFailureExplanation(): string {
    return this.physics.firstFailure?.explanation ?? '';
  }

  private loop = (): void => {
    this.animationId = requestAnimationFrame(this.loop);
    const now = performance.now();
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;

    this.update(dt);
    this.render();

    if (this.mode === 'simulation' && this.result === 'none') {
      this.checkEndConditions();
    }
  };

  private update(dt: number): void {
    if (this.mode === 'simulation' && !this.paused) {
      const slowFactor = this.slowMotion ? 0.35 : 1;

      for (let i = 0; i < (slowFactor < 1 ? 1 : 1); i++) {
        this.car.applyLoadsToRoad(this.bridge, this.physics.gravity);

        const result = this.physics.step(
          this.bridge.nodes,
          this.bridge.members,
          this.physicsAccumulator,
          dt * slowFactor
        );
        this.physicsAccumulator = result.accumulator;

        for (const failure of result.failures) {
          this.brokenCount++;
          const member = this.bridge.members.find((m) => m.id === failure.memberId);
          if (member) {
            const mx = (member.nodeA.position.x + member.nodeB.position.x) / 2;
            const my = (member.nodeA.position.y + member.nodeB.position.y) / 2;
            const color = getMaterial(member.material).color;
            this.particles.push(...spawnBreakParticles(mx, my, color));
          }
        }
      }

      this.car.update(dt, this.level.finishX, this.level.fallY, this.slowMotion ? 0.35 : 1);
    }

    this.particles = updateParticles(this.particles, dt);
  }

  private checkEndConditions(): void {
    const cost = this.bridge.calculateCost();
    const underBudget = cost <= this.level.budget;

    if (this.car.state === 'finished') {
      if (underBudget) {
        this.result = 'success';
        this.resultMessage = `Success! Bridge held — cost $${cost.toFixed(0)} / $${this.level.budget}.`;
      } else {
        this.result = 'partial';
        this.resultMessage = `Bridge works, but over budget ($${cost.toFixed(0)} / $${this.level.budget}).`;
      }
      this.callbacks.onResult?.(this.result, this.resultMessage);
      this.notify();
    } else if (this.car.state === 'fallen' || this.car.state === 'stuck') {
      this.result = 'failed';
      const failExplain = this.getFailureExplanation();
      this.resultMessage = failExplain || 'The car did not make it across.';
      this.callbacks.onResult?.(this.result, this.resultMessage);
      this.notify();
    }
  }

  private render(): void {
    const ctx = this.canvas.getContext('2d');
    if (!ctx) return;

    const floating = this.mode === 'build' ? this.bridge.getDisconnectedComponents() : [];
    let hoverInfo: HoverInfo | null = null;
    if (this.input?.hoveredMember) {
      hoverInfo = {
        member: this.input.hoveredMember,
        screenX: this.input.mouseScreen.x,
        screenY: this.input.mouseScreen.y,
      };
    }

    this.renderer.render(
      ctx,
      this.level,
      this.bridge,
      this.car,
      this.mode,
      this.particles,
      hoverInfo,
      floating,
      this.input?.getPreviewLine() ?? null,
      this.paused
    );
  }

  private notify(): void {
    this.callbacks.onStateChange?.(this);
  }

  handleResize(): void {
    this.renderer.resize(this.canvas, this.level);
  }
}

export { LEVEL };
