import { describe, expect, it } from "vitest";
import {
  createKonamiDetector,
  isEggEnabled,
  isLateNightInIstanbul,
  isLaunchAnniversary,
  setEggEnabled,
} from "@/lib/easter-eggs";

function unlockOnce(): { push: (key: string) => boolean; unlocks: () => number } {
  let unlocks = 0;
  const detector = createKonamiDetector(() => {
    unlocks += 1;
  });
  return { push: detector.push, unlocks: () => unlocks };
}

const KONAMI = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
];

describe("createKonamiDetector", () => {
  it("unlocks when the full sequence is entered, case-insensitively", () => {
    const detector = unlockOnce();
    KONAMI.forEach((key, index) => {
      const last = index === KONAMI.length - 1;
      expect(detector.push(last ? key.toUpperCase() : key)).toBe(last);
    });
    expect(detector.unlocks()).toBe(1);
  });

  it("re-arms after an unlock so it can be toggled again", () => {
    const detector = unlockOnce();
    KONAMI.forEach((key) => detector.push(key));
    KONAMI.forEach((key) => detector.push(key));
    expect(detector.unlocks()).toBe(2);
  });

  it("resets on a wrong key and recovers from a restart on the first arrow", () => {
    const detector = unlockOnce();
    detector.push("ArrowUp");
    detector.push("x");
    detector.push("ArrowDown");
    KONAMI.slice(0, KONAMI.length - 1).forEach((key) => detector.push(key));
    expect(detector.unlocks()).toBe(0);
    detector.push("ArrowUp");
    detector.push("ArrowUp");
    detector.push("ArrowDown");
    detector.push("ArrowDown");
    detector.push("ArrowLeft");
    detector.push("ArrowRight");
    detector.push("ArrowLeft");
    detector.push("ArrowRight");
    detector.push("b");
    expect(detector.push("a")).toBe(true);
    expect(detector.unlocks()).toBe(1);
  });
});

describe("calendar helpers", () => {
  it("flags October 1 in Istanbul as the launch anniversary", () => {
    expect(isLaunchAnniversary(new Date("2026-10-01T12:00:00Z"))).toBe(true);
    expect(isLaunchAnniversary(new Date("2026-09-30T22:00:00Z"))).toBe(true);
    expect(isLaunchAnniversary(new Date("2026-09-30T20:00:00Z"))).toBe(false);
    expect(isLaunchAnniversary(new Date("2026-10-01T22:00:00Z"))).toBe(false);
  });

  it("flags 03:00–04:59 Istanbul as late night", () => {
    expect(isLateNightInIstanbul(new Date("2026-06-15T00:00:00Z"))).toBe(true);
    expect(isLateNightInIstanbul(new Date("2026-06-15T01:59:00Z"))).toBe(true);
    expect(isLateNightInIstanbul(new Date("2026-06-15T02:00:00Z"))).toBe(false);
    expect(isLateNightInIstanbul(new Date("2026-06-14T23:59:00Z"))).toBe(false);
  });
});

describe("egg flags without a browser", () => {
  it("reads as disabled and does not throw", () => {
    expect(isEggEnabled("cat-mode")).toBe(false);
    expect(() => setEggEnabled("cat-mode", true)).not.toThrow();
  });
});
