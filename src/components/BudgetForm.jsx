import { useEffect, useRef, useState } from "react";
import { CATEGORIES } from "../constants";

export default function BudgetForm({
  initialBudget,
  month,
  submitting,
  onSubmit,
  onCancel,
}) {
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [budgetMonth, setBudgetMonth] = useState(month);
  const [limit, setLimit] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  // References for keyboard focus
  const categoryRef = useRef(null);
  const monthRef = useRef(null);
  const limitRef = useRef(null);

  // Focus the first invalid field only after form submission
  const shouldFocusError = useRef(false);

  useEffect(() => {
    setCategory(initialBudget?.category || CATEGORIES[0]);
    setBudgetMonth(initialBudget?.month || month);
    setLimit(initialBudget ? String(initialBudget.limit) : "");
    setFieldErrors({});
  }, [initialBudget, month]);

  useEffect(() => {
    if (!shouldFocusError.current) return;

    shouldFocusError.current = false;

    if (fieldErrors.category) {
      categoryRef.current?.focus();
    } else if (fieldErrors.month) {
      monthRef.current?.focus();
    } else if (fieldErrors.limit) {
      limitRef.current?.focus();
    }
  }, [fieldErrors]);

  function handleSubmit(e) {
    e.preventDefault();

    const errors = {};

    if (!CATEGORIES.includes(category)) {
      errors.category = "Choose a category";
    }

    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(budgetMonth)) {
      errors.month = "Use the format YYYY-MM";
    }

    if (limit === "") {
      errors.limit = "Limit is required";
    } else if (!Number.isFinite(Number(limit))) {
      errors.limit = "Limit must be a number";
    } else if (Number(limit) <= 0) {
      errors.limit = "Limit must be greater than 0";
    }

    if (Object.keys(errors).length > 0) {
      shouldFocusError.current = true;
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});

    onSubmit({
      category,
      month: budgetMonth,
      limit: Number(limit),
    });
  }

  function updateField(setter, field, value) {
    setter(value);
    setFieldErrors((current) => ({
      ...current,
      [field]: "",
    }));
  }

  const errorCount = Object.keys(fieldErrors).filter(
    (field) => fieldErrors[field],
  ).length;

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-8 grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:grid-cols-3"
      noValidate
    >
      <h2 className="text-xl font-bold text-slate-800 sm:col-span-3">
        {initialBudget ? "Edit Budget" : "Add New Budget"}
      </h2>

      {/* Error Summary */}
      {errorCount > 0 && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700 sm:col-span-3"
        >
          <p className="font-bold">
            {errorCount} {errorCount === 1 ? "problem" : "problems"} found.
            Please correct the following:
          </p>

          <ul className="mt-2 list-inside list-disc text-sm">
            {Object.entries(fieldErrors).map(
              ([field, message]) => message && <li key={field}>{message}</li>,
            )}
          </ul>
        </div>
      )}

      {/* Category */}
      <div>
        <label htmlFor="budget-category" className="mb-2 block font-semibold">
          Category
        </label>

        <select
          ref={categoryRef}
          id="budget-category"
          aria-describedby={
            fieldErrors.category ? "budget-category-error" : undefined
          }
          aria-invalid={Boolean(fieldErrors.category)}
          value={category}
          onChange={(e) => updateField(setCategory, "category", e.target.value)}
          disabled={submitting}
          className="w-full rounded-lg border border-slate-300 p-3"
        >
          {CATEGORIES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        {fieldErrors.category && (
          <p id="budget-category-error" className="mt-1 text-sm text-red-600">
            {fieldErrors.category}
          </p>
        )}
      </div>

      {/* Month */}
      <div>
        <label htmlFor="budget-month" className="mb-2 block font-semibold">
          Month
        </label>

        <input
          ref={monthRef}
          id="budget-month"
          type="month"
          aria-describedby={
            fieldErrors.month ? "budget-month-error" : undefined
          }
          aria-invalid={Boolean(fieldErrors.month)}
          value={budgetMonth}
          onChange={(e) => updateField(setBudgetMonth, "month", e.target.value)}
          disabled={submitting}
          className="w-full rounded-lg border border-slate-300 p-3"
        />

        {fieldErrors.month && (
          <p id="budget-month-error" className="mt-1 text-sm text-red-600">
            {fieldErrors.month}
          </p>
        )}
      </div>

      {/* Budget Limit */}
      <div>
        <label htmlFor="budget-limit" className="mb-2 block font-semibold">
          Budget limit (₹)
        </label>

        <input
          ref={limitRef}
          id="budget-limit"
          type="number"
          step="0.01"
          aria-describedby={
            fieldErrors.limit ? "budget-limit-error" : undefined
          }
          aria-invalid={Boolean(fieldErrors.limit)}
          value={limit}
          onChange={(e) => updateField(setLimit, "limit", e.target.value)}
          placeholder="e.g. 5000"
          disabled={submitting}
          className="w-full rounded-lg border border-slate-300 p-3"
        />

        {fieldErrors.limit && (
          <p id="budget-limit-error" className="mt-1 text-sm text-red-600">
            {fieldErrors.limit}
          </p>
        )}
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={submitting}
        className="rounded-lg bg-violet-600 px-5 py-3 font-bold text-white hover:bg-violet-700 disabled:opacity-50 sm:col-span-3"
      >
        {submitting
          ? initialBudget
            ? "Updating..."
            : "Adding..."
          : initialBudget
            ? "Update Budget"
            : "Add Budget"}
      </button>

      {/* Cancel Editing */}
      {initialBudget && (
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="rounded-lg border border-slate-300 px-5 py-3 font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50 sm:col-span-3"
        >
          Cancel Editing
        </button>
      )}
    </form>
  );
}
