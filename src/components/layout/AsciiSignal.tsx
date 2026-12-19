import { useEffect, useRef } from "react";
import { FOOTER_ART } from "@/lib/footer-art";
import { CAT_ART } from "@/lib/ascii-cat";
import { ALL_SECTIONS } from "@/lib/sections";
import { isLaunchAnniversary } from "@/lib/easter-eggs";
import { useEggFlag } from "@/features/easter-eggs/hooks";

const RAMP = " .:-=+*#%@";
const RADIUS = 150;
const BLANK_BRAILLE = "\u2800";
const CONFETTI_COUNT = 36;
const CONFETTI_COLORS = ALL_SECTIONS.map((section) => section.accentHex);

interface SignalArt {
  lines: string[];
  cols: number;
  rows: number;
  center: number;
  solid: boolean;
  cellAspect: number;
  fontFactor: number;
}

function buildArt(lines: string[], solid: boolean): SignalArt {
  const rows = lines.length;
  const cols = Math.max(...lines.map((line) => line.length));
  let sumX = 0;
  let sumWeight = 0;
  for (const line of lines) {
    for (let x = 0; x < line.length; x += 1) {
      const char = line[x] ?? " ";
      const level = solid ? (char !== " " && char !== BLANK_BRAILLE ? 1 : 0) : RAMP.indexOf(char);
      if (level <= 0) continue;
      sumX += (x + 0.5) * level;
      sumWeight += level;
    }
  }
  return {
    lines,
    cols,
    rows,
    center: sumWeight > 0 ? sumX / sumWeight + 1.5 : cols / 2,
    solid,
    cellAspect: solid ? 2 : 1,
    fontFactor: solid ? 1.65 : 1.05,
  };
}

const RAW_FOOTER_LINES = FOOTER_ART.trimEnd().split("\n");
const FIRST_FOOTER_LINE = RAW_FOOTER_LINES.findIndex((line) => line.trim().length > 0);
const FOOTER_LINES =
  FIRST_FOOTER_LINE === -1 ? RAW_FOOTER_LINES : RAW_FOOTER_LINES.slice(FIRST_FOOTER_LINE);
const FOOTER_SIGNAL = buildArt(FOOTER_LINES, false);
const CAT_SIGNAL = buildArt(
  CAT_ART.map((line) => `${line}  ${line}  ${line}`),
  true,
);

export function AsciiSignal({ className = "" }: { className?: string }) {
  const catMode = useEggFlag("cat-mode");
  const art = catMode ? CAT_SIGNAL : FOOTER_SIGNAL;
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const celebrating = isLaunchAnniversary(new Date());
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

    const drawConfetti = (time: number) => {
      ctx.save();
      for (let i = 0; i < CONFETTI_COUNT; i += 1) {
        const drift = reduced ? 0 : time;
        const x = (((i * 0.6180339) % 1) * width + Math.sin(time * 0.7 + i) * 6 + width) % width;
        const speed = 0.02 + ((i * 7) % 5) * 0.008;
        const y = ((((i * 0.371 + drift * speed) % 1) + 1) % 1) * height;
        const size = 2 + ((i * 3) % 3);
        ctx.fillStyle = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
        ctx.globalAlpha = 0.55 + (i % 4) * 0.12;
        ctx.fillRect(x, y, size, size);
      }
      ctx.restore();
    };

    const draw = (now: number) => {
      if (!width || !height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      const cellW = width / art.cols;
      const cellH = height / art.rows;
      ctx.font = `${Math.max(4, cellW * art.fontFactor)}px "JetBrains Mono", ui-monospace, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const t = now * 0.001;
      const active = pointer.active || now < pointer.until;

      for (let y = 0; y < art.rows; y += 1) {
        const line = art.lines[y];
        for (let x = 0; x < art.cols; x += 1) {
          const char = line[x];
          if (!char) continue;
          const level = art.solid
            ? char !== " " && char !== BLANK_BRAILLE
              ? RAMP.length - 1
              : -1
            : RAMP.indexOf(char);
          if (level <= 0) continue;
          const cx = (x + 0.5) * cellW + (width / 2 - art.center * cellW);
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

      if (celebrating) drawConfetti(t);
    };

    const loop = (now: number) => {
      if (now - last > 32) {
        draw(now);
        last = now;
      }
      if (pointer.active || now < pointer.until || (celebrating && !reduced)) {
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
      height = (width * (art.rows * art.cellAspect)) / art.cols;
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
      if (celebrating) start();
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
  }, [art]);

  return (
    <div className={`ascii-signal-wrap relative overflow-hidden ${className}`}>
      <div className="ascii-signal-fade relative z-[1]">
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="ascii-signal-canvas mx-auto block w-full max-w-[460px]"
          style={{ aspectRatio: `${art.cols} / ${art.rows * art.cellAspect}` }}
        />
      </div>
    </div>
  );
}
