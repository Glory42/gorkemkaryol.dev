/// <reference types="vite/client" />

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRoute,
  useMatches,
  useRouterState,
} from "@tanstack/react-router";
import { SignOff } from "@/components/layout/SignOff";
import { Navbar } from "@/components/layout/Navbar";
import { SoundEffects } from "@/components/layout/SoundEffects";
import { CommandPalette } from "@/features/palette/CommandPalette";
import { EasterEggHost } from "@/features/easter-eggs/EasterEggHost";
import { useEggFlag } from "@/features/easter-eggs/hooks";
import { CAT_ICON } from "@/lib/easter-eggs";
import { animateFavicon } from "@/lib/favicon";
import { accentForPath, sectionAccentCss, type SectionSlug } from "@/lib/sections";
import { notFoundHead } from "@/lib/page-head";
import { profile } from "@/lib/profile";
import { OG_IMAGE, personJsonLd, SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";
import appCss from "@/styles/app.css?url";

declare module "@tanstack/react-router" {
  interface StaticDataRouteOption {
    ownSignOff?: boolean;
  }
}

export const Route = createRootRoute({
  head: ({ matches }) => {
    const missing = matches.find((match) => match.status === "notFound");
    const override = missing ? notFoundHead(missing.pathname) : null;

    return {
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { name: "color-scheme", content: "dark" },
        { name: "theme-color", content: "#000000" },
        ...(override
          ? override.meta
          : [
              { title: SITE_NAME },
              { name: "description", content: SITE_DESCRIPTION },
              { property: "og:title", content: SITE_NAME },
              { property: "og:description", content: SITE_DESCRIPTION },
            ]),
        { property: "og:type", content: "website" },
        { property: "og:site_name", content: SITE_NAME },
        { property: "og:locale", content: "en_US" },
        { property: "og:image", content: OG_IMAGE.url },
        { property: "og:image:width", content: String(OG_IMAGE.width) },
        { property: "og:image:height", content: String(OG_IMAGE.height) },
        { property: "og:image:alt", content: `${SITE_NAME}, ${profile.role}` },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:image", content: OG_IMAGE.url },
        { "script:ld+json": personJsonLd },
      ],
      links: [
        { rel: "preconnect", href: "https://image.tmdb.org" },
        { rel: "stylesheet", href: appCss },
        { rel: "icon", href: "/brand/favicon-me.png", type: "image/png", sizes: "64x64" },
        { rel: "apple-touch-icon", href: "/brand/apple-touch-icon.png" },
        ...(override?.links ?? []),
      ],
    };
  },
  shellComponent: RootDocument,
  component: RootComponent,
});

function RootComponent() {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });
  const notFound = useMatches({
    select: (matches) => matches.some((match) => match.status === "notFound"),
  });
  const accent = notFound ? "playground" : accentForPath(pathname);
  const catMode = useEggFlag("cat-mode");
  const previous = useRef<{ accent: SectionSlug; catMode: boolean } | null>(null);
  const ownSignOff = useMatches({
    select: (matches) => matches.some((match) => match.staticData?.ownSignOff),
  });

  useEffect(() => {
    document.documentElement.dataset.accent = accent;

    const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"][type="image/png"]');
    const prev = previous.current;
    previous.current = { accent, catMode };
    if (!favicon) return;

    if (catMode) {
      favicon.href = CAT_ICON;
      return;
    }
    if (!prev || prev.catMode || prev.accent === accent) {
      favicon.href = `/brand/favicon-${accent}.png`;
      return;
    }

    animateFavicon(favicon, prev.accent, accent);
  }, [accent, catMode]);

  return (
    <div className="flex min-h-screen flex-col" data-accent={accent}>
      <a href="#main-content" className="skip-link mono">
        Skip to content
      </a>
      <Navbar />
      <div className="flex-1 pt-[var(--nav-h)]">
        <Outlet />
      </div>
      {!ownSignOff && (
        <div className="px-[max(24px,4vw)]">
          <SignOff className="mx-auto max-w-[1080px] pt-6" />
        </div>
      )}
      <SoundEffects />
      <EasterEggHost />
      <CommandPalette />
    </div>
  );
}

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* Paint the dark canvas before any stylesheet loads, so the first frame is never white. */}
        <style
          dangerouslySetInnerHTML={{
            __html: `html,body{background:#000;color-scheme:dark}${sectionAccentCss()}`,
          }}
        />
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}
