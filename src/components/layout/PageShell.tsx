import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
  flushBottom?: boolean;
}

export function PageShell({ children, flushBottom = false }: Props) {
  return (
    <main
      id="main-content"
      className={`px-[max(24px,4vw)] pt-[var(--page-pt)] ${flushBottom ? "" : "pb-20"}`}
    >
      {children}
    </main>
  );
}
