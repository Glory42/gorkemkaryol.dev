import { createServerFn } from "@tanstack/react-start";
import { getCurrently, type Currently } from "@/features/interests/currently";
import { getProjectCatalog, type ProjectCard } from "@/features/projects/projects";
import { readStaleCache, revalidateStaleCache, type StaleCacheValue } from "@/server/common/cache";
import { ok, type ServiceError, type ServiceResult } from "@/server/common/http";
import { runSource } from "@/server/common/page-data";
import { workersRuntime } from "@/server/common/runtime";

const CURRENTLY_TTL = 300;
const SHOWCASE_TTL = 600;

export type ShowcaseResult =
  { ok: true; projects: ProjectCard[]; degraded: ServiceError | null } | { ok: false };

const EMPTY_CURRENTLY: Currently = { reading: null, watching: null };
const EMPTY_SHOWCASE: ShowcaseResult = { ok: true, projects: [], degraded: null };

export type Snapshot<T> = StaleCacheValue<T>;

function currentlyOptions() {
  return {
    key: "home:currently",
    ttlSeconds: CURRENTLY_TTL,
    fallback: ok(EMPTY_CURRENTLY) as ServiceResult<Currently>,
    cache: workersRuntime().cache,
  };
}

function showcaseOptions() {
  return {
    key: "home:showcase",
    ttlSeconds: SHOWCASE_TTL,
    fallback: EMPTY_SHOWCASE,
    cache: workersRuntime().cache,
  };
}

export const getCurrentlyServerFn = createServerFn({ method: "GET" }).handler(
  (): Promise<Snapshot<ServiceResult<Currently>>> =>
    readStaleCache<ServiceResult<Currently>>(currentlyOptions()),
);

export const getShowcaseServerFn = createServerFn({ method: "GET" }).handler(
  (): Promise<Snapshot<ShowcaseResult>> => readStaleCache<ShowcaseResult>(showcaseOptions()),
);

async function fetchShowcase(): Promise<ShowcaseResult> {
  const result = await runSource(getProjectCatalog);
  if (!result.ok) return { ok: false };
  return {
    ok: true,
    projects: result.data.showcase,
    degraded: result.data.githubError,
  };
}

export const revalidateCurrentlyServerFn = createServerFn({
  method: "POST",
}).handler((): Promise<ServiceResult<Currently>> =>
  revalidateStaleCache<ServiceResult<Currently>>({
    key: "home:currently",
    ttlSeconds: CURRENTLY_TTL,
    fn: () => runSource(getCurrently),
    cache: workersRuntime().cache,
    cacheWhen: (result) => result.ok,
  }),
);

export const revalidateShowcaseServerFn = createServerFn({
  method: "POST",
}).handler((): Promise<ShowcaseResult> =>
  revalidateStaleCache<ShowcaseResult>({
    key: "home:showcase",
    ttlSeconds: SHOWCASE_TTL,
    fn: fetchShowcase,
    cache: workersRuntime().cache,
    cacheWhen: (result) => result.ok && result.degraded === null,
  }),
);
