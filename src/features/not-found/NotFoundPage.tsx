import { lazy, Suspense } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { PageShell } from "@/components/layout/PageShell";
import { TerminalPrompt } from "@/components/layout/page";
import { openCommandPalette } from "@/features/palette/open";
import { H, W } from "@/features/playground/runner-logic";
import { suggestPlace } from "@/features/not-found/suggest";
import { useEggFlag } from "@/features/easter-eggs/hooks";
import { LOST_PACKET_UNLOCK_SCORE } from "@/lib/easter-eggs";
import type { SectionHref } from "@/lib/sections";

const RunnerGame = lazy(() =>
  import("@/features/playground/components/games/RunnerGame").then((m) => ({
    default: m.RunnerGame,
  })),
);

const QUICK_LINKS = [
  { to: "/projects", label: "~/projects" },
  { to: "/experience", label: "~/experience" },
  { to: "/interests", label: "~/interests" },
  { to: "/playground", label: "~/playground" },
] as const;

interface Props {
  title?: string;
  message?: string;
  backTo?: SectionHref;
  backLabel?: string;
}

export function NotFoundPage({
  title = "This page went offline.",
  message = "Nothing lives at this address. Jump a few firewalls while you're here, or head back.",
  backTo = "/",
  backLabel = "cd ~",
}: Props) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const suggestion = suggestPlace(pathname);
  const lostUnlocked = useEggFlag("lost-packet");

  return (
    <PageShell>
      <section data-accent="playground" className="mx-auto max-w-[1080px]">
        <TerminalPrompt cmd={`curl -I ${pathname}`} className="animate-fade-in mb-2" />
        <p className="mono animate-fade-in mb-6 text-[12px] text-accent/[0.75]">
          HTTP/1.1 404 Not Found
        </p>

        <h1 className="mono animate-fade-in-down mb-2 text-[clamp(20px,2.2vw,30px)] font-bold leading-[1.1] tracking-[-0.01em] text-white">
          {title}
        </h1>
        <p
          className={`animate-fade-in-up text-[13px] leading-[1.75] text-fg-2 delay-100 ${
            suggestion ? "mb-3" : "mb-8"
          }`}
        >
          {message}
        </p>
        {suggestion && (
          <p className="mono animate-fade-in-up mb-8 text-[11px] text-fg-3 delay-100">
            did you mean{" "}
            <Link
              to={suggestion.href as never}
              className="text-accent/[0.85] no-underline transition-colors hover:text-accent"
            >
              {suggestion.label}
            </Link>
            ?
          </p>
        )}

        <div className="animate-fade-in-up delay-150">
          <Suspense
            fallback={
              <div
                className="w-full border border-[rgba(255,255,255,0.06)]"
                style={{ aspectRatio: `${W} / ${H}` }}
              />
            }
          >
            <RunnerGame />
          </Suspense>
        </div>

        {lostUnlocked && (
          <p className="mono animate-fade-in-up mt-4 border-l-2 border-accent/60 bg-accent/[0.05] px-3 py-2 text-[11px] leading-relaxed tracking-[0.04em] text-accent/[0.85]">
            &gt; you found what was lost · {LOST_PACKET_UNLOCK_SCORE} pts — the palette remembers.
          </p>
        )}

        <div className="animate-fade-in-up mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 delay-200">
          <Link
            to={backTo}
            className="focus-ring mono inline-flex items-center border border-accent/[0.4] px-4 py-2 text-[11px] tracking-[0.12em] text-accent/[0.85] no-underline transition-colors hover:border-accent hover:text-accent"
          >
            {backLabel}
          </Link>
          <button
            type="button"
            onClick={openCommandPalette}
            data-sound="open"
            className="focus-ring tap-target mono cursor-pointer text-[11px] tracking-[0.08em] text-fg-3 transition-colors hover:text-fg-1"
          >
            or search<span className="hidden md:inline"> with ^K</span>
          </button>
          <span className="hidden h-3 w-px bg-[rgba(255,255,255,0.08)] sm:block" />
          {QUICK_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="focus-ring mono text-[11px] text-fg-3 no-underline transition-colors hover:text-accent"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </section>
    </PageShell>
  );
}
