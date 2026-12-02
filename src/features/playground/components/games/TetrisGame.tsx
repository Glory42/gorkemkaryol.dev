import { useRef } from "react";
import { sectionAccentRgb } from "@/lib/sections";
import { GameOverlay, GameShell } from "@/features/playground/components/GameShell";
import { BOARD_H as BH, BOARD_W as BW, fits } from "@/features/playground/tetris-logic";
import {
  createTetrisModel,
  tetrisPalette,
  type TetrisAction,
  type TetrisState,
} from "@/features/playground/models/tetris";
import { useGameCanvas, useGameSession } from "@/features/playground/game-session";

const CELL = 22;
const W = BW * CELL,
  H = BH * CELL;
const NCELL = 18,
  NW = 4 * NCELL,
  NH = 4 * NCELL;

export function TetrisGame() {
  const nextRef = useRef<HTMLCanvasElement>(null);
  const model = useRef(createTetrisModel(tetrisPalette(sectionAccentRgb("playground")))).current;
  const session = useGameSession(model, {
    driver: "raf",
    draw: (state) => draw(state),
  });
  const { phase, hud, playing, start, dispatch } = session;
  const { canvasRef, accentRef } = useGameCanvas({
    aspect: H / W,
    draw: () => draw(session.state),
  });

  function drawNext(state: TetrisState) {
    const ctx = nextRef.current?.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, NW, NH);
    const piece = state.next;
    const ox = Math.floor((4 - piece.shape[0].length) / 2);
    const oy = Math.floor((4 - piece.shape.length) / 2);
    piece.shape.forEach((row, y) =>
      row.forEach((value, x) => {
        if (!value) return;
        ctx.fillStyle = piece.color;
        ctx.fillRect((ox + x) * NCELL + 1, (oy + y) * NCELL + 1, NCELL - 2, NCELL - 2);
        ctx.fillStyle = "rgba(255,255,255,0.12)";
        ctx.fillRect((ox + x) * NCELL + 1, (oy + y) * NCELL + 1, NCELL - 2, 3);
      }),
    );
  }

  function draw(state: TetrisState) {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { board, cur } = state;
    const accent = accentRef.current;
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(255,255,255,0.025)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= BW; x++) {
      ctx.beginPath();
      ctx.moveTo(x * CELL, 0);
      ctx.lineTo(x * CELL, H);
      ctx.stroke();
    }
    for (let y = 0; y <= BH; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * CELL);
      ctx.lineTo(W, y * CELL);
      ctx.stroke();
    }
    board.forEach((row, y) =>
      row.forEach((cell, x) => {
        if (!cell) return;
        ctx.fillStyle = cell;
        ctx.fillRect(x * CELL + 1, y * CELL + 1, CELL - 2, CELL - 2);
        ctx.fillStyle = "rgba(255,255,255,0.12)";
        ctx.fillRect(x * CELL + 1, y * CELL + 1, CELL - 2, 3);
      }),
    );
    if (cur) {
      let ghostY = cur.y;
      while (fits(board, cur.shape, cur.x, ghostY + 1)) ghostY += 1;
      cur.shape.forEach((row, dy) =>
        row.forEach((value, dx) => {
          if (!value) return;
          if (ghostY !== cur.y) {
            ctx.fillStyle = `rgb(${accent} / 0.12)`;
            ctx.fillRect((cur.x + dx) * CELL + 1, (ghostY + dy) * CELL + 1, CELL - 2, CELL - 2);
          }
          ctx.fillStyle = cur.color;
          ctx.fillRect((cur.x + dx) * CELL + 1, (cur.y + dy) * CELL + 1, CELL - 2, CELL - 2);
          ctx.fillStyle = "rgba(255,255,255,0.15)";
          ctx.fillRect((cur.x + dx) * CELL + 1, (cur.y + dy) * CELL + 1, CELL - 2, 3);
        }),
      );
    }
    drawNext(state);
  }

  function play() {
    start();
    canvasRef.current?.focus();
  }

  function act(action: TetrisAction) {
    dispatch(action);
  }

  const moveLeft = () => act("left");
  const moveRight = () => act("right");
  const rotatePiece = () => act("rotate");
  const softDrop = () => act("softDrop");
  const hardDrop = () => act("hardDrop");

  function onKey(e: React.KeyboardEvent) {
    if (!playing) {
      if (e.key === " " || e.key === "Enter") play();
      return;
    }
    if (["ArrowLeft", "ArrowRight", "ArrowDown", "ArrowUp", " "].includes(e.key))
      e.preventDefault();
    if (e.key === "ArrowLeft") moveLeft();
    else if (e.key === "ArrowRight") moveRight();
    else if (e.key === "ArrowDown") softDrop();
    else if (e.key === "ArrowUp" || e.key === "x" || e.key === "X") rotatePiece();
    else if (e.key === " ") hardDrop();
  }

  function tb(action: () => void) {
    return {
      "data-sound": "none",
      onTouchStart: (e: React.TouchEvent) => {
        e.preventDefault();
        action();
      },
      onMouseDown: action,
    };
  }

  return (
    <div className="flex items-start gap-4">
      <div className="flex flex-col" style={{ width: W }}>
        <GameShell
          phase={phase}
          overlay={
            <GameOverlay
              phase={phase}
              title="TETRIS"
              score={hud.score}
              hint={
                <>
                  ← → move · ↑ rotate · ↓ drop
                  <br />
                  space hard drop
                </>
              }
              onStart={play}
            >
              {phase === "over" && (
                <p className="mono text-[11px] text-fg-4">
                  level {hud.level} · {hud.lines} lines
                </p>
              )}
            </GameOverlay>
          }
        >
          <canvas
            ref={canvasRef}
            width={W}
            height={H}
            tabIndex={0}
            onKeyDown={onKey}
            className="block cursor-pointer outline-none"
          />
        </GameShell>

        {phase === "playing" && (
          <div className="mt-2 grid grid-cols-4 gap-1.5">
            {(
              [
                ["←", moveLeft],
                ["↺", rotatePiece],
                ["→", moveRight],
                ["↓↓", hardDrop],
              ] as [string, () => void][]
            ).map(([label, action]) => (
              <button
                key={label}
                {...tb(action)}
                className="mono select-none border border-accent/[0.25] py-3 text-[13px] text-accent/[0.6] active:border-accent active:text-accent"
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {phase === "playing" && (
        <div className="flex flex-col gap-5 pt-1">
          <div>
            <p className="mono mb-2 text-[11px] tracking-[0.18em] text-accent/[0.6]">NEXT</p>
            <canvas
              ref={nextRef}
              width={NW}
              height={NH}
              className="border border-[rgba(255,255,255,0.05)]"
            />
          </div>
          <div className="flex flex-col gap-3">
            {(
              [
                ["SCORE", hud.score],
                ["LEVEL", hud.level],
                ["LINES", hud.lines],
              ] as [string, number][]
            ).map(([label, value]) => (
              <div key={label}>
                <p className="mono text-[7px] tracking-[0.18em] text-fg-4">{label}</p>
                <p className="mono text-[13px] text-accent/[0.65]">{value}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
