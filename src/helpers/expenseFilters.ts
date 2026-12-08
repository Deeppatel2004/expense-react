import { CATEGORIES, type Category } from "../constants.js";

export function readFilters(searchParams: URLSearchParams): {
  q: string;
  category: Category | "";
} {
  const q = searchParams.get("q") || "";
  const urlCategory = searchParams.get("category");

  const category = CATEGORIES.find((item) => item === urlCategory) ?? "";

  return { q, category };
}
