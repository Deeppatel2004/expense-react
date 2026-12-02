
import { useEffect, useState } from "react";
import {
  getBudgets,
  createBudget,
  updateBudget,
  deleteBudget,
} from "../api";
import { CATEGORIES } from "../constants";
import BudgetForm from "../components/BudgetForm";
import BudgetCard from "../components/BudgetCard";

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

      // Update only the edited budget using the server response.
      // map() creates a new array without fetching the entire list.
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
      <BudgetForm
        category={category}
        setCategory={setCategory}
        budgetMonth={budgetMonth}
        setBudgetMonth={setBudgetMonth}
        limit={limit}
        setLimit={setLimit}
        fieldErrors={fieldErrors}
        setFieldErrors={setFieldErrors}
        submitting={submitting}
        editingId={editingId}
        onSubmit={handleSubmit}
        onCancel={resetForm}
      />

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
          {budgets.map((budget) => (
            <BudgetCard
              key={budget.id}
              budget={budget}
              deletingId={deletingId}
              deleting={deleting}
              submitting={submitting}
              onEdit={handleEdit}
              onDeleteClick={setDeletingId}
              onConfirmDelete={handleDelete}
              onCancelDelete={() => setDeletingId(null)}
            />
          ))}
        </section>
      )}
    </main>
  );
}
