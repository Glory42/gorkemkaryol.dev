import { useEffect, useRef, useState, type MouseEvent } from "react";
import { StatusPanel } from "@/components/ui/StatusPanel";
import { activeHeadingId, type ReadmeHeading } from "@/features/projects/readme-toc";

interface Props {
  html: string;
  headings: ReadmeHeading[];
  hadError: boolean;
}

export function ReadmeArticle({ html, headings, hadError }: Props) {
  // Router scroll restoration eats `#slug` jumps, so scroll the heading in ourselves.
  function onAnchorClick(e: MouseEvent<HTMLDivElement>) {
    const link = (e.target as HTMLElement).closest("a");
    const href = link?.getAttribute("href");
    if (!link || !href || !href.startsWith("#")) return;
    const target = document.getElementById(decodeURIComponent(href.slice(1)));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: "instant", block: "start" });
  }

  const [active, setActive] = useState<string | null>(headings[0]?.id ?? null);
  const [bar, setBar] = useState({ top: 0, height: 0 });
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!headings.length) return;
    let frame = 0;

    const update = () => {
      const threshold = Math.min(180, window.innerHeight * 0.25);
      const positions = new Map<string, number>();
      for (const heading of headings) {
        const element = document.getElementById(heading.id);
        if (element) positions.set(heading.id, element.getBoundingClientRect().top);
      }
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      const current = activeHeadingId(headings, positions, threshold, atBottom);
      if (!current) return;
      setActive((previous) => (previous === current ? previous : current));
    };

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        update();
      });
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [headings]);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav || !active) return;

    const measure = () => {
      const link = nav.querySelector<HTMLElement>(`[data-heading="${active}"]`);
      if (!link) {
        setBar({ top: 0, height: 0 });
        return;
      }
      setBar({ top: link.offsetTop, height: link.offsetHeight });
      const top = link.offsetTop;
      const bottom = top + link.offsetHeight;
      if (top < nav.scrollTop) {
        nav.scrollTo({ top: Math.max(0, top - 8), behavior: "smooth" });
      } else if (bottom > nav.scrollTop + nav.clientHeight) {
        nav.scrollTo({ top: bottom - nav.clientHeight + 8, behavior: "smooth" });
      }
    };

    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [active]);

  return (
    <div onClick={onAnchorClick}>
      {hadError && (
        <div className="mb-6">
          <StatusPanel tone="degraded" />
        </div>
      )}

      <div
        className={
          headings.length ? "grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:items-start" : ""
        }
      >
        {headings.length > 0 && (
          <aside className="hidden lg:sticky lg:top-[calc(var(--nav-h)+var(--page-pt)+1.5rem)] lg:block">
            <p className="mono mb-3 text-[10px] uppercase tracking-[0.2em] text-fg-4">
              on this page
            </p>
            <nav
              ref={navRef}
              aria-label="On this page"
              className="relative max-h-[calc(100vh-var(--nav-h)-var(--page-pt)-4rem)] overflow-y-auto border-l border-[rgba(255,255,255,0.06)] pr-2"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -left-px top-0 w-[2px] bg-accent transition-[transform,height] duration-200 ease-out"
                style={{ transform: `translateY(${bar.top}px)`, height: `${bar.height}px` }}
              />
              {headings.map((heading) => (
                <a
                  key={heading.id}
                  href={`#${heading.id}`}
                  data-heading={heading.id}
                  aria-current={active === heading.id ? "location" : undefined}
                  className={`block py-1.5 text-[12px] leading-[1.45] no-underline transition-colors ${
                    heading.level === 3 ? "pl-5" : "pl-3"
                  } ${active === heading.id ? "text-accent" : "text-fg-3 hover:text-fg-1"}`}
                >
                  {heading.text}
                </a>
              ))}
            </nav>
          </aside>
        )}

        <div className="readme-prose min-w-0" dangerouslySetInnerHTML={{ __html: html }} />
      </div>
    </div>
  );
}
