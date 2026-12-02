
import { CATEGORIES } from "../constants";

export default function BudgetForm({
  category,
  setCategory,
  budgetMonth,
  setBudgetMonth,
  limit,
  setLimit,
  fieldErrors,
  setFieldErrors,
  submitting,
  editingId,
  onSubmit,
  onCancel,
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="mb-8 grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:grid-cols-3"
    >
      <h2 className="text-xl font-bold text-slate-800 sm:col-span-3">
        {editingId !== null ? "Edit Budget" : "Add New Budget"}
      </h2>

      {/* Category */}
      <div>
        <label
          htmlFor="budget-category"
          className="mb-2 block font-semibold"
        >
          Category
        </label>

        <select
          id="budget-category"
          aria-describedby="budget-category-error"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setFieldErrors((current) => ({
              ...current,
              category: "",
            }));
          }}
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
  <p
    id="budget-category-error"
    className="mt-1 text-sm text-red-600"
  >
    {fieldErrors.category}
  </p>
)}
      </div>

      {/* Month */}
      <div>
        <label
          htmlFor="budget-month"
          className="mb-2 block font-semibold"
        >
          Month
        </label>

        <input
          id="budget-month"
          type="month"
          aria-describedby="budget-month-error"
          value={budgetMonth}
          onChange={(e) => {
            setBudgetMonth(e.target.value);
            setFieldErrors((current) => ({
              ...current,
              month: "",
            }));
          }}
          disabled={submitting}
          className="w-full rounded-lg border border-slate-300 p-3"
        />

        {fieldErrors.month && (
  <p
    id="budget-month-error"
    className="mt-1 text-sm text-red-600"
  >
    {fieldErrors.month}
  </p>
)}
      </div>

      {/* Budget limit */}
      <div>
        <label
          htmlFor="budget-limit"
          className="mb-2 block font-semibold"
        >
          Budget limit (₹)
        </label>

        <input
          id="budget-limit"
          type="number"
          step="0.01"
          aria-describedby="budget-limit-error"
          value={limit}
          onChange={(e) => {
            setLimit(e.target.value);
            setFieldErrors((current) => ({
              ...current,
              limit: "",
            }));
          }}
          placeholder="e.g. 5000"
          disabled={submitting}
          className="w-full rounded-lg border border-slate-300 p-3"
        />

{fieldErrors.limit && (
  <p
    id="budget-limit-error"
    className="mt-1 text-sm text-red-600"
  >
    {fieldErrors.limit}
  </p>
)}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="rounded-lg bg-violet-600 px-5 py-3 font-bold text-white hover:bg-violet-700 disabled:opacity-50 sm:col-span-3"
      >
        {submitting
          ? editingId !== null
            ? "Updating..."
            : "Adding..."
          : editingId !== null
            ? "Update Budget"
            : "Add Budget"}
      </button>

      {editingId !== null && (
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
