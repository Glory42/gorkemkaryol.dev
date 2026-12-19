import { introText, techItems, type TechItem } from "@/features/home/content";
import { contactItems, DOTFILES_URL } from "@/lib/profile";
import { CAT_ART } from "@/lib/ascii-cat";
import { findPlace, sectionDirs } from "@/features/site-map/site-map";
import { SECTION_LIST, SECTIONS } from "@/lib/sections";

export interface ShellSegment {
  text: string;
  color?: string;
}

export interface ShellResult {
  lines: string[];
  navigateTo?: string;
  clear?: boolean;
  rich?: ShellSegment[][];
  startQuiz?: boolean;
  toggleCatMode?: boolean;
}

const SITE_LAUNCH = new Date("2025-10-01T21:09:30+03:00");

function uptimeSinceLaunch(): string {
  const totalSeconds = Math.max(0, Math.floor((Date.now() - SITE_LAUNCH.getTime()) / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${days} days, ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

const FILES: Record<string, string[]> = {
  "about.txt": [introText],
  "stack.txt": techItems.map((t) => `${t.title}: ${t.spec} — ${t.description}`),
  "contact.txt": contactItems.map((c) => `${c.label}: ${c.href}`),
};

const HELP_LINES = [
  "help ............ this list",
  "ls ............... what's here",
  "cat <file> ....... about.txt, stack.txt, contact.txt",
  `cd <section> ..... ${["home", ...sectionDirs].join(", ")}`,
  "whoami ........... who's running this thing",
  "fastfetch ........ the setup, terminal-style",
  "clear ............ wipe the scrollback",
  "exit ............. back home",
];

const CAT_HINT_LINES = [
  ...CAT_ART,
  "",
  "the old way opens the door:",
  "↑ ↑ ↓ ↓ ← → ← → B A",
  "(anywhere on the site, outside inputs)",
  "no keyboard? type `catmode` here instead.",
];

const VIM_LINES = [
  "opening vim...",
  "",
  "~",
  "~",
  "~",
  '"about.txt" 1L, 173B',
  "",
  "to exit: press :q  (good luck)",
];

const SL_TRAIN = [
  "       ___     ___     ___",
  "      |o o|___|o o|___|o o|",
  "      |___|===|___|===|___|   choo choo",
  "      o-o-o   o-o-o   o-o-o",
  "",
  "you typed `ls` backwards.",
  "the train is a reminder to slow down.",
];

const HISTORY_LINES = [
  "    1  sudo rm -rf /",
  "    2  vim",
  "    3  :q",
  "    4  :q!",
  "    5  git push --force origin main",
  "    6  history",
  "",
  "none of these were ever run. probably.",
];

const FORTUNES = [
  "A SQL query walks into a bar, sees two tables, and asks: may I join you?",
  "There are two hard things in computer science: cache invalidation, naming things, and off-by-one errors.",
  "You will ship on a Friday. It will be fine. Probably.",
  "A lost packet never really disappears. It just becomes a 404.",
  "The cat knows when you are about to deploy. The cat is not telling.",
  "Today is a good day to read the error message. All of it.",
];

function fastfetchOutput(): { lines: string[]; rich: ShellSegment[][] } {
  const spec = (id: TechItem["id"]) => techItems.find((t) => t.id === id)?.spec ?? "";
  const [osName, wm] = spec("os")
    .split(",")
    .map((s) => s.trim());

  const info = [
    "gorkem@portfolio",
    "-----------------",
    `OS: ${osName} x86_64`,
    `Host: ${spec("laptop")}`,
    "Kernel: 7.2.5-3-arch1-1",
    `Uptime: ${uptimeSinceLaunch()}`,
    "Shell: zsh 5.9",
    `WM: ${wm}`,
    `Terminal: ${spec("terminal")}`,
    `Editor: ${spec("editor")}`,
    `Browser: ${spec("browser")}`,
    `Dotfiles: ${DOTFILES_URL.replace(/^https:\/\//, "")}`,
    "CPU: overheats easily, just like the owner",
    "Memory: too expensive to disclose",
  ];

  const artWidth = Math.max(...CAT_ART.map((line) => line.length)) + 4;
  const colorRow = info.length + 1;
  const rows = Math.max(CAT_ART.length, colorRow + 1);

  const plainColorRow = SECTION_LIST.map(() => "███ ").join("");

  const lines: string[] = [];
  const rich: ShellSegment[][] = [];

  for (let i = 0; i < rows; i++) {
    const art = (CAT_ART[i] ?? "").padEnd(artWidth);
    const artSegment: ShellSegment = { text: art, color: SECTIONS.playground.accentHex };

    if (i < info.length) {
      lines.push(art + info[i]);
      rich.push([artSegment, { text: info[i] }]);
    } else if (i === colorRow) {
      lines.push(art + plainColorRow);
      rich.push([artSegment, ...SECTION_LIST.map((s) => ({ text: "███ ", color: s.accentHex }))]);
    } else {
      lines.push(art);
      rich.push([artSegment]);
    }
  }

  return { lines, rich };
}

function wrapLine(text: string, width = 44): string[] {
  const lines: string[] = [];
  let current = "";
  for (const word of text.split(" ")) {
    if (!current) current = word;
    else if (current.length + 1 + word.length <= width) current += ` ${word}`;
    else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function runShellCommand(input: string): ShellResult {
  const trimmed = input.trim();
  if (!trimmed) return { lines: [] };

  const [name, ...rest] = trimmed.split(/\s+/);
  const arg = rest.join(" ");

  switch (name) {
    case "help":
      return { lines: HELP_LINES };

    case "ls": {
      const files = Object.keys(FILES);
      if (arg === "-a" || arg === "-la" || arg === "-al") files.push(".cat");
      return {
        lines: [files.join("  "), sectionDirs.map((dir) => `${dir}/`).join("  ")],
      };
    }

    case "cat": {
      if (!arg) return { lines: ["usage: cat <file>"] };
      if (arg === ".cat") return { lines: CAT_HINT_LINES };
      const file = FILES[arg];
      return file ? { lines: file } : { lines: [`cat: ${arg}: no such file`] };
    }

    case "cd": {
      const place = findPlace(arg);
      if (!place) return { lines: [`cd: ${arg}: no such section`] };
      return {
        lines: [`heading to ${place.href} ...`],
        navigateTo: place.href,
      };
    }

    case "whoami":
      return {
        lines: ["gorkem karyol — software engineer", "(the real one lives at /playground/whoami)"],
      };

    case "fastfetch": {
      const output = fastfetchOutput();
      return { lines: output.lines, rich: output.rich };
    }

    case "echo":
      return { lines: [arg] };

    case "date":
      return { lines: [new Date().toString()] };

    case "vim":
    case "vi":
    case "nvim":
      return { lines: VIM_LINES };

    case ":q":
      return { lines: ["nope. still in vim. try :q!"] };

    case ":q!":
      return { lines: ["fine. back to the shell."] };

    case ":wq":
      return { lines: ["written: nothing changed. back to the shell."] };

    case "rm": {
      if (/(^|\s)\/(\*|\s|$)/.test(arg)) {
        return {
          lines: ["rm: nice try. the site runs on", "Cloudflare's edge, not your disk."],
        };
      }
      return {
        lines: ["rm: nothing to remove here.", "(try `rm -rf /` if you're feeling brave)"],
      };
    }

    case "kabooom":
      return { lines: [], startQuiz: true };

    case "catmode":
      return { lines: [], toggleCatMode: true };

    case "fortune": {
      const day = Math.floor(Date.now() / 86_400_000);
      return { lines: wrapLine(FORTUNES[day % FORTUNES.length]) };
    }

    case "sl":
      return { lines: SL_TRAIN };

    case "history":
      return { lines: HISTORY_LINES };

    case "sudo":
      return { lines: ["permission denied: nice try"] };

    case "clear":
      return { lines: [], clear: true };

    case "exit":
    case "logout":
      return { lines: ["logging out ..."], navigateTo: "/" };

    default:
      return { lines: [`command not found: ${name}`, "type 'help' to see what's here."] };
  }
}
