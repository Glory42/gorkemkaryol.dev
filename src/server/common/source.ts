import { requireEnv, type RuntimeEnv, type RuntimeEnvKey } from "@/lib/env";
import { withCache } from "@/server/common/cache";
import { graphqlRequest, type GraphqlRequestOptions } from "@/server/common/graphql";
import {
  envFail,
  fail,
  ok,
  publicResult,
  requestJsonWithRetry,
  type ServiceResult,
} from "@/server/common/http";
import { workersRuntime, type RuntimePort } from "@/server/common/runtime";

export interface SourceCtx {
  runtime: RuntimePort;
  request: Request | null;
}

export type Source<T> = (
  env: RuntimeEnv,
  ctx: SourceCtx,
) => ServiceResult<T> | Promise<ServiceResult<T>>;

export function sourceCtx(overrides: Partial<SourceCtx> = {}): SourceCtx {
  return {
    runtime: overrides.runtime ?? workersRuntime(),
    request: overrides.request ?? null,
  };
}

export interface SourceClientOptions {
  base: string;
  graphqlUrl?: string;
  scope: string;
  defaultTtl: number;
  timeoutMs?: number;
  retries?: number;
  headers?: Record<string, string>;
  query?: Record<string, string>;
  guard?: ServiceResult<unknown>;
  runtime?: RuntimePort;
}

export interface GetOptions {
  ttl?: number;
  timeoutMs?: number;
  cacheDiscriminant?: string;
}

export interface GqlOptions {
  variables?: Record<string, unknown>;
  headers?: Record<string, string>;
  ttl?: number;
  timeoutMs?: number;
  label?: string;
  cacheDiscriminant?: string;
  onMeta?: GraphqlRequestOptions["onMeta"];
}

export interface SourceClient {
  get<T>(path: string, options?: GetOptions): Promise<ServiceResult<T>>;
  gql<T>(query: string, options?: GqlOptions): Promise<ServiceResult<T>>;
}

function hashKey(input: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}

const isOk = (result: ServiceResult<unknown>): boolean => result.ok;

export function createSourceClient(options: SourceClientOptions): SourceClient {
  const runtime = options.runtime ?? workersRuntime();
  const timeoutMs = options.timeoutMs ?? 12_000;
  const retries = options.retries ?? 1;
  const graphqlUrl = options.graphqlUrl ?? options.base;

  function withQuery(path: string): string {
    if (!options.query) return path;
    const params = new URLSearchParams(options.query).toString();
    return `${path}${path.includes("?") ? "&" : "?"}${params}`;
  }

  function keyFor(kind: string, discriminant: string): string {
    return `upstream:${hashKey(`${options.scope}\n${kind}\n${discriminant}`)}`;
  }

  async function get<T>(path: string, opts: GetOptions = {}): Promise<ServiceResult<T>> {
    if (options.guard && !options.guard.ok) return fail(options.guard.error);

    return withCache(
      keyFor("get", opts.cacheDiscriminant ?? path),
      opts.ttl ?? options.defaultTtl,
      async (): Promise<ServiceResult<T>> => {
        const res = await requestJsonWithRetry<unknown>({
          url: `${options.base}${withQuery(path)}`,
          method: "GET",
          headers: options.headers,
          timeoutMs: opts.timeoutMs ?? timeoutMs,
          retries,
          http: runtime.http,
        });
        if (!res.ok) return res;
        return ok(res.data.data as T);
      },
      runtime.cache,
      isOk,
    );
  }

  async function gql<T>(query: string, opts: GqlOptions = {}): Promise<ServiceResult<T>> {
    if (options.guard && !options.guard.ok) return fail(options.guard.error);

    const discriminant =
      opts.cacheDiscriminant ?? `${query}\n${JSON.stringify(opts.variables ?? {})}`;

    return withCache(
      keyFor("gql", discriminant),
      opts.ttl ?? options.defaultTtl,
      () =>
        graphqlRequest<T>({
          url: graphqlUrl,
          query,
          variables: opts.variables,
          headers: { ...options.headers, ...opts.headers },
          timeoutMs: opts.timeoutMs ?? timeoutMs,
          retries,
          label: opts.label,
          http: runtime.http,
          onMeta: opts.onMeta,
        }),
      runtime.cache,
      isOk,
    );
  }

  return { get, gql };
}

export interface SourceDefinition<K extends RuntimeEnvKey, O extends RuntimeEnvKey = never> {
  envKeys: K[];
  optionalEnvKeys?: O[];
  scope: (env: Pick<RuntimeEnv, K | O>) => string;
  base: (env: Pick<RuntimeEnv, K | O>) => string;
  graphqlUrl?: (env: Pick<RuntimeEnv, K | O>) => string;
  defaultTtl: number;
  timeoutMs?: number;
  retries?: number;
  headers?: (env: Pick<RuntimeEnv, K | O>) => Record<string, string>;
  query?: (env: Pick<RuntimeEnv, K | O>) => Record<string, string>;
}

export function defineSource<K extends RuntimeEnvKey, O extends RuntimeEnvKey = never>(
  def: SourceDefinition<K, O>,
): (env: RuntimeEnv, ctx: SourceCtx) => SourceClient {
  return (env, ctx) => {
    const envResult = requireEnv(env, def.envKeys);
    const optional = Object.fromEntries((def.optionalEnvKeys ?? []).map((key) => [key, env[key]]));
    const picked = {
      ...optional,
      ...(envResult.ok ? envResult.data : {}),
    } as Pick<RuntimeEnv, K | O>;
    return createSourceClient({
      base: def.base(picked),
      graphqlUrl: def.graphqlUrl?.(picked),
      scope: def.scope(picked),
      defaultTtl: def.defaultTtl,
      timeoutMs: def.timeoutMs,
      retries: def.retries,
      headers: def.headers?.(picked),
      query: def.query?.(picked),
      guard: envResult.ok ? ok(envResult.data) : envFail(envResult.error),
      runtime: ctx.runtime,
    });
  };
}

type SourceResults<T> = {
  [K in keyof T]: T[K] extends Source<infer R> ? ServiceResult<R> : never;
};

export async function resolveSources<T extends Record<string, Source<unknown>>>(
  sources: T,
  env: RuntimeEnv,
  ctx: SourceCtx,
): Promise<SourceResults<T>> {
  const entries = await Promise.all(
    Object.entries(sources).map(
      async ([key, source]) => [key, publicResult(await source(env, ctx))] as const,
    ),
  );
  return Object.fromEntries(entries) as SourceResults<T>;
}
