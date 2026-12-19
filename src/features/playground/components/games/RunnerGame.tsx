import { useEffect, useRef } from "react";
import { LOST_PACKET_UNLOCK_SCORE, setEggEnabled } from "@/lib/easter-eggs";
import {
  FRAME_MS,
  GROUND_Y,
  H,
  PLAYER_H,
  PLAYER_W,
  PLAYER_X,
  runnerScore,
  W,
  type Obstacle,
  type RunnerState,
} from "@/features/playground/runner-logic";
import { createRunnerModel } from "@/features/playground/models/runner";
import { useGameCanvas, useGameSession } from "@/features/playground/game-session";

const HI_KEY = "lost-packet-hi";
const FONT = "11px 'JetBrains Mono', ui-monospace, monospace";
const JUMP_KEYS = new Set([" ", "ArrowUp", "w", "W"]);
const RESTART_DELAY_MS = 400;

function ownsKeys(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT", "BUTTON", "A"].includes(target.tagName)
  );
}

export function RunnerGame() {
  const model = useRef(createRunnerModel()).current;
  const session = useGameSession(model, {
    driver: "raf",
    fixedStepMs: FRAME_MS,
    highScoreKey: HI_KEY,
    draw: (state) => draw(state),
  });
  const { start, dispatch } = session;
  const best = session.best;
  const { canvasRef, accentRef } = useGameCanvas({
    responsive: true,
    aspect: H / W,
    draw: () => draw(session.state),
  });

  useEffect(() => {
    if (best >= LOST_PACKET_UNLOCK_SCORE) setEggEnabled("lost-packet", true);
  }, [best]);

  function draw(state: RunnerState) {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const dpr = canvas.width / W;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const accent = accentRef.current;
    const { distance, lift, obstacles } = state;
    const status = session.phase;

    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = "rgba(255,255,255,0.18)";
    for (let i = 0; i < 14; i++) {
      const x = W - ((i * 173 + distance * 0.12) % (W + 20));
      ctx.fillRect(x, 18 + ((i * 47) % 70), 1.5, 1.5);
    }

    ctx.fillStyle = "rgba(255,255,255,0.28)";
    ctx.fillRect(0, GROUND_Y, W, 1);
    ctx.fillStyle = "rgba(255,255,255,0.14)";
    for (let i = 0; i < 24; i++) {
      const x = W - ((i * 97 + distance) % (W + 20));
      ctx.fillRect(x, GROUND_Y + 4 + ((i * 7) % 12), 2 + (i % 3) * 2, 1);
    }

    obstacles.forEach((obstacle) => drawObstacle(ctx, obstacle, accent));
    drawPlayer(ctx, lift, accent, status === "playing");

    ctx.font = FONT;
    ctx.textBaseline = "top";
    ctx.textAlign = "right";
    const pad = (n: number) => String(n).padStart(5, "0");
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    ctx.fillText(`HI ${pad(session.best)}`, W - 72, 12);
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.fillText(pad(runnerScore(state)), W - 14, 12);

    if (status !== "playing") {
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const over = status === "over";
      ctx.fillStyle = over ? `rgb(${accent})` : "rgba(255,255,255,0.85)";
      ctx.font = `bold ${FONT}`;
      ctx.fillText(over ? "CONNECTION LOST" : "LOST PACKET", W / 2, 54);
      ctx.font = FONT;
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      ctx.fillText(over ? "space / tap to retry" : "space / tap to run", W / 2, 74);
    }
  }

  function drawPlayer(
    ctx: CanvasRenderingContext2D,
    lift: number,
    accent: string,
    playing: boolean,
  ) {
    const top = GROUND_Y - lift - PLAYER_H;
    const bodyH = PLAYER_H - 4;
    ctx.fillStyle = `rgb(${accent})`;
    ctx.fillRect(PLAYER_X, top, PLAYER_W, bodyH);
    const stride = lift === 0 && playing ? Math.floor(session.state.distance / 12) % 2 : -1;
    ctx.fillRect(PLAYER_X + 3, top + bodyH, 4, stride === 0 ? 4 : 2);
    ctx.fillRect(PLAYER_X + PLAYER_W - 7, top + bodyH, 4, stride === 1 ? 4 : 2);
    ctx.fillStyle = "#000";
    if (session.phase === "over") {
      ctx.fillRect(PLAYER_X + 10, top + 4, 5, 1.5);
      ctx.fillRect(PLAYER_X + 11.75, top + 2.25, 1.5, 5);
    } else {
      ctx.fillRect(PLAYER_X + 11, top + 4, 3, 3);
    }
  }

  function drawObstacle(ctx: CanvasRenderingContext2D, obstacle: Obstacle, accent: string) {
    const top = GROUND_Y - obstacle.lift - obstacle.h;
    if (obstacle.lift > 0) {
      ctx.fillStyle = `rgb(${accent} / 0.2)`;
      ctx.fillRect(obstacle.x + obstacle.w, top + obstacle.h / 2 - 0.5, 14, 1);
      ctx.strokeStyle = `rgb(${accent} / 0.9)`;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(obstacle.x + 0.75, top + 0.75, obstacle.w - 1.5, obstacle.h - 1.5);
      ctx.fillStyle = `rgb(${accent} / 0.9)`;
      ctx.fillRect(obstacle.x + 5, top + obstacle.h / 2 - 1, obstacle.w - 10, 2);
      return;
    }
    ctx.fillStyle = "rgba(255,255,255,0.78)";
    ctx.fillRect(obstacle.x, top, obstacle.w, obstacle.h);
    ctx.fillStyle = "#000";
    for (let y = top + 5; y < GROUND_Y - 2; y += 6) {
      ctx.fillRect(obstacle.x + 2, y, obstacle.w - 4, 1);
    }
    ctx.fillStyle = `rgb(${accent})`;
    ctx.fillRect(obstacle.x + obstacle.w - 5, top + 2, 2, 2);
  }

  function press() {
    if (session.playing) dispatch("jump");
    else if (performance.now() - session.endedAt >= RESTART_DELAY_MS) {
      start();
      canvasRef.current?.focus();
    }
  }

  function release() {
    if (session.playing) dispatch("release");
  }

  useEffect(() => {
    function onDown(e: KeyboardEvent) {
      if (!JUMP_KEYS.has(e.key) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (ownsKeys(e.target)) return;
      e.preventDefault();
      if (!e.repeat) press();
    }
    function onUp(e: KeyboardEvent) {
      if (JUMP_KEYS.has(e.key)) release();
    }
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
    };
  });

  return (
    <canvas
      ref={canvasRef}
      width={W}
      height={H}
      tabIndex={0}
      role="img"
      aria-label="Lost Packet, a small runner game. Press space or tap to jump."
      onPointerDown={(e) => {
        e.preventDefault();
        press();
      }}
      onPointerUp={release}
      onPointerCancel={release}
      className="block h-auto w-full cursor-pointer select-none border border-[rgba(255,255,255,0.06)] outline-none focus-visible:border-accent/[0.35]"
      style={{ touchAction: "none", aspectRatio: `${W} / ${H}` }}
    />
  );
}
