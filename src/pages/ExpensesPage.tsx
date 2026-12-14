
import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import {
  listExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
} from "../api";

import {
  formatMoney,
  sortExpenses,
  monthOptions,
  searchExpenses,
} from "../helpers";

import { CATEGORIES, type Category } from "../constants";
import { readFilters } from "../helpers/expenseFilters";
import { parseExpense, type Expense } from "../helpers/parseExpense";
import { parseList } from "../helpers/parseBudget";
import { isRecord } from "../helpers/guards";
import { errorStatus, handleApiError } from "../helpers/budgetApiError";

import ExpenseForm from "../components/ExpenseForm";
import ExpenseSummary from "../components/ExpenseSummary";
import ExpenseFilters from "../components/ExpenseFilters";
import DeleteConfirmation from "../components/DeleteConfirmation";

type ExpensesPageProps = {
  token: string;
  onAuthError: () => void;
};

type ExpenseFormData = {
  title: string;
  amount: number;
  category: Category;
  date: string;
  notes: string;
};

function getExpenseId(expense: Expense): string {
  return expense.id;
}

export default function ExpensesPage({
  token,
  onAuthError,
}: ExpensesPageProps) {
  const [searchParams, setSearchParams] = useSearchParams();

  // Search and category are owned by the URL.
  const { q: search, category } = readFilters(searchParams);

  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [deletingExpense, setDeletingExpense] = useState<Expense | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Other filters remain in component state.
  const [month, setMonth] = useState("");
  const [sort, setSort] = useState("date-desc");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Refresh summary when expenses change.
  const [refreshSummary, setRefreshSummary] = useState(0);

  // Update search in URL without creating history for every character.
  function handleSearchChange(value: string) {
    setSearchParams(
      (currentParams) => {
        const nextParams = new URLSearchParams(currentParams);

        if (value) {
          nextParams.set("q", value);
        } else {
          nextParams.delete("q");
        }

        return nextParams;
      },
      { replace: true },
    );
  }

  // Update category in URL.
  function handleCategoryChange(value: string) {
    setSearchParams((currentParams) => {
      const nextParams = new URLSearchParams(currentParams);

      if (CATEGORIES.some((item) => item === value)) {
        nextParams.set("category", value);
      } else {
        nextParams.delete("category");
      }

      return nextParams;
    });
  }

  // Load and validate expenses from API.
  const loadExpenses = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await listExpenses(token);

      if (!isRecord(data)) {
        setExpenses([]);
        setError("Invalid expenses response.");
        return;
      }

      setExpenses(parseList(data.expenses, parseExpense));
    } catch (err: unknown) {
      handleApiError(
        err,
        onAuthError,
        setError,
        "Something went wrong.",
      );
    } finally {
      setLoading(false);
    }
  }, [token, onAuthError]);

  // Fetch all expenses when token changes.
  useEffect(() => {
    loadExpenses();
  }, [loadExpenses]);

  // Add expense.
  async function handleAdd(expense: ExpenseFormData) {
    try {
      await createExpense(token, expense);
      await loadExpenses();

      setRefreshSummary((prev) => prev + 1);
    } catch (err: unknown) {
      if (errorStatus(err) === 401) {
        onAuthError();
        return;
      }

      throw err;
    }
  }

  // Select expense for editing.
  function handleEdit(expense: Expense) {
    setEditingExpense(expense);
    setError("");
  }

  // Update expense.
  async function handleUpdate(updatedData: ExpenseFormData) {
    if (!editingExpense) return;

    try {
      const id = getExpenseId(editingExpense);

      await updateExpense(token, id, updatedData);

      setEditingExpense(null);
      await loadExpenses();

      setRefreshSummary((prev) => prev + 1);
    } catch (err: unknown) {
      if (errorStatus(err) === 401) {
        onAuthError();
        return;
      }

      throw err;
    }
  }

  // Confirm and delete expense.
  async function handleDelete() {
    if (!deletingExpense || deleting) return;

    const id = getExpenseId(deletingExpense);

    if (!id) {
      setError("Expense ID is missing.");
      setDeletingExpense(null);
      return;
    }

    try {
      setDeleting(true);
      setError("");

      await deleteExpense(token, id);

      setExpenses((prev) =>
        prev.filter((expense) => getExpenseId(expense) !== id),
      );

      if (editingExpense && getExpenseId(editingExpense) === id) {
        setEditingExpense(null);
      }

      setDeletingExpense(null);
      setRefreshSummary((prev) => prev + 1);
    } catch (err: unknown) {
      handleApiError(
        err,
        onAuthError,
        setError,
        "Something went wrong.",
      );
    } finally {
      setDeleting(false);
    }
  }

  // Apply category and month filters locally.
  const categoryMonthExpenses = expenses.filter((expense) => {
    const expenseMonth = String(expense.date).slice(0, 7);

    const matchesCategory = !category || expense.category === category;
    const matchesMonth = !month || expenseMonth === month;

    return matchesCategory && matchesMonth;
  });

  // Search by title or notes.
  const searchedExpenses = searchExpenses(categoryMonthExpenses, search);

  // Sort expenses.
  const sortedExpenses = sortExpenses(searchedExpenses, sort);

  // Apply date filters.
  const filteredExpenses = sortedExpenses.filter((expense) => {
    const expenseDate = String(expense.date).slice(0, 10);

    const matchesStartDate = !startDate || expenseDate >= startDate;
    const matchesEndDate = !endDate || expenseDate <= endDate;

    return matchesStartDate && matchesEndDate;
  });

  // Dynamic month options.
  const availableMonths = monthOptions(expenses);

  // Calculate filtered total.
  const total = filteredExpenses.reduce(
    (sum, expense) => sum + expense.amount,
    0,
  );

  // Clear all filters.
  function clearFilters() {
    setSearchParams((currentParams) => {
      const nextParams = new URLSearchParams(currentParams);

      nextParams.delete("q");
      nextParams.delete("category");

      return nextParams;
    });

    setMonth("");
    setStartDate("");
    setEndDate("");
    setSort("date-desc");
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-3 py-6 sm:px-6 sm:py-10">
      {/* Page heading */}
      <header className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-800 sm:text-3xl">
            My Expenses
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage and track your daily expenses.
          </p>
        </div>
      </header>

      {/* Expense Summary Dashboard */}
      <ExpenseSummary
        token={token}
        onAuthError={onAuthError}
        refresh={refreshSummary}
      />

      {/* Add / Edit Expense Form */}
      <ExpenseForm
        onAdd={handleAdd}
        onUpdate={handleUpdate}
        editingExpense={editingExpense}
        onCancelEdit={() => setEditingExpense(null)}
      />

      {/* Expense List */}
      <section className="rounded-2xl border border-slate-200 bg-white p-3 shadow-[0_8px_30px_rgba(30,41,59,0.06)] sm:p-6">
        <div className="mb-4">
          <h2 className="text-xl font-extrabold text-slate-800">
            Expense List
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Showing {filteredExpenses.length} of {expenses.length} expenses
          </p>
        </div>

        {/* Search and Filters */}
        <ExpenseFilters
          search={search}
          onSearchChange={handleSearchChange}
          sort={sort}
          onSortChange={setSort}
          category={category}
          onCategoryChange={handleCategoryChange}
          month={month}
          onMonthChange={setMonth}
          availableMonths={availableMonths}
          startDate={startDate}
          onStartDateChange={setStartDate}
          endDate={endDate}
          onEndDateChange={setEndDate}
          onClearFilters={clearFilters}
        />

        {/* Delete Confirmation */}
        {deletingExpense && (
          <DeleteConfirmation
            title="Delete this expense?"
            message={`Are you sure you want to delete "${deletingExpense.title}"?`}
            onConfirm={handleDelete}
            onCancel={() => setDeletingExpense(null)}
            loading={deleting}
          />
        )}

        {/* Loading */}
        {loading && (
          <p className="py-8 text-center text-slate-500">
            Loading expenses...
          </p>
        )}

        {/* Error */}
        {error && (
          <p className="py-8 text-center text-red-600">{error}</p>
        )}

        {/* No Expenses Yet */}
        {!loading && !error && expenses.length === 0 && (
          <p className="py-8 text-center text-slate-500">
            No expenses yet. Add your first expense!
          </p>
        )}

        {/* No Matching Expenses */}
        {!loading &&
          !error &&
          expenses.length > 0 &&
          filteredExpenses.length === 0 && (
            <p className="py-8 text-center text-slate-500">
              No expenses found. Try changing your search or filters.
            </p>
          )}

        {/* Expense Table */}
        {!loading && !error && filteredExpenses.length > 0 && (
          <>
            {/* Mobile Cards */}
            <div className="space-y-3 md:hidden">
              {filteredExpenses.map((expense) => {
                const id = getExpenseId(expense);

                return (
                  <article
                    key={id}
                    className="rounded-xl border border-slate-200 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-bold text-slate-800">
                          {expense.title}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {String(expense.date).slice(0, 10)}
                        </p>
                      </div>

                      <p className="whitespace-nowrap font-extrabold text-slate-800">
                        {formatMoney(expense.amount)}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-3">
                      <span className="rounded-full bg-violet-100 px-2.5 py-1 text-xs font-extrabold text-violet-700">
                        {expense.category}
                      </span>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          className="min-h-9 rounded-lg bg-violet-100 px-3 text-sm font-bold text-violet-700"
                          onClick={() => handleEdit(expense)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="min-h-9 rounded-lg bg-red-100 px-3 text-sm font-bold text-red-600"
                          onClick={() => {
                            setError("");
                            setDeletingExpense(expense);
                          }}
                          disabled={!id}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Desktop Table */}
            <div className="hidden w-full overflow-x-auto rounded-lg border border-slate-200 md:block">
              <table className="w-full min-w-[680px] border-collapse text-left">
                <thead>
                  <tr>
                    <th className="bg-slate-50 px-4 py-3 text-xs font-extrabold uppercase text-slate-500">
                      Date
                    </th>

                    <th className="bg-slate-50 px-4 py-3 text-xs font-extrabold uppercase text-slate-500">
                      Title
                    </th>

                    <th className="bg-slate-50 px-4 py-3 text-xs font-extrabold uppercase text-slate-500">
                      Category
                    </th>

                    <th className="bg-slate-50 px-4 py-3 text-xs font-extrabold uppercase text-slate-500">
                      Amount
                    </th>

                    <th className="bg-slate-50 px-4 py-3 text-xs font-extrabold uppercase text-slate-500">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {filteredExpenses.map((expense) => {
                    const id = getExpenseId(expense);

                    return (
                      <tr key={id}>
                        <td className="border-t border-slate-200 px-4 py-3.5 text-sm text-slate-800">
                          {String(expense.date).slice(0, 10)}
                        </td>

                        <td className="border-t border-slate-200 px-4 py-3.5 text-sm text-slate-800">
                          {expense.title}
                        </td>

                        <td className="border-t border-slate-200 px-4 py-3.5 text-sm text-slate-800">
                          <span className="rounded-full bg-violet-100 px-2 py-1 text-xs font-extrabold text-violet-700">
                            {expense.category}
                          </span>
                        </td>

                        <td className="border-t border-slate-200 px-4 py-3.5 text-sm font-extrabold whitespace-nowrap text-slate-800">
                          {formatMoney(expense.amount)}
                        </td>

                        <td className="border-t border-slate-200 px-4 py-3.5 text-sm text-slate-800">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              className="min-h-9 rounded-md bg-violet-100 px-3 text-sm font-extrabold text-violet-700"
                              onClick={() => handleEdit(expense)}
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              className="min-h-9 rounded-md bg-red-100 px-3 text-sm font-extrabold text-red-600"
                              onClick={() => {
                                setError("");
                                setDeletingExpense(expense);
                              }}
                              disabled={!id}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Filtered Total */}
            <div className="mt-4 flex items-center justify-between gap-3 rounded-lg bg-violet-50 px-4 py-3">
              <span className="font-extrabold text-slate-800">
                Filtered Total Expenses
              </span>

              <h3 className="m-0 text-lg font-extrabold text-violet-700">
                {formatMoney(total)}
              </h3>
            </div>
          </>
        )}
      </section>
    </main>
  );
}
