
import { describe, it, expect } from "vitest";
import { parseBudget, parseList } from "../src/helpers/parseBudget";
import { errorMessage, errorStatus } from "../src/helpers/budgetApiError";

const validBudget = {
  id: "budget-123",
  category: "Food",
  month: "2026-11",
  limit: 5000,
  spent: 2500,
  percent: 50,
  status: "ok",
  left: 2500,
};

describe("parseBudget", () => {
  it("accepts a valid budget record", () => {
    expect(parseBudget(validBudget)).toEqual(validBudget);
  });

  it("keeps a budget whose percent is missing", () => {
    const { percent, ...budget } = validBudget;

    expect(parseBudget(budget)?.percent).toBe(50);
  });

  it("derives left when it is missing", () => {
    const { left, ...budget } = validBudget;

    expect(parseBudget(budget)?.left).toBe(2500);
  });

  it("derives status when it is missing", () => {
    const { status, ...budget } = validBudget;

    expect(parseBudget({ ...budget, spent: 4000 })?.status).toBe("warning");
  });

  it("derives status when API sends an unknown status", () => {
    expect(parseBudget({ ...validBudget, status: "critical" })?.status).toBe(
      "ok",
    );
  });

  it("accepts _id when id is missing", () => {
    const { id, ...budget } = validBudget;

    expect(parseBudget({ ...budget, _id: "budget-456" })?.id).toBe(
      "budget-456",
    );
  });

  it("converts a numeric string limit to a number", () => {
    expect(parseBudget({ ...validBudget, limit: "5000" })?.limit).toBe(5000);
  });

  it("rejects a budget with an invalid month", () => {
    expect(parseBudget({ ...validBudget, month: "2026-13" })).toBeNull();
  });
});

describe("parseList", () => {
  it("drops malformed records and keeps valid records", () => {
    const result = parseList(
      [
        validBudget,
        { ...validBudget, id: "broken", month: "not-a-month" },
        { ...validBudget, id: "budget-789" },
      ],
      parseBudget,
    );

    expect(result).toHaveLength(2);
    expect(result.map((budget) => budget.id)).toEqual([
      "budget-123",
      "budget-789",
    ]);
  });
});

describe("errorMessage", () => {
  it("extracts the message from the API error response shape", () => {
    expect(
      errorMessage(
        { error: { status: 400, message: "Invalid category" } },
        "Something went wrong.",
      ),
    ).toBe("Invalid category");
  });
});

describe("errorStatus", () => {
  it("extracts the HTTP status from the API error response shape", () => {
    expect(errorStatus({ error: { status: 401 } })).toBe(401);
  });
});
