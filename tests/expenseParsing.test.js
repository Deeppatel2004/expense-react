
import { describe, it, expect } from "vitest";
import { parseExpense } from "../src/helpers/parseExpense";

const validExpense = {
    id: "expense-123",
    title: "Lunch",
    amount: 250,
    category: "Food",
    date: "2026-12-10T00:00:00.000Z",
    notes: "",
    createdAt: "2026-12-10T10:00:00.000Z",
    updatedAt: "2026-12-10T10:00:00.000Z",
};

describe("parseExpense", () => {
    it("accepts a valid expense record", () => {
        expect(parseExpense(validExpense)).toEqual(validExpense);
    });

    it("accepts _id when id is missing", () => {
        const { id, ...expense } = validExpense;

        expect(parseExpense({ ...expense, _id: "expense-456" })?.id).toBe(
            "expense-456",
        );
    });

    it("converts a numeric string amount to a number", () => {
        expect(parseExpense({ ...validExpense, amount: "500" })?.amount).toBe(
            500,
        );
    });

    it("rejects an invalid category", () => {
        expect(
            parseExpense({ ...validExpense, category: "Invalid" }),
        ).toBeNull();
    });

    it("rejects a negative amount", () => {
        expect(parseExpense({ ...validExpense, amount: -100 })).toBeNull();
    });

    it("rejects an invalid calendar date", () => {
        expect(
            parseExpense({
                ...validExpense,
                date: "2026-02-30T00:00:00.000Z",
            }),
        ).toBeNull();
    });

    it("rejects a date that does not use YYYY-MM-DD", () => {
        expect(
            parseExpense({ ...validExpense, date: "10-12-2026" }),
        ).toBeNull();
    });

    it("rejects non-finite amounts", () => {
    expect(parseExpense({ ...validExpense, amount: NaN })).toBeNull();
    expect(parseExpense({ ...validExpense, amount: Infinity })).toBeNull();
});
});
