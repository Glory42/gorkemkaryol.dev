import type { ReactNode } from "react";
import { StatusPanel } from "@/components/ui/StatusPanel";
import { SkeletonBlock, SkeletonLine } from "@/components/ui/Skeleton";
import { SmartImage } from "@/components/ui/SmartImage";
import type { DisplayItem } from "@/features/interests/display-item";

export type MediaLayout = "shelf" | "grid";

interface Props {
  items: DisplayItem[];
  layout: MediaLayout;
  emptyTitle: string;
  emptyDescription: string;
}

function MediaImage({ item, layout }: { item: DisplayItem; layout: MediaLayout }) {
  if (!item.imageUrl) {
    return (
      <div
        className={
          layout === "shelf"
            ? "h-[52px] w-[36px] shrink-0 bg-[rgba(255,255,255,0.03)]"
            : "aspect-[2/3] w-full bg-[rgba(255,255,255,0.03)]"
        }
      />
    );
  }

  return (
    <SmartImage
      src={item.imageUrl}
      alt={item.title}
      loading="lazy"
      width={layout === "shelf" ? 36 : 100}
      height={layout === "shelf" ? 52 : 150}
      wrapperClassName={layout === "shelf" ? "h-[52px] w-[36px] shrink-0" : "aspect-[2/3] w-full"}
      className="h-full w-full object-cover"
    />
  );
}

function MediaDetails({ item, layout }: { item: DisplayItem; layout: MediaLayout }) {
  return (
    <div className={layout === "shelf" ? "min-w-0 flex-1" : "mt-2"}>
      <p
        className={`${
          layout === "shelf" ? "text-[13px]" : "text-[12px]"
        } font-medium leading-[1.3] text-[rgba(255,255,255,0.8)] transition-colors group-hover:text-accent`}
      >
        {item.title}
      </p>
      {item.subtitle && <p className="mt-0.5 text-[11px] text-fg-3">{item.subtitle}</p>}
      {item.progressPercent != null && (
        <div className="mt-1.5 h-[2px] w-full overflow-hidden rounded-full bg-[rgba(255,255,255,0.05)]">
          <div
            className="h-full rounded-full bg-accent/[0.45]"
            style={{ width: `${item.progressPercent}%` }}
          />
        </div>
      )}
    </div>
  );
}

function MediaFrame({
  item,
  layout,
  isFirst,
  children,
}: {
  item: DisplayItem;
  layout: MediaLayout;
  isFirst: boolean;
  children: ReactNode;
}) {
  const className =
    layout === "shelf"
      ? `group flex items-center gap-3 pb-3 no-underline transition-transform hover:-translate-y-px ${
          isFirst ? "" : "pt-3"
        }`
      : "group block no-underline transition-transform hover:-translate-y-px";

  if (!item.href) return <div className={className}>{children}</div>;
  return (
    <a href={item.href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  );
}

export function MediaCollection({ items, layout, emptyTitle, emptyDescription }: Props) {
  if (items.length === 0) {
    return <StatusPanel tone="empty" title={emptyTitle} description={emptyDescription} />;
  }

  if (layout === "shelf") {
    return (
      <div className="stagger flex flex-col">
        {items.map((item, index) => (
          <div key={item.id}>
            <MediaFrame item={item} layout={layout} isFirst={index === 0}>
              <MediaImage item={item} layout={layout} />
              <MediaDetails item={item} layout={layout} />
            </MediaFrame>
            {index < items.length - 1 && <div className="h-px bg-[rgba(255,255,255,0.04)]" />}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="stagger grid grid-cols-3 gap-x-4 gap-y-6 sm:grid-cols-4 md:grid-cols-5">
      {items.map((item) => (
        <MediaFrame key={item.id} item={item} layout={layout} isFirst>
          <MediaImage item={item} layout={layout} />
          <MediaDetails item={item} layout={layout} />
        </MediaFrame>
      ))}
    </div>
  );
}

export function MediaGridSkeleton({ count = 10 }: { count?: number }) {
  return (
    <div className="grid grid-cols-3 gap-x-4 gap-y-6 sm:grid-cols-4 md:grid-cols-5">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index}>
          <div className="image-shimmer aspect-[2/3] w-full" />
          <div className="mt-2 h-2.5 w-[85%] rounded bg-[rgba(255,255,255,0.04)]" />
          <div className="mt-1.5 h-2 w-1/2 rounded bg-[rgba(255,255,255,0.03)]" />
        </div>
      ))}
    </div>
  );
}

export function MediaShelfSkeleton({ count = 2 }: { count?: number }) {
  return (
    <div className="flex flex-col">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index}>
          <div className="flex items-center gap-3 py-3">
            <div className="image-shimmer h-[52px] w-[36px] shrink-0" />
            <div className="flex-1 space-y-2">
              <SkeletonLine className="h-2.5 w-3/4" />
              <SkeletonBlock className="h-2 w-1/2 rounded" />
            </div>
          </div>
          {index < count - 1 && <div className="h-px bg-[rgba(255,255,255,0.04)]" />}
        </div>
      ))}
    </div>
  );
}
