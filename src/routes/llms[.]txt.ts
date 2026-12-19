import { createFileRoute } from "@tanstack/react-router";
import { getProjectCatalog } from "@/features/projects/projects";
import { renderLlmsTxt } from "@/features/site-map/llms-txt";
import { runSource } from "@/server/common/page-data";

export const Route = createFileRoute("/llms.txt")({
  server: {
    handlers: {
      GET: async () => {
        const result = await runSource(getProjectCatalog);
        const cards = result.ok
          ? [...result.data.featured, ...result.data.showcase, ...result.data.contributed]
          : [];
        return new Response(renderLlmsTxt(cards), {
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "public, max-age=3600, s-maxage=86400",
          },
        });
      },
    },
  },
});
