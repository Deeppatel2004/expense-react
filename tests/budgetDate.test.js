import { describe, it, expect } from "vitest";
import { shiftMonth, isValidMonth } from "../src/helpers/budgetDate.js";

describe("shiftMonth", () => {
  it("moves to the previous month", () => {
    expect(shiftMonth("2026-03", -1)).toBe("2026-02");
  });

  it("moves to the next month", () => {
    expect(shiftMonth("2026-03", 1)).toBe("2026-04");
  });

  it("moves from December to January", () => {
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
  });

  it("moves from January to December", () => {
    expect(shiftMonth("2026-01", -1)).toBe("2025-12");
  });

  it("does not move before January 1900", () => {
    expect(shiftMonth("1900-01", -1)).toBe("");
  });

  it("does not move after December 2100", () => {
    expect(shiftMonth("2100-12", 1)).toBe("");
  });

  it("allows navigation within the supported year range", () => {
    expect(shiftMonth("1900-01", 1)).toBe("1900-02");
    expect(shiftMonth("2100-12", -1)).toBe("2100-11");
  });

  it("rejects invalid month values", () => {
    expect(shiftMonth("2026-13", 1)).toBe("");
    expect(shiftMonth("invalid", 1)).toBe("");
  });

  it("rejects non-integer steps", () => {
    expect(shiftMonth("2026-03", 1.5)).toBe("");
  });
});

describe("isValidMonth", () => {
  it("accepts a valid month", () => {
    expect(isValidMonth("2026-03")).toBe(true);
  });

  it("accepts the supported year boundaries", () => {
    expect(isValidMonth("1900-01")).toBe(true);
    expect(isValidMonth("2100-12")).toBe(true);
  });

  it("rejects invalid month numbers", () => {
    expect(isValidMonth("2026-00")).toBe(false);
    expect(isValidMonth("2026-13")).toBe(false);
  });

  it("rejects years outside the supported range", () => {
    expect(isValidMonth("1899-12")).toBe(false);
    expect(isValidMonth("2101-01")).toBe(false);
  });

  it("rejects invalid URL month formats", () => {
    expect(isValidMonth("banana")).toBe(false);
    expect(isValidMonth("2026-3")).toBe(false);
    expect(isValidMonth("")).toBe(false);
    expect(isValidMonth(null)).toBe(false);
  });
});
