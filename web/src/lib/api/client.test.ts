import { describe, it, expect } from "vitest";
import { USE_MOCK } from "./client";

describe("api client", () => {
  it("defaults to mock mode when NEXT_PUBLIC_PSYNAPSE_MOCK is unset", () => {
    // In the test env the var is unset, so USE_MOCK should be true.
    expect(USE_MOCK).toBe(true);
  });
});
