import { workersRuntime, type CachePort } from "@/server/common/runtime";

export async function withCache<T>(
  key: string,
  ttlSeconds: number,
  fn: () => Promise<T>,
  cache: CachePort = workersRuntime().cache,
  cacheWhen: (result: T) => boolean = () => true,
): Promise<T> {
  const hit = await cache.get<T>(key);
  if (hit !== undefined) return hit;

  const result = await fn();
  if (cacheWhen(result)) await cache.set(key, result, ttlSeconds);
  return result;
}

interface StaleEntry<T> {
  value: T;
  storedAt: number;
}

function isStaleEntry<T>(hit: unknown): hit is StaleEntry<T> {
  return (
    typeof hit === "object" &&
    hit !== null &&
    "value" in hit &&
    typeof (hit as StaleEntry<T>).storedAt === "number"
  );
}

export interface StaleCacheValue<T> {
  value: T;
  stale: boolean;
  cached: boolean;
}

export interface StaleCacheOptions {
  key: string;
  ttlSeconds: number;
  cache?: CachePort;
  now?: () => number;
}

export interface RevalidateOptions<T> extends StaleCacheOptions {
  fn: () => Promise<T>;
  cacheWhen?: (result: T) => boolean;
}

// Keep stale values past the fresh window for cold-upstream fallback.
const STALE_TTL_SECONDS = 60 * 60 * 24 * 7;

// One refresh per key per isolate, so concurrent requests don't stampede upstream.
const inFlight = new Map<string, Promise<unknown>>();

export async function readStaleCache<T>(
  options: StaleCacheOptions & { fallback: T },
): Promise<StaleCacheValue<T>> {
  const cache = options.cache ?? workersRuntime().cache;
  const now = options.now ?? Date.now;
  const hit = await cache.get<StaleEntry<T>>(options.key);

  if (!isStaleEntry<T>(hit)) {
    return { value: options.fallback, stale: true, cached: false };
  }

  return {
    value: hit.value,
    stale: now() - hit.storedAt >= options.ttlSeconds * 1000,
    cached: true,
  };
}

export async function revalidateStaleCache<T>(options: RevalidateOptions<T>): Promise<T> {
  const cache = options.cache ?? workersRuntime().cache;
  const now = options.now ?? Date.now;
  const hit = await cache.get<StaleEntry<T>>(options.key);

  if (isStaleEntry<T>(hit) && now() - hit.storedAt < options.ttlSeconds * 1000) {
    return hit.value;
  }

  const running = inFlight.get(options.key);
  if (running) return (await running) as T;

  const refresh = (async () => {
    const result = await options.fn();
    if (options.cacheWhen?.(result) ?? true) {
      await cache.set(
        options.key,
        { value: result, storedAt: now() } satisfies StaleEntry<T>,
        STALE_TTL_SECONDS,
      );
    }
    return result;
  })();

  inFlight.set(options.key, refresh);
  try {
    return await refresh;
  } finally {
    inFlight.delete(options.key);
  }
}
