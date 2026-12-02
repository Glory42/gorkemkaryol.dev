import { SECTIONS, type SectionSlug } from "@/lib/sections";

const BASE_ICON = "/brand/favicon-me.png";
const SIZE = 64;
const BAR_TOP = 53;
const DURATION = 420;

let base: Promise<HTMLImageElement> | null = null;
let run = 0;
let frame = 0;

function loadBase(): Promise<HTMLImageElement> {
  if (!base) {
    base = new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("favicon base failed"));
      image.src = BASE_ICON;
    });
  }
  return base;
}

function roundedRect(ctx: CanvasRenderingContext2D) {
  const radius = 13;
  ctx.beginPath();
  ctx.moveTo(radius, 0);
  ctx.lineTo(SIZE - radius, 0);
  ctx.quadraticCurveTo(SIZE, 0, SIZE, radius);
  ctx.lineTo(SIZE, SIZE - radius);
  ctx.quadraticCurveTo(SIZE, SIZE, SIZE - radius, SIZE);
  ctx.lineTo(radius, SIZE);
  ctx.quadraticCurveTo(0, SIZE, 0, SIZE - radius);
  ctx.lineTo(0, radius);
  ctx.quadraticCurveTo(0, 0, radius, 0);
  ctx.closePath();
}

function easeOut(t: number) {
  return 1 - (1 - t) ** 3;
}

export function animateFavicon(link: HTMLLinkElement, from: SectionSlug, to: SectionSlug) {
  run += 1;
  const current = run;
  if (frame) cancelAnimationFrame(frame);

  if (
    from === to ||
    document.hidden ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    link.href = `/brand/favicon-${to}.png`;
    return;
  }

  void loadBase()
    .then((image) => {
      if (current !== run) return;

      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = SIZE;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        link.href = `/brand/favicon-${to}.png`;
        return;
      }

      ctx.save();
      roundedRect(ctx);
      ctx.clip();
      ctx.drawImage(image, 0, 0);
      ctx.fillStyle = SECTIONS[from].accentHex;
      ctx.fillRect(0, BAR_TOP, SIZE, SIZE - BAR_TOP);
      ctx.restore();

      const start = performance.now();
      const step = (now: number) => {
        if (current !== run) return;
        const t = Math.min(1, (now - start) / DURATION);
        const progress = easeOut(t) * SIZE;

        ctx.save();
        roundedRect(ctx);
        ctx.clip();
        ctx.beginPath();
        ctx.moveTo(0, BAR_TOP);
        for (let x = 0; x <= progress; x += 1) {
          const y = BAR_TOP + Math.sin((x / SIZE) * Math.PI * 4 + t * Math.PI * 2) * 1.6;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(progress, SIZE);
        ctx.lineTo(0, SIZE);
        ctx.closePath();
        ctx.fillStyle = SECTIONS[to].accentHex;
        ctx.fill();
        ctx.restore();

        link.href = canvas.toDataURL("image/png");
        if (t < 1) frame = requestAnimationFrame(step);
        else link.href = `/brand/favicon-${to}.png`;
      };

      frame = requestAnimationFrame(step);
    })
    .catch(() => {
      if (current === run) link.href = `/brand/favicon-${to}.png`;
    });
}
