import { Bridge, resetBridgeIds } from '../bridge/Bridge';
import type { MaterialType } from '../bridge/Material';
import { Car, type CarState } from '../entities/Car';
import { LEVEL, type LevelDef, generateAnchorPoints } from './Level';
import { PhysicsEngine, updateNodeMasses } from '../physics/PhysicsEngine';
import { Renderer, type HoverInfo } from '../render/Renderer';
import { InputController } from '../input/InputController';
import { spawnBreakParticles, updateParticles, type Particle } from '../render/Particles';
import { getMaterial } from '../bridge/Material';
import { Node } from '../physics/Node';
import { Member } from '../physics/Member';

export type GameMode = 'build' | 'simulation';
export type BuildTool = 'draw' | 'delete';

export type ResultState = 'none' | 'success' | 'failed';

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
  private resizeObserver: ResizeObserver | null = null;

  constructor(
    private canvas: HTMLCanvasElement,
    private callbacks: GameCallbacks = {}
  ) {
    resetBridgeIds();
    this.level = LEVEL;
    this.bridge = new Bridge();
    this.car = new Car(this.level.startX, this.level.startY);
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
          this.bridge.deleteMember(member);
          this.undoStack.push({ type: 'removeMember', member });
          updateNodeMasses(this.bridge.nodes, this.bridge.members);
          this.notify();
        },
        onPruneNodes: () => {
          this.bridge.pruneOrphanNodes();
          updateNodeMasses(this.bridge.nodes, this.bridge.members);
          this.notify();
        },
      }
    );

    const resizeObserver = new ResizeObserver(() => this.handleResize());
    resizeObserver.observe(this.canvas);
    this.resizeObserver = resizeObserver;

    this.lastTime = performance.now();
    this.loop();
  }

  private setupAnchors(): void {
    this.physics.gravity = this.level.gravity;
    this.anchorNodes = [];
    for (const a of generateAnchorPoints(this.level)) {
      const node = this.bridge.addNode(a.x, a.y, { fixed: true, isAnchor: true });
      this.anchorNodes.push(node);
    }
    this.car.mass = this.level.carMass;
    this.storeInitialPositions();
  }

  resetLevel(): void {
    this.bridge = new Bridge();
    this.setupAnchors();
    this.car = new Car(this.level.startX, this.level.startY);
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
    this.resizeObserver?.disconnect();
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
    this.bridge.clearAllUserContent();
    this.undoStack = [];
    updateNodeMasses(this.bridge.nodes, this.bridge.members);
    this.notify();
  }

  validateBeforeSimulate(): { ok: boolean; warnings: string[] } {
    const warnings: string[] = [];

    if (!this.bridge.hasRoadPath(this.level.startX, this.level.finishX)) {
      warnings.push('No continuous road path from start to finish.');
    }
    const floating = this.bridge.getDisconnectedComponents();
    if (floating.length > 0) {
      warnings.push(`${floating.length} disconnected structure(s) not anchored.`);
    }

    return { ok: warnings.length === 0, warnings };
  }

  startSimulation(): void {
    const validation = this.validateBeforeSimulate();
    if (!this.bridge.hasRoadPath(this.level.startX, this.level.finishX)) {
      this.result = 'failed';
      this.resultMessage = validation.warnings[0] ?? 'No road path from start to finish.';
      this.notify();
      return;
    }

    this.storeInitialPositions();
    this.bridge.resetSimulation(this.initialPositions);
    this.car.reset(this.level.startX, this.level.startY);
    this.car.mass = this.level.carMass;
    this.car.alignToSurface(this.bridge, this.level);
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
    this.car.reset(this.level.startX, this.level.startY);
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
      this.car.applyLoadsToRoad(this.bridge, this.level, this.physics.gravity, dt);

      const result = this.physics.step(
        this.bridge.nodes,
        this.bridge.members,
        this.physicsAccumulator,
        dt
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

      this.car.update(dt, this.level.finishX, this.level.fallY);
    }

    this.particles = updateParticles(this.particles, dt);
  }

  private checkEndConditions(): void {
    if (this.car.state === 'finished') {
      this.result = 'success';
      this.resultMessage = 'Success! The bridge held.';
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
      this.paused,
      this.mode === 'build' ? this.input?.mouseWorld ?? null : null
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
