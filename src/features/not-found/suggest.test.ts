import { describe, expect, it } from "vitest";
import { suggestPlace } from "@/features/not-found/suggest";

describe("suggestPlace", () => {
  it("suggests the closest section for a typo", () => {
    expect(suggestPlace("/projcts")?.href).toBe("/projects");
    expect(suggestPlace("/experiance")?.href).toBe("/experience");
  });

  it("suggests a sub-page when the typo is close", () => {
    expect(suggestPlace("/playground/game")?.href).toBe("/playground/games");
  });

  it("does not force a suggestion for an unrelated path", () => {
    expect(suggestPlace("/nope")).toBeNull();
  });
});
