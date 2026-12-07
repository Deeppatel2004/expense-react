import { CATEGORIES } from "../constants.js";

export function readFilters(searchParams) {
  const q = searchParams.get("q") || "";
  const urlCategory = searchParams.get("category");
  const category = CATEGORIES.includes(urlCategory) ? urlCategory : "";

  return { q, category };
}
