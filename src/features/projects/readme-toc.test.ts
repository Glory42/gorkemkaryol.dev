import { describe, expect, it } from "vitest";
import { activeHeadingId, readmeHeadings } from "@/features/projects/readme-toc";

describe("readmeHeadings", () => {
  it("collects h2 and h3 headings with their ids", () => {
    const html =
      '<div align="center"><h1>Title</h1></div><h2 id="features">Features</h2><h3 id="details">More <code>details</code></h3>';
    expect(readmeHeadings(html)).toEqual([
      { id: "features", level: 2, text: "Features" },
      { id: "details", level: 3, text: "More details" },
    ]);
  });

  it("ignores headings without ids", () => {
    expect(readmeHeadings('<h2>No id</h2><h2 id="yes">Yes</h2>')).toEqual([
      { id: "yes", level: 2, text: "Yes" },
    ]);
  });
});

describe("activeHeadingId", () => {
  const headings = [
    { id: "intro", level: 2 as const, text: "Intro" },
    { id: "setup", level: 2 as const, text: "Setup" },
    { id: "details", level: 3 as const, text: "Details" },
  ];

  it("picks the last heading that crossed the threshold", () => {
    const positions = new Map([
      ["intro", -420],
      ["setup", 40],
      ["details", 220],
    ]);
    expect(activeHeadingId(headings, positions, 180, false)).toBe("setup");
  });

  it("picks the last heading at the bottom of the page", () => {
    expect(activeHeadingId(headings, new Map(), 180, true)).toBe("details");
  });

  it("falls back to the first heading when no position is known", () => {
    expect(activeHeadingId(headings, new Map(), 180, false)).toBe("intro");
    expect(activeHeadingId([], new Map(), 180, false)).toBeNull();
  });
});
