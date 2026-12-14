
import { isRecord } from "./guards";
import { CATEGORIES, type Category } from "../constants";

export type Expense = {
    id: string;
    title: string;
    amount: number;
    category: Category;
    date: string;
    notes: string;
    createdAt: string;
    updatedAt: string;
};

function isRealDate(value: string): boolean {
    const datePart = value.slice(0, 10);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(datePart)) {
        return false;
    }

    const [year, month, day] = datePart.split("-").map(Number);

    const date = new Date(Date.UTC(year, month - 1, day));

    return (
        date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day
    );
}

export function parseExpense(value: unknown): Expense | null {
    if (!isRecord(value)) {
        return null;
    }

    // Prefer id, but fall back to _id when id is missing or invalid.
    const idValue =
        typeof value.id === "string" && value.id.trim() !== ""
            ? value.id
            : value._id;

    const title = value.title;
    const category = CATEGORIES.find(
        (item) => item === value.category,
    );
    const date = value.date;
    const notes = value.notes;
    const createdAt = value.createdAt;
    const updatedAt = value.updatedAt;

    // Accept both numbers and numeric strings.
    const amountValue = value.amount;

    const amount =
        typeof amountValue === "number"
            ? amountValue
            : typeof amountValue === "string" &&
                amountValue.trim() !== ""
              ? Number(amountValue)
              : NaN;

    // Validate all required fields.
    if (typeof idValue !== "string" || idValue.trim() === "") {
        return null;
    }

    if (typeof title !== "string" || title.trim() === "") {
        return null;
    }

    if (!category) {
        return null;
    }

    if (!Number.isFinite(amount) || amount < 0) {
        return null;
    }

    if (typeof date !== "string" || !isRealDate(date)) {
        return null;
    }

    if (typeof notes !== "string") {
        return null;
    }

    if (typeof createdAt !== "string" || createdAt.trim() === "") {
        return null;
    }

    if (typeof updatedAt !== "string" || updatedAt.trim() === "") {
        return null;
    }

    return {
        id: idValue,
        title,
        amount,
        category,
        date,
        notes,
        createdAt,
        updatedAt,
    };
}
