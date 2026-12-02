import { MARK_DOTS, MARK_SIGNALS, MARK_VIEWBOX } from "@/lib/mark";

interface Props {
  height?: number;
  className?: string;
  label?: string;
}

export function IdentityMark({ height = 20, className = "", label }: Props) {
  const width = (height * MARK_VIEWBOX.width) / MARK_VIEWBOX.height;

  return (
    <svg
      viewBox={`0 0 ${MARK_VIEWBOX.width} ${MARK_VIEWBOX.height}`}
      width={width}
      height={height}
      className={className}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      fill="none"
    >
      {MARK_SIGNALS.map((line, i) => (
        <line
          key={`s-${i}`}
          x1={line.from}
          y1={line.y}
          x2={line.to}
          y2={line.y}
          stroke="currentColor"
          strokeOpacity={line.opacity}
          strokeWidth={0.08}
        />
      ))}
      {MARK_DOTS.map((dot, i) => (
        <circle key={`d-${i}`} cx={dot.x + 0.5} cy={dot.y + 0.5} r={dot.r} fill="currentColor" />
      ))}
    </svg>
  );
}
