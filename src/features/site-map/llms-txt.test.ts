import { describe, expect, it } from "vitest";
import { workExperiences } from "@/features/experience/timeline";
import type { ProjectCard } from "@/features/projects/projects";
import { renderLlmsTxt } from "@/features/site-map/llms-txt";

function githubCard(over: Partial<ProjectCard> = {}): ProjectCard {
  return {
    name: "rigcheck",
    kind: "github",
    description: "Battery health and charging insights for Linux.",
    live: "https://rigcheck.gorkemkaryol.dev",
    code: "https://github.com/Glory42/rigcheck",
    language: "Rust",
    tags: [],
    stars: 0,
    ...over,
  };
}

describe("renderLlmsTxt", () => {
  it("starts with the title and summary and links the main pages", () => {
    const text = renderLlmsTxt();
    expect(text.startsWith("# Görkem Karyol\n\n> ")).toBe(true);
    expect(text).toContain("Founding engineer at KaBooom");
    expect(text).toContain("- [Home](https://gorkemkaryol.dev/):");
    expect(text).toContain("- [Projects](https://gorkemkaryol.dev/projects):");
    expect(text).toContain("- [Experience](https://gorkemkaryol.dev/experience):");
    expect(text).toContain("- [Sitemap](https://gorkemkaryol.dev/sitemap.xml):");
  });

  it("lists manual and catalog projects once, with absolute links", () => {
    const text = renderLlmsTxt([
      githubCard(),
      githubCard({ name: "Gathin", description: "Duplicate manual project" }),
      githubCard({ name: "rigcheck", description: "Duplicate catalog project" }),
    ]);
    expect(text).toContain(
      "- [KaBooom](https://gorkemkaryol.dev/projects/KaBooom): Live multiplayer quiz platform",
    );
    expect(text.match(/\[Gathin\]/g)).toHaveLength(1);
    expect(text).not.toContain("Duplicate manual project");
    expect(text.match(/\[rigcheck\]/g)).toHaveLength(1);
    expect(text).toContain("https://rigcheck.gorkemkaryol.dev");
  });

  it("includes experience and absolute contact links", () => {
    const text = renderLlmsTxt();
    expect(text).toContain(workExperiences[0].role);
    expect(text).toContain(workExperiences[0].company);
    expect(text).toContain("[GitHub](https://github.com/glory42)");
    expect(text).toContain("[CV](https://gorkemkaryol.dev/cv/Gorkem-Karyol-CV.pdf)");
  });
});
