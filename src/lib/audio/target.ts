import { isSoundName, type SoundName } from "@/lib/audio/cues";

export interface TargetDescriptor {
  explicit: string | null;
  tagName: string;
  href: string | null;
  protocol: string | null;
  target: string | null;
  origin: string | null;
}

export function describeTarget(target: EventTarget | null): TargetDescriptor | null {
  if (!(target instanceof Element)) return null;
  const el = target.closest<HTMLElement>("[data-sound], a[href], button, [role='button']");
  if (!el) return null;

  const anchor = el instanceof HTMLAnchorElement ? el : null;
  return {
    explicit: el.getAttribute("data-sound"),
    tagName: el.tagName,
    href: anchor?.href ?? null,
    protocol: anchor?.protocol ?? null,
    target: anchor?.target ?? null,
    origin: anchor?.origin ?? null,
  };
}

export function cueForTarget(target: TargetDescriptor, pageOrigin: string): SoundName | null {
  if (target.explicit === "none") return null;
  if (target.explicit && isSoundName(target.explicit)) return target.explicit;

  if (target.tagName !== "A" || !target.href) return "tap";
  if (
    target.protocol === "mailto:" ||
    target.target === "_blank" ||
    (target.origin !== null && target.origin !== pageOrigin)
  ) {
    return "external";
  }
  return "tap";
}
