import { useRef } from "react";
import { GameOverlay, GameShell, ScoreLine } from "@/features/playground/components/GameShell";
import { BIRD_X, GAP, H, PIPE_W, W, type FlappyState } from "@/features/playground/flappy-logic";
import { createFlappyModel } from "@/features/playground/models/flappy";
import { useGameCanvas, useGameSession } from "@/features/playground/game-session";

export function FlappyGame() {
  const model = useRef(createFlappyModel()).current;
  const session = useGameSession(model, {
    driver: "raf",
    draw: (state) => draw(state),
  });
  const { phase, hud, playing, start, dispatch } = session;
  const { canvasRef, accentRef } = useGameCanvas({
    aspect: H / W,
    draw: () => draw(session.state),
  });

  function draw(state: FlappyState) {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const accent = accentRef.current;
    const { y, pipes, vy } = state;
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = `rgb(${accent} / 0.45)`;
    pipes.forEach((pipe) => {
      ctx.fillRect(pipe.x, 0, PIPE_W, pipe.topH);
      ctx.fillRect(pipe.x, pipe.topH + GAP, PIPE_W, H - pipe.topH - GAP);
      ctx.fillStyle = `rgb(${accent} / 0.65)`;
      ctx.fillRect(pipe.x - 3, pipe.topH - 10, PIPE_W + 6, 10);
      ctx.fillRect(pipe.x - 3, pipe.topH + GAP, PIPE_W + 6, 10);
      ctx.fillStyle = `rgb(${accent} / 0.45)`;
    });
    const tilt = Math.max(-0.45, Math.min(0.9, vy * 0.075));
    ctx.save();
    ctx.translate(BIRD_X, y);
    ctx.rotate(tilt);
    ctx.fillStyle = `rgb(${accent} / 0.65)`;
    ctx.beginPath();
    ctx.ellipse(-1, 5, 8, 4, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(246,193,119,0.95)";
    ctx.beginPath();
    ctx.moveTo(11, -1);
    ctx.lineTo(17, 1);
    ctx.lineTo(11, 3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#111";
    ctx.beginPath();
    ctx.arc(6, -3, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(7, -4, 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function play() {
    start();
    canvasRef.current?.focus();
  }

  function act() {
    if (playing) dispatch("flap");
    else play();
  }

  function onKey(e: React.KeyboardEvent) {
    if (e.key === " " || e.key === "ArrowUp") {
      e.preventDefault();
      act();
    }
  }

  function onTouch(e: React.TouchEvent) {
    e.preventDefault();
    act();
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <GameShell
        phase={phase}
        overlay={
          <GameOverlay
            phase={phase}
            title="FLAPPY BIRD"
            score={hud.score}
            hint="space or click to flap"
            onStart={play}
          />
        }
      >
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          tabIndex={0}
          onKeyDown={onKey}
          onClick={act}
          onTouchStart={onTouch}
          className="block cursor-pointer border border-[rgba(255,255,255,0.06)] outline-none focus:border-accent/[0.25]"
          style={{ touchAction: "none" }}
        />
      </GameShell>
      <ScoreLine phase={phase} score={hud.score} />
    </div>
  );
}
