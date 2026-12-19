import { DOTFILES_URL, profile } from "@/lib/profile";

export interface TechItem {
  id: "laptop" | "os" | "editor" | "terminal" | "browser";
  title: string;
  spec: string;
  description: string;
  iconId: "monitor" | "layers" | "code" | "terminal" | "globe";
  href?: string;
}

export const hero = {
  roles: [profile.role, "linux enjoyer", "web developer"],
  status: "Open to full-time & freelance work",
};

export const introText =
  "I build web apps end to end, all in TypeScript: React and Next.js on the front, NestJS or Bun with Postgres behind it. I'm founding engineer at KaBooom, a live multiplayer quiz platform, and I build and run Interis on my own. Open to full-time and freelance work.";

export interface NowItem {
  label: "building" | "looking" | "shipped";
  text: string;
  href: string;
}

export const nowItems: NowItem[] = [
  { label: "building", text: "KaBooom quiz platform", href: "https://kabooom.live/" },
  { label: "looking", text: "open to full-time roles", href: "mailto:me@gorkemkaryol.dev" },
  { label: "shipped", text: "RigCheck for Linux", href: "https://rigcheck.gorkemkaryol.dev" },
];

export const techItems: TechItem[] = [
  {
    id: "laptop",
    title: "Laptop",
    spec: "ASUS Zenbook UM3402YAR",
    description: "I have been using this for more than a year. It is light, stable, and reliable.",
    iconId: "monitor",
  },
  {
    id: "os",
    title: "OS",
    spec: "Arch Linux, Hyprland",
    description: "It was a mental challenge and still one of the best technical decisions I made.",
    iconId: "layers",
    href: DOTFILES_URL,
  },
  {
    id: "editor",
    title: "Editor",
    spec: "Zed",
    description: "Because waiting for VSCode to open was slowly ruining my life.",
    iconId: "code",
  },
  {
    id: "terminal",
    title: "Terminal",
    spec: "Foot",
    description: "It’s so fast I make typos before I even think of them.",
    iconId: "terminal",
  },
  {
    id: "browser",
    title: "Browser",
    spec: "Helium Browser",
    description: "Because mainstream browsers were eating my RAM for breakfast.",
    iconId: "globe",
  },
];
