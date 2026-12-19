import { useEffect, useRef, useState } from "react";
import { readAccentRgb } from "@/lib/accent";
import { MATRIX_EVENT } from "@/lib/easter-eggs";

const DURATION_MS = 4500;
const FONT_SIZE = 14;
const GLYPHS = "01<>/\\{}[]=+*#%@";

function MatrixCanvas({ onDone }: { onDone: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      doneRef.current();
      return;
    }

    const accent = readAccentRgb(canvas);
    let width = 0;
    let height = 0;
    let columns = 0;
    let drops: number[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      columns = Math.ceil(width / FONT_SIZE);
      drops = Array.from({ length: columns }, () => -Math.random() * height);
    };

    resize();
    window.addEventListener("resize", resize);

    let frame = 0;
    let last = 0;
    const started = performance.now();
    ctx.font = `${FONT_SIZE}px "JetBrains Mono", ui-monospace, monospace`;
    ctx.textBaseline = "top";

    const draw = (now: number) => {
      if (now - started >= DURATION_MS) {
        doneRef.current();
        return;
      }
      if (now - last >= 50) {
        last = now;
        ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = `rgb(${accent} / 0.78)`;
        for (let i = 0; i < columns; i += 1) {
          const char = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          ctx.fillText(char, i * FONT_SIZE, drops[i]);
          if (drops[i] > height && Math.random() > 0.975) drops[i] = 0;
          drops[i] += FONT_SIZE * 0.85;
        }
      }
      frame = requestAnimationFrame(draw);
    };

    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="matrix-rain-canvas pointer-events-none fixed inset-0 z-[80] h-full w-full bg-black/20"
    />
  );
}

export function MatrixRain() {
  const [run, setRun] = useState(0);

  useEffect(() => {
    const onTrigger = () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      setRun((value) => value + 1);
    };
    window.addEventListener(MATRIX_EVENT, onTrigger);
    return () => window.removeEventListener(MATRIX_EVENT, onTrigger);
  }, []);

  if (!run) return null;
  return <MatrixCanvas key={run} onDone={() => setRun(0)} />;
}
