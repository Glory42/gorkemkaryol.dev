import { describe, expect, it } from "vitest";
import { getProjectCatalog, getProjectReadme } from "@/features/projects/projects";
import { manualProjects } from "@/features/projects/manual-projects";
import { createInMemoryRuntime } from "@/server/common/runtime";
import { sourceCtx } from "@/server/common/source";
import type { RuntimeEnv } from "@/lib/env";

const ENV: RuntimeEnv = {
  GITHUB_TOKEN: "t",
  PUBLIC_GITHUB_USERNAME: "gk",
  LITERAL_EMAIL: "",
  LITERAL_PASSWORD: "",
  INTERIS_USERNAME: "",
  NASA_API_KEY: "",
};

function repoNode(name: string, over: Record<string, unknown> = {}) {
  return {
    name,
    description: "d",
    url: `https://github.com/gk/${name}`,
    stargazerCount: 0,
    updatedAt: "2026-01-01T00:00:00Z",
    isFork: false,
    repositoryTopics: { nodes: [] },
    primaryLanguage: null,
    ...over,
  };
}

const topics = (...names: string[]) => ({ nodes: names.map((name) => ({ topic: { name } })) });

const overviewBody = {
  data: {
    list_featured: { nodes: [repoNode("own-featured")] },
    list_showcase: {
      nodes: [
        repoNode("rigcheck", {
          homepageUrl: "https://rigcheck.dev",
          primaryLanguage: { name: "Rust" },
          repositoryTopics: topics("showcase", "rust", "featured", "desktop-app", "Desktop-App"),
        }),
      ],
    },
    repo0: repoNode("WasteWise"),
    user: null,
    rateLimit: { limit: 5000, remaining: 5000, resetAt: "", cost: 1 },
  },
};

function ctxWith(body: unknown, calls: string[] = []) {
  return sourceCtx({
    runtime: createInMemoryRuntime({
      responses: [{ url: "api.github.com/graphql", body }],
      calls,
    }),
  });
}

async function loadProjects(body: unknown = overviewBody) {
  const result = await getProjectCatalog(ENV, ctxWith(body));
  if (!result.ok) throw new Error("getProjectCatalog never fails outright");
  return result.data;
}

const manualNames = manualProjects.map((p) => p.name);

describe("getProjectCatalog", () => {
  it("leads the contributed column with manual cards, then GitHub repos", async () => {
    const view = await loadProjects();
    const names = view.contributed.map((p) => p.name);
    expect(names.slice(0, manualNames.length)).toEqual(manualNames);
    expect(names).toContain("WasteWise");
    expect(view.featured.map((p) => p.name)).toEqual(["own-featured"]);
    expect(view.githubError).toBeNull();
  });

  it("links a repo's Website as live and the repo as code", async () => {
    const [card] = (await loadProjects()).showcase;
    expect(card).toMatchObject({
      kind: "github",
      live: "https://rigcheck.dev",
      code: "https://github.com/gk/rigcheck",
    });
    expect((await loadProjects()).featured[0]?.live).toBeNull();
  });

  it("links a manual project to its site, with no code link", async () => {
    const gathin = (await loadProjects()).contributed.find((p) => p.name === "Gathin");
    expect(gathin).toMatchObject({ kind: "manual", live: "https://gathin.com", code: null });
  });

  it("never renders list topics or a repeat of the language as tags", async () => {
    const [card] = (await loadProjects()).showcase;
    expect(card?.language).toBe("Rust");
    expect(card?.tags).toEqual(["desktop-app"]);
  });

  it("lists every project page once in slugs, showcase-only repos included", async () => {
    const view = await loadProjects();
    expect(view.slugs).toEqual(["own-featured", "rigcheck", ...manualNames, "WasteWise"]);
  });

  it("keeps manual cards and reports githubError on a GitHub outage", async () => {
    const view = await loadProjects({ errors: [{ message: "boom" }] });
    expect(view.featured).toEqual([]);
    expect(view.showcase).toEqual([]);
    expect(view.contributed.map((p) => p.name)).toEqual(manualNames);
    expect(view.slugs).toEqual(manualNames);
    expect(view.githubError).not.toBeNull();
  });
});

describe("getProjectReadme", () => {
  it("renders a manual project without touching the network", async () => {
    const calls: string[] = [];
    const ctx = ctxWith(overviewBody, calls);
    const result = await getProjectReadme(ENV, ctx, "Gathin");
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("expected a manual readme");
    expect(result.data.kind).toBe("manual");
    expect(result.data.title).toBe("Gathin");
    expect(result.data.url).toBe("https://gathin.com");
    expect(result.data.hadError).toBe(false);
    expect(result.data.html.length).toBeGreaterThan(0);
    expect(result.data.headings.length).toBeGreaterThan(0);
    expect(calls).toHaveLength(0);
  });

  it("resolves a manual slug case-insensitively", async () => {
    const result = await getProjectReadme(ENV, ctxWith(overviewBody), "gathin");
    expect(result.ok && result.data.title).toBe("Gathin");
  });

  it("fails NOT_FOUND when GitHub has no such repository", async () => {
    const result = await getProjectReadme(
      ENV,
      ctxWith({
        data: { repository: null },
        errors: [
          {
            type: "NOT_FOUND",
            message: "Could not resolve to a Repository with the name 'gk/ghost-repo'.",
          },
        ],
      }),
      "ghost-repo",
    );
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe("NOT_FOUND");
  });

  it("fails NOT_FOUND when the repository has no README blob", async () => {
    const result = await getProjectReadme(
      ENV,
      ctxWith({
        data: {
          repository: {
            url: "https://github.com/gk/bare",
            defaultBranchRef: { name: "main" },
          },
        },
      }),
      "bare",
    );
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe("NOT_FOUND");
  });

  it("renders a GitHub README to html with a github kind", async () => {
    const body = {
      data: {
        repository: {
          url: "https://github.com/gk/real",
          defaultBranchRef: { name: "main" },
          readmeMd: { text: "# Real\n\nhello" },
        },
      },
    };
    const result = await getProjectReadme(ENV, ctxWith(body), "real");
    if (!result.ok) throw new Error("expected a github readme");
    expect(result.data.kind).toBe("github");
    expect(result.data.title).toBe("real");
    expect(result.data.html).toContain("<h1");
  });

  it("fails when the GitHub request fails", async () => {
    const result = await getProjectReadme(
      { ...ENV, GITHUB_TOKEN: "" },
      ctxWith(overviewBody),
      "real",
    );
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe("MISSING_ENV");
  });
});
