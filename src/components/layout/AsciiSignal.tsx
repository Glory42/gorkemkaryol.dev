import { useEffect, useRef } from "react";
import { FOOTER_ART } from "@/lib/footer-art";

const RAW_LINES = FOOTER_ART.trimEnd().split("\n");
const FIRST_LINE = RAW_LINES.findIndex((line) => line.trim().length > 0);
const LINES = FIRST_LINE === -1 ? RAW_LINES : RAW_LINES.slice(FIRST_LINE);
const COLS = Math.max(...LINES.map((line) => line.length));
const ROWS = LINES.length;
const RAMP = " .:-=+*#%@";
const RADIUS = 150;

let sumX = 0;
let sumWeight = 0;
for (const line of LINES) {
  for (let x = 0; x < line.length; x += 1) {
    const level = RAMP.indexOf(line[x] ?? " ");
    if (level <= 0) continue;
    sumX += (x + 0.5) * level;
    sumWeight += level;
  }
}
const ART_CENTER = sumWeight > 0 ? sumX / sumWeight + 1.5 : COLS / 2;

export function AsciiSignal({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: -9999, y: -9999, active: false, until: 0 };
    let frame = 0;
    let last = 0;
    let width = 0;
    let height = 0;
    let accent = "168 85 247";
    let palette: string[] = [];

    const buildPalette = () => {
      const [r, g, b] = accent.split(/\s+/).map(Number);
      palette = RAMP.split("").map((_, index) => {
        if (index === 0) return "transparent";
        const alpha = 0.18 + (index / (RAMP.length - 1)) * 0.78;
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
      });
    };

    const readAccent = () => {
      accent =
        getComputedStyle(document.documentElement).getPropertyValue("--accent-rgb").trim() ||
        accent;
      buildPalette();
    };

    const draw = (now: number) => {
      if (!width || !height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      const cellW = width / COLS;
      const cellH = height / ROWS;
      ctx.font = `${Math.max(4, cellW * 1.05)}px "JetBrains Mono", ui-monospace, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const t = now * 0.001;
      const active = pointer.active || now < pointer.until;

      for (let y = 0; y < ROWS; y++) {
        const line = LINES[y];
        for (let x = 0; x < COLS; x++) {
          const char = line[x];
          const level = char ? RAMP.indexOf(char) : -1;
          if (!char || level <= 0) continue;
          const cx = (x + 0.5) * cellW + (width / 2 - ART_CENTER * cellW);
          const cy = (y + 0.5) * cellH;
          let ox = Math.sin(x * 0.14 + y * 0.6 + t * 0.35) * 0.25;
          let oy = Math.cos(x * 0.1 - y * 0.35 + t * 0.3) * 0.2;

          if (active) {
            const dx = cx - pointer.x;
            const dy = cy - pointer.y;
            const dist = Math.hypot(dx, dy);
            const influence = Math.max(0, 1 - dist / RADIUS);
            if (influence > 0) {
              const push = influence * 7;
              if (dist > 0.5) {
                ox += (dx / dist) * push;
                oy += (dy / dist) * push;
              }
              oy += Math.sin(dist * 0.12 - t * 5) * influence * 2;
            }
          }

          ctx.fillStyle = palette[level] ?? `rgb(${accent})`;
          ctx.fillText(char, cx + ox, cy + oy);
        }
      }
    };

    const loop = (now: number) => {
      if (now - last > 32) {
        draw(now);
        last = now;
      }
      if (pointer.active || now < pointer.until) {
        frame = requestAnimationFrame(loop);
      } else {
        frame = 0;
        draw(now);
      }
    };

    const start = () => {
      if (!frame && !reduced) frame = requestAnimationFrame(loop);
    };

    const resize = () => {
      width = canvas.clientWidth;
      height = width * (ROWS / COLS);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      readAccent();
      draw(performance.now());
    };

    const onMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
      start();
    };

    const onLeave = () => {
      pointer.active = false;
      pointer.until = performance.now() + 500;
      start();
    };

    const onAccent = () => {
      readAccent();
      if (!frame) draw(performance.now());
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    const accentObserver = new MutationObserver(onAccent);
    accentObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-accent"],
    });
    if (!reduced) {
      canvas.addEventListener("pointermove", onMove);
      canvas.addEventListener("pointerleave", onLeave);
    }
    window.addEventListener("resize", resize);

    return () => {
      observer.disconnect();
      accentObserver.disconnect();
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className={`ascii-signal-wrap relative overflow-hidden ${className}`}>
      <div className="ascii-signal-fade relative z-[1]">
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="ascii-signal-canvas mx-auto block w-full max-w-[460px]"
          style={{ aspectRatio: `${COLS} / ${ROWS}` }}
        />
      </div>
    </div>
  );
}
