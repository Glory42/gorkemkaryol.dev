import type { ReactNode } from "react";
import type { LinkProps } from "@tanstack/react-router";
import { SectionHeader } from "@/components/ui/SectionHeader";

interface HeadingProps {
  cmd: string;
  more?: LinkProps["to"];
}

export function HomeHeading({ cmd, more }: HeadingProps) {
  return <SectionHeader prompt label={cmd} more={more} className="home-heading" />;
}

export function HomeSection({ children, ...heading }: HeadingProps & { children: ReactNode }) {
  return (
    <section>
      <HomeHeading {...heading} />
      {children}
    </section>
  );
}
