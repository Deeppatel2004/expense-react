import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import {
  getBudgets,
  createBudget,
  updateBudget,
  deleteBudget,
} from "../api";

import {
  getCurrentMonth,
  shiftMonthSafe,
  formatMonth,
  clampMonth,
  monthNavState,
  MIN_MONTH,
  MAX_MONTH,
} from "../helpers/budgetDate";

import BudgetForm from "../components/BudgetForm";
import BudgetList from "../components/BudgetList";
import { handleApiError } from "../helpers/budgetApiError";
import { parseBudget, parseList, type Budget } from "../helpers/parseBudget";
import type { Category } from "../constants";

type BudgetsPageProps = {
  token: string;
  onAuthError: () => void;
};

type BudgetFormValues = {
  category: Category;
  month: string;
  limit: number;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function readBudgetsResponse(value: unknown): unknown {
  if (!isRecord(value)) return null;

  return value.budgets;
}

function readBudgetResponse(value: unknown): Budget | null {
  if (!isRecord(value)) return null;

  return parseBudget(value.budget);
}

export default function BudgetsPage({
  token,
  onAuthError,
}: BudgetsPageProps) {
  const [searchParams, setSearchParams] = useSearchParams();

  const urlMonth = searchParams.get("month");
  const month = clampMonth(urlMonth, MIN_MONTH, MAX_MONTH) ?? getCurrentMonth();

  const { canPrev, canNext } = monthNavState(month, MIN_MONTH, MAX_MONTH);

  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadBudgets() {
      try {
        setLoading(true);
        setError("");

        const data = await getBudgets(token, month);
        const rawBudgets = readBudgetsResponse(data);

        setBudgets(parseList(rawBudgets, parseBudget));
      } catch (err: unknown) {
        handleApiError(err, onAuthError, setError, "Unable to load budgets.");
      } finally {
        setLoading(false);
      }
    }

    if (token) {
      loadBudgets();
    }
  }, [token, month, onAuthError]);

  function handleMonthChange(step: number) {
    const nextMonth = shiftMonthSafe(month, step, MIN_MONTH, MAX_MONTH);

    if (!nextMonth) return;

    setSearchParams((currentParams) => {
      const nextParams = new URLSearchParams(currentParams);
      nextParams.set("month", nextMonth);
      return nextParams;
    });
  }

  function handleEdit(budget: Budget) {
    setEditingBudget(budget);
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  async function handleDelete(id: string) {
    try {
      setDeleting(true);
      setError("");

      await deleteBudget(token, id);

      setBudgets((current) => current.filter((budget) => budget.id !== id));
    } catch (err: unknown) {
      handleApiError(err, onAuthError, setError, "Unable to delete budget.");
    } finally {
      setDeleting(false);
    }
  }

  async function handleSubmit(values: BudgetFormValues) {
    const budgetBeingEdited = editingBudget;
    const isEditing = budgetBeingEdited !== null;

    try {
      setSubmitting(true);
      setError("");

      const data = isEditing
        ? await updateBudget(token, budgetBeingEdited.id, values)
        : await createBudget(token, values);

      const savedBudget = readBudgetResponse(data);

      if (!savedBudget) {
        setError("The server returned an invalid budget.");
        return;
      }

      if (values.month === month) {
        setBudgets((current) =>
          isEditing
            ? current.map((budget) =>
                budget.id === budgetBeingEdited.id ? savedBudget : budget,
              )
            : [...current, savedBudget],
        );
      } else {
        if (isEditing) {
          setBudgets((current) =>
            current.filter((budget) => budget.id !== budgetBeingEdited.id),
          );
        }

        setSearchParams((currentParams) => {
          const nextParams = new URLSearchParams(currentParams);
          nextParams.set("month", values.month);
          return nextParams;
        });
      }

      if (isEditing) {
        setEditingBudget(null);
      }
    } catch (err: unknown) {
      handleApiError(
        err,
        onAuthError,
        setError,
        isEditing ? "Unable to update budget." : "Unable to create budget.",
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

      <div className="mb-6 flex items-center justify-between">
        <button
          type="button"
          onClick={() => handleMonthChange(-1)}
          disabled={!canPrev}
          aria-label="Go to previous month"
          className="rounded-lg border px-4 py-2 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Previous
        </button>

        <h2 className="text-lg font-semibold">{formatMonth(month)}</h2>

        <button
          type="button"
          onClick={() => handleMonthChange(1)}
          disabled={!canNext}
          aria-label="Go to next month"
          className="rounded-lg border px-4 py-2 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Next
        </button>
      </div>

      <BudgetForm
        key={editingBudget?.id || `new-${month}`}
        initialBudget={editingBudget}
        month={month}
        submitting={submitting}
        onSubmit={handleSubmit}
        onCancel={() => setEditingBudget(null)}
      />

      {error && (
        <p role="alert" className="mb-5 rounded-lg bg-red-50 p-3 text-red-700">
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-slate-500">Loading budgets...</p>
      ) : error && budgets.length === 0 ? null : budgets.length === 0 ? (
        <p className="rounded-xl bg-slate-50 p-6 text-center text-slate-500">
          No budgets created for {formatMonth(month)} yet.
        </p>
      ) : (
        <BudgetList
          budgets={budgets}
          deleting={deleting}
          submitting={submitting}
          onEdit={handleEdit}
          onConfirmDelete={handleDelete}
        />
      )}
    </main>
  );
}
