import { describe, expect, it } from "vitest";
import { findManualProject, manualProjects } from "@/features/projects/manual-projects";

describe("findManualProject", () => {
  it("resolves a slug by exact match", () => {
    expect(findManualProject("Gathin")?.name).toBe("Gathin");
  });

  it("resolves a slug case-insensitively", () => {
    expect(findManualProject("gathin")?.name).toBe("Gathin");
    expect(findManualProject("HUDDIN")?.name).toBe("Huddin");
  });

  it("resolves KaBooom by name and carries its home contribution", () => {
    const kaBooom = findManualProject("kabooom");
    expect(kaBooom?.name).toBe("KaBooom");
    expect(kaBooom?.live).toBe("https://kabooom.live/");
    expect(kaBooom?.contribution?.role).toBe("founding engineer");
  });

  it("returns undefined for an unknown slug", () => {
    expect(findManualProject("nope")).toBeUndefined();
  });

  it("carries a readme for every entry", () => {
    for (const project of manualProjects) {
      expect(project.readme.length).toBeGreaterThan(0);
    }
  });
});
