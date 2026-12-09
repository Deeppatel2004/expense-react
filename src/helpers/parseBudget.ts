import { CATEGORIES, type Category } from "../constants";

export type Budget = {
  id: string;
  category: Category;
  month: string;
  limit: number;
  spent: number;
  percent: number;
  status: "over" | "warning" | "ok";
  left: number;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function parseBudget(value: unknown): Budget | null {
  if (!isRecord(value)) return null;

  const idValue = "id" in value ? value.id : value._id;
  const category = CATEGORIES.find((item) => item === value.category);
  const month = value.month;
  const limitValue = value.limit;
  const spent = value.spent;
  const percent = value.percent;
  const status = value.status;
  const left = value.left;

  if (typeof idValue !== "string" || idValue.trim() === "") return null;
  if (!category) return null;
  if (typeof month !== "string" || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    return null;
  }

  const limit =
    typeof limitValue === "number"
      ? limitValue
      : typeof limitValue === "string" && limitValue.trim() !== ""
        ? Number(limitValue)
        : NaN;

  if (!Number.isFinite(limit) || limit < 0) return null;
  if (typeof spent !== "number" || !Number.isFinite(spent) || spent < 0) {
    return null;
  }
  if (typeof percent !== "number" || !Number.isFinite(percent) || percent < 0) {
    return null;
  }
  if (status !== "over" && status !== "warning" && status !== "ok") {
    return null;
  }
  if (typeof left !== "number" || !Number.isFinite(left)) return null;

  return {
    id: idValue,
    category,
    month,
    limit,
    spent,
    percent,
    status,
    left,
  };
}

export function parseList<T>(
  value: unknown,
  parseOne: (item: unknown) => T | null,
): T[] {
  if (!Array.isArray(value)) return [];

  return value
    .map(parseOne)
    .filter((item): item is T => item !== null);
}
