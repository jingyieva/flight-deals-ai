import { describe, it, expect } from "vitest";

describe("hello test", () => {
  it("adds numbers correctly", () => {
    const sum = 1 + 2;
    expect(sum).toBe(3);
  });

  it("string contains substring", () => {
    const msg = "Flight Deals AI";
    expect(msg).toContain("Deals");
  });
});
