import { describe, it, expect } from "vitest";
import { readFilters } from "../src/helpers/expenseFilters.js";

describe("readFilters", () => {
  it("returns a normal search query and valid category", () => {
    const params = new URLSearchParams("q=coffee&category=Food");

    expect(readFilters(params)).toEqual({
      q: "coffee",
      category: "Food",
    });
  });

  it("rejects a category that is not in CATEGORIES", () => {
    const params = new URLSearchParams("q=coffee&category=Invalid");

    expect(readFilters(params)).toEqual({
      q: "coffee",
      category: "",
    });
  });

  it("returns empty filters when there are no parameters", () => {
    const params = new URLSearchParams();

    expect(readFilters(params)).toEqual({
      q: "",
      category: "",
    });
  });

  it("returns an empty search when q is empty", () => {
    const params = new URLSearchParams("q=");

    expect(readFilters(params).q).toBe("");
  });

  it("preserves a search query containing 500 characters", () => {
    const longQuery = "a".repeat(500);
    const params = new URLSearchParams({ q: longQuery });

    expect(readFilters(params).q).toBe(longQuery);
    expect(readFilters(params).q).toHaveLength(500);
  });
});
