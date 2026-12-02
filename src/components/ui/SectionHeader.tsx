import type { ReactNode } from "react";
import { Link, type LinkProps } from "@tanstack/react-router";
import { TerminalPrompt } from "@/components/layout/page";

interface Props {
  label: string;
  prompt?: boolean;
  meta?: ReactNode;
  more?: LinkProps["to"];
  className?: string;
}

export function SectionHeader({ label, prompt, meta, more, className = "mb-4" }: Props) {
  return (
    <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 ${className}`}>
      {prompt ? (
        <TerminalPrompt cmd={label} className="shrink-0" />
      ) : (
        <span className="mono text-[12px] text-accent/[0.75]">
          {label}
          {meta}
        </span>
      )}
      <div className="h-px min-w-[24px] flex-1 bg-[rgba(255,255,255,0.05)]" />
      {more && (
        <Link
          to={more}
          className="focus-ring tap-target mono shrink-0 text-[12px] text-accent/[0.85] no-underline transition-colors hover:text-accent"
        >
          all →
        </Link>
      )}
    </div>
  );
}
