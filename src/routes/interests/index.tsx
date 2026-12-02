import { createFileRoute, defer, Link } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { BookOpen, Disc3, Film, Tv } from "lucide-react";
import { pageHead } from "@/lib/page-head";
import { DataSection } from "@/components/ui/DataSection";
import { PageFrame } from "@/components/ui/DataPage";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { SkeletonLine } from "@/components/ui/Skeleton";
import { StatusPanel } from "@/components/ui/StatusPanel";
import { favoriteAlbums, interestsIntro } from "@/features/interests/content";
import {
  MediaCollection,
  MediaShelfSkeleton,
} from "@/features/interests/components/MediaCollection";
import { LibraryLabel, LibrarySection } from "@/features/interests/components/LibrarySection";
import { getReadingNow, getWatchingNow } from "@/features/interests/currently";
import {
  albumToDisplayItem,
  bookToDisplayItem,
  top4ToDisplayItem,
} from "@/features/interests/display-item";
import { playgroundEntries } from "@/features/playground/registry";
import { getInterisData } from "@/server/interis/interis";
import { getFavoriteBooks } from "@/server/literal/literal";
import { runSource } from "@/server/common/page-data";

const getReadingServerFn = createServerFn({ method: "GET" }).handler(() =>
  runSource(getReadingNow),
);

const getFavoriteBooksServerFn = createServerFn({ method: "GET" }).handler(() =>
  runSource(getFavoriteBooks),
);

const getInterisDataServerFn = createServerFn({ method: "GET" }).handler(() =>
  runSource(getInterisData),
);

const getWatchingServerFn = createServerFn({ method: "GET" }).handler(() =>
  runSource(getWatchingNow),
);

export const Route = createFileRoute("/interests/")({
  head: () =>
    pageHead(
      "Interests",
      "Currently reading and watching, plus favorite films, series, albums, and books.",
      "/interests",
    ),
  loader: () => ({
    reading: defer(getReadingServerFn()),
    favoriteBooks: defer(getFavoriteBooksServerFn()),
    interis: defer(getInterisDataServerFn()),
    watching: defer(getWatchingServerFn()),
  }),
  component: InterestsPage,
});

function InterestsPage() {
  const { reading, favoriteBooks, interis, watching } = Route.useLoaderData();

  return (
    <PageFrame cmd="ls ./interests">
      <p className="mono mb-6 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-fg-4">
        {["reading", "watching", "films", "series", "albums", "books", "playground"].map((item) => (
          <span key={item}>{item}/</span>
        ))}
      </p>
      <div className="mb-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start">
        <p className="text-[13px] leading-[1.8] text-fg-2">{interestsIntro}</p>
        <DataSection
          promise={interis}
          fallback={
            <div className="flex flex-col gap-3 border-t border-[rgba(255,255,255,0.06)] pt-4 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
              <div className="flex gap-8">
                <SkeletonLine className="h-10 w-16" />
                <SkeletonLine className="h-10 w-16" />
              </div>
              <SkeletonLine className="h-2 w-28" />
            </div>
          }
          renderError={() => null}
        >
          {(data) => (
            <div className="flex flex-col gap-3 border-t border-[rgba(255,255,255,0.06)] pt-4 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
              <dl className="mono flex items-end gap-8">
                <div className="flex flex-col-reverse gap-1">
                  <dt className="text-[10px] uppercase tracking-[0.18em] text-fg-3">films</dt>
                  <dd className="m-0 text-[28px] leading-none text-fg-1">
                    {data.profile.stats.movieCount}
                  </dd>
                </div>
                <div className="flex flex-col-reverse gap-1">
                  <dt className="text-[10px] uppercase tracking-[0.18em] text-fg-3">series</dt>
                  <dd className="m-0 text-[28px] leading-none text-fg-1">
                    {data.profile.stats.serialEntryCount}
                  </dd>
                </div>
              </dl>
              <a
                href="https://interis.gorkemkaryol.dev"
                target="_blank"
                rel="noopener noreferrer"
                className="mono w-fit text-[10px] text-fg-4 no-underline transition-colors hover:text-accent"
              >
                tracked on interis ↗
              </a>
            </div>
          )}
        </DataSection>
      </div>

      <section className="mb-12">
        <SectionHeader label="./favorites" className="mb-4" />
        <div className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          <DataSection
            promise={interis}
            fallback={
              <>
                <div>
                  <LibraryLabel label="Films" icon={Film} />
                  <MediaShelfSkeleton />
                </div>
                <div>
                  <LibraryLabel label="Series" icon={Tv} />
                  <MediaShelfSkeleton />
                </div>
              </>
            }
            renderError={(error) => (
              <div className="sm:col-span-2 lg:col-span-4">
                <StatusPanel tone="error" title="Interis API Unavailable" error={error} />
              </div>
            )}
          >
            {(data) => (
              <>
                <div>
                  <LibraryLabel label="Films" icon={Film} />
                  <MediaCollection
                    layout="shelf"
                    items={data.movie.slice(0, 2).map(top4ToDisplayItem)}
                    emptyTitle="No picks added yet"
                    emptyDescription="No top films added on Interis."
                  />
                </div>
                <div>
                  <LibraryLabel label="Series" icon={Tv} />
                  <MediaCollection
                    layout="shelf"
                    items={data.serial.slice(0, 2).map(top4ToDisplayItem)}
                    emptyTitle="No picks added yet"
                    emptyDescription="No top series added on Interis."
                  />
                </div>
              </>
            )}
          </DataSection>

          <div>
            <LibraryLabel label="Albums" icon={Disc3} />
            <MediaCollection
              layout="shelf"
              items={favoriteAlbums.map(albumToDisplayItem)}
              emptyTitle="No albums added yet"
              emptyDescription="No favorite albums added yet."
            />
          </div>

          <LibrarySection
            label="Books"
            icon={BookOpen}
            promise={favoriteBooks}
            skeleton={<MediaShelfSkeleton />}
            errorTitle="Literal API Unavailable"
          >
            {(books) => (
              <MediaCollection
                layout="shelf"
                items={books.map(bookToDisplayItem)}
                emptyTitle="No books found"
                emptyDescription="No favorite books found on Literal."
              />
            )}
          </LibrarySection>
        </div>
      </section>

      <section className="mb-12">
        <SectionHeader label="./now" className="mb-4" />
        <div className="grid gap-6 md:grid-cols-2 md:gap-0 md:divide-x md:divide-[rgba(255,255,255,0.06)]">
          <div className="md:pr-8">
            <LibrarySection
              label="Reading"
              icon={BookOpen}
              more="/interests/reading"
              promise={reading}
              skeleton={<MediaShelfSkeleton />}
              errorTitle="Literal API Unavailable"
            >
              {(items) => (
                <MediaCollection
                  layout="shelf"
                  items={items}
                  emptyTitle="No books found"
                  emptyDescription="No books currently in progress on Literal."
                />
              )}
            </LibrarySection>
          </div>

          <div className="md:pl-8">
            <LibrarySection
              label="Watching"
              icon={Tv}
              more="/interests/watching"
              promise={watching}
              skeleton={<MediaShelfSkeleton />}
              errorTitle="Interis API Unavailable"
            >
              {(items) => (
                <MediaCollection
                  layout="shelf"
                  items={items}
                  emptyTitle="Nothing in progress"
                  emptyDescription="No serials currently being watched on Interis."
                />
              )}
            </LibrarySection>
          </div>
        </div>
      </section>

      <section>
        <SectionHeader label="./playground" more="/playground" className="mb-4" />
        <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-start">
          <p className="max-w-xl text-[13px] leading-[1.8] text-fg-3">
            Small experiments that don't fit anywhere else: games, NASA's picture of the day, a
            shell, and a few terminal toys.
          </p>
          <div className="flex flex-wrap gap-2 md:justify-end">
            {playgroundEntries.map((entry) => {
              if (entry.status !== "live" || !entry.href) return null;
              const Icon = entry.icon;
              return (
                <Link
                  key={entry.slug}
                  to={entry.href}
                  className="focus-ring mono inline-flex items-center gap-2 border border-[rgba(255,255,255,0.06)] px-3 py-2 text-[11px] uppercase tracking-[0.12em] text-fg-3 no-underline transition-colors hover:border-accent/[0.3] hover:text-accent"
                >
                  <Icon size={11} />
                  {entry.title}
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </PageFrame>
  );
}
