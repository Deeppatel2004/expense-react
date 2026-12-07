import { describe, it, expect } from "vitest";
import {
  shiftMonth,
  isValidMonth,
  isMonthString,
  clampMonth,
  shiftMonthSafe,
  monthNavState,
} from "../src/helpers/budgetDate.js";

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

describe("isMonthString", () => {
  it("accepts valid YYYY-MM strings", () => {
    expect(isMonthString("2026-12")).toBe(true);
    expect(isMonthString("1899-12")).toBe(true);
  });

  it("rejects invalid month formats", () => {
    expect(isMonthString("2026-13")).toBe(false);
    expect(isMonthString("2026-00")).toBe(false);
    expect(isMonthString("2026-1")).toBe(false);
    expect(isMonthString("202-12")).toBe(false);
    expect(isMonthString("banana")).toBe(false);
    expect(isMonthString("")).toBe(false);
    expect(isMonthString(undefined)).toBe(false);
    expect(isMonthString(202612)).toBe(false);
  });
});

describe("clampMonth", () => {
  it("keeps a month inside the allowed range", () => {
    expect(clampMonth("2026-12", "1900-01", "2100-12")).toBe("2026-12");
  });

  it("clamps months below and above the range", () => {
    expect(clampMonth("1899-12", "1900-01", "2100-12")).toBe("1900-01");
    expect(clampMonth("2101-01", "1900-01", "2100-12")).toBe("2100-12");
  });

  it("returns null for invalid month arguments", () => {
    expect(clampMonth("banana", "1900-01", "2100-12")).toBe(null);
    expect(clampMonth("2026-12", "banana", "2100-12")).toBe(null);
  });
});

describe("shiftMonthSafe", () => {
  it("moves forward and backward within the range", () => {
    expect(shiftMonthSafe("2026-12", 1, "1900-01", "2100-12")).toBe("2027-01");
    expect(shiftMonthSafe("2026-12", -1, "1900-01", "2100-12")).toBe("2026-11");
  });

  it("supports zero and multi-month steps", () => {
    expect(shiftMonthSafe("2026-12", 0, "1900-01", "2100-12")).toBe("2026-12");
    expect(shiftMonthSafe("2026-12", 13, "1900-01", "2100-12")).toBe("2028-01");
  });

  it("stays at the upper and lower boundaries", () => {
    expect(shiftMonthSafe("2100-12", 1, "1900-01", "2100-12")).toBe("2100-12");
    expect(shiftMonthSafe("1900-01", -1, "1900-01", "2100-12")).toBe("1900-01");
  });

  it("rejects invalid months and non-integer steps", () => {
    expect(shiftMonthSafe("banana", 1, "1900-01", "2100-12")).toBe(null);
    expect(shiftMonthSafe("2026-12", 1.5, "1900-01", "2100-12")).toBe(null);
    expect(shiftMonthSafe("2026-12", "1", "1900-01", "2100-12")).toBe(null);
    expect(shiftMonthSafe("2026-12", 1, "banana", "2100-12")).toBe(null);
  });
});

describe("monthNavState", () => {
  it("allows navigation in the middle of the range", () => {
    expect(monthNavState("2026-12", "1900-01", "2100-12")).toEqual({
      canPrev: true,
      canNext: true,
    });
  });

  it("disables Next at the upper boundary", () => {
    expect(monthNavState("2100-12", "1900-01", "2100-12")).toEqual({
      canPrev: true,
      canNext: false,
    });
  });

  it("disables Previous at the lower boundary", () => {
    expect(monthNavState("1900-01", "1900-01", "2100-12")).toEqual({
      canPrev: false,
      canNext: true,
    });
  });

  it("disables both buttons when min and max are equal", () => {
    expect(monthNavState("2026-12", "2026-12", "2026-12")).toEqual({
      canPrev: false,
      canNext: false,
    });
  });

  it("disables both buttons for an invalid month", () => {
    expect(monthNavState("banana", "1900-01", "2100-12")).toEqual({
      canPrev: false,
      canNext: false,
    });
  });
});