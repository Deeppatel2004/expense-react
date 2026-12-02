
import { useEffect, useState } from "react";
import {
  getBudgets,
  createBudget,
  updateBudget,
  deleteBudget,
} from "../api";
import { formatMoney } from "../helpers";
import { CATEGORIES } from "../constants";

function getCurrentMonth() {
  const now = new Date();

  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function shiftMonth(month, step) {
  if (
    typeof month !== "string" ||
    !/^\d{4}-(0[1-9]|1[0-2])$/.test(month) ||
    !Number.isInteger(step)
  ) {
    return "";
  }

  const [year, monthNumber] = month.split("-").map(Number);

  const totalMonths = year * 12 + monthNumber - 1 + step;

  const newYear = Math.floor(totalMonths / 12);
  const newMonth = (totalMonths % 12) + 1;

  return `${newYear}-${String(newMonth).padStart(2, "0")}`;
}

function formatMonth(month) {
  return new Date(`${month}-01T00:00:00`).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
}

function validateBudgetForm(values, categories) {
  const errors = {};

  if (!categories.includes(values.category)) {
    errors.category = "Choose a category";
  }

  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(values.month || "")) {
    errors.month = "Use the format YYYY-MM";
  }

  if (values.limit === "" || values.limit === undefined) {
    errors.limit = "Limit is required";
  } else if (Number.isNaN(Number(values.limit))) {
    errors.limit = "Limit must be a number";
  } else if (Number(values.limit) <= 0) {
    errors.limit = "Limit must be greater than 0";
  }

  return errors;
}

export default function BudgetsPage({ token, onAuthError }) {
  const [month, setMonth] = useState(getCurrentMonth());

  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [category, setCategory] = useState(CATEGORIES[0]);
  const [budgetMonth, setBudgetMonth] = useState(month);
  const [limit, setLimit] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  // Keep the form month synchronized with the displayed month
  // when adding a new budget.
  useEffect(() => {
    if (editingId === null) {
      setBudgetMonth(month);
    }
  }, [month, editingId]);

  // Load budgets whenever the selected month changes.
  useEffect(() => {
    async function loadBudgets() {
      try {
        setLoading(true);
        setError("");

        const data = await getBudgets(token, month);
        setBudgets(data.budgets);
      } catch (err) {
        if (err.status === 401) {
          onAuthError();
          return;
        }

        setError(err.apiMessage || "Unable to load budgets.");
      } finally {
        setLoading(false);
      }
    }

    if (token) {
      loadBudgets();
    }
  }, [token, month, onAuthError]);

  function resetForm() {
    setCategory(CATEGORIES[0]);
    setBudgetMonth(month);
    setLimit("");
    setEditingId(null);
    setFieldErrors({});
  }

  function handleEdit(budget) {
    setEditingId(budget.id);
    setCategory(budget.category);
    setBudgetMonth(budget.month);
    setLimit(String(budget.limit));
    setFieldErrors({});
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  async function handleDelete(id) {
    try {
      setDeleting(true);
      setError("");

      await deleteBudget(token, id);

      setBudgets((current) =>
        current.filter((b) => b.id !== id)
      );

      setDeletingId(null);
    } catch (err) {
      if (err.status === 401) {
        onAuthError();
        return;
      }

      setError(err.apiMessage || "Unable to delete budget.");
    } finally {
      setDeleting(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");

    const errors = validateBudgetForm(
      { category, month: budgetMonth, limit },
      CATEGORIES
    );

    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }

    try {
      setSubmitting(true);

      const body = {
        category,
        month: budgetMonth,
        limit: Number(limit),
      };

      // NOTE: We update only the edited budget using the
// updated budget returned by the server.
// We use map() to create a new array instead of
// fetching the entire budget list again.
      if (editingId !== null) {
        const data = await updateBudget(token, editingId, body);

        if (budgetMonth === month) {
          setBudgets((current) =>
            current.map((b) =>
              b.id === editingId ? data.budget : b
            )
          );
        } else {
          setBudgets((current) =>
            current.filter((b) => b.id !== editingId)
          );

          setMonth(budgetMonth);
        }

        resetForm();
      } else {
        const data = await createBudget(token, body);

        if (budgetMonth === month) {
          setBudgets((current) => [...current, data.budget]);
        } else {
          setMonth(budgetMonth);
        }

        setLimit("");
        setFieldErrors({});
      }
    } catch (err) {
      if (err.status === 401) {
        onAuthError();
        return;
      }

      // Keep the user's entered values if the server rejects the request.
      setError(
        err.apiMessage ||
          (editingId !== null
            ? "Unable to update budget."
            : "Unable to create budget.")
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-2 text-3xl font-extrabold text-slate-800">
        Monthly Budgets
      </h1>

      <p className="mb-8 text-slate-500">
        Track your spending against your monthly limits.
      </p>

      {/* Month navigation */}
      <div className="mb-6 flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4">
        <button
          type="button"
          onClick={() =>
            setMonth((current) => shiftMonth(current, -1))
          }
          className="rounded-lg bg-violet-100 px-4 py-2 font-semibold text-violet-700 hover:bg-violet-200"
        >
          Previous
        </button>

        <h2 className="text-lg font-bold text-slate-800">
          {formatMonth(month)}
        </h2>

        <button
          type="button"
          onClick={() =>
            setMonth((current) => shiftMonth(current, 1))
          }
          className="rounded-lg bg-violet-100 px-4 py-2 font-semibold text-violet-700 hover:bg-violet-200"
        >
          Next
        </button>
      </div>

      {/* Add / Edit budget form */}
      <form
        onSubmit={handleSubmit}
        className="mb-8 grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:grid-cols-3"
      >
        <h2 className="text-xl font-bold text-slate-800 sm:col-span-3">
          {editingId !== null ? "Edit Budget" : "Add New Budget"}
        </h2>

        {/* Category */}
        <div>
          <label className="mb-2 block font-semibold">
            Category
          </label>

          <select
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
            <p className="mt-1 text-sm text-red-600">
              {fieldErrors.category}
            </p>
          )}
        </div>

        {/* Month */}
        <div>
          <label className="mb-2 block font-semibold">
            Month
          </label>

          <input
            type="month"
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
            <p className="mt-1 text-sm text-red-600">
              {fieldErrors.month}
            </p>
          )}
        </div>

        {/* Budget limit */}
        <div>
          <label className="mb-2 block font-semibold">
            Budget limit (₹)
          </label>

          <input
            type="number"
            step="0.01"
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
            <p className="mt-1 text-sm text-red-600">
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
            onClick={resetForm}
            disabled={submitting}
            className="rounded-lg border border-slate-300 px-5 py-3 font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50 sm:col-span-3"
          >
            Cancel Editing
          </button>
        )}
      </form>

      {/* API error */}
      {error && (
        <p
          role="alert"
          className="mb-5 rounded-lg bg-red-50 p-3 text-red-700"
        >
          {error}
        </p>
      )}

      {/* Budget list */}
      {loading ? (
        <p className="text-slate-500">Loading budgets...</p>
      ) : error && budgets.length === 0 ? null : budgets.length === 0 ? (
        <p className="rounded-xl bg-slate-50 p-6 text-center text-slate-500">
          No budgets created for {formatMonth(month)} yet.
        </p>
      ) : (
        <section className="grid gap-5 sm:grid-cols-2">
          {budgets.map((budget) => {
            const statusClass =
              budget.status === "over"
                ? "border-red-300 bg-red-50"
                : budget.status === "warning"
                  ? "border-amber-300 bg-amber-50"
                  : "border-emerald-200 bg-white";

            const barClass =
              budget.status === "over"
                ? "bg-red-600"
                : budget.status === "warning"
                  ? "bg-amber-500"
                  : "bg-emerald-600";

            return (
              <article
                key={budget.id}
                className={`rounded-2xl border p-5 shadow-sm ${statusClass}`}
              >
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-xl font-bold text-slate-800">
                    {budget.category}
                  </h2>

                  <span className="font-bold">
                    {budget.status === "over"
                      ? "Over budget"
                      : budget.status === "warning"
                        ? "Near limit"
                        : "On track"}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm">
                  <p>
                    Limit: <strong>{formatMoney(budget.limit)}</strong>
                  </p>

                  <p>
                    Spent: <strong>{formatMoney(budget.spent)}</strong>
                  </p>

                  <p>
                    Left: <strong>{formatMoney(budget.left)}</strong>
                  </p>

                  <p>
                    Used: <strong>{budget.percent}%</strong>
                  </p>
                </div>

                <div
                  className="mt-5 h-3 overflow-hidden rounded-full bg-slate-200"
                  role="progressbar"
                  aria-label={`${budget.category} budget used`}
                  aria-valuenow={budget.percent}
                  aria-valuemin="0"
                  aria-valuemax="100"
                >
                  <div
                    className={`h-full rounded-full ${barClass}`}
                    style={{
                      width: `${Math.min(budget.percent, 100)}%`,
                    }}
                  />
                </div>

                {/* In-page delete confirmation */}
                {deletingId === budget.id ? (
                  <div className="mt-5 rounded-lg border border-red-200 bg-white p-4">
                    <p className="mb-3 font-semibold text-red-700">
                      Are you sure you want to delete this budget?
                    </p>

                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => handleDelete(budget.id)}
                        disabled={deleting}
                        className="flex-1 rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                      >
                        {deleting ? "Deleting..." : "Confirm Delete"}
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeletingId(null)}
                        disabled={deleting}
                        className="flex-1 rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700 disabled:opacity-50"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-5 flex gap-3">
                    <button
                      type="button"
                      onClick={() => handleEdit(budget)}
                      disabled={submitting || deleting}
                      className="flex-1 rounded-lg bg-violet-600 px-4 py-2 font-semibold text-white hover:bg-violet-700 disabled:opacity-50"
                    >
                      Edit Budget
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeletingId(budget.id)}
                      disabled={submitting || deleting}
                      className="flex-1 rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                    >
                      Delete Budget
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}
