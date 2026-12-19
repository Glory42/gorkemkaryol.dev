import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { rankByQuery, type Ranked } from "@/features/palette/fuzzy";
import { getPaletteProjectsServerFn } from "@/features/palette/palette-projects";
import { secretForQuery, type SecretEntry } from "@/features/palette/secrets";
import { contactItems, DOTFILES_URL } from "@/lib/profile";
import { isEggEnabled, triggerMatrixRain } from "@/lib/easter-eggs";
import { places } from "@/features/site-map/site-map";
import { OPEN_EVENT } from "@/features/palette/open";

type Kind = "page" | "project" | "toy" | "link" | "secret";

interface PaletteContext {
  go: (to: string) => void;
  external: (href: string) => void;
  mail: (href: string) => void;
  note: (text: string) => void;
  close: () => void;
}

interface PaletteItem {
  label: string;
  kind: Kind;
  run: (ctx: PaletteContext) => void;
}

const MAIL_HREF =
  contactItems.find((item) => item.icon === "mail")?.href ?? "mailto:me@gorkemkaryol.dev";
const HIRE_HREF = `${MAIL_HREF}?subject=${encodeURIComponent("Let's work together")}`;

function staticItems(): PaletteItem[] {
  const page = (label: string, to: string, kind: Kind = "page"): PaletteItem => ({
    label,
    kind,
    run: ({ go }) => go(to),
  });

  const external = (label: string, href: string): PaletteItem => ({
    label,
    kind: "link",
    run: ({ external: open }) => open(href),
  });

  const items: PaletteItem[] = [
    ...places.map((p) => page(p.label, p.href, p.kind)),
    ...contactItems.map<PaletteItem>((c) => ({
      label: `open ${c.label.toLowerCase()}`,
      kind: "link",
      run: (ctx) => {
        if (c.href.startsWith("mailto:")) ctx.mail(c.href);
        else ctx.external(c.href);
      },
    })),
    external("open dotfiles", DOTFILES_URL),
  ];

  if (isEggEnabled("lost-packet")) {
    items.push({
      label: "lost packet · you found it",
      kind: "toy",
      run: ({ go }) => go("/lost-packet"),
    });
  }

  return items;
}

function projectItems(names: string[]): PaletteItem[] {
  return names.map((name) => ({
    label: `~/projects/${name}`,
    kind: "project",
    run: ({ go }) => go(`/projects/${encodeURIComponent(name)}`),
  }));
}

function secretItem(secret: SecretEntry): PaletteItem {
  switch (secret.id) {
    case "42":
      return {
        label: secret.label,
        kind: "secret",
        run: ({ note }) => note("Don't panic. The answer is 42 — bring a towel."),
      };
    case "hire":
      return {
        label: secret.label,
        kind: "secret",
        run: ({ mail }) => mail(HIRE_HREF),
      };
    case "matrix":
      return {
        label: secret.label,
        kind: "secret",
        run: ({ close }) => {
          close();
          triggerMatrixRain();
        },
      };
  }
}

function Highlighted({ text, positions }: { text: string; positions: number[] }) {
  const hits = new Set(positions);
  return (
    <>
      {Array.from(text).map((ch, i) =>
        hits.has(i) ? (
          <span key={i} className="font-bold text-accent">
            {ch}
          </span>
        ) : (
          ch
        ),
      )}
    </>
  );
}

export function CommandPalette() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const [base, setBase] = useState<PaletteItem[]>([]);
  const [projects, setProjects] = useState<PaletteItem[] | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const restoreFocus = useRef<HTMLElement | null>(null);
  const openRef = useRef(open);
  openRef.current = open;

  useEffect(() => {
    const show = () => {
      restoreFocus.current = document.activeElement as HTMLElement | null;
      setBase(staticItems());
      setQuery("");
      setCursor(0);
      setNote(null);
      setOpen(true);
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (openRef.current) setOpen(false);
        else show();
      }
    };
    window.addEventListener(OPEN_EVENT, show);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(OPEN_EVENT, show);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    if (!open) {
      restoreFocus.current?.focus?.();
      restoreFocus.current = null;
      return;
    }
    inputRef.current?.focus();
    if (projects === null) {
      setProjects([]);
      getPaletteProjectsServerFn()
        .then((names) => setProjects(projectItems(names)))
        .catch(() => setProjects([]));
    }
  }, [open, projects]);

  const secret = useMemo(() => secretForQuery(query), [query]);
  const items = useMemo(() => {
    const list = [...base, ...(projects ?? [])];
    if (secret) list.push(secretItem(secret));
    return list;
  }, [base, projects, secret]);
  const results: Ranked<PaletteItem>[] = useMemo(
    () => rankByQuery(items, query, (item) => item.label),
    [items, query],
  );

  useEffect(() => setCursor(0), [query]);

  useEffect(() => {
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${cursor}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [cursor]);

  if (!open) return null;

  const close = () => setOpen(false);
  const runAt = (index: number) => {
    const pick = results[index]?.item;
    if (!pick) return;
    pick.run({
      go: (to) => {
        close();
        navigate({ to: to as never });
      },
      external: (href) => {
        close();
        window.open(href, "_blank", "noopener,noreferrer");
      },
      mail: (href) => {
        close();
        window.location.href = href;
      },
      note: (text) => setNote(text),
      close,
    });
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const down = e.key === "ArrowDown" || (e.ctrlKey && (e.key === "n" || e.key === "j"));
    const up = e.key === "ArrowUp" || (e.ctrlKey && (e.key === "p" || e.key === "k"));
    if (down || up) {
      e.preventDefault();
      e.stopPropagation();
      const n = results.length;
      if (n) setCursor((c) => (c + (down ? 1 : -1) + n) % n);
    } else if (e.key === "Enter") {
      e.preventDefault();
      runAt(cursor);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    }
  };

  return (
    <div
      className="animate-overlay-in fixed inset-0 z-[70] flex items-start justify-center bg-black/70 px-4 pt-[14vh] backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="mono animate-overlay-scale-in w-full max-w-[560px] border border-accent/[0.35] bg-black text-[13px] shadow-[0_0_60px_-10px_rgb(var(--accent-rgb)/0.35)]"
      >
        <div className="flex items-center gap-2 px-3 pt-3">
          <span className="text-accent">&gt;</span>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setNote(null);
            }}
            onKeyDown={onKeyDown}
            placeholder="jump to…"
            aria-label="Search pages, projects and links"
            aria-controls="palette-results"
            aria-activedescendant={results[cursor] ? `palette-${cursor}` : undefined}
            className="w-full min-w-0 bg-transparent text-[16px] text-fg-1 caret-accent outline-none placeholder:text-fg-4 md:text-[13px]"
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
          />
        </div>

        <div className="flex items-center gap-2 px-3 pb-2 pt-1 text-[11px] text-fg-3">
          <span className="text-accent/[0.8]">
            {results.length}/{items.length}
          </span>
          <span className="h-px flex-1 bg-[rgba(255,255,255,0.08)]" />
          {projects?.length === 0 && <span className="text-fg-4">…</span>}
        </div>

        {note && (
          <p
            role="status"
            className="animate-fade-in border-y border-accent/15 bg-accent/[0.06] px-3 py-2 text-[11px] leading-relaxed text-accent/[0.9]"
          >
            {note}
          </p>
        )}

        <ul
          ref={listRef}
          id="palette-results"
          role="listbox"
          className="max-h-[50vh] overflow-y-auto pb-2"
        >
          {results.length === 0 && <li className="px-3 py-2 text-fg-4">no matches</li>}
          {results.map((r, i) => {
            const selected = i === cursor;
            return (
              <li
                key={`${r.item.kind}-${r.item.label}`}
                id={`palette-${i}`}
                data-index={i}
                role="option"
                aria-selected={selected}
                data-sound="tap"
                onMouseMove={() => setCursor(i)}
                onClick={() => runAt(i)}
                className={`flex cursor-pointer items-center gap-2 px-3 py-[10px] md:py-[5px] ${
                  selected ? "bg-accent/[0.1] text-fg-1" : "text-fg-2"
                }`}
              >
                <span className={`w-2 shrink-0 ${selected ? "text-accent" : "text-transparent"}`}>
                  ▌
                </span>
                <span className="min-w-0 flex-1 truncate">
                  <Highlighted text={r.item.label} positions={r.positions} />
                </span>
                <span className="shrink-0 text-[11px] uppercase tracking-[0.12em] text-fg-4">
                  {r.item.kind}
                </span>
              </li>
            );
          })}
        </ul>

        <div className="hidden gap-4 border-t border-[rgba(255,255,255,0.06)] px-3 py-2 text-[11px] tracking-[0.08em] text-fg-4 md:flex">
          <span>↑↓ move</span>
          <span>⏎ open</span>
          <span>esc close</span>
        </div>
      </div>
    </div>
  );
}
