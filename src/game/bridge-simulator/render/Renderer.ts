import { Bridge } from '../bridge/Bridge';
import { getMaterial, type MaterialType } from '../bridge/Material';
import { Car } from '../entities/Car';
import { Member } from '../physics/Member';
import { Node } from '../physics/Node';
import type { LevelDef } from '../game/Level';
import type { Particle } from './Particles';
import type { GameMode } from '../game/Game';

export interface HoverInfo {
  member: Member;
  screenX: number;
  screenY: number;
}

export class Renderer {
  private scale = 1;
  private offsetX = 0;
  private offsetY = 0;
  private cssWidth = 1;
  private cssHeight = 1;

  /**
   * Sync viewport letterboxing from the canvas element's current on-screen size.
   * Must run before render and before converting pointer coordinates.
   */
  syncViewport(canvas: HTMLCanvasElement, level: LevelDef): void {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const dpr = window.devicePixelRatio || 1;
    const bitmapW = Math.round(rect.width * dpr);
    const bitmapH = Math.round(rect.height * dpr);
    if (canvas.width !== bitmapW || canvas.height !== bitmapH) {
      canvas.width = bitmapW;
      canvas.height = bitmapH;
    }

    this.cssWidth = rect.width;
    this.cssHeight = rect.height;

    const scaleX = rect.width / level.width;
    const scaleY = rect.height / level.height;
    this.scale = Math.min(scaleX, scaleY);
    this.offsetX = (rect.width - level.width * this.scale) / 2;
    this.offsetY = (rect.height - level.height * this.scale) / 2;
  }

  resize(canvas: HTMLCanvasElement, level: LevelDef): void {
    this.syncViewport(canvas, level);
  }

  /** Browser client coordinates → canvas CSS pixels → world coordinates. */
  clientToWorld(
    canvas: HTMLCanvasElement,
    level: LevelDef,
    clientX: number,
    clientY: number
  ): { world: { x: number; y: number }; screen: { x: number; y: number } } {
    this.syncViewport(canvas, level);
    const rect = canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    return {
      screen: { x: sx, y: sy },
      world: {
        x: (sx - this.offsetX) / this.scale,
        y: (sy - this.offsetY) / this.scale,
      },
    };
  }

  worldToScreen(x: number, y: number): { x: number; y: number } {
    return {
      x: this.offsetX + x * this.scale,
      y: this.offsetY + y * this.scale,
    };
  }

  /** @deprecated use clientToWorld — kept for internal use after sync */
  screenToWorld(sx: number, sy: number): { x: number; y: number } {
    return {
      x: (sx - this.offsetX) / this.scale,
      y: (sy - this.offsetY) / this.scale,
    };
  }

  getScale(): number {
    return this.scale;
  }

  getCssSize(): { width: number; height: number } {
    return { width: this.cssWidth, height: this.cssHeight };
  }

  render(
    ctx: CanvasRenderingContext2D,
    level: LevelDef,
    bridge: Bridge,
    car: Car,
    mode: GameMode,
    particles: Particle[],
    hoverInfo: HoverInfo | null,
    floatingComponents: Node[][],
    previewLine: { from: Node; toX: number; toY: number; material: MaterialType; valid: boolean } | null,
    paused: boolean,
    mouseWorld: { x: number; y: number } | null
  ): void {
    const canvas = ctx.canvas;
    this.syncViewport(canvas, level);

    const dpr = window.devicePixelRatio || 1;
    const w = this.cssWidth;
    const h = this.cssHeight;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = '#f5f5f0';
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(this.offsetX, this.offsetY);
    ctx.scale(this.scale, this.scale);

    this.drawGrid(ctx, level, mode);
    this.drawWater(ctx, level);
    this.drawTerrain(ctx, level);
    this.drawAnchorZones(ctx, level, mode);
    this.drawGroundLine(ctx, level);
    this.drawBridge(ctx, bridge, mode);
    this.drawFloatingHighlight(ctx, floatingComponents);
    this.drawPreviewLine(ctx, previewLine, mode);
    this.drawSnapCursor(ctx, mouseWorld, mode);
    this.drawCar(ctx, car);
    this.drawParticles(ctx, particles);
    this.drawAnchorNodes(ctx, bridge, mode);
    this.drawGridJunctions(ctx, bridge, level, mode);

    if (paused && mode === 'simulation') {
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.fillRect(0, 0, level.width, level.height);
      ctx.fillStyle = '#000';
      ctx.font = 'bold 24px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PAUSED', level.width / 2, level.height / 2);
    }

    ctx.restore();

    if (hoverInfo) {
      this.drawHoverTooltip(ctx, hoverInfo, mode);
    }
  }

  private drawGrid(ctx: CanvasRenderingContext2D, level: LevelDef, mode: GameMode): void {
    const { buildBounds, gridSize } = level;
    const alpha = mode === 'build' ? 0.08 : 0.05;
    ctx.strokeStyle = `rgba(0, 0, 0, ${alpha})`;
    ctx.lineWidth = 1 / this.scale;
    for (let x = buildBounds.x; x <= buildBounds.x + buildBounds.width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, buildBounds.y);
      ctx.lineTo(x, buildBounds.y + buildBounds.height);
      ctx.stroke();
    }
    for (let y = buildBounds.y; y <= buildBounds.y + buildBounds.height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(buildBounds.x, y);
      ctx.lineTo(buildBounds.x + buildBounds.width, y);
      ctx.stroke();
    }
    if (mode === 'build') {
      ctx.strokeStyle = 'rgba(26, 115, 232, 0.25)';
      ctx.strokeRect(buildBounds.x, buildBounds.y, buildBounds.width, buildBounds.height);
    }
  }

  private drawWater(ctx: CanvasRenderingContext2D, level: LevelDef): void {
    ctx.fillStyle = 'rgba(26, 115, 232, 0.12)';
    ctx.fillRect(0, level.waterY, level.width, level.height - level.waterY);
  }

  private drawTerrain(ctx: CanvasRenderingContext2D, level: LevelDef): void {
    for (const poly of level.terrain) {
      ctx.fillStyle = poly.color;
      ctx.beginPath();
      poly.points.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#3a3028';
      ctx.lineWidth = 2 / this.scale;
      ctx.stroke();
    }
  }

  private drawGroundLine(ctx: CanvasRenderingContext2D, level: LevelDef): void {
    ctx.strokeStyle = '#5d4037';
    ctx.lineWidth = 2 / this.scale;
    ctx.beginPath();
    ctx.moveTo(0, level.startY);
    ctx.lineTo(level.width, level.startY);
    ctx.stroke();
  }

  private drawAnchorZones(ctx: CanvasRenderingContext2D, level: LevelDef, mode: GameMode): void {
    const fontSize = Math.max(11, 14 / this.scale);

    for (const zone of level.anchorZones) {
      const isStart = zone.label === 'start';
      ctx.fillStyle = isStart ? 'rgba(46, 125, 50, 0.14)' : 'rgba(230, 81, 0, 0.14)';
      ctx.fillRect(zone.x, zone.y, zone.width, zone.height);
      ctx.strokeStyle = isStart ? 'rgba(46, 125, 50, 0.45)' : 'rgba(230, 81, 0, 0.45)';
      ctx.lineWidth = 2 / this.scale;
      ctx.strokeRect(zone.x, zone.y, zone.width, zone.height);

      if (mode === 'build') {
        ctx.fillStyle = isStart ? '#2e7d32' : '#e65100';
        ctx.font = `bold ${fontSize}px sans-serif`;
        ctx.textAlign = 'center';
        const label = isStart ? 'START' : 'FINISH';
        ctx.fillText(label, zone.x + zone.width / 2, zone.y - 8 / this.scale);
      }
    }
  }

  /** Interpolate between two hex colors. t in [0, 1]. */
  private lerpColor(a: string, b: string, t: number): string {
    const parse = (hex: string) => {
      const n = parseInt(hex.slice(1), 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255] as const;
    };
    const [ar, ag, ab] = parse(a);
    const [br, bg, bb] = parse(b);
    const r = Math.round(ar + (br - ar) * t);
    const g = Math.round(ag + (bg - ag) * t);
    const bl = Math.round(ab + (bb - ab) * t);
    return `rgb(${r}, ${g}, ${bl})`;
  }

  /**
   * Stress colors during simulation:
   * gray (low) → blue (tension) or orange (compression) → red (near failure)
   */
  private getMemberColor(member: Member, mode: GameMode): { color: string; width: number } {
    const mat = getMaterial(member.material);
    const baseWidth = mat.lineWidth / this.scale;

    if (member.broken) {
      return { color: '#999', width: 1 / this.scale };
    }

    if (mode !== 'simulation') {
      return { color: mat.color, width: baseWidth };
    }

    member.updateDisplayStress();

    // Amplify for visibility — real strain is small but should read clearly on screen
    const ratio = Math.min(1, member.stressRatio * 3);
    let color: string;

    if (ratio >= 0.9) {
      color = '#d32f2f';
    } else if (member.isInTension) {
      color = this.lerpColor('#bdbdbd', '#1565c0', ratio);
    } else if (member.strain < -0.001) {
      color = this.lerpColor('#bdbdbd', '#e65100', ratio);
    } else {
      color = '#bdbdbd';
    }

    const width = (mat.lineWidth * (1 + ratio * 2.5)) / this.scale;
    return { color, width: Math.max(baseWidth, width) };
  }

  private drawBridge(ctx: CanvasRenderingContext2D, bridge: Bridge, mode: GameMode): void {
    for (const member of bridge.members) {
      const { color, width } = this.getMemberColor(member, mode);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(member.nodeA.position.x, member.nodeA.position.y);
      ctx.lineTo(member.nodeB.position.x, member.nodeB.position.y);
      ctx.stroke();

      // Road deck marking in build mode only
      if (member.material === 'road' && !member.broken && mode === 'build') {
        ctx.strokeStyle = '#444';
        ctx.lineWidth = (width + 1) / this.scale;
        ctx.setLineDash([6 / this.scale, 4 / this.scale]);
        ctx.beginPath();
        ctx.moveTo(member.nodeA.position.x, member.nodeA.position.y);
        ctx.lineTo(member.nodeB.position.x, member.nodeB.position.y);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
  }

  private drawAnchorNodes(ctx: CanvasRenderingContext2D, bridge: Bridge, mode: GameMode): void {
    if (mode !== 'build') return;
    for (const node of bridge.nodes) {
      if (!node.isAnchor) continue;
      ctx.fillStyle = 'rgba(249, 168, 37, 0.55)';
      ctx.beginPath();
      ctx.arc(node.position.x, node.position.y, 3 / this.scale, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /** Small dots at grid junctions where members meet (build mode). */
  private drawGridJunctions(
    ctx: CanvasRenderingContext2D,
    bridge: Bridge,
    level: LevelDef,
    mode: GameMode
  ): void {
    if (mode !== 'build') return;
    for (const node of bridge.nodes) {
      if (node.isAnchor) continue;
      ctx.fillStyle = '#666';
      ctx.beginPath();
      ctx.arc(node.position.x, node.position.y, 3 / this.scale, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawFloatingHighlight(ctx: CanvasRenderingContext2D, components: Node[][]): void {
    ctx.strokeStyle = 'rgba(255, 80, 80, 0.6)';
    ctx.lineWidth = 2 / this.scale;
    ctx.setLineDash([8 / this.scale, 4 / this.scale]);
    for (const comp of components) {
      for (const node of comp) {
        ctx.beginPath();
        ctx.arc(node.position.x, node.position.y, 12 / this.scale, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.setLineDash([]);
  }

  private drawPreviewLine(
    ctx: CanvasRenderingContext2D,
    preview: { from: Node; toX: number; toY: number; material: MaterialType; valid: boolean } | null,
    mode: GameMode
  ): void {
    if (!preview || mode !== 'build') return;
    ctx.strokeStyle = preview.valid ? 'rgba(26, 115, 232, 0.7)' : 'rgba(198, 40, 40, 0.7)';
    ctx.lineWidth = 2 / this.scale;
    ctx.setLineDash([6 / this.scale, 4 / this.scale]);
    ctx.beginPath();
    ctx.moveTo(preview.from.position.x, preview.from.position.y);
    ctx.lineTo(preview.toX, preview.toY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Endpoint marker — shows exactly where the member will attach
    ctx.fillStyle = preview.valid ? 'rgba(26, 115, 232, 0.85)' : 'rgba(198, 40, 40, 0.85)';
    ctx.beginPath();
    ctx.arc(preview.toX, preview.toY, 5 / this.scale, 0, Math.PI * 2);
    ctx.fill();
  }

  /** Raw cursor position in world space (build mode). */
  private drawSnapCursor(
    ctx: CanvasRenderingContext2D,
    mouseWorld: { x: number; y: number } | null,
    mode: GameMode
  ): void {
    if (!mouseWorld || mode !== 'build') return;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.beginPath();
    ctx.arc(mouseWorld.x, mouseWorld.y, 4 / this.scale, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawCar(ctx: CanvasRenderingContext2D, car: Car): void {
    const wheels = car.getWheelPositions();
    ctx.fillStyle = '#37474f';
    ctx.fillRect(
      car.position.x - car.bodyWidth / 2,
      car.position.y - car.bodyHeight,
      car.bodyWidth,
      car.bodyHeight
    );
    ctx.fillStyle = '#78909c';
    ctx.fillRect(car.position.x - 8, car.position.y - car.bodyHeight - 6, 16, 6);

    for (let i = 0; i < 2; i++) {
      const w = wheels[i];
      ctx.save();
      ctx.translate(w.x, w.y);
      ctx.rotate(car.wheelAngle);
      ctx.fillStyle = '#212121';
      ctx.beginPath();
      ctx.arc(0, 0, car.wheelRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#616161';
      ctx.lineWidth = 2 / this.scale;
      ctx.beginPath();
      ctx.moveTo(-car.wheelRadius + 2, 0);
      ctx.lineTo(car.wheelRadius - 2, 0);
      ctx.stroke();
      ctx.restore();
    }
  }

  private drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]): void {
    for (const p of particles) {
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3 / this.scale, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  private drawHoverTooltip(ctx: CanvasRenderingContext2D, hover: HoverInfo, mode: GameMode): void {
    const mat = getMaterial(hover.member.material);
    const lines = [`${mat.name} · ${Math.round(hover.member.restLength)}px`];
    if (mode === 'simulation') {
      const modeStr = hover.member.isInTension ? 'Tension' : 'Compression';
      lines.push(`${modeStr}: ${Math.round(hover.member.stressRatio * 100)}%`);
    }

    ctx.font = '12px sans-serif';
    const padding = 8;
    const lineHeight = 16;
    const width = Math.max(...lines.map((l) => ctx.measureText(l).width)) + padding * 2;
    const height = lines.length * lineHeight + padding;

    let tx = hover.screenX + 12;
    let ty = hover.screenY - height - 8;
    if (tx + width > ctx.canvas.width) tx = hover.screenX - width - 12;

    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.strokeStyle = '#dadce0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(tx, ty, width, height, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#000';
    ctx.textAlign = 'left';
    lines.forEach((line, i) => {
      ctx.fillText(line, tx + padding, ty + padding + 12 + i * lineHeight);
    });
  }
}
