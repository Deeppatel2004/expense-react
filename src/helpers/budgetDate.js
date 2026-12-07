export function getCurrentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export const MIN_MONTH = "1900-01";
export const MAX_MONTH = "2100-12";

export function isMonthString(value) {
  return typeof value === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
}
export function clampMonth(month, min, max) {
  if (
    !isMonthString(month) ||
    !isMonthString(min) ||
    !isMonthString(max) ||
    min > max
  ) {
    return null;
  }

  if (month < min) return min;
  if (month > max) return max;

  return month;
}

export function shiftMonthSafe(month, step, min, max) {
  if (
    !isMonthString(month) ||
    !Number.isInteger(step) ||
    !isMonthString(min) ||
    !isMonthString(max) ||
    min > max
  ) {
    return null;
  }

  const currentMonth = clampMonth(month, min, max);

  if (currentMonth === null) return null;

  const shiftedMonth = shiftMonth(currentMonth, step);

  if (shiftedMonth === "") {
    return step < 0 ? min : max;
  }

  return clampMonth(shiftedMonth, min, max);
}

export function monthNavState(month, min, max) {
  const currentMonth = clampMonth(month, min, max);

  if (currentMonth === null) {
    return {
      canPrev: false,
      canNext: false,
    };
  }

  return {
    canPrev: shiftMonthSafe(currentMonth, -1, min, max) !== currentMonth,
    canNext: shiftMonthSafe(currentMonth, 1, min, max) !== currentMonth,
  };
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

  return `${newYear}-${String(newMonth).padStart(2, "0")}`;
}

export function formatMonth(month) {
  return new Date(`${month}-01T00:00:00`).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
}
