import { createServerFn } from "@tanstack/react-start";
import { getProjectCatalog } from "@/features/projects/projects";
import { runSource } from "@/server/common/page-data";

export const getPaletteProjectsServerFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<string[]> => {
    const result = await runSource(getProjectCatalog);
    if (!result.ok) return [];
    return result.data.slugs;
  },
);
