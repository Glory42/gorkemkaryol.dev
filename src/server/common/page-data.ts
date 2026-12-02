import { getRequest } from "@tanstack/react-start/server";
import { env as workerEnv } from "cloudflare:workers";
import { readRuntimeEnv } from "@/lib/env";
import type { ServiceResult } from "@/server/common/http";
import { resolveSources, sourceCtx, type Source } from "@/server/common/source";

function currentRequest(): Request | null {
  try {
    return getRequest();
  } catch {
    return null;
  }
}

export function runSources<T extends Record<string, Source<unknown>>>(sources: T) {
  return resolveSources(
    sources,
    readRuntimeEnv(workerEnv),
    sourceCtx({ request: currentRequest() }),
  );
}

export async function runSource<T>(source: Source<T>): Promise<ServiceResult<T>> {
  return (await runSources({ only: source })).only;
}
