import { useRef, useState } from "react";
import { TerminalButton } from "@/components/ui/TerminalTabs";
import { GameOverlay, GameShell, ScoreLine } from "@/features/playground/components/GameShell";
import { COLS, newSnake, ROWS, type Dir, type Mode } from "@/features/playground/snake-logic";
import { createSnakeModel } from "@/features/playground/models/snake";
import { useGameCanvas, useGameSession } from "@/features/playground/game-session";
import type { SnakeState } from "@/features/playground/snake-logic";

const CELL = 15;
const W = COLS * CELL,
  H = ROWS * CELL;
const TICK_MS = 110;

const KEY_DIRS: Record<string, Dir> = {
  ArrowUp: "U",
  ArrowDown: "D",
  ArrowLeft: "L",
  ArrowRight: "R",
  w: "U",
  s: "D",
  a: "L",
  d: "R",
};

export function SnakeGame() {
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const [mode, setMode] = useState<Mode>("walls");
  const model = useRef(createSnakeModel("walls")).current;
  const session = useGameSession(model, {
    driver: "tick",
    tickMs: TICK_MS,
    draw: (state) => draw(state),
  });
  const { phase, hud, start, dispatch } = session;
  const { canvasRef, accentRef } = useGameCanvas({
    aspect: H / W,
    draw: () => draw(session.state),
  });

  function draw(state: SnakeState) {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { snake, food } = state;
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = `rgb(${accentRef.current})`;
    ctx.fillRect(food.x * CELL + 2, food.y * CELL + 2, CELL - 4, CELL - 4);
    snake.forEach((point, index) => {
      const alpha = index === 0 ? 1 : Math.max(0.18, 0.82 - index * 0.032);
      ctx.fillStyle = index === 0 ? "#fff" : `rgb(${accentRef.current} / ${alpha})`;
      ctx.fillRect(point.x * CELL + 1, point.y * CELL + 1, CELL - 2, CELL - 2);
    });
  }

  function play(nextMode: Mode) {
    setMode(nextMode);
    start(() => newSnake(nextMode));
    canvasRef.current?.focus();
  }

  function onKey(e: React.KeyboardEvent) {
    const dir = KEY_DIRS[e.key];
    if (!dir) return;
    e.preventDefault();
    dispatch(dir);
  }

  function onTouchStart(e: React.TouchEvent) {
    e.preventDefault();
    touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }

  function onTouchEnd(e: React.TouchEvent) {
    e.preventDefault();
    const touch = touchStart.current;
    if (!touch) return;
    touchStart.current = null;
    const dx = e.changedTouches[0].clientX - touch.x;
    const dy = e.changedTouches[0].clientY - touch.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 12) return;
    const dir: Dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "R" : "L") : dy > 0 ? "D" : "U";
    dispatch(dir);
  }

  const ModeBtn = ({ m, label }: { m: Mode; label: string }) => (
    <TerminalButton onClick={() => play(m)} selected={mode === m && phase !== "idle"}>
      {label}
    </TerminalButton>
  );

  return (
    <div className="flex flex-col items-center gap-3">
      <GameShell
        phase={phase}
        overlay={
          <GameOverlay phase={phase} title="SNAKE" score={hud.score} hint="arrow keys or wasd">
            <div className="flex flex-col items-center gap-3">
              <p className="mono text-[11px] text-fg-3">
                {phase === "over" ? "play again:" : "choose border mode:"}
              </p>
              <div className="flex gap-2">
                <ModeBtn m="walls" label="WALLS" />
                <ModeBtn m="wrap" label="WRAP" />
              </div>
            </div>
          </GameOverlay>
        }
      >
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          tabIndex={0}
          onKeyDown={onKey}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          className="block cursor-pointer border border-[rgba(255,255,255,0.06)] outline-none focus:border-accent/[0.25]"
          style={{ touchAction: "none" }}
        />
      </GameShell>
      <ScoreLine phase={phase} score={hud.score} />
    </div>
  );
}
