import { describe, expect, it } from "vitest";
import { cueForTarget, type TargetDescriptor } from "@/lib/audio/target";

const target = (overrides: Partial<TargetDescriptor> = {}): TargetDescriptor => ({
  explicit: null,
  tagName: "BUTTON",
  href: null,
  protocol: null,
  target: null,
  origin: null,
  ...overrides,
});

describe("cueForTarget", () => {
  it("uses an explicit cue", () => {
    expect(cueForTarget(target({ explicit: "open" }), "https://site.test")).toBe("open");
  });

  it("lets an explicit none suppress the cue", () => {
    expect(cueForTarget(target({ explicit: "none" }), "https://site.test")).toBeNull();
  });

  it("falls back to tap for buttons and internal links", () => {
    expect(cueForTarget(target(), "https://site.test")).toBe("tap");
    expect(
      cueForTarget(
        target({
          tagName: "A",
          href: "https://site.test/projects",
          protocol: "https:",
          origin: "https://site.test",
        }),
        "https://site.test",
      ),
    ).toBe("tap");
  });

  it("marks external, new-tab and mail links", () => {
    const page = "https://site.test";
    expect(
      cueForTarget(
        target({
          tagName: "A",
          href: "https://github.com/x",
          protocol: "https:",
          origin: "https://github.com",
        }),
        page,
      ),
    ).toBe("external");
    expect(
      cueForTarget(
        target({ tagName: "A", href: "https://site.test/x", protocol: "https:", target: "_blank" }),
        page,
      ),
    ).toBe("external");
    expect(
      cueForTarget(
        target({ tagName: "A", href: "mailto:me@site.test", protocol: "mailto:" }),
        page,
      ),
    ).toBe("external");
  });
});
