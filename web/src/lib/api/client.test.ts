import { describe, it, expect } from "vitest";
import { USE_MOCK } from "./client";

describe("api client", () => {
  it("defaults to real backend mode when NEXT_PUBLIC_PSYNAPSE_MOCK is unset", () => {
    // Real hosted web path is default; mock mode is opt-in.
    expect(USE_MOCK).toBe(false);
  });
});
