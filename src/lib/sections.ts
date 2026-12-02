import { Briefcase, FolderGit2, GamepadDirectional, Heart, User } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type SectionSlug = "me" | "projects" | "experience" | "interests" | "playground";

export type SectionHref = "/" | "/projects" | "/experience" | "/interests" | "/playground";

export type SubPageHref = "/interests/reading" | "/interests/watching";

export interface Section {
  slug: SectionSlug;
  label: string;
  href: SectionHref;
  icon: LucideIcon;
  accentHex: string;
  accentRgb: string;
  pages: SubPageHref[];
}

export const SECTIONS: Record<SectionSlug, Section> = {
  me: {
    slug: "me",
    label: "me",
    href: "/",
    icon: User,
    accentHex: "#a855f7",
    accentRgb: "168 85 247",
    pages: [],
  },
  projects: {
    slug: "projects",
    label: "projects",
    href: "/projects",
    icon: FolderGit2,
    accentHex: "#22c55e",
    accentRgb: "34 197 94",
    pages: [],
  },
  experience: {
    slug: "experience",
    label: "experience",
    href: "/experience",
    icon: Briefcase,
    accentHex: "#f43f5e",
    accentRgb: "244 63 94",
    pages: [],
  },
  interests: {
    slug: "interests",
    label: "interests",
    href: "/interests",
    icon: Heart,
    accentHex: "#3b82f6",
    accentRgb: "59 130 246",
    pages: ["/interests/reading", "/interests/watching"],
  },
  playground: {
    slug: "playground",
    label: "playground",
    href: "/playground",
    icon: GamepadDirectional,
    accentHex: "#f5b301",
    accentRgb: "245 179 1",
    pages: [],
  },
};

export const SECTION_LIST: Section[] = [
  SECTIONS.me,
  SECTIONS.projects,
  SECTIONS.experience,
  SECTIONS.interests,
];

export const ALL_SECTIONS: Section[] = [...SECTION_LIST, SECTIONS.playground];

export const FALLBACK_SECTION: SectionSlug = "me";

function matchSection(pathname: string, sections: Section[] = SECTION_LIST): Section | undefined {
  return sections.find(
    (s) => s.href !== "/" && (pathname === s.href || pathname.startsWith(`${s.href}/`)),
  );
}

export function accentForPath(pathname: string): SectionSlug {
  if (pathname === "/") return FALLBACK_SECTION;
  return matchSection(pathname, ALL_SECTIONS)?.slug ?? "playground";
}

export function activeSectionHref(pathname: string): SectionHref | undefined {
  if (pathname === "/") return "/";
  return matchSection(pathname)?.href;
}

export function sectionAccentRgb(slug: SectionSlug): string {
  return SECTIONS[slug].accentRgb;
}

export function sectionAccentCss(): string {
  const block = (selector: string, s: Section) =>
    `${selector}{--accent:${s.accentHex};--accent-rgb:${s.accentRgb}}`;

  return [
    block(":root", SECTIONS[FALLBACK_SECTION]),
    ...ALL_SECTIONS.map((s) => block(`[data-accent="${s.slug}"]`, s)),
  ].join("");
}
