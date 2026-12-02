import type { ReactNode } from "react";
import { Link, type LinkProps } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import { DataSection } from "@/components/ui/DataSection";
import type { ServiceResult } from "@/server/common/http";

export function LibraryLabel({
  label,
  icon: Icon,
  more,
}: {
  label: string;
  icon: LucideIcon;
  more?: LinkProps["to"];
}) {
  return (
    <div className="mono mb-3 flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-accent/[0.6]">
      <Icon size={10} />
      {label}
      {more && (
        <Link
          to={more}
          className="focus-ring tap-target ml-auto text-[10px] normal-case tracking-normal text-fg-4 no-underline transition-colors hover:text-accent"
        >
          all →
        </Link>
      )}
    </div>
  );
}

export function LibrarySection<T>({
  label,
  icon,
  more,
  promise,
  skeleton,
  errorTitle,
  children,
}: {
  label: string;
  icon: LucideIcon;
  more?: LinkProps["to"];
  promise: Promise<ServiceResult<T>>;
  skeleton: ReactNode;
  errorTitle?: string;
  children: (data: T) => ReactNode;
}) {
  return (
    <div>
      <LibraryLabel label={label} icon={icon} more={more} />
      <DataSection promise={promise} fallback={skeleton} errorTitle={errorTitle}>
        {children}
      </DataSection>
    </div>
  );
}
