import { playgroundEntries } from "@/features/playground/registry";
import { SECTION_LIST } from "@/lib/sections";

export interface Place {
  href: string;
  label: string;
  kind: "page" | "toy";
}

const tilde = (href: string) => `~${href === "/" ? "" : href}`;

export const places: Place[] = [
  ...SECTION_LIST.flatMap((section) =>
    [section.href, ...section.pages].map((href) => ({
      href,
      label: tilde(href),
      kind: "page" as const,
    })),
  ),
  { href: "/playground", label: tilde("/playground"), kind: "toy" as const },
  ...playgroundEntries.flatMap((entry) =>
    entry.status === "live" && entry.href
      ? [{ href: entry.href, label: tilde(entry.href), kind: "toy" as const }]
      : [],
  ),
];

export const sectionDirs: string[] = SECTION_LIST.filter((section) => section.href !== "/").map(
  (section) => section.slug,
);

export function findPlace(input: string): Place | undefined {
  const path = input
    .trim()
    .replace(/^~/, "")
    .replace(/^\.\//, "")
    .replace(/^\/+|\/+$/g, "")
    .toLowerCase();
  const href = path === "" || path === "home" ? "/" : `/${path}`;
  return places.find((place) => place.href.toLowerCase() === href);
}
