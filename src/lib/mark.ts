const G = ["01110", "10001", "10000", "10111", "10001", "10001", "01110"];

const K = ["10001", "10010", "10100", "11000", "10100", "10010", "10001"];

export const MARK_SEED = "gorkemkaryol.dev";

export const MARK_VIEWBOX = { width: 19, height: 9 } as const;

export interface MarkDot {
  x: number;
  y: number;
  r: number;
  on: boolean;
}

export interface MarkSignal {
  y: number;
  from: number;
  to: number;
  opacity: number;
}

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function noise(seed: string, x: number, y: number): number {
  return (hash(`${seed}:${x}:${y}`) % 1000) / 1000;
}

function placeLetter(rows: string[], offsetX: number): MarkDot[] {
  const dots: MarkDot[] = [];
  rows.forEach((row, y) => {
    Array.from(row).forEach((cell, x) => {
      if (cell === "1") {
        dots.push({
          x: offsetX + x,
          y: y + 1,
          r: 0.34 + noise(MARK_SEED, offsetX + x, y) * 0.08,
          on: true,
        });
      }
    });
  });
  return dots;
}

export const MARK_DOTS: MarkDot[] = [...placeLetter(G, 1), ...placeLetter(K, 7)];

export const MARK_SIGNALS: MarkSignal[] = Array.from({ length: 7 }, (_, row) => {
  const y = row + 1;
  const last = MARK_DOTS.filter((dot) => dot.y === y).reduce((max, dot) => Math.max(max, dot.x), 0);
  return {
    y: y + 0.5,
    from: last + 0.85,
    to: 16.4 + noise(MARK_SEED, row, 42) * 1.4,
    opacity: 0.12 + noise(MARK_SEED, row, 7) * 0.1,
  };
});

export interface MarkSvgOptions {
  width?: number;
  height?: number;
  plate?: {
    fill: string;
    radius?: number;
    padding?: number;
  };
  color?: string;
  signals?: boolean;
}

export function renderMarkSvg({
  width = 190,
  height = 90,
  plate,
  color = "#f3f1ea",
  signals = true,
}: MarkSvgOptions = {}): string {
  const boxWidth = signals ? MARK_VIEWBOX.width : 13;
  const pad = plate?.padding ?? 0;
  const innerW = width - pad * 2;
  const innerH = height - pad * 2;
  const ratio = boxWidth / MARK_VIEWBOX.height;
  const markH = Math.min(innerH, innerW / ratio);
  const markW = markH * ratio;
  const x = (width - markW) / 2;
  const y = (height - markH) / 2;

  const dots = MARK_DOTS.map(
    (dot) => `<circle cx="${dot.x + 0.5}" cy="${dot.y + 0.5}" r="${dot.r}" fill="${color}" />`,
  ).join("");

  const signalLines = signals
    ? MARK_SIGNALS.map(
        (line) =>
          `<line x1="${line.from}" y1="${line.y}" x2="${line.to}" y2="${line.y}" stroke="${color}" stroke-opacity="${line.opacity}" stroke-width="0.08" />`,
      ).join("")
    : "";

  const plateRect = plate
    ? `<rect width="${width}" height="${height}" rx="${plate.radius ?? 14}" fill="${plate.fill}" />`
    : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img">
  ${plateRect}
  <g transform="translate(${x} ${y}) scale(${markW / boxWidth})">
    ${signalLines}
    <g>${dots}</g>
  </g>
</svg>`;
}
