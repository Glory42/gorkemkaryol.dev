import { describe, expect, it } from "vitest";
import { secretForQuery } from "@/features/palette/secrets";

describe("secretForQuery", () => {
  it("only reveals secrets on an exact trigger, ignoring case and padding", () => {
    expect(secretForQuery("42")?.id).toBe("42");
    expect(secretForQuery("  HIRE ")?.id).toBe("hire");
    expect(secretForQuery("Matrix")?.id).toBe("matrix");
  });

  it("stays hidden for partial or extended queries", () => {
    expect(secretForQuery("")).toBeNull();
    expect(secretForQuery("4")).toBeNull();
    expect(secretForQuery("420")).toBeNull();
    expect(secretForQuery("hiring")).toBeNull();
    expect(secretForQuery("matrix rain")).toBeNull();
    expect(secretForQuery("playground")).toBeNull();
  });
});
