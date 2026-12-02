import type { ReactNode } from "react";
export function TerminalPrompt({
  cmd,
  className = "",
  children,
}: {
  cmd: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <p className={`mono text-[12px] text-fg-4 ${className}`}>
      <span className="text-accent/[0.8]">~$</span> {cmd}
      {children}
    </p>
  );
}
