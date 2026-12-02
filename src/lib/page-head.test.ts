import { describe, expect, it } from "vitest";
import { notFoundHead, pageHead } from "@/lib/page-head";
import { SITE_NAME } from "@/lib/site";

describe("pageHead", () => {
  it("builds the title, canonical URL and social tags", () => {
    const head = pageHead("Projects", "Things I built.", "/projects");
    expect(head.meta).toContainEqual({ title: `Projects | ${SITE_NAME}` });
    expect(head.links).toContainEqual({
      rel: "canonical",
      href: "https://gorkemkaryol.dev/projects",
    });
  });

  it("adds noindex only when asked", () => {
    expect(pageHead("Projects", "Things I built.", "/projects").meta).not.toContainEqual({
      name: "robots",
      content: "noindex",
    });
    expect(notFoundHead("/missing").meta).toContainEqual({
      name: "robots",
      content: "noindex",
    });
  });
});
