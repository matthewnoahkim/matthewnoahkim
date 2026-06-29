'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useImmersiveNav } from '@/app/(site)/ImmersiveNavContext';
import { Game, type BuildTool, type GameMode, type ResultState } from '@/game/bridge-simulator/game/Game';
import type { MaterialType } from '@/game/bridge-simulator/bridge/Material';
import '@/game/bridge-simulator/styles.css';

export default function BridgeSimulatorGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<Game | null>(null);
  const [, tick] = useState(0);
  const refresh = useCallback(() => tick((n) => n + 1), []);

  const [mode, setMode] = useState<GameMode>('build');
  const [tool, setTool] = useState<BuildTool>('draw');
  const [material, setMaterial] = useState<MaterialType>('beam');
  const [cost, setCost] = useState(0);
  const [budget, setBudget] = useState(0);
  const [result, setResult] = useState<ResultState>('none');
  const [resultMessage, setResultMessage] = useState('');
  const [paused, setPaused] = useState(false);
  const [slowMotion, setSlowMotion] = useState(false);
  const [warnings, setWarnings] = useState<string[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const game = new Game(canvas, {
      onStateChange: (g) => {
        setMode(g.mode);
        setTool(g.tool);
        setMaterial(g.material);
        setCost(g.getCost());
        setBudget(g.level.budget);
        setResult(g.result);
        setResultMessage(g.resultMessage);
        setPaused(g.paused);
        setSlowMotion(g.slowMotion);
        setWarnings(g.validateBeforeSimulate().warnings);
        refresh();
      },
      onResult: (r, msg) => {
        setResult(r);
        setResultMessage(msg);
      },
    });

    gameRef.current = game;
    game.init();

    const onResize = () => game.handleResize();
    window.addEventListener('resize', onResize);
    // Canvas may have zero size on first paint — resize again after layout
    requestAnimationFrame(() => game.handleResize());

    return () => {
      window.removeEventListener('resize', onResize);
      game.destroy();
      gameRef.current = null;
    };
  }, [refresh]);

  const g = gameRef.current;
  const isSimulating = mode === 'simulation';
  const immersiveNav = useImmersiveNav();

  return (
    <div className="bsg-root bsg-root--fullscreen">
      <div className="bsg-layout">
        <div className="bsg-toolbar">
          {immersiveNav && (
            <button
              type="button"
              className="bsg-nav-toggle"
              onClick={immersiveNav.toggleSidebar}
              aria-label={immersiveNav.sidebarOpen ? 'Close navigation' : 'Open navigation'}
            >
              {immersiveNav.sidebarOpen ? '‹' : '›'}
            </button>
          )}
          <div className="bsg-toolbar-group">
            <button
              type="button"
              className={`bsg-btn ${tool === 'draw' ? 'active' : ''}`}
              disabled={isSimulating}
              onClick={() => {
                g?.setTool('draw');
                refresh();
              }}
            >
              Draw
            </button>
            <button
              type="button"
              className={`bsg-btn ${tool === 'delete' ? 'active' : ''}`}
              disabled={isSimulating}
              onClick={() => {
                g?.setTool('delete');
                refresh();
              }}
            >
              Delete
            </button>
          </div>

          <div className="bsg-toolbar-group">
            {(['road', 'beam', 'cable'] as MaterialType[]).map((m) => (
              <button
                key={m}
                type="button"
                className={`bsg-btn ${material === m ? 'active' : ''}`}
                disabled={isSimulating}
                onClick={() => {
                  g?.setMaterial(m);
                  refresh();
                }}
              >
                {m.charAt(0).toUpperCase() + m.slice(1)}
              </button>
            ))}
          </div>

          <div className="bsg-toolbar-group">
            <button
              type="button"
              className="bsg-btn"
              disabled={isSimulating}
              onClick={() => {
                g?.undo();
                refresh();
              }}
            >
              Undo
            </button>
            <button
              type="button"
              className="bsg-btn"
              disabled={isSimulating}
              onClick={() => {
                g?.clearBridge();
                refresh();
              }}
            >
              Clear
            </button>
          </div>

          <div className="bsg-toolbar-group">
            {!isSimulating ? (
              <button
                type="button"
                className="bsg-btn primary"
                onClick={() => {
                  g?.startSimulation();
                  refresh();
                }}
              >
                Simulate
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="bsg-btn"
                  onClick={() => {
                    g?.togglePause();
                    refresh();
                  }}
                >
                  {paused ? 'Resume' : 'Pause'}
                </button>
                <button
                  type="button"
                  className="bsg-btn"
                  onClick={() => {
                    g?.toggleSlowMotion();
                    refresh();
                  }}
                >
                  {slowMotion ? 'Normal Speed' : 'Slow Motion'}
                </button>
                <button
                  type="button"
                  className="bsg-btn danger"
                  onClick={() => {
                    g?.resetSimulation();
                    refresh();
                  }}
                >
                  Reset
                </button>
              </>
            )}
          </div>
        </div>

        <div className="bsg-canvas-wrap">
          <canvas ref={canvasRef} />
        </div>

        {warnings.length > 0 && mode === 'build' && (
          <div className="bsg-warnings">{warnings.join(' · ')}</div>
        )}

        <div className="bsg-status">
          <span>
            Cost:{' '}
            <strong className={cost > budget ? 'over-budget' : 'under-budget'}>${cost.toFixed(0)}</strong>
            {' / '}${budget}
          </span>
          <span>
            Mode: <strong>{mode === 'build' ? 'Build' : 'Simulation'}</strong>
          </span>
          {isSimulating && (
            <span className="bsg-legend-inline">
              <span className="bsg-swatch tension" /> Tension
              <span className="bsg-swatch compression" /> Compression
              <span className="bsg-swatch failure" /> Near failure
            </span>
          )}
        </div>

        {result !== 'none' && resultMessage && (
          <div className={`bsg-result ${result}`}>{resultMessage}</div>
        )}
      </div>
    </div>
  );
}
