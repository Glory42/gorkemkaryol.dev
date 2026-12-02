import type { ReactNode } from "react";

export interface TerminalTabOption<T extends string> {
  id: T;
  label: string;
}

export function TerminalTabs<T extends string>({
  options,
  value,
  onChange,
  className = "",
}: {
  options: readonly TerminalTabOption<T>[];
  value: T;
  onChange: (id: T) => void;
  className?: string;
}) {
  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {options.map((opt) => (
        <button
          key={opt.id}
          type="button"
          onClick={() => onChange(opt.id)}
          className={`focus-ring mono border px-4 py-2 text-[11px] uppercase tracking-[0.15em] transition-colors ${
            value === opt.id
              ? "border-accent/[0.5] text-accent"
              : "border-[rgba(255,255,255,0.06)] text-fg-3 hover:border-accent/[0.3] hover:text-accent/[0.7]"
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

export function TerminalButton({
  onClick,
  selected = false,
  className = "",
  children,
}: {
  onClick: () => void;
  selected?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`focus-ring mono border px-5 py-2 text-[11px] tracking-[0.18em] transition-colors ${
        selected
          ? "border-accent/[0.5] text-accent"
          : "border-accent/[0.4] text-accent/[0.8] hover:border-accent hover:text-accent"
      } ${className}`}
    >
      {children}
    </button>
  );
}
