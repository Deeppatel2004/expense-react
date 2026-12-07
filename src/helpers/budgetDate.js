export function getCurrentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export function shiftMonth(month, step) {
  if (
    typeof month !== "string" ||
    !/^\d{4}-(0[1-9]|1[0-2])$/.test(month) ||
    !Number.isInteger(step)
  ) {
    return "";
  }

  const [year, monthNumber] = month.split("-").map(Number);
  const total = year * 12 + monthNumber - 1 + step;
  const newYear = Math.floor(total / 12);
  const newMonth = (total % 12) + 1;

  if (newYear < 1900 || newYear > 2100) {
    return "";
  }

  return `${newYear}-${String(newMonth).padStart(2, "0")}`;
}

export function formatMonth(month) {
  return new Date(`${month}-01T00:00:00`).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
}

export function isValidMonth(value) {
  if (typeof value !== "string" || !/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) {
    return false;
  }

  const year = Number(value.slice(0, 4));

  return year >= 1900 && year <= 2100;
}
